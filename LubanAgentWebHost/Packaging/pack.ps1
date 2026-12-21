<#
.SYNOPSIS
    构建 LubanAgentWebHost 的三平台安装包（GitHub Release 产物）。
    发布/优化说明见 docs/发布手册-WebHost三平台安装包.md。

.DESCRIPTION
    一条命令产出：
      LubanAgentWebHost-<ver>-win-x64.msi          Windows 10/11 x64（perUser，免 UAC）
      luban-agent-webhost_<ver>_amd64.deb          Ubuntu 22.04+ / Debian 12+（systemd，需 glibc ≥ 2.34）
      LubanAgentWebHost-<ver>-osx-arm64.tar.gz     macOS 12+ Apple Silicon（install.sh）
      SHA256SUMS

    版本号默认取 LubanAgentWebHost.csproj 的 <Version>，四段版本号在 MSI 上截成三段
    （MSI ProductVersion 限制），文件名仍用完整四段。

.PARAMETER Rids
    要发布的 RID，默认 win-x64 / linux-x64 / osx-arm64。osx-x64 需显式加，且要覆盖
    PlatformTarget（见 -p:PlatformTarget=AnyCPU 的注释）。

.PARAMETER WslDistro
    .deb / macOS tar.gz 在 WSL 里构建（dpkg-deb + GNU tar 需要保留执行位）。
    没有 WSL 时用 -SkipUnix，只出 Windows 包。

.EXAMPLE
    pwsh -File ./pack.ps1
    pwsh -File ./pack.ps1 -Version 3.0.11.29 -Rids win-x64,linux-x64
    pwsh -File ./pack.ps1 -SkipUnix -KeepStage
#>
[CmdletBinding()]
param(
    [string]$Version,
    [string[]]$Rids = @('win-x64', 'linux-x64', 'osx-arm64'),
    [string]$Configuration = 'Release',
    [string]$WslDistro = 'Ubuntu-20.04',
    [switch]$SkipWindows,
    [switch]$SkipUnix,
    [switch]$KeepStage
)

$ErrorActionPreference = 'Stop'
$repo = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$proj = Join-Path $repo 'LubanAgentWebHost\LubanAgentWebHost.csproj'
$stage = Join-Path $repo 'artifacts\release\stage'
$outDir = Join-Path $repo 'artifacts\release'

if (-not $Version) {
    [xml]$csproj = Get-Content -LiteralPath $proj
    # 注意 @(...)：只有一个 <Version> 时管道结果是标量字符串，[0] 会退化成取首字符（3.0.11.28 → 3）
    $Version = @($csproj.Project.PropertyGroup | ForEach-Object { $_.Version } | Where-Object { $_ })[0]
}
if (-not $Version) { throw '无法从 csproj 读到 <Version>，请用 -Version 指定' }
$msiVersion = ($Version -split '\.')[0..2] -join '.'   # MSI 只接受三段

Write-Host "==> 版本 $Version（MSI ProductVersion $msiVersion）"
New-Item -ItemType Directory -Force -Path $stage, $outDir | Out-Null

# ---------- 1. 发布 + 瘦身 ----------
foreach ($rid in $Rids) {
    $dir = Join-Path $stage $rid
    if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
    Write-Host "==> publish $rid"

    $pubArgs = @(
        'publish', $proj, '-c', $Configuration, '-r', $rid,
        '--self-contained', 'true',
        '-o', $dir,
        # 调试符号 + 原生链接库 + 语言包 + Playwright 驱动都不进包（合计数百 MB）
        '-p:DebugType=None', '-p:DebugSymbols=false',
        '-p:SatelliteResourceLanguages=none',
        '-p:PlaywrightPlatform=none',
        '-p:PublishSingleFile=false'
    )
    # csproj 钉了 PlatformTarget=x64，非 Windows RID 必须放开，否则 NETSDK1032
    if ($rid -like 'osx-*' -or $rid -like 'linux-arm*') { $pubArgs += '-p:PlatformTarget=AnyCPU' }

    & dotnet @pubArgs | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "publish $rid 失败" }

    # 兜底清理：runtimes/** 下的 pdb 与 .lib 现有 csproj 目标覆盖不到
    Get-ChildItem $dir -Recurse -File -Include *.pdb, *.lib | Remove-Item -Force
    foreach ($junk in @('.playwright', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pt-BR', 'ru', 'zh-Hans', 'zh-Hant')) {
        $p = Join-Path $dir $junk
        if (Test-Path $p) { Remove-Item $p -Recurse -Force }
    }
    $mb = [math]::Round(((Get-ChildItem $dir -Recurse -File | Measure-Object Length -Sum).Sum / 1MB), 1)
    Write-Host "    $rid -> $mb MB"
}

# ---------- 2. Windows MSI ----------
if (-not $SkipWindows) {
    $wix = (Get-Command wix -ErrorAction SilentlyContinue).Source
    if (-not $wix) {
        $candidate = Join-Path $env:USERPROFILE '.dotnet\tools\wix.exe'
        if (Test-Path $candidate) { $wix = $candidate } else { throw '缺少 WiX：dotnet tool install --global wix --version 5.0.2（WiX 7 需 OSMF 订阅，别升）' }
    }
    $msi = Join-Path $outDir "LubanAgentWebHost-$Version-win-x64.msi"
    if (Test-Path $msi) { Remove-Item $msi -Force }
    Write-Host '==> MSI'
    & $wix build (Join-Path $PSScriptRoot 'windows\LubanAgentWebHost.wxs') `
        -bindpath "payload=$(Join-Path $stage 'win-x64')" `
        -arch x64 `
        -d "ProductVersion=$msiVersion" `
        -d "IconPath=$(Join-Path $repo 'LubanAgentWebHost\favicon.ico')" `
        -o $msi | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'MSI 构建失败' }
    # wixpdb 与 msi 同名不同扩展，不是 "$msi.wixpdb"
    Remove-Item ([IO.Path]::ChangeExtension($msi, '.wixpdb')) -ErrorAction SilentlyContinue
    Write-Host ("    {0} ({1:N1} MB)" -f (Split-Path $msi -Leaf), ((Get-Item $msi).Length / 1MB))
}

# ---------- 3. deb + macOS tar.gz（WSL） ----------
if (-not $SkipUnix) {
    $repoPath = (Resolve-Path $repo).Path
    $wslRoot = '/mnt/' + $repoPath.Substring(0, 1).ToLower() + $repoPath.Substring(2).Replace('\', '/')
    $script = "$wslRoot/LubanAgentWebHost/Packaging/unix-build.sh"
    Write-Host "==> deb + macOS tar.gz（WSL $WslDistro）"
    & wsl -d $WslDistro -- bash $script $wslRoot $Version
    if ($LASTEXITCODE -ne 0) { throw 'unix-build.sh 失败（未装 WSL 可用 -SkipUnix）' }
}

# ---------- 4. 校验和 ----------
$files = Get-ChildItem $outDir -File | Where-Object { $_.Extension -in '.msi', '.deb', '.gz' }
$lines = foreach ($f in $files) {
    '{0}  {1}' -f (Get-FileHash $f.FullName -Algorithm SHA256).Hash.ToLower(), $f.Name
}
$lines | Set-Content (Join-Path $outDir 'SHA256SUMS') -Encoding utf8
Write-Host '==> SHA256SUMS'
$lines | ForEach-Object { Write-Host "    $_" }

if (-not $KeepStage) {
    Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host '==> 已清理 stage 中间目录（-KeepStage 可保留）'
}

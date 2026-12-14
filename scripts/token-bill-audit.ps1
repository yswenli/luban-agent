<#
.SYNOPSIS
    汇总 LLM 审计日志（llm-audit-*.jsonl），按 purpose 统计 Token 用量与折算成本。

.DESCRIPTION
    逐行读取审计 JSONL，累计 input/cached/output/reasoning，统计 usageEstimated=true 的请求数，
    并按 purpose 分组输出。缺失字段按 0 处理；purpose 缺失或为空时归入 turn；空白行与无法解析的行跳过。

    默认跳过两类行，避免 A/B 对比失真：finish 以 error: 开头的失败请求，以及 usageEstimated=true
    的估算行（失败请求的 input 是估算值，改动前的基线里没有这类行）。它们不进入 input/cached/output/
    reasoning/Requests/成本，只记在 SkippedEstimated / SkippedError 列。需要纳入时加 -IncludeEstimated
    或 -IncludeErrors。

    折算成本口径与 LubanAgentWebHost/web/src/lib/tokenCost.ts 一致：
        max(0, input - cached) + cached * 0.1 + output * 4
    其中 input 已含 cached，output 已含 reasoning，不另加 reasoning。结果只是按输入单价折算的等效 Token 量，
    不等于供应商账单。

    脚本只读，不写任何文件。

.PARAMETER Path
    审计文件路径，支持通配符，也可传目录（等价于该目录下的 llm-audit-*.jsonl）。
    相对路径先按当前目录解析，未命中再按仓库根目录（脚本所在目录的上一级）解析。
    默认：LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl

.PARAMETER IncludeEstimated
    把 usageEstimated=true 的估算行也计入合计与成本（默认跳过）。

.PARAMETER IncludeErrors
    把 finish 以 error: 开头的失败行也计入合计与成本（默认跳过）。

.EXAMPLE
    pwsh scripts/token-bill-audit.ps1

.EXAMPLE
    pwsh scripts/token-bill-audit.ps1 -Path "LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-20261210.jsonl"

.EXAMPLE
    pwsh scripts/token-bill-audit.ps1 -IncludeEstimated -IncludeErrors
#>
#Requires -Version 7.0
[CmdletBinding()]
param(
    [string]$Path = 'LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl',
    [switch]$IncludeEstimated,
    [switch]$IncludeErrors
)

$ErrorActionPreference = 'Stop'

# 与 tokenCost.ts 保持同一口径
$CACHE_READ_RATE = 0.1
$OUTPUT_RATE = 4.0

$repoRoot = Split-Path -Parent $PSScriptRoot
$defaultPurpose = 'turn'

function Get-AuditFiles {
    param(
        [string]$Pattern,
        [string]$RepoRoot
    )

    $candidates = if ([System.IO.Path]::IsPathRooted($Pattern)) {
        @($Pattern)
    }
    else {
        @(
            (Join-Path (Get-Location).ProviderPath $Pattern)
            (Join-Path $RepoRoot $Pattern)
        )
    }

    foreach ($candidate in $candidates) {
        $expanded = if (Test-Path -LiteralPath $candidate -PathType Container) {
            Join-Path $candidate 'llm-audit-*.jsonl'
        }
        else {
            $candidate
        }

        $files = @(Get-ChildItem -Path $expanded -File -ErrorAction SilentlyContinue)
        if ($files.Count -gt 0) {
            return @($files | Sort-Object FullName -Unique)
        }
    }

    return @()
}

function ConvertTo-TokenCount {
    param($Value)

    if ($null -eq $Value) { return [double]0 }

    $parsed = [double]0
    if ([double]::TryParse([string]$Value, [System.Globalization.NumberStyles]::Float,
            [System.Globalization.CultureInfo]::InvariantCulture, [ref]$parsed)) {
        return $parsed
    }

    return [double]0
}

function New-Bucket {
    return [pscustomobject]@{
        Requests         = 0
        Input            = [double]0
        Cached           = [double]0
        Output           = [double]0
        Reasoning        = [double]0
        Estimated        = 0
        SkippedEstimated = 0
        SkippedError     = 0
    }
}

function Add-ToBucket {
    param(
        [pscustomobject]$Bucket,
        $Record,
        [bool]$IsEstimated,
        [bool]$IsError
    )

    # 估算行与失败行默认不计入合计/成本：它们的 input 是推断值，混进来会让 A/B 不可比
    if (($IsError -and -not $IncludeErrors) -or ($IsEstimated -and -not $IncludeEstimated)) {
        if ($IsEstimated) { $Bucket.SkippedEstimated++ }
        if ($IsError) { $Bucket.SkippedError++ }
        return
    }

    $Bucket.Requests++
    $Bucket.Input += ConvertTo-TokenCount $Record.input
    $Bucket.Cached += ConvertTo-TokenCount $Record.cached
    $Bucket.Output += ConvertTo-TokenCount $Record.output
    $Bucket.Reasoning += ConvertTo-TokenCount $Record.reasoning
    if ($IsEstimated) {
        $Bucket.Estimated++
    }
}

function Get-EffectiveCost {
    param(
        [double]$InputTokens,
        [double]$CachedTokens,
        [double]$OutputTokens
    )

    return [Math]::Max(0.0, $InputTokens - $CachedTokens) + $CachedTokens * $CACHE_READ_RATE + $OutputTokens * $OUTPUT_RATE
}

function New-ReportRow {
    param(
        [string]$Label,
        [pscustomobject]$Bucket,
        [string]$LabelName = 'Scope'
    )

    $row = [ordered]@{}
    $row[$LabelName] = $Label
    $row['Requests'] = $Bucket.Requests
    $row['Input'] = $Bucket.Input.ToString('N0', [System.Globalization.CultureInfo]::InvariantCulture)
    $row['Cached'] = $Bucket.Cached.ToString('N0', [System.Globalization.CultureInfo]::InvariantCulture)
    $row['Output'] = $Bucket.Output.ToString('N0', [System.Globalization.CultureInfo]::InvariantCulture)
    $row['Reasoning'] = $Bucket.Reasoning.ToString('N0', [System.Globalization.CultureInfo]::InvariantCulture)
    $row['EstReqs'] = $Bucket.Estimated
    $row['SkippedEstimated'] = $Bucket.SkippedEstimated
    $row['SkippedError'] = $Bucket.SkippedError
    $row['Cost'] = (Get-EffectiveCost $Bucket.Input $Bucket.Cached $Bucket.Output).ToString(
        'N1', [System.Globalization.CultureInfo]::InvariantCulture)

    return [pscustomobject]$row
}

$files = @(Get-AuditFiles -Pattern $Path -RepoRoot $repoRoot)
if ($files.Count -eq 0) {
    Write-Error "未找到审计文件：$Path（相对路径会先按当前目录、再按仓库根目录 $repoRoot 解析）"
    return
}

$total = New-Bucket
$byPurpose = [ordered]@{}
$skippedLines = 0
$recordCount = 0

foreach ($file in $files) {
    foreach ($line in [System.IO.File]::ReadLines($file.FullName)) {
        if ([string]::IsNullOrWhiteSpace($line)) { continue }

        try {
            $record = $line | ConvertFrom-Json
        }
        catch {
            $skippedLines++
            continue
        }

        if ($record -isnot [pscustomobject]) {
            $skippedLines++
            continue
        }

        $purpose = $defaultPurpose
        if ($record.PSObject.Properties['purpose'] -and
            -not [string]::IsNullOrWhiteSpace([string]$record.purpose)) {
            $purpose = ([string]$record.purpose).Trim()
        }

        if (-not $byPurpose.Contains($purpose)) {
            $byPurpose[$purpose] = New-Bucket
        }

        $isEstimated = $record.usageEstimated -eq $true
        $finish = if ($record.PSObject.Properties['finish'] -and $null -ne $record.finish) {
            [string]$record.finish
        }
        else {
            ''
        }
        $isError = $finish.StartsWith('error:', [System.StringComparison]::OrdinalIgnoreCase)

        Add-ToBucket -Bucket $total -Record $record -IsEstimated $isEstimated -IsError $isError
        Add-ToBucket -Bucket $byPurpose[$purpose] -Record $record -IsEstimated $isEstimated -IsError $isError
        $recordCount++
    }
}

Write-Host ("审计文件：{0} 个；有效记录：{1} 条" -f $files.Count, $recordCount)
foreach ($file in $files) {
    Write-Host ("  - {0}" -f $file.FullName)
}
if ($skippedLines -gt 0) {
    Write-Host ("  跳过无法解析的行：{0} 条" -f $skippedLines) -ForegroundColor Yellow
}

Write-Host ''
Write-Host '总计' -ForegroundColor Cyan
New-ReportRow -Label 'TOTAL' -Bucket $total | Format-Table -AutoSize

Write-Host '按 purpose 分组（默认 turn，按成本降序）' -ForegroundColor Cyan
$groupRows = foreach ($purpose in $byPurpose.Keys) {
    $bucket = $byPurpose[$purpose]
    [pscustomobject]@{
        Row  = New-ReportRow -Label $purpose -Bucket $bucket -LabelName 'Purpose'
        Cost = Get-EffectiveCost $bucket.Input $bucket.Cached $bucket.Output
    }
}

$groupRows |
    Sort-Object -Property Cost -Descending |
    ForEach-Object { $_.Row } |
    Format-Table -AutoSize

Write-Host '成本公式：max(0, input - cached) + cached * 0.1 + output * 4（等效输入 Token，估算值，非供应商账单）' -ForegroundColor DarkGray
Write-Host ('口径：默认跳过 finish=error:* 与 usageEstimated=true 的行（只计入 SkippedEstimated / SkippedError）；' +
    '当前 -IncludeEstimated={0} -IncludeErrors={1}。EstReqs 是计入合计的估算行数。' -f
    [bool]$IncludeEstimated, [bool]$IncludeErrors) -ForegroundColor DarkGray
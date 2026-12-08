# 汇总 LLM 调用审计（logs/llm-audit-YYYYMMDD.jsonl），按会话看 token 与缓存命中
# 用法：
#   pwsh tools/token-audit-summary.ps1
#   pwsh tools/token-audit-summary.ps1 -Path D:\...\bin\Debug\net10.0\logs -Top 30
#   pwsh tools/token-audit-summary.ps1 -Session 3d0f... -Detail
param(
    [string]$Path = (Join-Path $PSScriptRoot '..\LubanAgentWebHost\bin\Debug\net10.0\logs'),
    [string]$Session,
    [int]$Top = 20,
    [switch]$Detail
)

$ErrorActionPreference = 'Stop'

# 求和时容忍旧日志缺字段（toolsChars 是后加的，历史 jsonl 里没有）
function Get-SumField {
    param($Items, [string]$Name)
    $sum = 0
    foreach ($item in $Items) {
        $value = $item.$Name
        if ($null -ne $value) { $sum += [int64]$value }
    }
    $sum
}

if (-not (Test-Path -LiteralPath $Path)) {
    Write-Host "未找到审计目录：$Path" -ForegroundColor Yellow
    Write-Host "用 -Path 指定 WebHost 的 logs 目录（相对应用基目录，通常在 bin\Debug\net10.0\logs）。"
    return
}

$files = Get-ChildItem -LiteralPath $Path -Filter 'llm-audit-*.jsonl' -File | Sort-Object Name
if ($files.Count -eq 0) {
    Write-Host "目录里没有 llm-audit-*.jsonl：$Path" -ForegroundColor Yellow
    return
}

$rows = foreach ($file in $files) {
    foreach ($line in [System.IO.File]::ReadAllLines($file.FullName)) {
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        try { $line | ConvertFrom-Json } catch { continue }
    }
}

$rows = @($rows | Where-Object { $null -ne $_ })
if ($Session) { $rows = @($rows | Where-Object { $_.session -eq $Session }) }
if ($rows.Count -eq 0) {
    Write-Host '没有匹配的记录。' -ForegroundColor Yellow
    return
}

$summary = $rows | Group-Object { if ($_.session) { $_.session } else { '(无会话)' } } | ForEach-Object {
    $items = @($_.Group)
    $input = ($items | Measure-Object -Property input -Sum).Sum
    $cached = ($items | Measure-Object -Property cached -Sum).Sum
    $output = ($items | Measure-Object -Property output -Sum).Sum
    $reasoning = ($items | Measure-Object -Property reasoning -Sum).Sum
    $total = ($items | Measure-Object -Property total -Sum).Sum
    $prefixSwitches = (@($items | Group-Object prefix).Count) - 1
    $toolSets = @($items | Group-Object toolsHash).Count

    [pscustomobject]@{
        会话        = $_.Name
        调用次数    = $items.Count
        输入        = $input
        命中缓存    = $cached
        '命中率%'   = if ($input -gt 0) { [math]::Round(100 * $cached / $input, 1) } else { $null }
        输出        = $output
        思考        = $reasoning
        合计        = $total
        工具数      = ($items | Select-Object -Last 1).tools
        工具字符    = Get-SumField $items 'toolsChars'
        系统提示    = ($items | Measure-Object -Property systemChars -Sum).Sum
        工具结果    = ($items | Measure-Object -Property toolResultChars -Sum).Sum
        前缀切换    = $prefixSwitches
        工具集变更  = $toolSets - 1
    }
}

$overall = [pscustomobject]@{
    会话       = "（合计 $($rows.Count) 次调用）"
    调用次数   = $rows.Count
    输入       = ($rows | Measure-Object -Property input -Sum).Sum
    命中缓存   = ($rows | Measure-Object -Property cached -Sum).Sum
    '命中率%'  = if (($rows | Measure-Object -Property input -Sum).Sum -gt 0) {
        [math]::Round(100 * ($rows | Measure-Object -Property cached -Sum).Sum / ($rows | Measure-Object -Property input -Sum).Sum, 1)
    } else { $null }
    输出       = ($rows | Measure-Object -Property output -Sum).Sum
    思考       = ($rows | Measure-Object -Property reasoning -Sum).Sum
    合计       = ($rows | Measure-Object -Property total -Sum).Sum
    工具数     = $null
    工具字符   = Get-SumField $rows 'toolsChars'
    系统提示   = ($rows | Measure-Object -Property systemChars -Sum).Sum
    工具结果   = ($rows | Measure-Object -Property toolResultChars -Sum).Sum
    前缀切换   = $null
    工具集变更 = $null
}

$summary |
    Sort-Object { $_.合计 } -Descending |
    Select-Object -First $Top |
    Format-Table -AutoSize

$overall | Format-Table -AutoSize

if ($Detail) {
    $rows |
        Select-Object @{n='时间';e={ ([datetime]$_.ts).ToString('MM-dd HH:mm:ss') }}, session, seq, model, stream,
            input, output, cached, reasoning, total, tools, toolsChars, systemChars, historyChars, toolResultChars, prefix, ms, finish |
        Format-Table -AutoSize
}

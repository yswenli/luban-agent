<#
.SYNOPSIS
    按会话（session）汇总 LLM 审计 JSONL（llm-audit-*.jsonl），输出基线画像、seq 增长曲线与 A/B 对比；
    可选聚合回合 token 观测（turn-token-audit-*.jsonl）与只读会话 DB（实际工具调用分布）。

.DESCRIPTION
    与 scripts/token-bill-audit.ps1 分工：
      - token-bill-audit.ps1：总计 + 按 purpose 的 token/成本汇总（已存在，复用其口径）。
      - 本脚本：按 session 分组，给累计/末次上下文、缓存命中、工具 schema 画像、字符画像、
        前缀复用、seq 曲线，并支持两批审计目录 A/B 对照（同题优化前后）。

    可选增强（默认关闭，保持纯 JSONL 零依赖）：
      - -TurnTokens：额外聚合 turn-token-audit-*.jsonl（回合 token 只读观测）：请求/工具峰值、
        回合输入/输出/累计 token、作用域缺口（scope-gap）与末轮 finish。
      - -IncludeDb：在 -Session 过滤下，用只读 URI 打开 ~/.luban-agent/luban-ai-agent.db，
        补 ai_session 元数据、逐消息 token 与【模型实际发起】的工具调用名分布（来自 tool_calls，
        区别于 llm-audit.toolNames 的 schema 列表）；依赖 py/python，失败只告警不影响主报告。

    重要口径（避免误读）：
      1. 审计行的 tools / toolNames 是“本次请求携带的工具定义（schema）数量与名称”，
         经 DeferredTools 延迟加载后每请求可能不同；它【不是】模型实际发起的工具调用次数。
         实际工具调用次数 / TodoWrite 占比需从会话 DB（~/.luban-agent/luban-ai-agent.db，-IncludeDb）
         或 /session/usageBreakdown 聚合，本脚本不臆造。
      2. input 已含 cached；缓存命中率 = cached / input。
      3. 默认跳过 finish=error:* 与 usageEstimated=true 的行（与 token-bill-audit 一致），
         避免失败/估算行污染 A/B；需要时加 -IncludeEstimated / -IncludeErrors。
      4. 脚本只读，不写审计目录；仅在显式 -OutMarkdown 时把报告写到指定文件。
         -IncludeDb 仅以 mode=ro 打开 DB，绝不写库；临时 Python 脚本用后即删。

.PARAMETER Path
    审计文件 / 目录 / 通配符（可传多个，数组）；相对路径先按当前目录、再按仓库根（脚本上级目录）解析。
    默认同时扫描 WebHost 构建输出 logs 与用户级数据根 ~/.luban-agent/logs（WebHost 运行时审计实际落点）。

.PARAMETER Session
    只统计 session 字段匹配该通配符的记录（如 ses_d764*）；空表示全部会话。
    -IncludeDb 时该参数必填（DB 按会话精确/通配查询，避免全库扫描）。

.PARAMETER TurnOnly
    只保留 purpose 缺省为 turn 的回合请求（剔除 compaction/title 等辅助调用）。

.PARAMETER Compare
    第二批审计路径（文件/目录/通配符），与 -Path 主批做 Total 级 A/B 对照。

.PARAMETER OutMarkdown
    把 Markdown 报告额外写入该路径（默认只输出到控制台）。

.PARAMETER IncludeEstimated
    计入 usageEstimated=true 的估算行。

.PARAMETER IncludeErrors
    计入 finish 以 error: 开头的失败行。

.PARAMETER TurnTokens
    启用回合 token 观测（turn-token-audit-*.jsonl）聚合段。

.PARAMETER TurnTokenPath
    turn-token 审计文件 / 目录 / 通配符（可传多个）；缺省时从 -Path 各路径所在目录推导，
    并追加 WebHost bin logs 与 ~/.luban-agent/logs 两个默认目录。

.PARAMETER IncludeDb
    启用只读 DB 聚合（会话元数据 + 实际工具调用分布）；依赖 py/python，默认关闭。

.PARAMETER DbPath
    会话 DB 路径，默认 ~/.luban-agent/luban-ai-agent.db；仅在 -IncludeDb 时使用。

.EXAMPLE
    pwsh scripts/token-audit-session.ps1
    pwsh scripts/token-audit-session.ps1 -Path LubanAgent.Tests/bin/Debug/net10.0/logs -IncludeEstimated
    pwsh scripts/token-audit-session.ps1 -Path before/logs -Compare after/logs -OutMarkdown report.md
    pwsh scripts/token-audit-session.ps1 -Session b5747* -TurnTokens -IncludeDb -OutMarkdown artifacts/baseline/T01-b5747.md
#>
#Requires -Version 7.0
[CmdletBinding()]
param(
    [string[]]$Path = @(
        'LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl',
        (Join-Path $HOME '.luban-agent/logs/llm-audit-*.jsonl')
    ),
    [string]$Session,
    [switch]$TurnOnly,
    [string]$Compare,
    [string]$OutMarkdown,
    [switch]$IncludeEstimated,
    [switch]$IncludeErrors,
    [switch]$TurnTokens,
    [string[]]$TurnTokenPath,
    [switch]$IncludeDb,
    [string]$DbPath = (Join-Path $HOME '.luban-agent/luban-ai-agent.db')
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$CACHE_READ_RATE = 0.1
$OUTPUT_RATE = 4.0

function Resolve-AuditFiles {
    param(
        [string]$Pattern,
        [string]$RepoRoot,
        [string]$FilePrefix = 'llm-audit'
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
            Join-Path $candidate "$FilePrefix-*.jsonl"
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

function Get-EffectiveCost {
    param([double]$InputTokens, [double]$CachedTokens, [double]$OutputTokens)
    return [Math]::Max(0.0, $InputTokens - $CachedTokens) + $CachedTokens * $CACHE_READ_RATE + $OutputTokens * $OUTPUT_RATE
}

function Get-JsonProp {
    param($Obj, [string]$Name, $Default = $null)
    if ($null -ne $Obj -and $Obj.PSObject.Properties[$Name] -and $null -ne $Obj.$Name) {
        return $Obj.$Name
    }
    return $Default
}

function Add-Count {
    param($Hashtable, [string]$Key)
    if (-not [string]::IsNullOrEmpty($Key)) {
        $Hashtable[$Key] = [int]$Hashtable[$Key] + 1
    }
}

function New-SessionBucket {
    return [pscustomobject]@{
        Session        = ''
        Requests       = 0
        Input          = [double]0
        Cached         = [double]0
        Output         = [double]0
        Reasoning      = [double]0
        ToolsSchemaSum = [double]0
        ToolsCharsSum  = [double]0
        SysChars       = [double]0
        InstrChars     = [double]0
        HistChars      = [double]0
        ToolResultChars = [double]0
        Spilled        = 0
        LastSeq        = -1
        LastInput      = [double]0
        FirstTs        = $null
        LastTs         = $null
        PrefixCounts   = @{}
        ModelNonEmpty  = 0
        ModelValues    = @{}
        SeqRows        = [System.Collections.Generic.List[object]]::new()
    }
}

function Get-AuditSummary {
    param(
        [string[]]$Pattern,
        [string]$RepoRoot,
        [string]$SessionFilter,
        [bool]$TurnOnlySwitch,
        [bool]$IncludeEstimatedSwitch,
        [bool]$IncludeErrorsSwitch
    )

    $files = @()
    foreach ($p in @($Pattern)) {
        $files += Resolve-AuditFiles -Pattern $p -RepoRoot $RepoRoot
    }
    $files = @($files | Sort-Object FullName -Unique)
    $result = [ordered]@{
        Files           = $files
        RecordCount     = 0
        SkippedBadJson  = 0
        SkippedEstimated = 0
        SkippedError    = 0
        SkippedSession  = 0
        SkippedPurpose  = 0
        ModelTotal      = 0
        ModelNonEmpty   = 0
        ModelValues     = @{}
        Sessions        = [ordered]@{}
        Total           = New-SessionBucket
    }
    if ($files.Count -eq 0) { return $result }

    foreach ($file in $files) {
        foreach ($line in [System.IO.File]::ReadLines($file.FullName)) {
            if ([string]::IsNullOrWhiteSpace($line)) { continue }
            try { $r = $line | ConvertFrom-Json } catch { $result.SkippedBadJson++; continue }
            if ($r -isnot [pscustomobject]) { $result.SkippedBadJson++; continue }
            $result.RecordCount++

            $sid = if ($r.PSObject.Properties['session'] -and $null -ne $r.session -and -not [string]::IsNullOrWhiteSpace([string]$r.session)) {
                [string]$r.session
            }
            else { '(null)' }

            if ($SessionFilter -and ($sid -notlike $SessionFilter)) { $result.SkippedSession++; continue }

            $purpose = if ($r.PSObject.Properties['purpose'] -and -not [string]::IsNullOrWhiteSpace([string]$r.purpose)) { [string]$r.purpose } else { 'turn' }
            if ($TurnOnlySwitch -and $purpose -ne 'turn') { $result.SkippedPurpose++; continue }

            $isEstimated = $r.usageEstimated -eq $true
            $finish = if ($r.PSObject.Properties['finish'] -and $null -ne $r.finish) { [string]$r.finish } else { '' }
            $isError = $finish.StartsWith('error:', [System.StringComparison]::OrdinalIgnoreCase)
            if ($isEstimated -and -not $IncludeEstimatedSwitch) { $result.SkippedEstimated++; continue }
            if ($isError -and -not $IncludeErrorsSwitch) { $result.SkippedError++; continue }

            if (-not $result.Sessions.Contains($sid)) {
                $b = New-SessionBucket
                $b.Session = $sid
                $result.Sessions[$sid] = $b
            }
            $b = $result.Sessions[$sid]
            $t = $result.Total

            $input = ConvertTo-TokenCount $r.input
            $cached = ConvertTo-TokenCount $r.cached
            $output = ConvertTo-TokenCount $r.output
            $reasoning = ConvertTo-TokenCount $r.reasoning
            $tools = ConvertTo-TokenCount $r.tools
            $toolsChars = ConvertTo-TokenCount $r.toolsChars
            $sys = ConvertTo-TokenCount $r.systemChars
            $instr = ConvertTo-TokenCount $r.instructionsChars
            $hist = ConvertTo-TokenCount $r.historyChars
            $trc = ConvertTo-TokenCount $r.toolResultChars

            $model = if ($r.PSObject.Properties['model'] -and $null -ne $r.model -and -not [string]::IsNullOrWhiteSpace([string]$r.model)) { [string]$r.model } else { '' }
            $result.ModelTotal++
            if ($model) {
                $result.ModelNonEmpty++
                $result.ModelValues[$model] = [int]$result.ModelValues[$model] + 1
                $b.ModelNonEmpty++
                $b.ModelValues[$model] = [int]$b.ModelValues[$model] + 1
            }

            foreach ($bucket in @($b, $t)) {
                $bucket.Requests++
                $bucket.Input += $input
                $bucket.Cached += $cached
                $bucket.Output += $output
                $bucket.Reasoning += $reasoning
                $bucket.ToolsSchemaSum += $tools
                $bucket.ToolsCharsSum += $toolsChars
                $bucket.SysChars += $sys
                $bucket.InstrChars += $instr
                $bucket.HistChars += $hist
                $bucket.ToolResultChars += $trc
                if ($r.spilled -is [int] -or $r.spilled -is [long]) { $bucket.Spilled += [int]$r.spilled }
                $ts = if ($r.PSObject.Properties['ts'] -and $r.ts) { [string]$r.ts } else { $null }
                if ($ts) {
                    if (-not $bucket.FirstTs -or $ts -lt $bucket.FirstTs) { $bucket.FirstTs = $ts }
                    if (-not $bucket.LastTs -or $ts -gt $bucket.LastTs) { $bucket.LastTs = $ts }
                }
                $seq = if ($r.PSObject.Properties['seq'] -and $null -ne $r.seq) { [int]$r.seq } else { -1 }
                if ($seq -ge $bucket.LastSeq) { $bucket.LastSeq = $seq; $bucket.LastInput = $input }
                $prefix = if ($r.PSObject.Properties['prefix'] -and $r.prefix) { [string]$r.prefix } else { '' }
                if ($prefix) { $bucket.PrefixCounts[$prefix] = [int]$bucket.PrefixCounts[$prefix] + 1 }
            }

            $b.SeqRows.Add([pscustomobject]@{
                Seq = if ($r.PSObject.Properties['seq']) { $r.seq } else { '' }
                Ts = if ($r.PSObject.Properties['ts'] -and $r.ts) { ([string]$r.ts).Substring(0, [Math]::Min(19, ([string]$r.ts).Length)) } else { '' }
                Purpose = $purpose
                Input = $input
                Cached = $cached
                Output = $output
                ToolsSchema = $tools
                ToolsChars = $toolsChars
                Finish = $finish
            }) | Out-Null
        }
    }

    foreach ($sid in @($result.Sessions.Keys)) {
        $result.Sessions[$sid].SeqRows = @($result.Sessions[$sid].SeqRows | Sort-Object { [int]($_.Seq -as [int]) })
    }
    return $result
}

function Format-N0 { param([double]$v) $v.ToString('N0', [System.Globalization.CultureInfo]::InvariantCulture) }
function Format-N1 { param([double]$v) $v.ToString('N1', [System.Globalization.CultureInfo]::InvariantCulture) }
function Format-Pct { param([double]$part, [double]$whole) if ($whole -le 0) { '—' } else { ('{0:N1}%' -f ($part * 100.0 / $whole)) } }
function Escape-Md { param([string]$s) if ($null -eq $s) { return '' } return ($s -replace '\|', '\|') }

function Build-SessionTable {
    param($Summary)
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add('| Session | Reqs | Input | Cached | Hit% | NonCached | Output | Reason | LastInput | ToolsSchema(avg) | ToolsChars | SysChars | InstrChars | HistChars | ToolResultChars | Spilled | PrefixReuse |')
    $lines.Add('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
    foreach ($sid in @($Summary.Sessions.Keys)) {
        $b = $Summary.Sessions[$sid]
        $avgTools = if ($b.Requests -gt 0) { $b.ToolsSchemaSum / $b.Requests } else { 0 }
        $prefixReuse = ($b.PrefixCounts.Values | Measure-Object -Sum).Sum - $b.PrefixCounts.Count
        $lines.Add(('| {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8} | {9:N1} | {10} | {11} | {12} | {13} | {14} | {15} | {16} |' -f `
            (Escape-Md $sid), $b.Requests, (Format-N0 $b.Input), (Format-N0 $b.Cached), (Format-Pct $b.Cached $b.Input),
            (Format-N0 ($b.Input - $b.Cached)), (Format-N0 $b.Output), (Format-N0 $b.Reasoning), (Format-N0 $b.LastInput),
            $avgTools, (Format-N0 $b.ToolsCharsSum), (Format-N0 $b.SysChars), (Format-N0 $b.InstrChars),
            (Format-N0 $b.HistChars), (Format-N0 $b.ToolResultChars), $b.Spilled, $prefixReuse))
    }
    return ($lines -join "`n")
}

function Build-ModelSection {
    param($Summary)
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add('#### 模型记录（llm-audit.model）')
    foreach ($sid in @($Summary.Sessions.Keys)) {
        $b = $Summary.Sessions[$sid]
        if ($b.ModelNonEmpty -gt 0) {
            $vals = (($b.ModelValues.Keys | Sort-Object) | ForEach-Object { "$_=$($b.ModelValues[$_])" }) -join ', '
            $lines.Add(("- ``{0}``：{1}/{2} 条请求记录模型；{3}" -f (Escape-Md $sid), $b.ModelNonEmpty, $b.Requests, (Escape-Md $vals)))
        }
        else {
            $lines.Add(("- ``{0}``：⚠ {1}/{2} 条请求 model 字段全空（审计未记录实际模型）；跨构建 A/B 需在采集 SOP 记录模型/档位，或后续在 LlmCallAuditChatClient 补写。" -f `
                (Escape-Md $sid), $b.ModelNonEmpty, $b.Requests))
        }
    }
    return ($lines -join "`n")
}

function Build-SeqCurve {
    param($Summary, [string]$OnlySession)
    $lines = [System.Collections.Generic.List[string]]::new()
    $sids = if ($OnlySession) {
        @($Summary.Sessions.Keys | Where-Object { $_ -like $OnlySession })
    } else { @($Summary.Sessions.Keys) }
    foreach ($sid in $sids) {
        if (-not $Summary.Sessions.Contains($sid)) { continue }
        $b = $Summary.Sessions[$sid]
        $lines.Add("")
        $lines.Add("#### seq 曲线：``$sid``（$($b.SeqRows.Count) 条请求）")
        $lines.Add('| seq | ts | purpose | input | cached | output | ToolsSchema | ToolsChars | finish |')
        $lines.Add('|---:|---|---|---:|---:|---:|---:|---:|---|')
        foreach ($row in $b.SeqRows) {
            $lines.Add(('| {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8} |' -f `
                $row.Seq, $row.Ts, $row.Purpose, (Format-N0 $row.Input), (Format-N0 $row.Cached),
                (Format-N0 $row.Output), $row.ToolsSchema, (Format-N0 $row.ToolsChars), (Escape-Md $row.Finish)))
        }
    }
    return ($lines -join "`n")
}

function Build-CompareTable {
    param($Base, $Cmp)
    $b = $Base.Total; $c = $Cmp.Total
    $rows = @(
        @{ Name = 'Requests';        B = $b.Requests;        C = $c.Requests;        Fmt = { param($v) "$v" } },
        @{ Name = 'Input(累计)';      B = $b.Input;           C = $c.Input;           Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'Cached';           B = $b.Cached;          C = $c.Cached;          Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'CacheHit%';        B = ($b.Cached / [Math]::Max(1,$b.Input)); C = ($c.Cached / [Math]::Max(1,$c.Input)); Fmt = { param($v) '{0:N1}%' -f ($v*100) } },
        @{ Name = 'NonCached';        B = ($b.Input-$b.Cached); C = ($c.Input-$c.Cached); Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'Output';           B = $b.Output;          C = $c.Output;          Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'Reasoning';        B = $b.Reasoning;       C = $c.Reasoning;       Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'LastInput(末次)';  B = $b.LastInput;       C = $c.LastInput;       Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'ToolsSchemaSum';   B = $b.ToolsSchemaSum;  C = $c.ToolsSchemaSum;  Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'ToolsChars';       B = $b.ToolsCharsSum;   C = $c.ToolsCharsSum;   Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'ToolResultChars';  B = $b.ToolResultChars; C = $c.ToolResultChars; Fmt = { param($v) Format-N0 $v } },
        @{ Name = 'Spilled';          B = $b.Spilled;         C = $c.Spilled;          Fmt = { param($v) "$v" } },
        @{ Name = 'Cost(等效)';        B = (Get-EffectiveCost $b.Input $b.Cached $b.Output); C = (Get-EffectiveCost $c.Input $c.Cached $c.Output); Fmt = { param($v) Format-N1 $v } }
    )
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add('| 指标 | Base | Compare | Δ | Δ% |')
    $lines.Add('|---|---:|---:|---:|---:|')
    foreach ($r in $rows) {
        $bv = & $r.Fmt $r.B; $cv = & $r.Fmt $r.C
        $delta = $r.C - $r.B
        $pct = if ($r.B -ne 0) { '{0:N1}%' -f ($delta * 100.0 / $r.B) } else { '—' }
        $deltaText = if ($r.Name -eq 'CacheHit%') { '{0:N1}pp' -f ($delta*100) } else { (& { param($v) Format-N1 $v } $delta) }
        $lines.Add(('| {0} | {1} | {2} | {3} | {4} |' -f $r.Name, $bv, $cv, $deltaText, $pct))
    }
    return ($lines -join "`n")
}

# ── 回合 token 观测（turn-token-audit，只读） ──

function New-TurnTokenBucket {
    return [pscustomobject]@{
        Session         = ''
        TurnRows        = 0
        GapRows         = 0
        ReqPeak         = 0
        ToolPeak        = 0
        InputSum        = 0
        OutputSum       = 0
        TotalSum        = 0
        LastReq         = 0
        TurnInputLast   = 0
        TurnOutputLast  = 0
        TurnTotalLast   = 0
        FirstTs         = $null
        LastTs          = $null
        LastFinish      = ''
        LastMs          = 0
        Rows            = [System.Collections.Generic.List[object]]::new()
    }
}

function Add-TurnTokenRecord {
    param($Bucket, $R)

    $event = [string](Get-JsonProp $R 'eventName' 'turn-request')
    $req = [int](ConvertTo-TokenCount (Get-JsonProp $R 'requests' 0))
    $tools = [int](ConvertTo-TokenCount (Get-JsonProp $R 'toolCalls' 0))
    $input = [long](ConvertTo-TokenCount (Get-JsonProp $R 'input' 0))
    $output = [long](ConvertTo-TokenCount (Get-JsonProp $R 'output' 0))
    $total = [long](ConvertTo-TokenCount (Get-JsonProp $R 'total' 0))
    $turnInput = [long](ConvertTo-TokenCount (Get-JsonProp $R 'turnInput' 0))
    $turnOutput = [long](ConvertTo-TokenCount (Get-JsonProp $R 'turnOutput' 0))
    $turnTotal = [long](ConvertTo-TokenCount (Get-JsonProp $R 'turnTotal' 0))
    $ms = [int](ConvertTo-TokenCount (Get-JsonProp $R 'ms' 0))
    $scope = [string](Get-JsonProp $R 'scope' '')

    $ts = Get-JsonProp $R 'ts' $null
    $tsText = if ($ts) { ([string]$ts).Substring(0, [Math]::Min(19, ([string]$ts).Length)) } else { '' }
    if ($tsText) {
        if (-not $Bucket.FirstTs) { $Bucket.FirstTs = $tsText }
        $Bucket.LastTs = $tsText
    }

    if ($event -eq 'scope-gap') {
        $Bucket.GapRows++
        $Bucket.Rows.Add([pscustomobject]@{
            Ts = $tsText; Event = 'scope-gap'; Req = $null; Tools = $null
            Input = $null; Output = $null; TurnInput = $null; TurnOutput = $null; TurnTotal = $null
            Scope = 'missing'; Finish = [string](Get-JsonProp $R 'reason' '')
        }) | Out-Null
        return
    }

    $Bucket.TurnRows++
    if ($req -gt $Bucket.ReqPeak) { $Bucket.ReqPeak = $req }
    if ($tools -gt $Bucket.ToolPeak) { $Bucket.ToolPeak = $tools }

    # 回合累计口径：同一回合内取增量（末行即回合总量）；requests 回到 1 视为新回合，重新累计
    if ($req -le $Bucket.LastReq) {
        $deltaIn = $turnInput
        $deltaOut = $turnOutput
        $deltaTotal = $turnTotal
    }
    else {
        $deltaIn = $turnInput - $Bucket.TurnInputLast
        $deltaOut = $turnOutput - $Bucket.TurnOutputLast
        $deltaTotal = $turnTotal - $Bucket.TurnTotalLast
        if ($deltaIn -lt 0) { $deltaIn = $turnInput }
        if ($deltaOut -lt 0) { $deltaOut = $turnOutput }
        if ($deltaTotal -lt 0) { $deltaTotal = $turnTotal }
    }
    $Bucket.InputSum += $deltaIn
    $Bucket.OutputSum += $deltaOut
    $Bucket.TotalSum += $deltaTotal
    $Bucket.LastReq = $req
    $Bucket.TurnInputLast = $turnInput
    $Bucket.TurnOutputLast = $turnOutput
    $Bucket.TurnTotalLast = $turnTotal
    $Bucket.LastMs = $ms
    $Bucket.LastFinish = [string](Get-JsonProp $R 'finish' '')

    $Bucket.Rows.Add([pscustomobject]@{
        Ts = $tsText; Event = 'turn-request'; Req = $req; Tools = $tools
        Input = $input; Output = $output; TurnInput = $turnInput; TurnOutput = $turnOutput; TurnTotal = $turnTotal
        Scope = $scope; Finish = $Bucket.LastFinish
    }) | Out-Null
}

function Get-TurnTokenSummary {
    param(
        [string[]]$Pattern,
        [string]$RepoRoot,
        [string]$SessionFilter
    )
    $files = @()
    foreach ($p in @($Pattern)) {
        $files += Resolve-AuditFiles -Pattern $p -RepoRoot $RepoRoot -FilePrefix 'turn-token-audit'
    }
    $files = @($files | Sort-Object FullName -Unique)
    $result = [ordered]@{
        Files          = $files
        RecordCount    = 0
        SkippedBadJson = 0
        SkippedSession = 0
        Sessions       = [ordered]@{}
        Total          = New-TurnTokenBucket
    }
    if ($files.Count -eq 0) { return $result }

    foreach ($file in $files) {
        foreach ($line in [System.IO.File]::ReadLines($file.FullName)) {
            if ([string]::IsNullOrWhiteSpace($line)) { continue }
            try { $r = $line | ConvertFrom-Json } catch { $result.SkippedBadJson++; continue }
            if ($r -isnot [pscustomobject]) { $result.SkippedBadJson++; continue }
            $result.RecordCount++

            $sid = if ($r.PSObject.Properties['session'] -and $null -ne $r.session -and -not [string]::IsNullOrWhiteSpace([string]$r.session)) {
                [string]$r.session
            }
            else { '(null)' }
            if ($SessionFilter -and ($sid -notlike $SessionFilter)) { $result.SkippedSession++; continue }

            if (-not $result.Sessions.Contains($sid)) {
                $b = New-TurnTokenBucket
                $b.Session = $sid
                $result.Sessions[$sid] = $b
            }
            Add-TurnTokenRecord -Bucket $result.Sessions[$sid] -R $r
        }
    }

    # 合计按会话总量相加，不按行流累计：多会话交错时行级 requests 会来回跳，
    # 用行流算增量会把同一条回合记录重复计入。
    $total = $result.Total
    foreach ($b in $result.Sessions.Values) {
        $total.TurnRows += $b.TurnRows
        $total.GapRows += $b.GapRows
        if ($b.ReqPeak -gt $total.ReqPeak) { $total.ReqPeak = $b.ReqPeak }
        if ($b.ToolPeak -gt $total.ToolPeak) { $total.ToolPeak = $b.ToolPeak }
        $total.InputSum += $b.InputSum
        $total.OutputSum += $b.OutputSum
        $total.TotalSum += $b.TotalSum
        if ($b.FirstTs -and (-not $total.FirstTs -or $b.FirstTs -lt $total.FirstTs)) { $total.FirstTs = $b.FirstTs }
        if ($b.LastTs -and (-not $total.LastTs -or $b.LastTs -ge $total.LastTs)) {
            $total.LastTs = $b.LastTs
            $total.LastFinish = $b.LastFinish
            $total.LastMs = $b.LastMs
        }
    }
    return $result
}

function Build-TurnTokenSection {
    param($Tt, [string]$OnlySession)
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add('## 回合 token 观测（turn-token-audit，只读）')
    $lines.Add('')
    if ($Tt.Files.Count -eq 0) {
        $lines.Add('> 未找到 turn-token-audit-*.jsonl（该会话/构建可能未启用审计，或审计目录不同）。')
        return ($lines -join "`n")
    }
    if ($Tt.Sessions.Count -eq 0) {
        $lines.Add(("- 找到 {0} 个 turn-token 文件、{1} 条记录，但没有匹配 ``-Session`` 的记录（会话不匹配 {2} 条）。" -f `
            $Tt.Files.Count, $Tt.RecordCount, $Tt.SkippedSession))
        return ($lines -join "`n")
    }
    $lines.Add(("- 文件 {0} 个；有效记录 {1} 条；跳过坏 JSON {2}、会话不匹配 {3}。" -f `
        $Tt.Files.Count, $Tt.RecordCount, $Tt.SkippedBadJson, $Tt.SkippedSession))
    $lines.Add('')
    $lines.Add('### 按会话（回合累计，token 口径）')
    $lines.Add('')
    $lines.Add('| Session | 回合请求行 | scope-gap | 请求峰值 | 工具峰值 | 输入 | 输出 | 合计 | 末finish |')
    $lines.Add('|---|---:|---:|---:|---:|---:|---:|---:|---|')
    foreach ($sid in @($Tt.Sessions.Keys)) {
        $b = $Tt.Sessions[$sid]
        $lines.Add(('| {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8} |' -f `
            (Escape-Md $sid), $b.TurnRows, $b.GapRows, $b.ReqPeak, $b.ToolPeak,
            (Format-N0 $b.InputSum), (Format-N0 $b.OutputSum), (Format-N0 $b.TotalSum), (Escape-Md $b.LastFinish)))
    }
    $t = $Tt.Total
    $lines.Add(('| **合计** | {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} |' -f `
        $t.TurnRows, $t.GapRows, $t.ReqPeak, $t.ToolPeak,
        (Format-N0 $t.InputSum), (Format-N0 $t.OutputSum), (Format-N0 $t.TotalSum), (Escape-Md $t.LastFinish)))
    $lines.Add('')
    $lines.Add('> 说明：只记录不干预（不注入提醒、不裁剪工具、不提额）；回合累计来自供应商 usage，最后一行即回合总量；scope-gap 表示该次调用没有会话作用域。')

    $sids = if ($OnlySession) {
        @($Tt.Sessions.Keys | Where-Object { $_ -like $OnlySession })
    } else { @($Tt.Sessions.Keys) }
    if ($OnlySession -or $Tt.Sessions.Count -le 3) {
        foreach ($sid in $sids) {
            if (-not $Tt.Sessions.Contains($sid)) { continue }
            $b = $Tt.Sessions[$sid]
            $lines.Add('')
            $lines.Add("#### 回合逐请求曲线：``$sid``（$($b.Rows.Count) 条记录）")
            $lines.Add('| # | ts | event | req | tools | input | output | turnInput | turnOutput | turnTotal | scope | finish |')
            $lines.Add('|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|')
            $i = 0
            foreach ($row in $b.Rows) {
                $i++
                $lines.Add(('| {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8} | {9} | {10} | {11} |' -f `
                    $i, $row.Ts, $row.Event,
                    $(if ($null -ne $row.Req) { $row.Req } else { '—' }),
                    $(if ($null -ne $row.Tools) { $row.Tools } else { '—' }),
                    $(if ($null -ne $row.Input) { Format-N0 $row.Input } else { '—' }),
                    $(if ($null -ne $row.Output) { Format-N0 $row.Output } else { '—' }),
                    $(if ($null -ne $row.TurnInput) { Format-N0 $row.TurnInput } else { '—' }),
                    $(if ($null -ne $row.TurnOutput) { Format-N0 $row.TurnOutput } else { '—' }),
                    $(if ($null -ne $row.TurnTotal) { Format-N0 $row.TurnTotal } else { '—' }),
                    $row.Scope, (Escape-Md $row.Finish)))
            }
        }
    }
    else {
        $lines.Add('')
        $lines.Add('> 会话数 >3，默认不展开逐请求曲线；用 ``-Session <id 通配>`` 查看指定会话。')
    }
    return ($lines -join "`n")
}


# ── 只读 DB 聚合（-IncludeDb，py/python 只读 URI） ──

function Get-DbSessionSnapshot {
    param([string]$DbPath, [string]$SessionFilter)

    if ([string]::IsNullOrWhiteSpace($SessionFilter)) {
        return [pscustomobject]@{ Skipped = '-IncludeDb 需配合 -Session <id 通配>，避免全库扫描。'; Sessions = @() }
    }
    if (-not (Test-Path -LiteralPath $DbPath -PathType Leaf)) {
        return [pscustomobject]@{ Skipped = "DB 文件不存在：$DbPath"; Sessions = @() }
    }

    $pyExe = $null
    foreach ($c in @('py', 'python')) {
        $cmd = Get-Command $c -ErrorAction SilentlyContinue
        if ($cmd) { $pyExe = $cmd.Source; break }
    }
    if (-not $pyExe) {
        return [pscustomobject]@{ Skipped = '未找到 py/python，跳过 DB 聚合（主 JSONL 报告不受影响）。'; Sessions = @() }
    }

    $pyScript = @'
import sqlite3, json, sys
from collections import Counter

db_path, session_filter = sys.argv[1], sys.argv[2]
uri = "file:" + db_path.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(uri, uri=True)
con.row_factory = sqlite3.Row
cur = con.cursor()

like = ("%" in session_filter) or ("*" in session_filter) or ("?" in session_filter)
pat = session_filter.replace("*", "%").replace("?", "_")
if like:
    sessions = cur.execute(
        "select session_id,user_id,title,model_name,provider,message_count,total_tokens,"
        "workspace_id,create_time,update_time,reasoning_effort,context_tier,title_tokens,"
        "last_input_tokens,agent_id from ai_session where session_id like ? order by create_time",
        (pat,)).fetchall()
else:
    sessions = cur.execute(
        "select session_id,user_id,title,model_name,provider,message_count,total_tokens,"
        "workspace_id,create_time,update_time,reasoning_effort,context_tier,title_tokens,"
        "last_input_tokens,agent_id from ai_session where session_id = ? order by create_time",
        (session_filter,)).fetchall()

def walk_names(node, out):
    if isinstance(node, dict):
        if isinstance(node.get("name"), str) and ("function" in node or "arguments" in node or "id" in node):
            out.append(node["name"])
        fn = node.get("function")
        if isinstance(fn, dict) and isinstance(fn.get("name"), str):
            out.append(fn["name"])
        for v in node.values():
            walk_names(v, out)
    elif isinstance(node, list):
        for v in node:
            walk_names(v, out)

result = []
for s in sessions:
    sid = s["session_id"]
    msgs = cur.execute(
        "select role,status,input_tokens,cached_input_tokens,reasoning_tokens,output_tokens,"
        "request_count,duration_ms,is_compacted,create_time,tool_calls from ai_session_message "
        "where session_id=? order by create_time,id", (sid,)).fetchall()
    messages = []
    tool_names = []
    for m in msgs:
        tc = m["tool_calls"]
        if tc:
            try:
                walk_names(json.loads(tc), tool_names)
            except Exception:
                pass
        messages.append({
            "role": m["role"], "status": m["status"],
            "input": m["input_tokens"], "cached": m["cached_input_tokens"],
            "reasoning": m["reasoning_tokens"], "output": m["output_tokens"],
            "requestCount": m["request_count"], "durationMs": m["duration_ms"],
            "compacted": m["is_compacted"], "createTime": m["create_time"],
        })
    result.append({
        "session": {k: s[k] for k in s.keys()},
        "messages": messages,
        "toolCallsTotal": len(tool_names),
        "toolByName": dict(Counter(tool_names)),
    })

sys.stdout.reconfigure(encoding="utf-8")
print(json.dumps(result, ensure_ascii=False))
con.close()
'@

    $tmpPy = Join-Path $env:TEMP ("token-audit-db-{0}.py" -f $PID)
    try {
        [System.IO.File]::WriteAllText($tmpPy, $pyScript, [System.Text.UTF8Encoding]::new($false))
        $prevEnc = [Console]::OutputEncoding
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        try {
            $raw = & $pyExe $tmpPy $DbPath $SessionFilter
            $code = $LASTEXITCODE
        }
        finally {
            [Console]::OutputEncoding = $prevEnc
        }
        if ($code -ne 0 -or [string]::IsNullOrWhiteSpace(($raw -join "`n"))) {
            return [pscustomobject]@{ Skipped = "py 只读查询失败（exit=$code），跳过 DB 聚合。"; Sessions = @() }
        }
        $sessions = @(($raw -join "`n") | ConvertFrom-Json)
        return [pscustomobject]@{ Skipped = $null; Sessions = $sessions }
    }
    catch {
        return [pscustomobject]@{ Skipped = "DB 聚合异常：$($_.Exception.Message)"; Sessions = @() }
    }
    finally {
        Remove-Item -LiteralPath $tmpPy -Force -ErrorAction SilentlyContinue
    }
}

function Build-DbSection {
    param($Snap)
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add('## 会话 DB 只读聚合（-IncludeDb，实际工具调用）')
    $lines.Add('')
    if ($null -eq $Snap -or $Snap.Skipped) {
        $reason = if ($Snap -and $Snap.Skipped) { $Snap.Skipped } else { '未执行。' }
        $lines.Add("> $reason")
        return ($lines -join "`n")
    }
    if ($Snap.Sessions.Count -eq 0) {
        $lines.Add('> 未在 DB 中匹配到会话（检查 -Session 通配与 DB 路径）。')
        return ($lines -join "`n")
    }

    foreach ($s in $Snap.Sessions) {
        $meta = $s.session
        $lines.Add("### 会话 ``$($meta.session_id)``")
        $lines.Add('')
        $lines.Add('| 字段 | 值 |')
        $lines.Add('|---|---|')
        foreach ($k in @('title','user_id','workspace_id','model_name','provider','message_count','total_tokens','last_input_tokens','reasoning_effort','context_tier','create_time','update_time')) {
            $v = $meta.$k
            if ($null -eq $v -or "$v" -eq '') { $v = '—' }
            $lines.Add(("| {0} | {1} |" -f $k, (Escape-Md ([string]$v))))
        }
        $lines.Add('')
        $lines.Add('**逐消息 token（assistant 行为回合汇总）**')
        $lines.Add('')
        $lines.Add('| role | status | input | cached | reasoning | output | req | durationMs | compact | createTime |')
        $lines.Add('|---|---|---:|---:|---:|---:|---:|---:|---:|---|')
        foreach ($m in $s.messages) {
            $lines.Add(('| {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8} | {9} |' -f `
                $m.role, $(if ($m.status) { $m.status } else { '—' }),
                $(if ($null -ne $m.input) { Format-N0 $m.input } else { '—' }),
                $(if ($null -ne $m.cached) { Format-N0 $m.cached } else { '—' }),
                $(if ($null -ne $m.reasoning) { Format-N0 $m.reasoning } else { '—' }),
                $(if ($null -ne $m.output) { Format-N0 $m.output } else { '—' }),
                $(if ($null -ne $m.requestCount) { $m.requestCount } else { '—' }),
                $(if ($null -ne $m.durationMs) { $m.durationMs } else { '—' }),
                $(if ($null -ne $m.compacted) { $m.compacted } else { '—' }),
                (Escape-Md ([string]$m.createTime))))
        }
        $lines.Add('')
        $lines.Add(("**模型实际工具调用：{0} 次**（来自 ai_session_message.tool_calls，区别于 llm-audit.toolNames 的 schema 列表）" -f $s.toolCallsTotal))
        $lines.Add('')
        if ($s.toolByName -and $s.toolByName.PSObject.Properties.Count -gt 0) {
            $lines.Add('| 工具 | 次数 |')
            $lines.Add('|---|---:|')
            foreach ($p in $s.toolByName.PSObject.Properties | Sort-Object Value -Descending) {
                $lines.Add(("| {0} | {1} |" -f (Escape-Md $p.Name), $p.Value))
            }
        }
        else {
            $lines.Add('> 该会话无工具调用记录。')
        }
        $lines.Add('')
    }
    return ($lines -join "`n")
}

# ── 主流程 ──
$base = Get-AuditSummary -Pattern $Path -RepoRoot $repoRoot -SessionFilter $Session `
    -TurnOnlySwitch:$TurnOnly.IsPresent -IncludeEstimatedSwitch:$IncludeEstimated.IsPresent -IncludeErrorsSwitch:$IncludeErrors.IsPresent
if ($base.Files.Count -eq 0) {
    Write-Error "未找到审计文件：$($Path -join '; ')（相对路径先按当前目录、再按仓库根 $repoRoot 解析）"
    return
}

$md = [System.Collections.Generic.List[string]]::new()
$md.Add('# Token 审计基线报告（token-audit-session.ps1）')
$md.Add('')
$md.Add(("- 生成时间：{0}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')))
$md.Add(("- 主批路径：``{0}``；文件 {1} 个；有效记录 {2} 条" -f ($Path -join '; '), $base.Files.Count, $base.RecordCount))
$md.Add(("- 过滤：Session={0}；TurnOnly={1}；IncludeEstimated={2}；IncludeErrors={3}；TurnTokens={4}；IncludeDb={5}" -f `
    ($(if ($Session) { $Session } else { '全部' })), $TurnOnly.IsPresent, $IncludeEstimated.IsPresent, $IncludeErrors.IsPresent, $TurnTokens.IsPresent, $IncludeDb.IsPresent))
$md.Add(("- 跳过：坏 JSON {0}、估算 {1}、错误 {2}、会话不匹配 {3}、非 turn {4}" -f `
    $base.SkippedBadJson, $base.SkippedEstimated, $base.SkippedError, $base.SkippedSession, $base.SkippedPurpose))
$md.Add(("- 口径：input 含 cached；Hit%=cached/input；ToolsSchema 为携带的工具定义数（非实际调用次数）；成本=max(0,input-cached)+cached*0.1+output*4。"))
$md.Add('')
$md.Add('## 按会话汇总')
$md.Add('')
$md.Add((Build-SessionTable -Summary $base))
$md.Add('')
$md.Add((Build-ModelSection -Summary $base))

if ($Session -or $base.Sessions.Count -le 3) {
    $md.Add('')
    $md.Add('## seq 增长曲线')
    $md.Add((Build-SeqCurve -Summary $base -OnlySession $Session))
}
else {
    $md.Add('')
    $md.Add('> 会话数 >3，默认不展开 seq 曲线；用 ``-Session <id 通配>`` 查看指定会话。')
}

if ($Compare) {
    $cmp = Get-AuditSummary -Pattern $Compare -RepoRoot $repoRoot -SessionFilter $Session `
        -TurnOnlySwitch:$TurnOnly.IsPresent -IncludeEstimatedSwitch:$IncludeEstimated.IsPresent -IncludeErrorsSwitch:$IncludeErrors.IsPresent
    if ($cmp.Files.Count -eq 0) {
        Write-Warning "Compare 路径未找到审计文件：$Compare（仅输出主批报告）"
    }
    else {
        $md.Add('')
        $md.Add('## A/B 对照（Base = 主批，Compare = 第二批）')
        $md.Add('')
        $md.Add(("- Compare 路径：``{0}``；文件 {1} 个；有效记录 {2} 条" -f $Compare, $cmp.Files.Count, $cmp.RecordCount))
        $md.Add('')
        $md.Add((Build-CompareTable -Base $base -Cmp $cmp))
    }
}

if ($TurnTokens) {
    $ttPatterns = @()
    if ($TurnTokenPath -and $TurnTokenPath.Count -gt 0) {
        $ttPatterns = @($TurnTokenPath)
    }
    else {
        foreach ($p in @($Path)) {
            $dir = if (Test-Path -LiteralPath $p -PathType Container) { $p } else { Split-Path -Parent $p }
            if ($dir) { $ttPatterns += (Join-Path $dir 'turn-token-audit-*.jsonl') }
        }
        $ttPatterns += @(
            'LubanAgentWebHost/bin/Debug/net10.0/logs/turn-token-audit-*.jsonl',
            (Join-Path $HOME '.luban-agent/logs/turn-token-audit-*.jsonl')
        )
        $ttPatterns = @($ttPatterns | Sort-Object -Unique)
    }
    $tt = Get-TurnTokenSummary -Pattern $ttPatterns -RepoRoot $repoRoot -SessionFilter $Session
    $md.Add('')
    $md.Add((Build-TurnTokenSection -Tt $tt -OnlySession $Session))
}

if ($IncludeDb) {
    $dbSnap = Get-DbSessionSnapshot -DbPath $DbPath -SessionFilter $Session
    $md.Add('')
    $md.Add((Build-DbSection -Snap $dbSnap))
}

$report = ($md -join "`n")
Write-Host $report
if ($OutMarkdown) {
    $outPath = if ([System.IO.Path]::IsPathRooted($OutMarkdown)) { $OutMarkdown } else { Join-Path (Get-Location).ProviderPath $OutMarkdown }
    $dir = Split-Path -Parent $outPath
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    [System.IO.File]::WriteAllText($outPath, $report, [System.Text.UTF8Encoding]::new($false))
    Write-Host "`n报告已写入：$outPath" -ForegroundColor Green
}

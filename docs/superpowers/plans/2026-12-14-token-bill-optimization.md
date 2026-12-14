# WebHost Token 账单优化实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不改框架包、不改默认思考档位的前提下，把 WebHost 单轮工具结果放大压下来，并让账单可按审计口径验证。

**Architecture:** 产品侧 `ToolResultBudgetChatClient` 增加“超限结果落盘 + 路径占位 + 当前轮硬上限”；`TokenBudgetScope` 携带工作区与用途；审计补 `purpose/instructionsChars/toolNames/usageEstimated`；右侧栏 `UsagePanel` 增加折算成本。所有新预算只在 WebHost 配置开启，代码默认保持现状。

**Tech Stack:** .NET 10、MSTest、SolidJS + Vite、PowerShell。

**Spec:** `luban-agent/docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md`

## Global Constraints

- 不改 `LuBan.AIAgent` 框架源码、不发框架包；`LubanAgentCore` 继续走 `PackageReference`。
- `TokenBudgetOptions` 代码默认保持现状：`ToolResultSpillEnabled=false`、`ToolResultMaxChars=24_000`、`ToolResultCurrentTurnMaxChars=0`、`ToolResultKeepCurrentTurn=12`。新值只写入 `LubanAgentWebHost/appsettings.json`。
- 落盘目录固定为 `<工作区根>/.luban-agent/temp/tool-output/`；该目录随 `WorkspaceCacheScanner` 的 temp 策略清理，不额外排除、不额外保留。
- 落盘只写工具结果正文；不写凭据、不写审计/日志正文。
- 默认思考档位保持 `medium`，本计划不修改 `DefaultReasoningEffort`。
- 审计不新增 `model` 字段；新增 `purpose`、`instructionsChars`、`toolNames`、`usageEstimated`。
- 测试框架为 MSTest；改到 `LubanAgentCore` 必须跑 `LubanAgent.Tests`。
- 不执行 `git push`、`reset --hard`、`clean` 等破坏性操作。

## Review Focus

1. **单行 227k JSON/CSV**：`.txt` 必须按 4k 字符折行，`.raw` 保留精确内容；测试放在 Task 2。
2. **同 `callId` 不同内容**：文件名必须带内容哈希，不能互相覆盖；测试放在 Task 2。
3. **无工作区根**：不能落盘、不能抛异常，退回原有截断；测试放在 Task 3。
4. **`ToolResult<T>` 失败/取消壳**：`isSuccess/message` 必须保留，只替换 `data`；测试放在 Task 3。
5. **temp 被清理后路径失效**：占位符必须提示重新调用工具，调用链不能因文件不存在而失败；测试放在 Task 3/Task 4。

---

### Task 1: 扩展预算选项与回合作用域

**Files:**
- Modify: `luban-agent/LubanAgentCore/Configuration/TokenBudgetOptions.cs:18-88`
- Modify: `luban-agent/LubanAgentCore/Infrastructure/TokenBudgetScope.cs:28-53`
- Test: `luban-agent/LubanAgent.Tests/TokenBudgetUnitTest.cs`

**Interfaces:**
- Consumes: 无。
- Produces:
  - `TokenBudgetOptions.ToolResultSpillEnabled` (`bool`, default `false`)
  - `TokenBudgetOptions.ToolResultSpillThresholdChars` (`int`, default `12_000`)
  - `TokenBudgetOptions.ToolResultSpillHeadChars` (`int`, default `4_000`)
  - `TokenBudgetOptions.ToolResultSpillTailChars` (`int`, default `1_000`)
  - `TokenBudgetOptions.ToolResultCurrentTurnMaxChars` (`int`, default `0`)
  - `TokenBudgetScope.ToolOutputRoot` (`string?`)
  - `TokenBudgetScope.Purpose` (`string?`)
  - `TokenBudgetScope.Enter(string? sessionId, string? toolOutputRoot = null, string? purpose = null)`

- [ ] **Step 1: 写失败测试**

在 `TokenBudgetUnitTest` 新增：

```csharp
[TestMethod]
public void 回合作用域_携带工作区与用途并逐层恢复()
{
    using (TokenBudgetScope.Enter("outer", @"D:\ws", "turn"))
    {
        Assert.AreEqual("outer", TokenBudgetScope.SessionId);
        Assert.AreEqual(@"D:\ws", TokenBudgetScope.ToolOutputRoot);
        Assert.AreEqual("turn", TokenBudgetScope.Purpose);
        using (TokenBudgetScope.Enter("inner", null, "compaction"))
        {
            Assert.AreEqual("inner", TokenBudgetScope.SessionId);
            Assert.IsNull(TokenBudgetScope.ToolOutputRoot);
            Assert.AreEqual("compaction", TokenBudgetScope.Purpose);
        }
        Assert.AreEqual("outer", TokenBudgetScope.SessionId);
        Assert.AreEqual(@"D:\ws", TokenBudgetScope.ToolOutputRoot);
        Assert.AreEqual("turn", TokenBudgetScope.Purpose);
    }
    Assert.IsNull(TokenBudgetScope.ToolOutputRoot);
    Assert.IsNull(TokenBudgetScope.Purpose);
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~回合作用域_携带工作区与用途并逐层恢复"`
Expected: FAIL（`TokenBudgetScope.ToolOutputRoot/Purpose` 或 `Enter` 重载不存在）。

- [ ] **Step 3: 实现选项与作用域**

`TokenBudgetScope` 改为三个 `AsyncLocal<string?>`：`SessionId`、`ToolOutputRoot`、`Purpose`；`Scope` 保存并恢复三个旧值。`Enter` 增加两个可选参数，空白值按 `null` 处理。

`TokenBudgetOptions` 增加上述五个属性，注释写清楚“代码默认保持旧行为，WebHost 配置开启”。

- [ ] **Step 4: 运行测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~回合作用域"`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Configuration/TokenBudgetOptions.cs LubanAgentCore/Infrastructure/TokenBudgetScope.cs LubanAgent.Tests/TokenBudgetUnitTest.cs
git commit -m "feat: 扩展 token 预算选项与回合作用域"
```

---

### Task 2: 新增 `ToolResultSpillStore`

**Files:**
- Create: `luban-agent/LubanAgentCore/Infrastructure/ToolResultSpillStore.cs`
- Test: `luban-agent/LubanAgent.Tests/ToolResultSpillStoreUnitTest.cs`
- Test helper: 在同文件新增 `TempWorkspace`（`IDisposable`，创建唯一临时目录并在 `Dispose` 删除）

**Interfaces:**
- Consumes: `TokenBudgetOptions` 的 spill 阈值/头尾参数（由调用方传入，Store 不读配置）。
- Produces:
  - `public sealed record ToolResultSpillResult(string TextPath, string RawPath, int OriginalChars, bool Reused);`
  - `public sealed class ToolResultSpillStore { public ToolResultSpillStore(string workspaceRoot); public ToolResultSpillResult? TrySpill(string? callId, string? content); }`

- [ ] **Step 1: 写失败测试**

新建 `ToolResultSpillStoreUnitTest`，覆盖：

```csharp
[TestMethod]
public void 落盘_单行大内容折行且raw保留原文()
{
    using var ws = new TempWorkspace();
    var store = new ToolResultSpillStore(ws.Root);
    var content = new string('x', 10_000);

    var result = store.TrySpill("call_1", content);

    Assert.IsNotNull(result);
    Assert.IsTrue(File.Exists(result!.TextPath));
    Assert.IsTrue(File.Exists(result.RawPath));
    Assert.AreEqual(content, File.ReadAllText(result.RawPath));
    Assert.IsTrue(File.ReadAllText(result.TextPath).Split('\n').All(line => line.Length <= 4_000));
    Assert.AreEqual(10_000, result.OriginalChars);
}
```

再覆盖：
- 同 `callId` 同内容 → `Reused=true`，文件不重写；
- 同 `callId` 不同内容 → 两个不同文件；
- `callId = "../../evil"` → 文件名被清洗、路径仍在 `tool-output/` 下；
- `workspaceRoot=null` 或内容为空 → 返回 `null`。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ToolResultSpillStoreUnitTest"`
Expected: FAIL（类型不存在）。

- [ ] **Step 3: 实现 Store**

实现要点：
- 根目录：`Path.Combine(workspaceRoot, ".luban-agent", "temp", "tool-output")`；`Path.GetFullPath` 后校验前缀。
- 文件名：`Sanitize(callId)` + `_` + `SHA256(content)` 前 8 位；无 callId 用 `sha_`。
- 同时写 `.txt` 和 `.raw`；`.txt` 每 4,000 字符插入 `\n`；JSON 可解析时先缩进再折行。
- 先写 `.raw`，再写 `.txt`；已存在同哈希文件则复用。
- 捕获 `IOException`/`UnauthorizedAccessException` 返回 `null`。

- [ ] **Step 4: 运行测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ToolResultSpillStoreUnitTest"`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/ToolResultSpillStore.cs LubanAgent.Tests/ToolResultSpillStoreUnitTest.cs
git commit -m "feat: 新增工具结果落盘存储"
```

---

### Task 3: 单条超限结果落盘 + JSON 壳保留

**Files:**
- Modify: `luban-agent/LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs:31-224`
- Test: `luban-agent/LubanAgent.Tests/TokenBudgetUnitTest.cs`

**Interfaces:**
- Consumes: `ToolResultSpillStore`、`TokenBudgetOptions.ToolResultSpill*`。
- Produces:
  - `ToolResultBudgetChatClient(IChatClient inner, TokenBudgetOptions options, Func<string?>? workspaceRoot = null)`
  - 超限结果替换为“头 + `.txt/.raw` 路径 + 尾”的字符串；JSON 壳只替换 `data`。

- [ ] **Step 1: 写失败测试**

新增：

```csharp
[TestMethod]
public async Task 工具结果预算_超限落盘并保留JSON壳()
{
    using var ws = new TempWorkspace();
    var options = new TokenBudgetOptions
    {
        ToolResultSpillEnabled = true,
        ToolResultSpillThresholdChars = 1_000,
        ToolResultSpillHeadChars = 200,
        ToolResultSpillTailChars = 100,
        ToolResultMaxChars = 24_000
    };
    var inner = new CapturingChatClient();
    var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);
    var payload = new string('a', 5_000);
    var raw = "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"" + payload + "\"}";

    await client.GetResponseAsync(
        [new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)]),
         new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", raw)])]);

    var sent = (string)inner.LastMessages![1].Contents.OfType<FunctionResultContent>().Single().Result!;
    StringAssert.Contains(sent, "\"isSuccess\":false");
    StringAssert.Contains(sent, "\"message\":\"boom\"");
    StringAssert.Contains(sent, "tool-output");
    StringAssert.Contains(sent, "可能已被清理");
    Assert.IsTrue(sent.Length < 1_000);
}
```

再覆盖：
- `workspaceRoot=null` → 保持旧的头尾截断，结果含“已截断”，不抛异常；
- 失败/取消壳（`IsSuccess:false` / `userCancelled:true`）落盘后仍保留标记；
- 小于阈值的结果原样透传。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~工具结果预算_超限落盘并保留JSON壳"`
Expected: FAIL（构造函数/落盘行为不存在）。

- [ ] **Step 3: 实现单条落盘**

在 `Transform` 的单条超限分支：
- 若 `ToolResultSpillEnabled` 且有工作区根，调用 `ToolResultSpillStore.TrySpill(callId, displayText)`；
- 成功：构造 `头 + [全文已落盘：<txt>（精确内容见 <raw>）...可能已被清理...] + 尾`；
- 对 JSON 对象壳：用 `JsonNode` 替换 `data` 为上述文本，保留其他字段；解析失败按纯文本处理；
- 失败/无根：走原有 `24k` 头尾截断。

- [ ] **Step 4: 运行测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~工具结果预算"`
Expected: PASS（含既有截断/清理测试）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs LubanAgent.Tests/TokenBudgetUnitTest.cs
git commit -m "feat: 工具结果超限落盘并保留结果壳"
```

---

### Task 4: 当前轮工具结果硬上限

**Files:**
- Modify: `luban-agent/LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs`
- Test: `luban-agent/LubanAgent.Tests/TokenBudgetUnitTest.cs`

**Interfaces:**
- Consumes: `TokenBudgetOptions.ToolResultCurrentTurnMaxChars`、`ToolResultKeepCurrentTurn`、`ToolResultKeepSmallChars`。
- Produces: 当前轮工具结果总量不超过上限；小结果可被无路径占位符替换。

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public async Task 工具结果预算_当前轮总量硬上限()
{
    var options = new TokenBudgetOptions
    {
        ToolResultMaxChars = 10_000,
        ToolResultTriggerChars = 1_000_000,
        ToolResultCurrentTurnMaxChars = 12_000,
        ToolResultKeepCurrentTurn = 2,
        ToolResultKeepSmallChars = 2_000
    };
    var inner = new CapturingChatClient();
    var client = new ToolResultBudgetChatClient(inner, options);
    var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
    for (var i = 0; i < 6; i++)
    {
        messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
        messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 4_000))]));
    }

    await client.GetResponseAsync(messages);

    var total = ToolChars(inner.LastMessages!);
    Assert.IsTrue(total <= 12_000 + 2_000, $"当前轮应压到上限附近，实际 {total}");
    Assert.IsTrue(inner.LastMessages!.Last().Contents.OfType<FunctionResultContent>()
        .Single().Result is string s && s.Length == 4_000, "最后一条应尽量保留");
}
```

再覆盖：
- 6 条 1_500 字符小结果 + 上限 4_000 → 至少一条被替换为“内容较小、已省略”的无路径占位符；
- 失败结果仍优先保留；
- 没有 user 消息时退回按最近 N 条处理，不保护全部。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~工具结果预算_当前轮总量硬上限"`
Expected: FAIL（当前轮总量仍超限）。

- [ ] **Step 3: 实现硬上限**

在现有 `total > trigger` 清理之后增加当前轮循环：
- 找最后一条 user 消息；
- 从最早的当前轮结果开始，跳过 `TakeLast(ToolResultKeepCurrentTurn)`；
- 已落盘：替换为 1,000 字符预览 + 路径；
- 未落盘且 ≥ `KeepSmallChars`：替换为占位符；
- 未落盘且 < `KeepSmallChars`：替换为“内容较小、已省略”的无路径占位符；
- 直到 `total <= ToolResultCurrentTurnMaxChars` 或没有候选。

- [ ] **Step 4: 运行测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~工具结果预算"`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs LubanAgent.Tests/TokenBudgetUnitTest.cs
git commit -m "feat: 增加当前轮工具结果硬上限"
```

---

### Task 5: 接线 DI、作用域与 WebHost 配置

**Files:**
- Modify: `luban-agent/LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs:27-56`
- Modify: `luban-agent/LubanAgentCore/Hosting/AgentHostBuilder.cs:184-194`
- Modify: `luban-agent/LubanAgentCore/Configuration/UserContextRegistry.cs:200-223`
- Modify: `luban-agent/LubanAgentCore/Hosting/AutoNameAgentHost.cs:51-77`
- Modify: `luban-agent/LubanAgentWebHost/appsettings.json` 的 `LuBanAgent:TokenBudget`

**Interfaces:**
- Consumes: `TokenBudgetScope.ToolOutputRoot`、`IWorkspaceContext.RootPath`。
- Produces:
  - `TokenBudgetPipeline.Wrap(IChatClient inner, TokenBudgetOptions options, Func<string?>? sessionId = null, Func<string?>? workspaceRoot = null)`
  - `ToolResultBudgetChatClient` 从 `workspaceRoot` 取根；无根不落盘。

- [ ] **Step 1: 写失败测试**

在 `TokenBudgetUnitTest` 增加一个 `Wrap` 用例：

```csharp
[TestMethod]
public async Task 预算管线_把工作区根传给工具结果预算()
{
    using var ws = new TempWorkspace();
    var options = new TokenBudgetOptions
    {
        ToolResultSpillEnabled = true,
        ToolResultSpillThresholdChars = 100,
        ToolResultSpillHeadChars = 20,
        ToolResultSpillTailChars = 10
    };
    var inner = new CapturingChatClient();
    var client = TokenBudgetPipeline.Wrap(inner, options, () => "s", () => ws.Root);

    await client.GetResponseAsync(
        [new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", new string('x', 1_000))])]);

    var sent = (string)inner.LastMessages![0].Contents.OfType<FunctionResultContent>().Single().Result!;
    StringAssert.Contains(sent, "tool-output");
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~预算管线_把工作区根传给工具结果预算"`
Expected: FAIL（`Wrap` 没有 `workspaceRoot` 参数）。

- [ ] **Step 3: 接线**

- `TokenBudgetPipeline.Wrap` 增加 `workspaceRoot` 可选参数，传给 `ToolResultBudgetChatClient`。
- `AgentHostBuilder` 的 scoped 客户端：`TokenBudgetPipeline.Wrap(..., () => sp.GetService<ISessionContext>()?.SessionId, () => sp.GetService<IWorkspaceContext>()?.RootPath)`。
- `UserContextRegistry.BuildProviderRouter`：`TokenBudgetPipeline.Wrap(..., workspaceRoot: () => TokenBudgetScope.ToolOutputRoot)`。
- `AutoNameAgentHost`：进入回合时解析 `IWorkspaceContext`，`TokenBudgetScope.Enter(request.SessionId, workspace?.RootPath, "turn")`。
- `appsettings.json`：加 `ToolResultSpillEnabled=true`、`ToolResultSpillThresholdChars=12000`、`ToolResultSpillHeadChars=4000`、`ToolResultSpillTailChars=1000`、`ToolResultCurrentTurnMaxChars=32000`、`ToolResultKeepCurrentTurn=4`、`ToolResultMaxChars=12000`。

- [ ] **Step 4: 运行测试与构建**

Run:
```powershell
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~TokenBudgetUnitTest"
```
Expected: 构建 0 错误；测试全通过。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs LubanAgentCore/Hosting/AgentHostBuilder.cs LubanAgentCore/Configuration/UserContextRegistry.cs LubanAgentCore/Hosting/AutoNameAgentHost.cs LubanAgentWebHost/appsettings.json LubanAgent.Tests/TokenBudgetUnitTest.cs
git commit -m "feat: 接线工具结果落盘与 WebHost 预算"
```

---

### Task 6: 审计补 `purpose/instructionsChars/toolNames/usageEstimated`

**Files:**
- Modify: `luban-agent/LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs:119-182, 223-257`
- Modify: `luban-agent/LubanAgentCore/Services/SessionAutoNamer.cs`（模型调用处）
- Modify: `luban-agent/LubanAgentCore/Hosting/ContextCompactor.cs:251-254`（摘要调用处）
- Test: `luban-agent/LubanAgent.Tests/TokenBudgetUnitTest.cs`

**Interfaces:**
- Consumes: `TokenBudgetScope.Purpose`、`ChatOptions.Instructions`、`ChatOptions.Tools`。
- Produces: 审计 JSON 行新增 `purpose`、`instructionsChars`、`toolNames`、`usageEstimated`。

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public async Task 审计_记录用途固定前缀与工具名()
{
    var dir = Path.Combine(Path.GetTempPath(), "luban-audit-purpose-" + Guid.NewGuid().ToString("N"));
    try
    {
        var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
        var client = new LlmCallAuditChatClient(new CapturingChatClient(), options, () => "s");
        var tool = AIFunctionFactory.Create((string path) => "ok", "Read", "读取文件");

        using (TokenBudgetScope.Enter("s", null, "compaction"))
        {
            await client.GetResponseAsync(
                [new ChatMessage(ChatRole.User, "hi")],
                new ChatOptions { Instructions = "系统提示", Tools = [tool] });
        }

        var line = File.ReadAllText(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
        StringAssert.Contains(line, "\"purpose\":\"compaction\"");
        StringAssert.Contains(line, "\"instructionsChars\":4");
        StringAssert.Contains(line, "\"toolNames\":[\"Read\"]");
    }
    finally
    {
        if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
    }
}
```

再覆盖：没有 `UsageContent` 时 `"usageEstimated":true` 且 `input` 为估算值；有 usage 时 `"usageEstimated":false`。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~审计_记录用途固定前缀与工具名"`
Expected: FAIL（字段不存在）。

- [ ] **Step 3: 实现**

- `RequestSnapshot` 增加 `InstructionsChars`、`ToolNames`；`Snapshot` 从 `options?.Instructions?.Length` 与 `options?.Tools` 取。
- `Write` 增加 `purpose = TokenBudgetScope.Purpose ?? "turn"`、`instructionsChars`、`toolNames`、`usageEstimated = usage is null`。
- `usage is null` 时用 `systemChars + historyChars + toolResultChars` 按 CJK/4 字符估算 input，`output=null`。
- `SessionAutoNamer` 的模型调用外包 `TokenBudgetScope.Enter(sessionId, null, "title")`。
- `ContextCompactor.CompactAsync` 的 `reducer.ReduceAsync` 外包 `TokenBudgetScope.Enter(sessionId, null, "compaction")`。

- [ ] **Step 4: 运行测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~审计"`
Expected: PASS（含既有审计测试）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs LubanAgentCore/Services/SessionAutoNamer.cs LubanAgentCore/Hosting/ContextCompactor.cs LubanAgent.Tests/TokenBudgetUnitTest.cs
git commit -m "feat: 审计记录用途与固定前缀"
```

---

### Task 7: 右侧栏 `UsagePanel` 折算成本

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/lib/tokenCost.ts`
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/UsagePanel.tsx:60-216`
- Modify: `luban-agent/LubanAgentWebHost/web/src/i18n/locales/*.ts`（14 个语言包）

**Interfaces:**
- Produces:
  - `export function effectiveCost(input?: number | null, cached?: number | null, output?: number | null): number | null`
  - `export function formatEffectiveCost(value: number | null | undefined): string`
- 公式：`max(0, input - cached) + cached * 0.1 + output * 4`；`output` 已含 reasoning，不另加。

- [ ] **Step 1: 写实现（前端无单测，先写 helper）**

`tokenCost.ts`：

```ts
const CACHE_READ_RATE = 0.1;
const OUTPUT_RATE = 4;

export function effectiveCost(
  input?: number | null,
  cached?: number | null,
  output?: number | null,
): number | null {
  if (input == null && output == null) return null;
  const total = input ?? 0;
  const hit = cached ?? 0;
  return Math.max(0, total - hit) + hit * CACHE_READ_RATE + (output ?? 0) * OUTPUT_RATE;
}

export function formatEffectiveCost(value: number | null | undefined): string {
  if (value == null) return '—';
  return value >= 1_000_000 ? `${(value / 1_000_000).toFixed(2)}M` : Math.round(value).toLocaleString();
}
```

- [ ] **Step 2: 接入面板**

在 `UsagePanel` 的汇总区与逐轮行增加 `effectiveCost(turn.inputTokens, turn.cachedInputTokens, turn.outputTokens)`，标签用 `t('usage.effectiveCost')`，旁边用 `usage.effectiveCostHint` 说明“估算，非供应商账单”。

- [ ] **Step 3: 补 i18n**

在 `web/src/i18n/locales/` 的 14 个文件中加入：
- `usage.effectiveCost`：中文“折算成本”，其他语言用“Effective cost”；
- `usage.effectiveCostHint`：中文“按缓存读 0.1x、输出 4x 估算，仅供参考”，其他语言用对应英文。

- [ ] **Step 4: 验证**

Run:
```powershell
cd LubanAgentWebHost/web
npx tsc --noEmit
npm run build
```
Expected: 类型检查通过，构建成功；若失败，先修缺失的 i18n key 或类型。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/tokenCost.ts LubanAgentWebHost/web/src/components/UsagePanel.tsx LubanAgentWebHost/web/src/i18n/locales
git commit -m "feat: 用量面板增加折算成本"
```

---

### Task 8: 账单审计脚本

**Files:**
- Create: `luban-agent/scripts/token-bill-audit.ps1`
- Test: 用 2026-12-10 审计日志手动验证。

**Interfaces:**
- 输入：`-Path <llm-audit-*.jsonl>`，默认 `LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl`。
- 输出：总请求数、input、cached、output、reasoning、按 `purpose` 分组、折算成本。

- [ ] **Step 1: 写脚本**

脚本按行 `ConvertFrom-Json`，累计 `input/cached/output/reasoning`；`purpose` 缺省按 `turn`；按 `purpose` 分组输出；成本公式与 `tokenCost.ts` 一致。

- [ ] **Step 2: 运行并核对基线**

Run:
```powershell
pwsh luban-agent/scripts/token-bill-audit.ps1 -Path "luban-agent/LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-20261210.jsonl"
```
Expected: 请求数 556、input 17,777,943、cached 15,398,784、output 369,008、reasoning 214,943（与设计文档一致；若日志已变化，记录实际值）。

- [ ] **Step 3: 提交**

```bash
git add scripts/token-bill-audit.ps1
git commit -m "chore: 增加 token 账单审计脚本"
```

---

### Task 9: 并发工具复现（诊断，条件性改配置）

**Files:**
- Read: `luban-agent/LubanAgentWebHost/appsettings.json`
- 可能 Modify: 同一文件的 `LuBanAgent:ConcurrentToolInvocation`
- 无产品代码改动。

**Interfaces:**
- 输入：同一工作区、同一模型，连续 5 个并发 Read + 5 个并发 Grep。
- 输出：每个 `FunctionResultContent.CallId` 对应正确结果；若出现“同一份结果/合并内容”，再关闭并发。

- [ ] **Step 1: 复现**

在 WebHost 会话中发送：
“并发读取以下 5 个文件（一次调用）：...；再并发 Grep 以下 5 个目录（一次调用）：...”
检查工具结果是否与文件/目录一一对应，记录 `tool.started` 的 `callId` 与结果。

- [ ] **Step 2: 判定**

- 结果正确：保持 `ConcurrentToolInvocation=true`，在计划中记录“未复现”，不改配置。
- 结果错配：把 `LubanAgent:ConcurrentToolInvocation` 改为 `false`，重跑同一提示，确认不再错配。

- [ ] **Step 3: 验证与提交（仅当改配置）**

Run: `dotnet build LubanAgent.slnx`
```bash
git add LubanAgentWebHost/appsettings.json
git commit -m "fix: 关闭 WebHost 并发工具调用以避免结果错配"
```

---

### Task 10: 最终验证与账单对比

**Files:**
- Read: `luban-agent/docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md`
- 不新增产品代码。

- [ ] **Step 1: 构建与测试**

Run:
```powershell
cd luban-agent
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
cd LubanAgentWebHost/web
npx tsc --noEmit
npm run build
```
Expected: 构建 0 错误；测试 0 失败；前端类型/构建通过。

- [ ] **Step 2: 手动长工具链会话**

用同一工作区跑一条含 5–8 个并发读取、2–3 轮修改的长工具链；不要强制触发压缩。

- [ ] **Step 3: 账单对比**

Run: `pwsh luban-agent/scripts/token-bill-audit.ps1 -Path "<新审计文件>"`
对比设计文档 §6：max input、>50k 请求占比、请求数 p90、未缓存 input、输出、折算成本、补读次数。

- [ ] **Step 4: 记录结果**

把基线/复测值写进 `luban-agent/docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md` 的“验收指标”或追加一节；若某项未达标，记录原因和下一步，不改设计目标冒充通过。

- [ ] **Step 5: 提交**

```bash
git add docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md
git commit -m "docs: 记录 token 账单优化验收结果"
```

---

## Self-Review

- **Spec coverage:** 设计 §5.2.1 → Task 2；§5.2.2 → Task 3/4；§5.2.3 → Task 5；§5.2.4 → Task 5；§5.2.5 → Task 9；§5.2.6 → 无代码（保持 medium）；§5.2.7 → Task 6/7/8；§6 → Task 10。
- **Step scan:** 每个任务都有“失败测试 → 实现 → 通过 → 提交”；Task 9 是诊断任务，条件性改配置；Task 7/8 无单测，用 `tsc/build` 与基线脚本验证。
- **Type consistency:** `ToolResultSpillStore.TrySpill` 在 Task 2 定义，Task 3 使用；`TokenBudgetScope.Enter` 在 Task 1 定义，Task 5/6 使用；`ToolResultBudgetChatClient` 构造函数在 Task 3 定义，Task 5 接线；`effectiveCost` 在 Task 7 定义，Task 8 脚本按同一公式实现。
- **Review Focus:** 5 个失败模式分别落在 Task 2/2/3/3/3-4 的测试里。
- **Proportion:** 计划只写接口、测试名/断言和关键步骤，不写完整实现代码；实现细节留给执行者。
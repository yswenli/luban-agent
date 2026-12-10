# 项目管理器 git 管理页签 · 交互完善实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 WebHost 的 git 管理页签补上生成遮罩与失败弹窗、分区内目录树、文件右键菜单（打开/暂存/撤销/比较 HEAD/历史/忽略）。

**Architecture:** 前端用现有 `GitStatus` 平铺数据建树并新增右键菜单与面板级遮罩；后端在 `WorkspaceGitService` 增加 undo / ignore / log 三个能力，并给 diff 增加 `base=head` 分支。所有新端点复用 `GitPathGuard`、`WebApi.RunGuardedAsync`、`FakeGitRunner` 测试模式。

**Tech Stack:** .NET 10 / SAEA.MVC / MSTest；SolidJS + Vite；git CLI。

> **提交约定（重要）**：`luban-agent` 工作区已有大量与本任务无关的未提交改动（`styles.css`、`Icons.tsx`、`WorkspacePanel.tsx`、14 个语言包等）。本计划**不逐任务提交**，避免把用户未提交改动混进提交；只提交新建文档。实现完成后统一报告改动清单，由用户决定提交方式。

---

## 文件结构

**后端（新建 / 修改）**
- 新建 `LubanAgentWebHost/Services/Git/GitLogParser.cs`：`git log` 输出解析纯函数。
- 新建 `LubanAgentWebHost/Services/Git/GitIgnoreRule.cs`：向 `.gitignore` 追加规则（已存在则跳过）。
- 修改 `LubanAgentWebHost/Services/Git/GitDtos.cs`：新增 `GitCommitDto`、`GitFileRequest`。
- 修改 `LubanAgentWebHost/Services/Git/WorkspaceGitService.cs`：`UndoCoreAsync` / `IgnoreCoreAsync` / `LogCoreAsync`，`DiffCoreAsync` 增加 `baseRef`。
- 修改 `LubanAgentWebHost/Controllers/GitController.cs`：新增 `Undo` / `Ignore` / `Log`，`Diff` 增加 `@base`。

**后端测试（新建 / 修改）**
- 新建 `LubanAgent.Tests/GitLogParserUnitTest.cs`。
- 新建 `LubanAgent.Tests/GitIgnoreRuleUnitTest.cs`。
- 修改 `LubanAgent.Tests/WorkspaceGitServiceUnitTest.cs`：undo / ignore / log / diff base 用例。

**前端（新建 / 修改）**
- 新建 `LubanAgentWebHost/web/src/lib/gitTree.ts`：树构建纯函数。
- 新建 `LubanAgentWebHost/web/src/components/WorkspaceGitFileTree.tsx`：分区树渲染。
- 新建 `LubanAgentWebHost/web/src/components/WorkspaceGitHistoryDialog.tsx`：单文件历史弹窗。
- 修改 `LubanAgentWebHost/web/src/lib/gitPanel.ts`：新 API 与 `base`。
- 修改 `LubanAgentWebHost/web/src/components/WorkspaceGitPanel.tsx`：树接入、右键菜单、遮罩、失败/确认/历史弹窗。
- 修改 `LubanAgentWebHost/web/src/components/WorkspaceGitDiff.tsx`：`base` 属性与比较提示。
- 修改 `LubanAgentWebHost/web/src/styles.css`：`.ws-git-busy`、树节点、状态色、历史列表。
- 修改 `LubanAgentWebHost/web/src/i18n/locales/*.ts`：17 个新键（14 个语言包）。

---

## Task 1: `GitLogParser` 纯函数

**Files:**
- Create: `LubanAgentWebHost/Services/Git/GitLogParser.cs`
- Test: `LubanAgent.Tests/GitLogParserUnitTest.cs`

- [ ] **Step 1: 写失败测试**

```csharp
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： GitLogParserUnitTest
*描述：git log 输出解析测试
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitLogParserUnitTest
{
    [TestMethod]
    public void Parse_TwoRecords_ReturnsFields()
    {
        var output = "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001e"
                   + "def456\u001fdef\u001fBob\u001f2026-12-09T09:00:00+08:00\u001ffix: y\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(2, entries.Count);
        Assert.AreEqual("abc123", entries[0].Hash);
        Assert.AreEqual("abc", entries[0].ShortHash);
        Assert.AreEqual("Alice", entries[0].Author);
        Assert.AreEqual("2026-12-10T10:00:00+08:00", entries[0].Date);
        Assert.AreEqual("feat: x", entries[0].Subject);
        Assert.AreEqual("def456", entries[1].Hash);
    }

    [TestMethod]
    public void Parse_EmptyOrBlank_ReturnsEmpty()
    {
        Assert.AreEqual(0, GitLogParser.Parse(null).Count);
        Assert.AreEqual(0, GitLogParser.Parse("  \r\n").Count);
    }

    [TestMethod]
    public void Parse_MalformedRecord_SkipsIt()
    {
        var output = "only-three\u001ffields\u001fhere\u001e"
                   + "abc\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001fok\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("ok", entries[0].Subject);
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitLogParserUnitTest"`
Expected: 编译失败（`GitLogParser` 不存在）。

- [ ] **Step 3: 实现**

```csharp
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： GitLogParser
*描述：git log --pretty 输出解析纯函数
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>单条提交历史。</summary>
public sealed record GitLogEntry(string Hash, string ShortHash, string Author, string Date, string Subject);

/// <summary>
/// 解析 <c>git log --pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e</c> 输出。
/// </summary>
public static class GitLogParser
{
    private const char FieldSeparator = '\u001f';
    private const char RecordSeparator = '\u001e';

    /// <summary>按记录 / 字段分隔符解析；空记录或字段数不为 5 的记录跳过。</summary>
    public static IReadOnlyList<GitLogEntry> Parse(string? output)
    {
        if (string.IsNullOrWhiteSpace(output))
        {
            return Array.Empty<GitLogEntry>();
        }

        var entries = new List<GitLogEntry>();
        foreach (var raw in output.Split(RecordSeparator))
        {
            var record = raw.Trim('\r', '\n');
            if (record.Length == 0)
            {
                continue;
            }

            var fields = record.Split(FieldSeparator);
            if (fields.Length != 5)
            {
                continue;
            }

            entries.Add(new GitLogEntry(
                fields[0].Trim(),
                fields[1].Trim(),
                fields[2].Trim(),
                fields[3].Trim(),
                fields[4]));
        }

        return entries;
    }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitLogParserUnitTest"`
Expected: PASS（3 个用例）。

- [ ] **Step 5: 不提交（见计划头提交约定）**

---

## Task 2: `GitIgnoreRule` 追加规则

**Files:**
- Create: `LubanAgentWebHost/Services/Git/GitIgnoreRule.cs`
- Test: `LubanAgent.Tests/GitIgnoreRuleUnitTest.cs`

- [ ] **Step 1: 写失败测试**

```csharp
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： GitIgnoreRuleUnitTest
*描述：.gitignore 追加规则测试
*
*****************************************************************************/

using System.Text;
using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitIgnoreRuleUnitTest
{
    private string _path = "";

    [TestInitialize]
    public void Initialize()
    {
        _path = Path.Combine(Path.GetTempPath(), "luban-ignore-" + Guid.NewGuid().ToString("N") + ".gitignore");
    }

    [TestCleanup]
    public void Cleanup()
    {
        if (File.Exists(_path))
        {
            File.Delete(_path);
        }
    }

    [TestMethod]
    public void Append_NewFile_WritesRuleWithNewline()
    {
        Assert.IsTrue(GitIgnoreRule.Append(_path, "/bin/"));
        Assert.AreEqual("/bin/\n", File.ReadAllText(_path));
    }

    [TestMethod]
    public void Append_ExistingWithoutTrailingNewline_AddsSeparator()
    {
        File.WriteAllText(_path, "obj/", new UTF8Encoding(false));

        Assert.IsTrue(GitIgnoreRule.Append(_path, "/dist/"));

        var lines = File.ReadAllText(_path).Replace("\r\n", "\n").Split('\n');
        CollectionAssert.AreEqual(new[] { "obj/", "/dist/", "" }, lines);
    }

    [TestMethod]
    public void Append_DuplicateRule_DoesNotChangeFile()
    {
        File.WriteAllText(_path, "/dist/\n", new UTF8Encoding(false));

        Assert.IsFalse(GitIgnoreRule.Append(_path, "/dist/"));

        Assert.AreEqual("/dist/\n", File.ReadAllText(_path));
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitIgnoreRuleUnitTest"`
Expected: 编译失败（`GitIgnoreRule` 不存在）。

- [ ] **Step 3: 实现**

```csharp
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： GitIgnoreRule
*描述：向 .gitignore 追加单条规则（已存在则跳过）
*
*****************************************************************************/

using System.Text;

namespace LubanAgentWebHost.Services.Git;

/// <summary>仓库根 .gitignore 的单条规则写入。</summary>
public static class GitIgnoreRule
{
    /// <summary>
    /// 追加一条规则；规则已存在（按行 Trim 后完全相等）时返回 false 且不改文件。
    /// 原文件末尾没有换行时先补换行；写入 UTF-8 无 BOM。
    /// </summary>
    public static bool Append(string gitignorePath, string rule)
    {
        var normalized = rule.Replace('\\', '/').Trim();
        if (normalized.Length == 0)
        {
            return false;
        }

        var existing = File.Exists(gitignorePath) ? File.ReadAllText(gitignorePath) : string.Empty;
        if (existing.Replace("\r\n", "\n").Split('\n')
            .Any(line => string.Equals(line.Trim(), normalized, StringComparison.Ordinal)))
        {
            return false;
        }

        var builder = new StringBuilder(existing);
        if (builder.Length > 0 && builder[^1] != '\n')
        {
            builder.Append('\n');
        }

        builder.Append(normalized).Append('\n');
        File.WriteAllText(gitignorePath, builder.ToString(), new UTF8Encoding(false));
        return true;
    }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitIgnoreRuleUnitTest"`
Expected: PASS（3 个用例）。

- [ ] **Step 5: 不提交**

---

## Task 3: 后端 DTO 与 `undo` 端点

**Files:**
- Modify: `LubanAgentWebHost/Services/Git/GitDtos.cs`
- Modify: `LubanAgentWebHost/Services/Git/WorkspaceGitService.cs`
- Modify: `LubanAgentWebHost/Controllers/GitController.cs`
- Test: `LubanAgent.Tests/WorkspaceGitServiceUnitTest.cs`

- [ ] **Step 1: 写失败测试**

在 `WorkspaceGitServiceUnitTest.cs` 末尾追加：

```csharp
    // ---- UndoAsync：未跟踪 / 索引新增 / 已跟踪 ----

    [TestMethod]
    public async Task UndoAsync_UntrackedFile_DeletesFile()
    {
        var repoRoot = CreateRepo("repo1");
        var file = Path.Combine(repoRoot, "new.txt");
        File.WriteAllText(file, "x");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "?? new.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "new.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.IsFalse(File.Exists(file));
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task UndoAsync_IndexAddedFile_RestoresThenDeletes()
    {
        var repoRoot = CreateRepo("repo1");
        var file = Path.Combine(repoRoot, "added.txt");
        File.WriteAllText(file, "x");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "A  added.txt\n", "", false),
            "restore" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "added.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.IsFalse(File.Exists(file));
        CollectionAssert.AreEqual(new[] { "restore", "--staged", "--", "added.txt" }, _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task UndoAsync_TrackedFile_RestoresFromHead()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "restore" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsTrue(envelope.Success);
        CollectionAssert.AreEqual(
            new[] { "restore", "--source=HEAD", "--staged", "--worktree", "--", "a.txt" },
            _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task UndoAsync_NoChange_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "该文件已无未提交变更");
    }
```

- [ ] **Step 2: 运行测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~UndoAsync"`
Expected: 编译失败（`GitFileRequest` / `UndoCoreAsync` 不存在）。

- [ ] **Step 3: 加 DTO**

在 `GitDtos.cs` 写侧入参区追加：

```csharp
/// <summary>
/// 单文件操作入参（撤销 / 忽略）。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Path">仓库内文件相对路径。</param>
public sealed record GitFileRequest(string? WorkspaceId, string? Repo, string? Path);

/// <summary>
/// 单条提交历史。
/// </summary>
/// <param name="Hash">完整提交号。</param>
/// <param name="ShortHash">短提交号。</param>
/// <param name="Author">作者名。</param>
/// <param name="Date">作者时间（ISO 8601）。</param>
/// <param name="Subject">提交标题。</param>
public sealed record GitCommitDto(string Hash, string ShortHash, string Author, string Date, string Subject);
```

- [ ] **Step 4: 加服务入口与实现**

在 `WorkspaceGitService` 的公开入口区（`GenerateMessageAsync` 之后）追加：

```csharp
    /// <summary>撤销单文件本地更改：未跟踪删除；索引新增先退回再删除；已跟踪恢复到 HEAD。</summary>
    public static Task<ActionResult> UndoAsync(string? payload)
        => WebApi.RunGuardedAsync(() => UndoCoreAsync(payload));
```

在「核心逻辑：写侧」区追加：

```csharp
    /// <summary>
    /// 撤销单文件更改：未跟踪删文件；索引新增（X=A）先 <c>restore --staged</c> 再删；
    /// 已跟踪 <c>restore --source=HEAD --staged --worktree</c>。
    /// </summary>
    internal static async Task<ActionResult> UndoCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitFileRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var requestPath = request.Path?.Trim();
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        // 撤销只支持单个文件：空路径 / 根目录 / 目录路径都拒绝，避免误恢复或递归删除
        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./"
            || requestPath.EndsWith('/') || requestPath.EndsWith('\\')
            || Directory.Exists(fullPath))
        {
            return WebApi.FailJson(400, "只能撤销单个文件");
        }

        var gitPath = requestPath.Replace('\\', '/');
        try
        {
            var probe = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain", "--", gitPath }, GitTimeout).ConfigureAwait(false);
            if (probe.ExitCode != 0)
            {
                return WebApi.FailJson(400, "git status 失败：" + TruncateStderr(probe.StdErr));
            }

            var entries = GitStatusParser.Parse(probe.StdOut);
            if (entries.Count == 0)
            {
                return WebApi.FailJson(400, "该文件已无未提交变更");
            }

            var entry = entries[0];
            if (entry.Untracked)
            {
                if (File.Exists(fullPath))
                {
                    File.Delete(fullPath);
                }

                return WebApi.OkJson(new { ok = true });
            }

            if (entry.X == 'A')
            {
                var restore = await Runner.RunAsync(repoRoot, new[] { "restore", "--staged", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                if (restore.ExitCode != 0)
                {
                    return WebApi.FailJson(400, "git restore 失败：" + TruncateStderr(restore.StdErr));
                }

                if (File.Exists(fullPath))
                {
                    File.Delete(fullPath);
                }

                return WebApi.OkJson(new { ok = true });
            }

            var reset = await Runner.RunAsync(
                repoRoot,
                new[] { "restore", "--source=HEAD", "--staged", "--worktree", "--", gitPath },
                GitTimeout).ConfigureAwait(false);
            return reset.ExitCode != 0
                ? WebApi.FailJson(400, "git restore 失败：" + TruncateStderr(reset.StdErr))
                : WebApi.OkJson(new { ok = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return WebApi.FailJson(400, "删除文件失败：" + ex.Message);
        }
    }
```

- [ ] **Step 5: 控制器加路由**

在 `GitController` 的 `FinishConflict` 后追加：

```csharp
    /// <summary>撤销单文件本地更改（未跟踪删除 / 索引新增退回 / 已跟踪恢复到 HEAD）。</summary>
    /// <param name="payload">包装后的 <see cref="GitFileRequest"/> JSON。</param>
    /// <returns><c>{ ok: true }</c>；路径非法或无可撤销变更 400。</returns>
    [HttpPost]
    public Task<ActionResult> Undo(string? payload)
        => WorkspaceGitService.UndoAsync(payload);
```

- [ ] **Step 6: 运行测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~UndoAsync"`
Expected: PASS（4 个用例）。

- [ ] **Step 7: 不提交**

---

## Task 4: `ignore` 端点

**Files:**
- Modify: `LubanAgentWebHost/Services/Git/WorkspaceGitService.cs`
- Modify: `LubanAgentWebHost/Controllers/GitController.cs`
- Test: `LubanAgent.Tests/WorkspaceGitServiceUnitTest.cs`

- [ ] **Step 1: 写失败测试**

```csharp
    // ---- IgnoreAsync：已跟踪 / 未跟踪 ----

    [TestMethod]
    public async Task IgnoreAsync_TrackedFile_RunsRmCachedAndWritesRule()
    {
        var repoRoot = CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "ls-files" => new GitRunResult(0, "a.txt\n", "", false),
            "rm" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsTrue(envelope.Success);
        CollectionAssert.AreEqual(new[] { "rm", "--cached", "-f", "--", "a.txt" }, _runner.Calls[1].Args);
        StringAssert.Contains(File.ReadAllText(Path.Combine(repoRoot, ".gitignore")), "/a.txt");
    }

    [TestMethod]
    public async Task IgnoreAsync_UntrackedFile_OnlyWritesRule()
    {
        var repoRoot = CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "ls-files"
            ? new GitRunResult(1, "", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "new.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.AreEqual(1, _runner.Calls.Count);
        StringAssert.Contains(File.ReadAllText(Path.Combine(repoRoot, ".gitignore")), "/new.txt");
    }

    [TestMethod]
    public async Task IgnoreAsync_GitIgnoreItself_Fails400()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", ".gitignore"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        Assert.AreEqual(0, _runner.Calls.Count);
    }
```

- [ ] **Step 2: 运行测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~IgnoreAsync"`
Expected: 编译失败（`IgnoreCoreAsync` 不存在）。

- [ ] **Step 3: 服务实现**

公开入口：

```csharp
    /// <summary>忽略单文件：已跟踪先 <c>rm --cached</c>，再写入仓库根 .gitignore。</summary>
    public static Task<ActionResult> IgnoreAsync(string? payload)
        => WebApi.RunGuardedAsync(() => IgnoreCoreAsync(payload));
```

核心：

```csharp
    /// <summary>忽略单文件：已跟踪先 <c>git rm --cached</c>（保留工作区文件），再追加 .gitignore 规则。</summary>
    internal static async Task<ActionResult> IgnoreCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitFileRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var requestPath = request.Path?.Trim();
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./")
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        var gitPath = requestPath.Replace('\\', '/');
        if (string.Equals(gitPath.TrimEnd('/'), ".gitignore", StringComparison.OrdinalIgnoreCase))
        {
            return WebApi.FailJson(400, "不能忽略 .gitignore 本身");
        }

        // 目录条目只写规则，不执行 rm --cached，避免整目录被移出索引
        var isDirectoryEntry = gitPath.EndsWith('/') || Directory.Exists(fullPath);
        try
        {
            var wasTracked = false;
            if (!isDirectoryEntry)
            {
                var lsFiles = await Runner.RunAsync(repoRoot, new[] { "ls-files", "--error-unmatch", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                wasTracked = lsFiles.ExitCode == 0;
                if (wasTracked)
                {
                    // -f 只覆盖「索引与工作区都有改动」的保护，配合 --cached 不会删本地文件
                var remove = await Runner.RunAsync(repoRoot, new[] { "rm", "--cached", "-f", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                    if (remove.ExitCode != 0)
                    {
                        return WebApi.FailJson(400, "git rm --cached 失败：" + TruncateStderr(remove.StdErr));
                    }
                }
            }

            var rule = "/" + gitPath.TrimStart('/');
            var appended = GitIgnoreRule.Append(Path.Combine(repoRoot, ".gitignore"), rule);
            return WebApi.OkJson(new { ok = true, wasTracked, appended });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return WebApi.FailJson(400, "写入 .gitignore 失败：" + ex.Message);
        }
    }
```

- [ ] **Step 4: 控制器加路由**

```csharp
    /// <summary>忽略单文件并取消跟踪（本地文件保留）。</summary>
    /// <param name="payload">包装后的 <see cref="GitFileRequest"/> JSON。</param>
    /// <returns><c>{ ok: true, wasTracked, appended }</c>；路径非法或写入失败 400。</returns>
    [HttpPost]
    public Task<ActionResult> Ignore(string? payload)
        => WorkspaceGitService.IgnoreAsync(payload);
```

- [ ] **Step 5: 运行测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~IgnoreAsync"`
Expected: PASS（3 个用例）。

- [ ] **Step 6: 不提交**

---

## Task 5: `log` 端点与 `diff base=head`

**Files:**
- Modify: `LubanAgentWebHost/Services/Git/WorkspaceGitService.cs`
- Modify: `LubanAgentWebHost/Controllers/GitController.cs`
- Test: `LubanAgent.Tests/WorkspaceGitServiceUnitTest.cs`

- [ ] **Step 1: 写失败测试**

```csharp
    // ---- LogAsync：单文件历史 ----

    [TestMethod]
    public async Task LogAsync_ParsesCommits()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "log"
            ? new GitRunResult(0, "abc\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001e", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var commits = DataOf<List<GitCommitDto>>(await WorkspaceGitService.LogCoreAsync("ws", "repo1", "a.txt"));

        Assert.AreEqual(1, commits.Count);
        Assert.AreEqual("abc", commits[0].ShortHash);
        Assert.AreEqual("feat: x", commits[0].Subject);
        CollectionAssert.AreEqual(
            new[] { "log", "--follow", "--max-count=50", "--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e", "--", "a.txt" },
            _runner.Calls[0].Args);
    }

    // ---- DiffAsync：base=head ----

    [TestMethod]
    public async Task DiffAsync_BaseHead_RunsDiffHead()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "diff" => new GitRunResult(0, SampleDiff(), "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "a.txt", staged: false, baseRef: "head"));

        CollectionAssert.AreEqual(new[] { "diff", "HEAD", "--", "a.txt" }, _runner.Calls[1].Args);
    }
```

- [ ] **Step 2: 运行测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~LogAsync|FullyQualifiedName~BaseHead"`
Expected: 编译失败（`LogCoreAsync` / `baseRef` 不存在）。

- [ ] **Step 3: 服务实现**

公开入口：

```csharp
    /// <summary>读取单文件提交历史（最近 50 条）。</summary>
    public static Task<ActionResult> LogAsync(string? workspaceId, string? repo, string? path)
        => WebApi.RunGuardedAsync(() => LogCoreAsync(workspaceId, repo, path));
```

核心：

```csharp
    /// <summary>单文件提交历史：<c>git log --follow --max-count=50</c>，字段用 US/RS 分隔。</summary>
    internal static async Task<ActionResult> LogCoreAsync(string? workspaceId, string? repo, string? path)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var requestPath = path?.Trim();
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        // 历史只支持单文件：根目录 / 目录路径一律拒绝
        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./"
            || requestPath.EndsWith('/') || requestPath.EndsWith('\\')
            || Directory.Exists(fullPath))
        {
            return WebApi.FailJson(400, "只能查看单文件历史");
        }

        var gitPath = requestPath.Replace('\\', '/');
        try
        {
            var log = await Runner.RunAsync(
                repoRoot,
                new[] { "log", "--follow", "--max-count=50", "--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e", "--", gitPath },
                GitTimeout).ConfigureAwait(false);
            if (log.ExitCode != 0)
            {
                return WebApi.FailJson(400, "git log 失败：" + TruncateStderr(log.StdErr));
            }

            var commits = GitLogParser.Parse(log.StdOut)
                .Select(entry => new GitCommitDto(entry.Hash, entry.ShortHash, entry.Author, entry.Date, entry.Subject))
                .ToList();
            return WebApi.OkJson(commits);
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }
```

- [ ] **Step 4: `DiffCoreAsync` 增加 `baseRef`**

改签名：

```csharp
    internal static async Task<ActionResult> DiffCoreAsync(string? workspaceId, string? repo, string? path, bool staged, string? baseRef = null)
```

在非未跟踪分支里替换 args 选择：

```csharp
                var useHead = string.Equals(baseRef?.Trim(), "head", StringComparison.OrdinalIgnoreCase);
                var args = useHead
                    ? new[] { "diff", "HEAD", "--", requestPath! }
                    : staged
                        ? new[] { "diff", "--cached", "--", requestPath! }
                        : new[] { "diff", "--", requestPath! };
                var diff = await Runner.RunAsync(repoRoot, args, GitTimeout).ConfigureAwait(false);
```

公开入口同步：

```csharp
    public static Task<ActionResult> DiffAsync(string? workspaceId, string? repo, string? path, bool staged, string? baseRef = null)
        => WebApi.RunGuardedAsync(() => DiffCoreAsync(workspaceId, repo, path, staged, baseRef));
```

- [ ] **Step 5: 控制器**

```csharp
    [HttpGet]
    public Task<ActionResult> Diff(string? workspaceId, string? repo, string? path, string? staged, string? @base)
        => WorkspaceGitService.DiffAsync(workspaceId, repo, path, WorkspaceGitService.ParseStagedFlag(staged), @base);

    /// <summary>读取单文件提交历史（最近 50 条）。</summary>
    [HttpGet]
    public Task<ActionResult> Log(string? workspaceId, string? repo, string? path)
        => WorkspaceGitService.LogAsync(workspaceId, repo, path);
```

- [ ] **Step 6: 更新路由契约测试**

修改 `LubanAgent.Tests/GitControllerUnitTest.cs`：

```csharp
        ("Diff", new[] { "workspaceId", "repo", "path", "staged", "base" }),
        ("Log", new[] { "workspaceId", "repo", "path" }),
```

```csharp
        "Commit", "Push", "Pull", "Checkout", "ResolveConflict", "FinishConflict", "GenerateCommitMessage",
        "Undo", "Ignore",
```

把断言改为 15 个动作（测试名同步改为 `ControllerExposesExactlyFifteenActions`）：

```csharp
        Assert.AreEqual(15, AllActions.Length, "git 管理页签约定 15 个端点（新增撤销 / 忽略 / 历史）。");
```

- [ ] **Step 7: 运行测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitControllerUnitTest|FullyQualifiedName~LogAsync|FullyQualifiedName~BaseHead|FullyQualifiedName~DiffAsync"`
Expected: PASS（含既有 diff 与路由用例）。

- [ ] **Step 8: 不提交**

---

## Task 6: 前端 API 与树构建纯函数

**Files:**
- Modify: `LubanAgentWebHost/web/src/lib/gitPanel.ts`
- Create: `LubanAgentWebHost/web/src/lib/gitTree.ts`

- [ ] **Step 1: 扩展 `gitPanel.ts`**

在 `GitBranch` 后新增：

```ts
/** 单条提交历史。 */
export interface GitCommitEntry {
  /** 完整提交号。 */
  hash: string;
  /** 短提交号。 */
  shortHash: string;
  /** 作者名。 */
  author: string;
  /** 作者时间（ISO 8601）。 */
  date: string;
  /** 提交标题。 */
  subject: string;
}
```

把 `getGitDiff` 改为：

```ts
export function getGitDiff(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
  staged: boolean,
  base: 'index' | 'head' = 'index',
): Promise<GitDiff> {
  return get<GitDiff>('/git/diff', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
    staged: staged ? 1 : undefined,
    base: base === 'head' ? 'head' : undefined,
  });
}
```

在文件末尾追加：

```ts
/** 撤销单文件本地更改。 */
export function undoGitFile(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<{ ok: boolean }> {
  return post<{ ok: boolean }>('/git/undo', { workspaceId: workspaceId ?? undefined, repo, path });
}

/** 忽略单文件并取消跟踪（本地文件保留）。 */
export function ignoreGitFile(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<{ ok: boolean; wasTracked: boolean; appended: boolean }> {
  return post<{ ok: boolean; wasTracked: boolean; appended: boolean }>('/git/ignore', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
  });
}

/** 读取单文件最近 50 条提交历史。 */
export function listGitLog(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<GitCommitEntry[]> {
  return get<GitCommitEntry[]>('/git/log', { workspaceId: workspaceId ?? undefined, repo, path });
}
```

- [ ] **Step 2: 新建 `lib/gitTree.ts`**

```ts
import type { GitFileEntry } from './gitPanel';

/** 树里的文件节点：保留原始状态条目与是否目录型未跟踪条目（路径以 / 结尾）。 */
export interface GitTreeFileNode {
  type: 'file';
  name: string;
  /** 仓库内完整相对路径（已去掉末尾 /）。 */
  path: string;
  entry: GitFileEntry;
  directoryEntry: boolean;
}

/** 树里的目录节点。 */
export interface GitTreeDirNode {
  type: 'dir';
  name: string;
  path: string;
  children: GitTreeNode[];
}

export type GitTreeNode = GitTreeFileNode | GitTreeDirNode;

interface MutableDir {
  type: 'dir';
  name: string;
  path: string;
  children: Map<string, MutableNode>;
}

type MutableNode = MutableDir | GitTreeFileNode;

/** 把平铺的相对路径条目构建成目录树：目录在前、文件在后，名称忽略大小写排序。 */
export function buildGitTree(entries: readonly GitFileEntry[]): GitTreeNode[] {
  const root = new Map<string, MutableNode>();

  for (const entry of entries) {
    const directoryEntry = entry.path.endsWith('/');
    const clean = entry.path.replace(/\/+$/, '');
    if (!clean) continue;

    const parts = clean.split('/').filter(Boolean);
    let level = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const name = parts[i];
      const existing = level.get(name);
      if (existing && existing.type === 'dir') {
        level = existing.children;
        continue;
      }

      const dir: MutableDir = {
        type: 'dir',
        name,
        path: parts.slice(0, i + 1).join('/'),
        children: new Map(),
      };
      level.set(name, dir);
      level = dir.children;
    }

    const name = parts[parts.length - 1];
    level.set(name, { type: 'file', name, path: clean, entry, directoryEntry });
  }

  return sortLevel(root);
}

function sortLevel(level: Map<string, MutableNode>): GitTreeNode[] {
  const nodes = [...level.values()]
    .map((node): GitTreeNode =>
      node.type === 'dir' ? { ...node, children: sortLevel(node.children) } : node,
    )
    .sort(compareNodes);
  return nodes;
}

function compareNodes(a: GitTreeNode, b: GitTreeNode): number {
  if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}
```

- [ ] **Step 3: 类型检查 / 构建**

Run: `cd LubanAgentWebHost/web; npm run build`
Expected: 构建通过（此时组件尚未使用新函数，但类型与导出有效）。

- [ ] **Step 4: 不提交**

---

## Task 7: 目录树组件与样式

**Files:**
- Create: `LubanAgentWebHost/web/src/components/WorkspaceGitFileTree.tsx`
- Modify: `LubanAgentWebHost/web/src/styles.css`

- [ ] **Step 1: 新建组件**

```tsx
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import type { GitFileEntry } from '../lib/gitPanel';
import { buildGitTree, type GitTreeNode } from '../lib/gitTree';
import { fileGlyph, fileKindClass } from '../lib/workspaceFiles';
import { Icon } from './Icons';

export interface WorkspaceGitFileTreeProps {
  entries: GitFileEntry[];
  staged: boolean;
  conflict: boolean;
  unchecked: ReadonlySet<string>;
  isActive: (entry: GitFileEntry) => boolean;
  onToggle: (path: string) => void;
  onSelect: (entry: GitFileEntry, conflict: boolean) => void;
  onContextMenu: (
    event: MouseEvent,
    entry: GitFileEntry,
    conflict: boolean,
    directoryEntry: boolean,
  ) => void;
}

/** 单个变更分区内的目录树：目录可折叠，文件行保留勾选框与状态字母。 */
export function WorkspaceGitFileTree(props: WorkspaceGitFileTreeProps): JSX.Element {
  const [collapsed, setCollapsed] = createSignal<ReadonlySet<string>>(new Set());
  const tree = createMemo(() => buildGitTree(props.entries));

  function toggle(path: string): void {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function stateClass(state: string, conflict: boolean): Record<string, boolean> {
    return {
      'is-add': state.startsWith('A'),
      'is-mod': state.startsWith('M') || state.startsWith('R'),
      'is-del': state.startsWith('D'),
      'is-untracked': !conflict && (state.startsWith('U') || state.startsWith('?')),
      'is-conflict': conflict,
    };
  }

  function Level(level: { nodes: GitTreeNode[]; depth: number }): JSX.Element {
    return (
      <For each={level.nodes}>
        {(node) =>
          node.type === 'dir' ? (
            <>
              <button
                class="ws-git-dir"
                style={{ 'padding-left': `${6 + level.depth * 12}px` }}
                aria-expanded={!collapsed().has(node.path)}
                title={node.path}
                onClick={() => toggle(node.path)}
              >
                <Icon name={collapsed().has(node.path) ? 'chevron-right' : 'chevron-down'} size={12} />
                <Icon name="folder" size={13} class="ws-git-dir-icon" />
                <span class="ws-git-dir-name">{node.name}</span>
              </button>
              <Show when={!collapsed().has(node.path)}>
                <Level nodes={node.children} depth={level.depth + 1} />
              </Show>
            </>
          ) : (
            <label
              class="ws-git-file"
              classList={{ active: props.isActive(node.entry) }}
              style={{ 'padding-left': `${6 + level.depth * 12}px` }}
              title={node.entry.path}
              onContextMenu={(event) =>
                props.onContextMenu(event, node.entry, props.conflict, node.directoryEntry)
              }
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('.ws-git-file-check')) return;
                event.preventDefault();
                props.onSelect(node.entry, props.conflict);
              }}
            >
              <Show when={!props.conflict}>
                <input
                  type="checkbox"
                  class="ws-git-file-check"
                  checked={!props.unchecked.has(node.entry.path)}
                  onChange={() => props.onToggle(node.entry.path)}
                />
              </Show>
              <Show
                when={!node.directoryEntry}
                fallback={<Icon name="folder" size={13} class="ws-git-dir-icon" />}
              >
                <span class={`ws-glyph ${fileKindClass(node.name)}`}>{fileGlyph(node.name)}</span>
              </Show>
              <span class="ws-git-file-name">{node.name}</span>
              <Show when={node.entry.partial}>
                <span class="ws-git-file-badge">{t('workspaceGit.partial')}</span>
              </Show>
              <span class="ws-git-file-state" classList={stateClass(node.entry.state, props.conflict)}>
                {node.entry.state}
              </span>
            </label>
          )
        }
      </For>
    );
  }

  return <Level nodes={tree()} depth={0} />;
}
```

- [ ] **Step 2: 样式**

在 `styles.css` 的 `.ws-git-file` 规则附近追加：

```css
.ws-git-panel {
  position: relative;
}

.ws-git-dir {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  color: var(--text-dim);
}

.ws-git-dir:hover {
  background: var(--surface-2);
}

.ws-git-dir-icon {
  flex: none;
  color: var(--text-faint);
}

.ws-git-dir-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ws-git-file .ws-glyph {
  flex: none;
}

.ws-git-file-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ws-git-file-state.is-add {
  color: var(--ok);
}

.ws-git-file-state.is-mod {
  color: var(--warn);
}

.ws-git-file-state.is-del {
  color: var(--danger);
}

.ws-git-file-state.is-untracked {
  color: var(--text-faint);
}

.ws-git-file-state.is-conflict {
  color: var(--danger);
}

/* 生成提交信息期间的面板遮罩：z-index 高于右键菜单层（60），低于弹窗（100） */
.ws-git-busy {
  position: absolute;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--surface) 55%, transparent);
  backdrop-filter: blur(1.5px);
}

.ws-git-busy-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow-dialog);
  font-size: 12.5px;
  color: var(--text-dim);
}

.ws-git-busy .spinner {
  width: 18px;
  height: 18px;
  margin: 0;
  border-width: 2px;
}

.ws-menu-item:disabled {
  opacity: 0.5;
  cursor: default;
}

.ws-menu-item:disabled:hover {
  background: transparent;
  color: var(--text-dim);
}
```

- [ ] **Step 3: 构建**

Run: `cd LubanAgentWebHost/web; npm run build`
Expected: 构建通过（组件尚未接入面板）。

- [ ] **Step 4: 不提交**

---

## Task 8: 历史弹窗

**Files:**
- Create: `LubanAgentWebHost/web/src/components/WorkspaceGitHistoryDialog.tsx`
- Modify: `LubanAgentWebHost/web/src/styles.css`

- [ ] **Step 1: 新建组件**

```tsx
import { createSignal, For, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { formatAbsoluteTime } from '../lib/format';
import { listGitLog, type GitCommitEntry } from '../lib/gitPanel';
import { Modal } from './Dialog';

export interface WorkspaceGitHistoryDialogProps {
  workspaceId: string;
  repo: string;
  path: string;
  onClose: () => void;
}

/** 单文件提交历史：只列最近 50 条，不提供逐提交 diff。 */
export function WorkspaceGitHistoryDialog(props: WorkspaceGitHistoryDialogProps): JSX.Element {
  const [commits, setCommits] = createSignal<GitCommitEntry[] | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  onMount(() => {
    void listGitLog(props.workspaceId, props.repo, props.path)
      .then((list) => setCommits(list))
      .catch((cause: unknown) =>
        setError(cause instanceof ApiError ? cause.message : String(cause)),
      );
  });

  return (
    <Modal
      title={t('workspaceGit.historyTitle')}
      subtitle={props.path}
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <Show when={error()}>
        {(message) => (
          <div class="ws-git-note is-error">
            {t('workspaceGit.historyFailed', { message: message() })}
          </div>
        )}
      </Show>
      <Show
        when={commits()}
        fallback={
          <Show when={!error()}>
            <div class="ws-git-note">{t('workspaceGit.loading')}</div>
          </Show>
        }
      >
        {(list) => (
          <Show
            when={list().length > 0}
            fallback={<div class="ws-git-note">{t('workspaceGit.historyEmpty')}</div>}
          >
            <ul class="ws-git-history">
              <For each={list()}>
                {(commit) => (
                  <li class="ws-git-history-row">
                    <span class="ws-git-history-hash" title={commit.hash}>
                      {commit.shortHash}
                    </span>
                    <span class="ws-git-history-subject" title={commit.subject}>
                      {commit.subject}
                    </span>
                    <span class="ws-git-history-meta">
                      {commit.author} · {formatAbsoluteTime(commit.date)}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        )}
      </Show>
    </Modal>
  );
}
```

- [ ] **Step 2: 样式**

```css
.ws-git-history {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ws-git-history-row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 10px;
  padding: 7px 4px;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
}

.ws-git-history-row:last-child {
  border-bottom: none;
}

.ws-git-history-hash {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--text-faint);
}

.ws-git-history-subject {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ws-git-history-meta {
  font-size: 11px;
  color: var(--text-faint);
  white-space: nowrap;
}
```

- [ ] **Step 3: 构建**

Run: `cd LubanAgentWebHost/web; npm run build`
Expected: 构建通过。

- [ ] **Step 4: 不提交**

---

## Task 9: diff 比较基准

**Files:**
- Modify: `LubanAgentWebHost/web/src/components/WorkspaceGitDiff.tsx`
- Modify: `LubanAgentWebHost/web/src/styles.css`

- [ ] **Step 1: 修改组件**

`WorkspaceGitDiffProps` 增加：

```ts
  /** 比较基准：`index` 取暂存区 / 工作区，`head` 与最后一次提交比较。 */
  base?: 'index' | 'head';
```

`load` 中调用改为：

```ts
      const result = await getGitDiff(
        workspaceId,
        props.repo,
        props.path,
        props.staged,
        props.base ?? 'index',
      );
```

`createEffect` 依赖数组改为：

```ts
      () => [props.repo, props.path, props.staged, props.base] as const,
```

头部路径旁加比较提示：

```tsx
                  <Show when={props.base === 'head'}>
                    <span class="ws-git-diff-compare">{t('workspaceGit.compareHead')}</span>
                  </Show>
```

- [ ] **Step 2: 样式**

```css
.ws-git-diff-compare {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 10.5px;
  white-space: nowrap;
}
```

- [ ] **Step 3: 构建**

Run: `cd LubanAgentWebHost/web; npm run build`
Expected: 构建通过。

- [ ] **Step 4: 不提交**

---

## Task 10: 面板接入树、右键菜单、遮罩与弹窗

**Files:**
- Modify: `LubanAgentWebHost/web/src/components/WorkspaceGitPanel.tsx`
- Modify: `LubanAgentWebHost/web/src/styles.css`

- [ ] **Step 1: 导入与状态**

顶部导入追加：

```ts
import { ignoreGitFile, undoGitFile } from '../lib/gitPanel';
import { ConfirmActionDialog, Modal } from './Dialog';
import { WorkspaceGitFileTree } from './WorkspaceGitFileTree';
import { WorkspaceGitHistoryDialog } from './WorkspaceGitHistoryDialog';
```

`SelectedFile` 增加：

```ts
  /** 右栏 diff 的比较基准；菜单「与未修改版本比较」用 head。 */
  base: 'index' | 'head';
```

新增类型：

```ts
interface GitMenuState {
  x: number;
  y: number;
  repo: string;
  entry: GitFileEntry;
  staged: boolean;
  conflict: boolean;
  directoryEntry: boolean;
}

interface GitConfirmTarget {
  repo: string;
  path: string;
}
```

组件内新增信号（`selected` 之后）：

```ts
  const [gitMenu, setGitMenu] = createSignal<GitMenuState | null>(null);
  const [discardTarget, setDiscardTarget] = createSignal<GitConfirmTarget | null>(null);
  const [ignoreTarget, setIgnoreTarget] = createSignal<GitConfirmTarget | null>(null);
  const [historyTarget, setHistoryTarget] = createSignal<GitConfirmTarget | null>(null);
  const [generateFailure, setGenerateFailure] = createSignal<{ repo: string; message: string } | null>(null);
```

- [ ] **Step 2: 生成失败改为弹窗**

`generateMessage` 开头清掉旧失败弹窗，catch 改为：

```ts
    if (!workspaceId || stateOf(repo.root).op) return;
    setGenerateFailure(null);
    patchState(repo.root, { op: 'generate' });
```

```ts
    } catch (cause) {
      setGenerateFailure({ repo: gitRepoLabel(repo.root, props.workspaceName), message: failureText(cause) });
    } finally {
```

- [ ] **Step 3: 新增操作函数**

在 `commit` 后追加：

```ts
  /** 菜单「暂存」：等价勾选该文件进入本次提交。 */
  function stagePath(root: string, path: string): void {
    setUnchecked((previous) => {
      const next = new Set(previous[root] ?? []);
      next.delete(path);
      return { ...previous, [root]: next };
    });
  }

  /** 撤销单文件更改（是否可撤销已在调用前按冲突 / 目录条件过滤）。 */
  async function discardChange(target: GitConfirmTarget): Promise<void> {
    const workspaceId = props.workspaceId;
    setDiscardTarget(null);
    if (!workspaceId) return;
    try {
      await undoGitFile(workspaceId, target.repo, target.path);
      showToast(t('workspaceGit.discarded'), 'success');
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  /** 忽略并取消跟踪；已跟踪文件在调用前已二次确认。 */
  async function ignoreFile(target: GitConfirmTarget): Promise<void> {
    const workspaceId = props.workspaceId;
    setIgnoreTarget(null);
    if (!workspaceId) return;
    try {
      await ignoreGitFile(workspaceId, target.repo, target.path);
      showToast(t('workspaceGit.ignored'), 'success');
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  /** 打开文件右键菜单；坐标按视口夹取，避免贴边溢出。 */
  function openGitMenu(
    event: MouseEvent,
    repo: string,
    entry: GitFileEntry,
    staged: boolean,
    conflict: boolean,
    directoryEntry: boolean,
  ): void {
    event.preventDefault();
    event.stopPropagation();
    setGitMenu({
      x: Math.min(event.clientX, window.innerWidth - 230),
      y: Math.min(event.clientY, window.innerHeight - 270),
      repo,
      entry,
      staged,
      conflict,
      directoryEntry,
    });
  }

  /** 右栏选中：菜单「打开」与左键单击同一条路径。 */
  function selectFile(repo: string, entry: GitFileEntry, staged: boolean, conflict: boolean, base: 'index' | 'head' = 'index'): void {
    setSelected({ repo, path: entry.path, staged, unmerged: conflict || entry.unmerged, base });
  }
```

- [ ] **Step 4: `ChangeGroup` 改用树组件**

把 `ChangeGroup` 里的 `<For each={group.entries}>...</For>` 替换为：

```tsx
          <WorkspaceGitFileTree
            entries={group.entries}
            staged={group.staged}
            conflict={group.conflict}
            unchecked={uncheckedOf(group.repo)}
            isActive={(entry) => {
              const current = selected();
              return (
                !!current &&
                current.repo === group.repo &&
                current.path === entry.path &&
                current.staged === group.staged
              );
            }}
            onToggle={(path) => toggleChecked(group.repo, path)}
            onSelect={(entry, conflict) => selectFile(group.repo, entry, group.staged, conflict)}
            onContextMenu={(event, entry, conflict, directoryEntry) =>
              openGitMenu(event, group.repo, entry, group.staged, conflict, directoryEntry)
            }
          />
```

删除 `ChangeGroup` 内已不再使用的 `FileRow` 组件（整个函数删除）。

- [ ] **Step 5: 右栏传 base**

`<WorkspaceGitDiff ... staged={file().staged} />` 增加：

```tsx
                  base={file().base}
```

- [ ] **Step 6: 遮罩与菜单 / 弹窗 JSX**

在 `.ws-git-panel` 返回的最外层 `<div class="ws-git-panel">` 内、右栏之后加遮罩：

```tsx
      <Show when={repos().some((repo) => stateOf(repo.root).op === 'generate')}>
        <div class="ws-git-busy" role="status" aria-busy="true">
          <div class="ws-git-busy-box">
            <span class="spinner" />
            {t('workspaceGit.generating')}
          </div>
        </div>
      </Show>
```

在组件 return 的最后一个 `</div>` 之后追加菜单与弹窗（把现有 return 改成片段，或用 `<>...</>` 包裹）：

```tsx
      <Show when={gitMenu()}>
        {(state) => (
          <div
            class="ws-menu-layer"
            onPointerDown={() => setGitMenu(null)}
            onContextMenu={(event) => {
              event.preventDefault();
              setGitMenu(null);
            }}
          >
            <div
              class="ws-menu"
              role="menu"
              style={{ left: `${state().x}px`, top: `${state().y}px` }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <Show when={!state().directoryEntry}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => {
                    selectFile(state().repo, state().entry, state().staged, state().conflict);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="code" size={14} />
                  <span>{t('workspaceGit.ctxOpen')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !state().directoryEntry}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  disabled={!uncheckedOf(state().repo).has(state().entry.path)}
                  onClick={() => {
                    stagePath(state().repo, state().entry.path);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="check" size={14} />
                  <span>{t('workspaceGit.ctxStage')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !state().directoryEntry}>
                <button
                  class="ws-menu-item danger"
                  role="menuitem"
                  onClick={() => {
                    setDiscardTarget({ repo: state().repo, path: state().entry.path });
                    setGitMenu(null);
                  }}
                >
                  <Icon name="arrow-left" size={14} />
                  <span>{t('workspaceGit.ctxDiscard')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !state().entry.untracked && !state().directoryEntry}>
                <div class="ws-menu-sep" />
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => {
                    selectFile(state().repo, state().entry, state().staged, state().conflict, 'head');
                    setGitMenu(null);
                  }}
                >
                  <Icon name="layers" size={14} />
                  <span>{t('workspaceGit.ctxCompareHead')}</span>
                </button>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setHistoryTarget({ repo: state().repo, path: state().entry.path });
                    setGitMenu(null);
                  }}
                >
                  <Icon name="refresh" size={14} />
                  <span>{t('workspaceGit.ctxHistory')}</span>
                </button>
              </Show>
              <Show when={!state().conflict}>
                <div class="ws-menu-sep" />
                <button
                  class="ws-menu-item danger"
                  role="menuitem"
                  onClick={() => {
                    const target = { repo: state().repo, path: state().entry.path };
                    if (state().entry.untracked || state().directoryEntry) void ignoreFile(target);
                    else setIgnoreTarget(target);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="trash" size={14} />
                  <span>{t('workspaceGit.ctxIgnore')}</span>
                </button>
              </Show>
            </div>
          </div>
        )}
      </Show>

      <Show when={discardTarget()}>
        {(target) => (
          <ConfirmActionDialog
            title={t('workspaceGit.discardTitle')}
            message={t('workspaceGit.discardMessage', { path: target().path })}
            confirmText={t('workspaceGit.ctxDiscard')}
            onConfirm={() => void discardChange(target())}
            onClose={() => setDiscardTarget(null)}
          />
        )}
      </Show>

      <Show when={ignoreTarget()}>
        {(target) => (
          <ConfirmActionDialog
            title={t('workspaceGit.ignoreTitle')}
            message={t('workspaceGit.ignoreMessage', { path: target().path })}
            confirmText={t('workspaceGit.ctxIgnore')}
            onConfirm={() => void ignoreFile(target())}
            onClose={() => setIgnoreTarget(null)}
          />
        )}
      </Show>

      <Show when={historyTarget()}>
        {(target) => (
          <WorkspaceGitHistoryDialog
            workspaceId={props.workspaceId ?? ''}
            repo={target().repo}
            path={target().path}
            onClose={() => setHistoryTarget(null)}
          />
        )}
      </Show>

      <Show when={generateFailure()}>
        {(failure) => (
          <Modal
            title={t('workspaceGit.generateFailedTitle')}
            subtitle={failure().repo}
            onClose={() => setGenerateFailure(null)}
            footer={
              <button class="btn primary" onClick={() => setGenerateFailure(null)}>
                {t('common.close')}
              </button>
            }
          >
            <p class="ws-git-note is-error" style={{ margin: 0 }}>
              {failure().message}
            </p>
          </Modal>
        )}
      </Show>
```

- [ ] **Step 7: 修正既有 `setSelected` 构造**

`FileRow` 删除后，只保留 `selectFile` 一处构造；搜索 `setSelected({` 确认没有遗漏 `base` 字段。`WorkspaceGitConflict` 的 `onResolved` 仍 `setSelected(null)`，无需改。

- [ ] **Step 8: 构建与类型检查**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run build`
Expected: 两项都通过（`vite build` 不做类型检查，必须额外跑 `tsc --noEmit`；未使用变量按 TS 报错删除对应导入）。

- [ ] **Step 9: 不提交**

---

## Task 11: i18n 14 个语言包

**Files:**
- Modify: `LubanAgentWebHost/web/src/i18n/locales/zh-CN.ts` 及其余 13 个语言包。

- [ ] **Step 1: 在 `zh-CN.ts` 的 `workspaceGit.abortConfirm` 之后追加**

```ts
  'workspaceGit.ctxOpen': '打开',
  'workspaceGit.ctxStage': '暂存',
  'workspaceGit.ctxDiscard': '撤销更改',
  'workspaceGit.ctxHistory': '查看历史记录',
  'workspaceGit.ctxCompareHead': '与未修改版本比较',
  'workspaceGit.ctxIgnore': '忽略并取消跟踪',
  'workspaceGit.discardTitle': '撤销更改',
  'workspaceGit.discardMessage': '将丢弃「{path}」的所有未提交修改，且无法恢复。确定继续？',
  'workspaceGit.discarded': '已撤销更改',
  'workspaceGit.ignoreTitle': '忽略并取消跟踪',
  'workspaceGit.ignoreMessage': '将把「{path}」写入 .gitignore 并停止跟踪（本地文件保留）。确定继续？',
  'workspaceGit.ignored': '已忽略并取消跟踪',
  'workspaceGit.historyTitle': '提交历史',
  'workspaceGit.historyEmpty': '该文件没有提交历史',
  'workspaceGit.historyFailed': '读取历史失败：{message}',
  'workspaceGit.compareHead': '与未修改版本比较',
  'workspaceGit.generateFailedTitle': '生成提交信息失败',
```

- [ ] **Step 2: 用脚本同步其余 13 个语言包**

新建临时脚本（执行后删除）并运行 `node sync-i18n.mjs`，脚本内容：

```js
import fs from 'node:fs';
import path from 'node:path';

const dir = 'src/i18n/locales';
const keys = [
  'ctxOpen', 'ctxStage', 'ctxDiscard', 'ctxHistory', 'ctxCompareHead', 'ctxIgnore',
  'discardTitle', 'discardMessage', 'discarded', 'ignoreTitle', 'ignoreMessage', 'ignored',
  'historyTitle', 'historyEmpty', 'historyFailed', 'compareHead', 'generateFailedTitle',
];
const t = {
  'zh-CN': ['打开', '暂存', '撤销更改', '查看历史记录', '与未修改版本比较', '忽略并取消跟踪', '撤销更改', '将丢弃「{path}」的所有未提交修改，且无法恢复。确定继续？', '已撤销更改', '忽略并取消跟踪', '将把「{path}」写入 .gitignore 并停止跟踪（本地文件保留）。确定继续？', '已忽略并取消跟踪', '提交历史', '该文件没有提交历史', '读取历史失败：{message}', '与未修改版本比较', '生成提交信息失败'],
  'zh-TW': ['開啟', '暫存', '撤銷變更', '檢視歷史記錄', '與未修改版本比較', '忽略並取消追蹤', '撤銷變更', '將捨棄「{path}」的所有未提交修改，且無法復原。確定繼續？', '已撤銷變更', '忽略並取消追蹤', '將把「{path}」寫入 .gitignore 並停止追蹤（本機檔案保留）。確定繼續？', '已忽略並取消追蹤', '提交歷史', '此檔案沒有提交歷史', '讀取歷史失敗：{message}', '與未修改版本比較', '產生提交訊息失敗'],
  en: ['Open', 'Stage', 'Discard Changes', 'View History', 'Compare with Unmodified', 'Ignore and Untrack', 'Discard Changes', 'This discards all uncommitted changes to "{path}" and cannot be undone. Continue?', 'Changes discarded', 'Ignore and Untrack', '"{path}" will be added to .gitignore and untracked (the local file is kept). Continue?', 'Ignored and untracked', 'Commit History', 'No commit history for this file', 'Failed to load history: {message}', 'Compare with unmodified', 'Failed to generate commit message'],
  es: ['Abrir', 'Preparar', 'Descartar cambios', 'Ver historial', 'Comparar con la versión sin modificar', 'Ignorar y dejar de rastrear', 'Descartar cambios', 'Se descartarán todos los cambios sin confirmar de «{path}» y no se podrán recuperar. ¿Continuar?', 'Cambios descartados', 'Ignorar y dejar de rastrear', 'Se añadirá «{path}» a .gitignore y se dejará de rastrear (el archivo local se conserva). ¿Continuar?', 'Ignorado y sin rastrear', 'Historial de confirmaciones', 'Este archivo no tiene historial de confirmaciones', 'Error al leer el historial: {message}', 'Comparar con la versión sin modificar', 'Error al generar el mensaje de confirmación'],
  it: ['Apri', 'Metti in stage', 'Annulla modifiche', 'Visualizza cronologia', 'Confronta con la versione non modificata', 'Ignora e smetti di tracciare', 'Annulla modifiche', 'Verranno annullate tutte le modifiche non confermate di «{path}» e non sarà possibile recuperarle. Continuare?', 'Modifiche annullate', 'Ignora e smetti di tracciare', '«{path}» verrà aggiunto a .gitignore e non sarà più tracciato (il file locale viene mantenuto). Continuare?', 'Ignorato e non più tracciato', 'Cronologia commit', 'Nessuna cronologia commit per questo file', 'Impossibile leggere la cronologia: {message}', 'Confronta con la versione non modificata', 'Impossibile generare il messaggio di commit'],
  ja: ['開く', 'ステージ', '変更を破棄', '履歴を表示', '未変更バージョンと比較', '無視して追跡解除', '変更を破棄', '「{path}」の未コミットの変更をすべて破棄します。元に戻せません。続行しますか？', '変更を破棄しました', '無視して追跡解除', '「{path}」を .gitignore に追加し、追跡を解除します（ローカルファイルは保持）。続行しますか？', '無視して追跡を解除しました', 'コミット履歴', 'このファイルにはコミット履歴がありません', '履歴の読み込みに失敗しました：{message}', '未変更バージョンと比較', 'コミットメッセージの生成に失敗しました'],
  ko: ['열기', '스테이지', '변경 사항 버리기', '기록 보기', '수정되지 않은 버전과 비교', '무시하고 추적 해제', '변경 사항 버리기', '"{path}"의 커밋되지 않은 모든 변경을 버리며 되돌릴 수 없습니다. 계속할까요?', '변경 사항을 버렸습니다', '무시하고 추적 해제', '"{path}"를 .gitignore에 추가하고 추적을 해제합니다(로컬 파일은 유지). 계속할까요?', '무시하고 추적을 해제했습니다', '커밋 기록', '이 파일에는 커밋 기록이 없습니다', '기록을 불러오지 못했습니다: {message}', '수정되지 않은 버전과 비교', '커밋 메시지 생성 실패'],
  pt: ['Abrir', 'Preparar', 'Descartar alterações', 'Ver histórico', 'Comparar com a versão não modificada', 'Ignorar e deixar de rastrear', 'Descartar alterações', 'Todas as alterações não confirmadas de "{path}" serão descartadas e não poderão ser recuperadas. Continuar?', 'Alterações descartadas', 'Ignorar e deixar de rastrear', '"{path}" será adicionado ao .gitignore e deixará de ser rastreado (o arquivo local é mantido). Continuar?', 'Ignorado e não rastreado', 'Histórico de commits', 'Este arquivo não tem histórico de commits', 'Falha ao ler o histórico: {message}', 'Comparar com a versão não modificada', 'Falha ao gerar a mensagem de commit'],
  pl: ['Otwórz', 'Dodaj do poczekalni', 'Odrzuć zmiany', 'Pokaż historię', 'Porównaj z niezmienioną wersją', 'Ignoruj i przestań śledzić', 'Odrzuć zmiany', 'Wszystkie niezatwierdzone zmiany pliku „{path}” zostaną odrzucone i nie będzie można ich przywrócić. Kontynuować?', 'Zmiany odrzucone', 'Ignoruj i przestań śledzić', 'Plik „{path}” zostanie dodany do .gitignore i przestanie być śledzony (plik lokalny zostanie zachowany). Kontynuować?', 'Zignorowano i przestano śledzić', 'Historia commitów', 'Ten plik nie ma historii commitów', 'Nie udało się odczytać historii: {message}', 'Porównaj z niezmienioną wersją', 'Nie udało się wygenerować komunikatu commita'],
  ru: ['Открыть', 'Проиндексировать', 'Отменить изменения', 'Посмотреть историю', 'Сравнить с неизменённой версией', 'Игнорировать и перестать отслеживать', 'Отменить изменения', 'Все незакоммиченные изменения «{path}» будут отменены без возможности восстановления. Продолжить?', 'Изменения отменены', 'Игнорировать и перестать отслеживать', '«{path}» будет добавлен в .gitignore и перестанет отслеживаться (локальный файл сохранится). Продолжить?', 'Добавлено в игнор, отслеживание прекращено', 'История коммитов', 'У этого файла нет истории коммитов', 'Не удалось прочитать историю: {message}', 'Сравнить с неизменённой версией', 'Не удалось сгенерировать сообщение коммита'],
  th: ['เปิด', 'Stage', 'ทิ้งการเปลี่ยนแปลง', 'ดูประวัติ', 'เปรียบเทียบกับเวอร์ชันที่ยังไม่แก้ไข', 'ไม่สนใจและหยุดติดตาม', 'ทิ้งการเปลี่ยนแปลง', 'จะทิ้งการเปลี่ยนแปลงที่ยังไม่คอมมิตทั้งหมดของ "{path}" และไม่สามารถกู้คืนได้ ดำเนินการต่อหรือไม่?', 'ทิ้งการเปลี่ยนแปลงแล้ว', 'ไม่สนใจและหยุดติดตาม', 'จะเพิ่ม "{path}" ลงใน .gitignore และหยุดติดตาม (ไฟล์ภายในเครื่องยังคงอยู่) ดำเนินการต่อหรือไม่?', 'ไม่สนใจและหยุดติดตามแล้ว', 'ประวัติคอมมิต', 'ไฟล์นี้ไม่มีประวัติคอมมิต', 'อ่านประวัติไม่สำเร็จ: {message}', 'เปรียบเทียบกับเวอร์ชันที่ยังไม่แก้ไข', 'สร้างข้อความคอมมิตไม่สำเร็จ'],
  tr: ['Aç', 'Sahnele', 'Değişiklikleri geri al', 'Geçmişi görüntüle', 'Değiştirilmemiş sürümle karşılaştır', 'Yoksay ve izlemeyi bırak', 'Değişiklikleri geri al', '"{path}" için tüm işlenmemiş değişiklikler geri alınacak ve kurtarılamayacak. Devam edilsin mi?', 'Değişiklikler geri alındı', 'Yoksay ve izlemeyi bırak', '"{path}" .gitignore dosyasına eklenecek ve izlenmeyecek (yerel dosya korunur). Devam edilsin mi?', 'Yoksayıldı ve izleme bırakıldı', 'Commit geçmişi', 'Bu dosyanın commit geçmişi yok', 'Geçmiş okunamadı: {message}', 'Değiştirilmemiş sürümle karşılaştır', 'Commit mesajı oluşturulamadı'],
  id: ['Buka', 'Panggungkan', 'Buang perubahan', 'Lihat riwayat', 'Bandingkan dengan versi yang belum diubah', 'Abaikan dan berhenti melacak', 'Buang perubahan', 'Semua perubahan yang belum di-commit pada "{path}" akan dibuang dan tidak dapat dipulihkan. Lanjutkan?', 'Perubahan dibuang', 'Abaikan dan berhenti melacak', '"{path}" akan ditambahkan ke .gitignore dan berhenti dilacak (file lokal tetap disimpan). Lanjutkan?', 'Diabaikan dan berhenti dilacak', 'Riwayat commit', 'File ini tidak memiliki riwayat commit', 'Gagal membaca riwayat: {message}', 'Bandingkan dengan versi yang belum diubah', 'Gagal membuat pesan commit'],
  az: ['Aç', 'Stage et', 'Dəyişiklikləri ləğv et', 'Tarixçəyə bax', 'Dəyişdirilməmiş versiya ilə müqayisə et', 'İgnor et və izləməni dayandır', 'Dəyişiklikləri ləğv et', '"{path}" üçün bütün commit edilməmiş dəyişikliklər ləğv olunacaq və geri qaytarıla bilməyəcək. Davam edilsin?', 'Dəyişikliklər ləğv edildi', 'İgnor et və izləməni dayandır', '"{path}" .gitignore faylına əlavə olunacaq və izlənməyəcək (lokal fayl saxlanılır). Davam edilsin?', 'İgnor edildi və izləmə dayandırıldı', 'Commit tarixçəsi', 'Bu faylın commit tarixçəsi yoxdur', 'Tarixçə oxunmadı: {message}', 'Dəyişdirilməmiş versiya ilə müqayisə et', 'Commit mesajı yaradılmadı'],
};

for (const [locale, values] of Object.entries(t)) {
  const file = path.join(dir, `${locale}.ts`);
  let src = fs.readFileSync(file, 'utf8');
  if (src.includes("'workspaceGit.ctxOpen'")) continue;
  const nl = src.includes('\r\n') ? '\r\n' : '\n';
  const lines = keys.map((key, i) => `  'workspaceGit.${key}': '${values[i].replace(/'/g, "\\'")}',`).join(nl);
  const anchor = src.match(/^  'workspaceGit\.abortConfirm':.*$/m);
  if (!anchor) throw new Error(`${locale}.ts 找不到 workspaceGit.abortConfirm`);
  src = src.replace(anchor[0], `${anchor[0]}${nl}${lines}`);
  fs.writeFileSync(file, src, 'utf8');
}
```

`az` 的语言包文件名是 `az.ts`，脚本键名 `az` 对应；`zh-CN` 已在 Step 1 手工加过，脚本会因 `ctxOpen` 存在而跳过。

- [ ] **Step 3: 运行校验**

Run: `cd LubanAgentWebHost/web; npm run i18n:check`
Expected: `i18n 校验通过：14 个语言包，各 N 条文案。`

- [ ] **Step 4: 删除临时脚本**

Run: `Remove-Item sync-i18n.mjs`（当前目录 `LubanAgentWebHost/web`）
Expected: 文件不存在。

- [ ] **Step 5: 不提交**

---

## Task 12: 全量验证与冒烟

**Files:** 无新增。

- [ ] **Step 1: 后端构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 0 error。

- [ ] **Step 2: 后端测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 通过；环境依赖用例失败时单独记录并说明。

- [ ] **Step 3: 前端构建与 i18n**

Run: `cd LubanAgentWebHost/web; npm run i18n:check; npx tsc --noEmit; npm run build`
Expected: 三项都成功。

- [ ] **Step 4: 手动冒烟**

启动 `LubanAgentWebHost`，打开项目管理器 → git 管理：

1. 点 sparkles：整面板出现遮罩，左栏 / 右栏 / 提交按钮均点不动；断开模型配置后重试，失败弹窗显示原因。
2. 展开 / 折叠目录；确认四个分区都在各自树内，勾选框与 MM 双行同步。
3. 右键各文件：打开（右栏 diff 不变页签）、暂存（勾选恢复）、撤销（确认后状态消失）、比较（右栏顶部显示比较提示）、历史（列表或空态）、忽略（未跟踪直接生效，已跟踪先确认）。
4. 切工作区 / 刷新：不残留旧仓库菜单与遮罩。

- [ ] **Step 5: 报告改动清单**

列出修改文件与验证命令输出；说明未提交原因（工作区已有无关未提交改动）。

---

## Self-Review

- **Spec coverage**：遮罩/失败弹窗（Task 10）、目录树（Task 6/7）、右键六项（Task 3/4/5/10）、历史（Task 8）、比较 HEAD（Task 5/9）、i18n（Task 11）、测试（Task 1–5、12）。
- **Placeholder scan**：无 TBD / TODO；每个代码步骤给了完整实现或完整命令。
- **Type consistency**：`GitFileRequest` 在 Task 3 定义、Task 4 复用；`GitLogEntry` → `GitCommitDto`；前端 `base` 在 `getGitDiff` / `SelectedFile` / `WorkspaceGitDiff` 三处命名一致；`directoryEntry` 从 `gitTree` 传到菜单。
- **已知取舍**：目录型未跟踪条目只允许「忽略」，避免递归删除；历史只读列表，不提供逐提交 diff；未跟踪仍显示 `U`。
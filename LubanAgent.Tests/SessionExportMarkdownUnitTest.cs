/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SessionExportMarkdownUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/15
*描述：会话导出 Markdown 构建器：头部、角色、段落、工具调用、附件与文件名净化
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class SessionExportMarkdownUnitTest
{
    private static SessionMessage Message(
        string role,
        string content = "",
        string? thinking = null,
        string? toolCalls = null,
        string? segments = null,
        string? attachments = null,
        string? status = null)
        => new()
        {
            Id = 1,
            SessionId = "s-1",
            Role = role,
            Content = content,
            Thinking = thinking,
            ToolCalls = toolCalls,
            Segments = segments,
            Attachments = attachments,
            Status = status,
            CreatedAt = new DateTime(2026, 12, 15, 13, 58, 0),
        };

    [TestMethod]
    public void 空消息列表_仅头部与暂无消息提示()
    {
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", []);

        StringAssert.StartsWith(markdown, "# 测试会话");
        StringAssert.Contains(markdown, "- 会话 ID：s-1");
        StringAssert.Contains(markdown, "- 消息数：0");
        StringAssert.Contains(markdown, "（该会话暂无消息）");
        Assert.IsFalse(markdown.Contains("## "));
    }

    [TestMethod]
    public void 角色标签与时间标题()
    {
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1",
        [
            Message("user", "你好"),
            Message("assistant", "回复"),
            Message("system", "系统说明"),
            Message("summary", "摘要内容"),
        ]);

        StringAssert.Contains(markdown, "## 用户 · 2026-12-15 13:58");
        StringAssert.Contains(markdown, "## 助手 · 2026-12-15 13:58");
        StringAssert.Contains(markdown, "## 系统 · 2026-12-15 13:58");
        StringAssert.Contains(markdown, "## 摘要 · 2026-12-15 13:58");
        StringAssert.Contains(markdown, "你好");
        StringAssert.Contains(markdown, "回复");
        StringAssert.Contains(markdown, "- 消息数：4");
    }

    [TestMethod]
    public void 有段落按发生顺序渲染_思考折叠_连续工具合并()
    {
        var segments = """
            [
              {"kind":"text","text":"先看文件"},
              {"kind":"thinking","text":"想想路径"},
              {"kind":"tool","name":"Read","callId":"c1","arguments":"{\"path\":\"a.txt\"}","status":"done"},
              {"kind":"tool","name":"Bash","callId":"c2","arguments":"{\"cmd\":\"ls\"}","status":"failed","error":"找不到命令"},
              {"kind":"text","text":"再总结"}
            ]
            """;
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("assistant", "兜底正文", segments: segments)]);

        // 正文走段落，不落「兜底正文」
        Assert.IsFalse(markdown.Contains("兜底正文"));
        // 按发生顺序：text → 思考块 → 工具块 → text
        var textIndex = markdown.IndexOf("先看文件", StringComparison.Ordinal);
        var thinkingIndex = markdown.IndexOf("<summary>思考</summary>", StringComparison.Ordinal);
        var toolIndex = markdown.IndexOf("<summary>工具调用（2）</summary>", StringComparison.Ordinal);
        var tailIndex = markdown.IndexOf("再总结", StringComparison.Ordinal);
        Assert.IsTrue(textIndex >= 0 && thinkingIndex > textIndex && toolIndex > thinkingIndex && tailIndex > toolIndex);
        StringAssert.Contains(markdown, "想想路径");
        StringAssert.Contains(markdown, "- Read（done）`{\"path\":\"a.txt\"}`");
        StringAssert.Contains(markdown, "- Bash（failed）`{\"cmd\":\"ls\"}` ← 找不到命令");
    }

    [TestMethod]
    public void 无段落_正文思考与工具调用列表_坏工具JSON原文兜底()
    {
        var toolCalls = """[{"callId":"c1","name":"Read","arguments":"{\"path\":\"a.txt\"}"}]""";
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1",
            [Message("assistant", "正文", thinking: "思考内容", toolCalls: toolCalls)]);

        StringAssert.Contains(markdown, "正文");
        StringAssert.Contains(markdown, "<summary>思考</summary>");
        StringAssert.Contains(markdown, "思考内容");
        StringAssert.Contains(markdown, "- Read`{\"path\":\"a.txt\"}`");

        var bad = SessionExportMarkdown.Build("测试会话", "s-1",
            [Message("assistant", "正文", toolCalls: "{不是JSON")]);
        StringAssert.Contains(bad, "<summary>工具调用</summary>");
        StringAssert.Contains(bad, "{不是JSON");
    }

    [TestMethod]
    public void 附件文件名列表_坏JSON省略()
    {
        var attachments = """[{"FileName":"a.png","MediaType":"image/png","FileSize":10},{"FileName":"b.md","MediaType":"text/markdown","FileSize":5}]""";
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("user", "看图", attachments: attachments)]);

        StringAssert.Contains(markdown, "- 附件：a.png、b.md");

        var bad = SessionExportMarkdown.Build("测试会话", "s-1", [Message("user", "看图", attachments: "{坏了")]);
        Assert.IsFalse(bad.Contains("- 附件"));
    }

    [TestMethod]
    public void 文件名净化_非法字符剔除_超长截断_空标题回退()
    {
        Assert.AreEqual("会话导出.md", SessionExportMarkdown.BuildFileName(null));
        Assert.AreEqual("会话导出.md", SessionExportMarkdown.BuildFileName("   "));
        Assert.AreEqual("abcdefghij.md", SessionExportMarkdown.BuildFileName("a/b\\c:d*e?f\"g<h>i|j"));

        var longName = SessionExportMarkdown.BuildFileName(new string('长', 120));
        Assert.AreEqual(83, longName.Length);   // 80 字 + ".md" 3 字符
    }

    [TestMethod]
    public void 中断状态标注在标题行()
    {
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("assistant", "半截", status: "interrupted")]);

        StringAssert.Contains(markdown, "## 助手 · 2026-12-15 13:58:00（interrupted）");
    }

    [TestMethod]
    public void 段落JSON字段大小写不敏感()
    {
        var segments = """[{"Kind":"text","Text":"大写字段"},{"Kind":"tool","Name":"Read","Arguments":"{}","Status":"done"}]""";
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("assistant", "兜底", segments: segments)]);

        StringAssert.Contains(markdown, "大写字段");
        StringAssert.Contains(markdown, "- Read（done）`{}`");
        Assert.IsFalse(markdown.Contains("兜底"));
    }

    [TestMethod]
    public void 工具入参超长截断到200字()
    {
        var longArgs = new string('x', 300);
        var segments = $$"""[{"kind":"tool","name":"Read","arguments":"{{longArgs}}","status":"done"}]""";
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("assistant", "正文", segments: segments)]);

        StringAssert.Contains(markdown, new string('x', 200) + "…");
        Assert.IsFalse(markdown.Contains(new string('x', 201)));
    }

    [TestMethod]
    public void qa留痕_逐题渲染题型问题与答案()
    {
        var segments = """
            {
              "cancelled": false,
              "questions": [
                {"question":"用哪个库？","header":"数据库","kind":"single","labels":["PostgreSQL"],"freeText":null},
                {"question":"补充说明","kind":"text","labels":[],"freeText":"自建 MySQL 8"}
              ]
            }
            """;
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("qa", "已作答 2 题", segments: segments)]);

        StringAssert.Contains(markdown, "## 问答 · 2026-12-15 13:58:00");
        StringAssert.Contains(markdown, "【单选】数据库：用哪个库？");
        StringAssert.Contains(markdown, "选择：PostgreSQL");
        StringAssert.Contains(markdown, "【问答】补充说明");
        StringAssert.Contains(markdown, "文本：自建 MySQL 8");
    }

    [TestMethod]
    public void qa留痕_取消作答逐题标注已跳过()
    {
        var segments = """
            {"cancelled":true,"questions":[{"question":"是否批准？","kind":"single","labels":[],"freeText":null}]}
            """;
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1", [Message("qa", "已跳过作答", segments: segments)]);

        StringAssert.Contains(markdown, "【单选】是否批准？");
        StringAssert.Contains(markdown, "已跳过");
        Assert.IsFalse(markdown.Contains("选择："));
    }

    [TestMethod]
    public void qa留痕_segments损坏退回正文摘要()
    {
        var markdown = SessionExportMarkdown.Build("测试会话", "s-1",
            [Message("qa", "已跳过作答", segments: "{坏了")]);

        StringAssert.Contains(markdown, "已跳过作答");
    }
}

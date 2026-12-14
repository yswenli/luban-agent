/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebVisualCompanionUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣 Web 宿主实现——会话映射、屏幕版本、事件清理与页面拼装
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentWebHost.Controllers;
using LubanAgentWebHost.Services;

/// <summary>
/// 视觉伴侣的 Web 宿主实现：不拉进程，经宿主自身端口出面板。
/// </summary>
[TestClass]
public class WebVisualCompanionUnitTest
{
    private const string BaseAddress = "http://192.168.3.215:18080";

    private static string NewTempDirectory()
        => Path.Combine(Path.GetTempPath(), "luban-web-visual-companion-" + Guid.NewGuid().ToString("N"));

    private static void TryDelete(string path)
    {
        try
        {
            if (Directory.Exists(path)) Directory.Delete(path, true);
        }
        catch
        {
            // 测试清理失败不影响结论
        }
    }

    /// <summary>从面板 url 里取回 token（控制器就是靠它路由到会话目录）。</summary>
    private static string TokenOf(string url)
    {
        var query = new Uri(url).Query.TrimStart('?');
        foreach (var pair in query.Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var parts = pair.Split('=', 2);
            if (parts.Length == 2 && parts[0] == "token") return Uri.UnescapeDataString(parts[1]);
        }

        throw new InvalidOperationException("url 里没有 token：" + url);
    }

    /// <summary>
    /// 启动只登记会话：目录创建、url 走宿主端口、pid 为空；同会话复用且刷新为当前地址。
    /// </summary>
    [TestMethod]
    public async Task Start_RegistersSession_ThenReuses()
    {
        var root = NewTempDirectory();
        var brainstorm = Path.Combine(root, "brainstorm");
        var server = new WebVisualCompanionServer(() => BaseAddress);

        try
        {
            var (info, reused) = await server.StartAsync("session-1", Path.Combine(root, "assets"), brainstorm);

            Assert.IsFalse(reused);
            Assert.AreEqual(18080, info.Port);
            Assert.IsNull(info.Pid, "Web 宿主不拉 node 进程，pid 应为空");
            StringAssert.StartsWith(info.Url, BaseAddress + "/visualcompanion/panel?token=");
            Assert.IsTrue(Directory.Exists(info.ScreenDirectory), "屏幕目录未创建");
            Assert.IsTrue(Directory.Exists(info.StateDirectory), "状态目录未创建");
            Assert.AreEqual(info.Url, server.Get("session-1")!.Url);
            var token = TokenOf(info.Url);
            Assert.IsNotNull(server.FindPanel(token), "按 token 应能找到面板");

            var (again, reusedAgain) = await server.StartAsync("session-1", Path.Combine(root, "assets"), brainstorm);
            Assert.IsTrue(reusedAgain);
            Assert.AreEqual(info.ScreenDirectory, again.ScreenDirectory);
            Assert.AreEqual(token, TokenOf(again.Url), "复用不应换 token");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 新屏幕出现时清空上一屏的事件；同一屏幕内追加的事件保留。
    /// </summary>
    [TestMethod]
    public async Task Snapshot_ClearsEventsOnlyWhenScreenChanges()
    {
        var root = NewTempDirectory();
        var server = new WebVisualCompanionServer(() => BaseAddress);

        try
        {
            var (info, _) = await server.StartAsync("session-2", Path.Combine(root, "assets"), Path.Combine(root, "brainstorm"));
            var panel = server.FindPanel(TokenOf(info.Url))!;

            var empty = server.Snapshot(panel);
            Assert.AreEqual("empty", empty.Version);
            Assert.IsNull(empty.FileName);

            // 第一屏出现：之前累积的事件被清掉（对应 node 的 screen-added 语义）
            File.WriteAllText(Path.Combine(info.ScreenDirectory, "layout.html"), "<h2>layout</h2>");
            var first = server.Snapshot(panel);
            StringAssert.Contains(first.Version, "layout.html");
            Assert.AreEqual("layout.html", first.FileName);
            Assert.IsFalse(File.Exists(panel.EventsPath), "新屏幕出现后应清空事件");

            server.AppendEvent(panel, """{"type":"click","choice":"a"}""");
            Assert.IsTrue(File.Exists(panel.EventsPath), "事件未写入");
            server.Snapshot(panel);
            Assert.IsTrue(File.Exists(panel.EventsPath), "同一屏幕不应清事件");

            // 第二屏更新：事件再次被清
            var secondPath = Path.Combine(info.ScreenDirectory, "layout-v2.html");
            File.WriteAllText(secondPath, "<h2>layout v2</h2>");
            File.SetLastWriteTimeUtc(secondPath, DateTime.UtcNow.AddMinutes(1));
            var second = server.Snapshot(panel);
            Assert.AreEqual("layout-v2.html", second.FileName);
            Assert.IsFalse(File.Exists(panel.EventsPath), "新屏幕出现后应清空事件");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 停止后 token 失效，并写出 server-stopped 标记（与 node 实现同名）。
    /// </summary>
    [TestMethod]
    public async Task Stop_RemovesPanel_AndWritesMarker()
    {
        var root = NewTempDirectory();
        var server = new WebVisualCompanionServer(() => BaseAddress);

        try
        {
            var (info, _) = await server.StartAsync("session-3", Path.Combine(root, "assets"), Path.Combine(root, "brainstorm"));
            var token = TokenOf(info.Url);

            var stopped = server.Stop("session-3");
            Assert.IsNotNull(stopped);
            Assert.AreEqual(info.Url, stopped!.Url);
            Assert.IsNull(server.Get("session-3"));
            Assert.IsNull(server.FindPanel(token));
            Assert.IsTrue(File.Exists(Path.Combine(info.StateDirectory, "server-stopped")));
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 资源名只接受内容目录下的单段文件名，路径分隔符与越界一律拒绝。
    /// </summary>
    [TestMethod]
    public void ResolveContentFile_RejectsTraversal()
    {
        var root = NewTempDirectory();
        var content = Path.Combine(root, "content");
        Directory.CreateDirectory(content);

        try
        {
            File.WriteAllText(Path.Combine(content, "shot.png"), "x");

            Assert.IsNotNull(VisualCompanionController.ResolveContentFile(content, "shot.png"));
            Assert.IsNull(VisualCompanionController.ResolveContentFile(content, "../shot.png"));
            Assert.IsNull(VisualCompanionController.ResolveContentFile(content, "..\\shot.png"));
            Assert.IsNull(VisualCompanionController.ResolveContentFile(content, "sub/shot.png"));
            Assert.IsNull(VisualCompanionController.ResolveContentFile(content, "missing.png"));
            Assert.IsNull(VisualCompanionController.ResolveContentFile(content, " "));
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 外壳页把模型内容放进不带同源权限的沙箱 iframe，点击经 postMessage 回外层。
    /// </summary>
    [TestMethod]
    public void PanelPage_IsSandboxedWithoutSameOrigin()
    {
        var html = VisualCompanionPages.BuildPanelPage("tok-1");

        StringAssert.Contains(html, "sandbox=\"allow-scripts\"");
        Assert.IsFalse(html.Contains("allow-same-origin", StringComparison.Ordinal), "不得给模型内容同源权限");
        StringAssert.Contains(html, "luban-visual-event");
        StringAssert.Contains(html, "tok-1");
    }

    /// <summary>
    /// 片段套外壳模板并注入助手；完整文档原样保留，只注入助手。
    /// </summary>
    [TestMethod]
    public void BuildScreen_WrapsFragment_AndPreservesFullDocument()
    {
        const string template = "<html><body><header>frame</header><!-- CONTENT --></body></html>";
        const string helper = "window.__helper = 1;";

        var fragment = VisualCompanionPages.BuildScreen("<h2>hi</h2>", template, helper);
        StringAssert.Contains(fragment, "<header>frame</header>");
        StringAssert.Contains(fragment, "<h2>hi</h2>");
        StringAssert.Contains(fragment, helper);

        var full = VisualCompanionPages.BuildScreen("<!DOCTYPE html><html><body><p>own</p></body></html>", template, helper);
        Assert.IsFalse(full.Contains("<header>frame</header>", StringComparison.Ordinal), "完整文档不应套模板");
        StringAssert.Contains(full, "<p>own</p>");
        StringAssert.Contains(full, helper);
    }

    /// <summary>内容类型按扩展名给出，未知扩展名按二进制流。</summary>
    [TestMethod]
    public void ContentTypeFor_KnownAndUnknownExtensions()
    {
        Assert.AreEqual("text/html; charset=utf-8", VisualCompanionPages.ContentTypeFor("a.html"));
        Assert.AreEqual("image/png", VisualCompanionPages.ContentTypeFor("a.PNG"));
        Assert.AreEqual("application/octet-stream", VisualCompanionPages.ContentTypeFor("a.bin"));
    }
}
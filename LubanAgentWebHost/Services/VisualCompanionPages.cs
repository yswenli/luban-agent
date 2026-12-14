/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：VisualCompanionPages
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣面板的页面拼装（外壳页、屏幕页、等待页与内容类型判定）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 视觉伴侣面板的页面拼装（纯逻辑，便于单测）。
/// </summary>
/// <remarks>
/// 屏幕页运行在 <c>sandbox="allow-scripts"</c>（<b>不含</b> <c>allow-same-origin</c>）的 iframe 里：
/// 模型产出的 HTML 因此拿不到宿主的同源权限，无法直接调用 <c>/file/saveText</c>、<c>/agent/chat</c>
/// 之类的接口；点击只经 <c>postMessage</c> 交给外壳页，由外壳页带 Cookie 回写。
/// </remarks>
internal static class VisualCompanionPages
{
    /// <summary>屏幕外壳模板里的内容占位标记。</summary>
    private const string ContentMarker = "<!-- CONTENT -->";

    /// <summary>内容类型表（与 node 实现同样的白名单）。</summary>
    private static readonly Dictionary<string, string> ContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".html"] = "text/html; charset=utf-8",
        [".htm"] = "text/html; charset=utf-8",
        [".css"] = "text/css; charset=utf-8",
        [".js"] = "application/javascript; charset=utf-8",
        [".json"] = "application/json; charset=utf-8",
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".gif"] = "image/gif",
        [".svg"] = "image/svg+xml",
        [".webp"] = "image/webp",
        [".ico"] = "image/x-icon",
        [".woff"] = "font/woff",
        [".woff2"] = "font/woff2"
    };

    /// <summary>
    /// 判断内容是否已经是完整文档（含 <c>&lt;!doctype&gt;</c> 或 <c>&lt;html&gt;</c> 开头）。
    /// </summary>
    /// <param name="html">屏幕内容。</param>
    /// <returns>完整文档返回 true（原样输出）；片段返回 false（套外壳模板）。</returns>
    internal static bool IsFullDocument(string? html)
    {
        if (string.IsNullOrWhiteSpace(html)) return false;

        var trimmed = html.AsSpan().TrimStart();
        return trimmed.StartsWith("<!doctype", StringComparison.OrdinalIgnoreCase)
               || trimmed.StartsWith("<html", StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>
    /// 把内容片段套进外壳模板。
    /// </summary>
    /// <param name="content">屏幕内容。</param>
    /// <param name="template">外壳模板（含 <c>&lt;!-- CONTENT --&gt;</c> 标记）。</param>
    /// <returns>完整 HTML。</returns>
    internal static string WrapInFrame(string content, string template)
    {
        if (string.IsNullOrEmpty(template)) return content;
        return template.Replace(ContentMarker, content, StringComparison.Ordinal);
    }

    /// <summary>
    /// 在 <c>&lt;/body&gt;</c> 前注入点击助手脚本；没有 body 时追加到末尾。
    /// </summary>
    /// <param name="html">页面 HTML。</param>
    /// <param name="helper">助手脚本内容（不含 script 标签）。</param>
    /// <returns>注入后的 HTML。</returns>
    internal static string InjectHelper(string html, string? helper)
    {
        if (string.IsNullOrWhiteSpace(helper)) return html;

        var injection = "<script>\n" + helper + "\n</script>";
        var index = html.IndexOf("</body>", StringComparison.OrdinalIgnoreCase);
        return index >= 0
            ? string.Concat(html.AsSpan(0, index), injection, "\n", html.AsSpan(index))
            : html + "\n" + injection;
    }

    /// <summary>
    /// 拼装屏幕页：完整文档原样输出，片段套外壳模板，两者都注入点击助手。
    /// </summary>
    /// <param name="raw">屏幕文件内容。</param>
    /// <param name="template">外壳模板文本；缺失时只做脚本注入。</param>
    /// <param name="helper">点击助手脚本文本。</param>
    /// <returns>可直接回传浏览器的 HTML。</returns>
    internal static string BuildScreen(string raw, string? template, string? helper)
    {
        var html = IsFullDocument(raw) || string.IsNullOrEmpty(template)
            ? raw
            : WrapInFrame(raw, template);
        return InjectHelper(html, helper);
    }

    /// <summary>
    /// 等待模型推送第一张屏幕时的占位页。
    /// </summary>
    /// <returns>完整 HTML。</returns>
    internal static string BuildWaitingPage() => """
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>视觉伴侣</title>
<style>
  html, body { height: 100%; margin: 0; }
  body { display: flex; align-items: center; justify-content: center; background: #f5f5f7; color: #86868b;
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  .waiting { text-align: center; }
  .waiting .ring { width: 34px; height: 34px; margin: 0 auto 1rem; border: 3px solid #d1d1d6;
                   border-top-color: #0071e3; border-radius: 50%; animation: spin 1s linear infinite; }
  .waiting h1 { font-size: 1rem; font-weight: 500; color: #1d1d1f; margin: 0 0 .35rem; }
  .waiting p { font-size: .82rem; margin: 0; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-color-scheme: dark) {
    body { background: #1d1d1f; color: #aeaeb2; }
    .waiting h1 { color: #f5f5f7; }
    .waiting .ring { border-color: #424245; border-top-color: #0a84ff; }
  }
</style>
</head>
<body>
  <div class="waiting">
    <div class="ring"></div>
    <h1>正在等待模型推送画面</h1>
    <p>画面出现后会自动刷新，无需手动操作。</p>
  </div>
</body>
</html>
""";

    /// <summary>
    /// 拼装面板外壳页：顶栏 + 沙箱屏幕 iframe + 选择提示，并内联版本轮询与点击回写脚本。
    /// </summary>
    /// <param name="token">面板令牌。</param>
    /// <returns>完整 HTML。</returns>
    /// <remarks>
    /// 版本轮询约 1 秒一次：SAEA 的 WebSocket 支持不确定，轮询是这里唯一稳定可靠的推送方式，
    /// 面板自身流量很小（一次几十字节）。
    /// </remarks>
    internal static string BuildPanelPage(string token)
    {
        var tokenLiteral = AgentApiJson.Serialize(token);
        var tokenAttribute = WebUtility.HtmlEncode(token);

        return $$"""
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>视觉伴侣</title>
<style>
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { display: flex; flex-direction: column; background: #f5f5f7; color: #1d1d1f;
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  header { display: flex; align-items: center; gap: .45rem; padding: .55rem 1rem;
           background: #fff; border-bottom: 1px solid #d1d1d6; font-size: .8rem; }
  header .dot { width: 7px; height: 7px; border-radius: 50%; background: #34c759; flex-shrink: 0; }
  header #file { color: #86868b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #screen { flex: 1; width: 100%; border: 0; background: #fff; }
  footer { padding: .5rem 1rem; background: #fff; border-top: 1px solid #d1d1d6;
           font-size: .78rem; color: #86868b; text-align: center; }
  footer .picked { color: #0071e3; font-weight: 600; }
  @media (prefers-color-scheme: dark) {
    body { background: #1d1d1f; color: #f5f5f7; }
    header, footer { background: #2d2d2f; border-color: #424245; }
    header #file { color: #aeaeb2; }
    #screen { background: #2d2d2f; }
  }
</style>
</head>
<body>
<header>
  <span class="dot"></span>
  <span id="status">等待模型推送画面…</span>
  <span id="file"></span>
</header>
<iframe id="screen" title="视觉伴侣画面" sandbox="allow-scripts"
        src="/visualcompanion/screen?token={{tokenAttribute}}"></iframe>
<footer id="hint">在画面上点选选项即可记录选择；回到对话继续。</footer>
<script>
(function () {
  var TOKEN = {{tokenLiteral}};
  var iframe = document.getElementById('screen');
  var statusText = document.getElementById('status');
  var fileText = document.getElementById('file');
  var hint = document.getElementById('hint');
  var current = null;
  var pending = false;

  function url(action, extra) {
    return '/visualcompanion/' + action + '?token=' + encodeURIComponent(TOKEN) + (extra || '');
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function poll() {
    if (pending) return;
    pending = true;
    fetch(url('version'), { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      .then(function (res) { return res.json(); })
      .then(function (envelope) {
        if (!envelope || !envelope.success || !envelope.data) return;
        var version = envelope.data.version || 'empty';
        if (version === current) return;
        current = version;
        fileText.textContent = envelope.data.file || '';
        statusText.textContent = envelope.data.file ? '已连接' : '等待模型推送画面…';
        iframe.src = url('screen', '&v=' + encodeURIComponent(version));
      })
      .catch(function () { /* 会话过期或宿主重启：下一轮继续尝试 */ })
      .then(function () { pending = false; });
  }

  poll();
  setInterval(poll, 1000);

  window.addEventListener('message', function (e) {
    var data = e.data;
    if (!data || data.type !== 'luban-visual-event' || !data.event) return;

    var event = data.event;
    var body = {
      token: TOKEN,
      type: event.type || 'click',
      choice: event.choice || null,
      text: event.text || null,
      id: event.id || null,
      timestamp: event.timestamp || Date.now()
    };

    fetch(url('choice'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ payload: JSON.stringify(body) })
    })
      .then(function (res) { return res.json(); })
      .then(function (envelope) {
        if (!envelope || !envelope.success) return;
        var label = event.choice ? '（<span class="picked">' + escapeHtml(event.choice) + '</span>）' : '';
        hint.innerHTML = '已记录你的选择' + label + '，请回到对话继续。';
      })
      .catch(function () { /* 记录失败不打断用户操作 */ });
  });
})();
</script>
</body>
</html>
""";
    }

    /// <summary>
    /// 按文件扩展名取内容类型。
    /// </summary>
    /// <param name="path">文件名或路径。</param>
    /// <returns>内容类型；未知扩展名按二进制流处理。</returns>
    internal static string ContentTypeFor(string path)
        => ContentTypes.TryGetValue(Path.GetExtension(path), out var contentType)
            ? contentType
            : "application/octet-stream";
}
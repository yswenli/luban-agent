/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： PetAssetController
*描述：桌宠音频下发接口
*
*****************************************************************************/

using System.Text.RegularExpressions;

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠音频资源下发。
/// </summary>
/// <remarks>
/// 为什么需要这个端点：SAEA 的静态通道只给白名单扩展名配 MIME
/// （.html/.htm/.css/.js/.png/.jpg/.jpeg/.gif/.svg/.ico/.txt），
/// 打包产物里的 .mp3 走静态托管取不到可用的 Content-Type，浏览器会拒绝解码。
/// 这里用 <see cref="BigDataResult"/> 显式指定 <c>audio/mpeg</c> 下发，绕开静态 MIME 限制。
/// 只接受「物种-情绪-变体」形状的名字（如 <c>cat-happy-mew</c>），不接受任意路径，避免目录穿越。
/// </remarks>
public sealed class PetAssetController : Controller
{
    /// <summary>
    /// 资源名规则：物种前缀（cat/dog）+ 短横线分隔的小写标识。
    /// </summary>
    /// <remarks>
    /// 只允许字母数字与短横线，因此天然排除 <c>/</c>、<c>\</c>、<c>.</c>，无法拼出上级目录。
    /// </remarks>
    private static readonly Regex NamePattern = new(
        "^(cat|dog)-[a-z0-9]+(?:-[a-z0-9]+)*$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    /// <summary>读取桌宠音频。</summary>
    /// <param name="name">
    /// 资源名（不含扩展名），形如 <c>cat-happy-mew</c>；
    /// 磁盘位置优先查 <c>wwwroot/pet-audio/sfx/{资源名}.mp3</c>，回退 <c>{物种}/{去掉物种前缀的名字}.mp3</c>。
    /// </param>
    /// <returns>音频流；名称不合法或文件缺失时 404。</returns>
    [HttpGet]
    public ActionResult Asset(string? name)
    {
        var key = (name ?? string.Empty).Trim().ToLowerInvariant();
        var match = NamePattern.Match(key);
        if (!match.Success)
        {
            return NotFoundContent();
        }

        var path = FindAsset(match.Groups[1].Value, key[(match.Groups[1].Value.Length + 1)..]);
        if (path is null)
        {
            return NotFoundContent();
        }

        // 音频只有几十 KB，直接整段读入即可；用 FileResult 显式给 contentType
        var bytes = System.IO.File.ReadAllBytes(path);
        return new FileResult(new MemoryStream(bytes), "audio/mpeg", HttpStatusCode.OK);
    }

    private static ContentResult NotFoundContent() =>
        new("not found", Encoding.UTF8, WebFileKinds.TextContentType)
        {
            Status = HttpStatusCode.NotFound,
        };

    /// <summary>
    /// 在 wwwroot/pet-audio/sfx/ 与 {物种}/ 下找音频文件。
    /// </summary>
    /// <remarks>
    /// 文件名固定（无构建哈希），放在 wwwroot 的独立子目录而不是 assets：
    /// assets 是 Vite 的产物目录，每次构建会被清空。
    /// </remarks>
    private static string? FindAsset(string species, string slug)
    {
        var audioDir = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio"));
        // 非叫声的拟声音效集中放在 sfx/，文件名用完整资源名；纯叫声保留 {物种}/ 布局。
        // sfx/ 优先：构建输出按 PreserveNewest 拷贝，旧布局的残留副本不会被自动删除。
        var candidates = new[]
        {
            Path.GetFullPath(Path.Combine(audioDir, "sfx", species + "-" + slug + ".mp3")),
            Path.GetFullPath(Path.Combine(audioDir, species, slug + ".mp3")),
        };
        // 正则已排除路径分隔符，这里再逐个校验解析后的绝对路径仍在音频目录内（纵深防御）
        foreach (var path in candidates)
        {
            if (!path.StartsWith(audioDir + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }
            if (System.IO.File.Exists(path)) return path;
        }
        return null;
    }
}
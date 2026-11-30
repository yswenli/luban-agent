/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： PetAssetController
*描述：桌宠音频下发接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠音频资源下发。
/// </summary>
/// <remarks>
/// 为什么需要这个端点：SAEA 的静态通道只给白名单扩展名配 MIME
/// （.html/.htm/.css/.js/.png/.jpg/.jpeg/.gif/.svg/.ico/.txt），
/// 打包产物里的 .mp3 走静态托管取不到可用的 Content-Type，浏览器会拒绝解码。
/// 这里用 <see cref="BigDataResult"/> 显式指定 <c>audio/mpeg</c> 下发，绕开静态 MIME 限制。
/// 只允许固定白名单里的三个文件，不接受任意路径，避免目录穿越。
/// </remarks>
public sealed class PetAssetController : Controller
{
    /// <summary>允许下发的音频文件名（不含扩展名）。</summary>
    private static readonly HashSet<string> AllowedNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "purr",
        "handover_yowl",
        "tail_poke_yowl",
    };

    /// <summary>读取桌宠音频。</summary>
    /// <param name="name">音频名（不含扩展名），取值见 <see cref="AllowedNames"/>。</param>
    /// <returns>音频流；名称不在白名单或文件缺失时 404。</returns>
    [HttpGet]
    public ActionResult Asset(string? name)
    {
        var key = (name ?? string.Empty).Trim();
        if (!AllowedNames.Contains(key))
        {
            return new ContentResult("not found", Encoding.UTF8, WebFileKinds.TextContentType)
            {
                Status = HttpStatusCode.NotFound,
            };
        }

        var path = FindAsset(key);
        if (path is null)
        {
            return new ContentResult("not found", Encoding.UTF8, WebFileKinds.TextContentType)
            {
                Status = HttpStatusCode.NotFound,
            };
        }

        // 音频只有几十 KB，直接整段读入即可；用 FileResult 显式给 contentType
        var bytes = System.IO.File.ReadAllBytes(path);
        return new FileResult(new MemoryStream(bytes), "audio/mpeg", HttpStatusCode.OK);
    }

    /// <summary>
    /// 在 wwwroot/pet-audio 下找音频文件。
    /// </summary>
    /// <remarks>
    /// 文件名固定（无构建哈希），放在 wwwroot 的独立子目录而不是 assets：
    /// assets 是 Vite 的产物目录，每次构建会被清空。
    /// </remarks>
    private static string? FindAsset(string name)
    {
        var audioDir = Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio");
        var path = Path.Combine(audioDir, name + ".mp3");
        return System.IO.File.Exists(path) ? path : null;
    }
}
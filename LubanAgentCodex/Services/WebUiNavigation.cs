/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCodex.Services
*文件名：WebUiNavigation
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：内嵌浏览器的导航判定与外链处理（纯逻辑，便于单测）
*
*****************************************************************************/

namespace LubanAgentCodex.Services;

/// <summary>
/// 内嵌浏览器的导航规则。
/// </summary>
/// <remarks>
/// 本地服务页面留在窗口内（同源导航），其余地址交给系统默认浏览器，
/// 避免把外部站点塞进一个没有地址栏、也无法后退的窗口里。
/// </remarks>
public static class WebUiNavigation
{
    /// <summary>
    /// 判断目标地址是否与本地服务同源（协议、主机、端口都相同）。
    /// </summary>
    /// <param name="origin">本地服务基地址，如 <c>https://127.0.0.1:18080</c>。</param>
    /// <param name="request">待判定的目标地址。</param>
    /// <returns>同源返回 true；相对地址或不同源返回 false。</returns>
    public static bool IsSameOrigin(Uri origin, Uri request)
    {
        ArgumentNullException.ThrowIfNull(origin);
        ArgumentNullException.ThrowIfNull(request);

        if (!origin.IsAbsoluteUri || !request.IsAbsoluteUri)
        {
            return false;
        }

        return string.Equals(origin.Scheme, request.Scheme, StringComparison.OrdinalIgnoreCase)
               && string.Equals(origin.IdnHost, request.IdnHost, StringComparison.OrdinalIgnoreCase)
               && origin.Port == request.Port;
    }

    /// <summary>
    /// 用系统默认浏览器打开地址。
    /// </summary>
    /// <param name="uri">目标地址；必须是绝对地址。</param>
    /// <returns>成功交给系统处理返回 true，否则返回 false（调用方自行决定是否提示）。</returns>
    public static bool TryOpenInSystemBrowser(Uri uri)
    {
        if (uri is null || !uri.IsAbsoluteUri)
        {
            return false;
        }

        try
        {
            using var process = Process.Start(new ProcessStartInfo(uri.AbsoluteUri)
            {
                UseShellExecute = true
            });
            return true;
        }
        catch (Exception ex)
        {
            Logger.Warn($"打开外部浏览器失败：{ex.Message}");
            return false;
        }
    }
}
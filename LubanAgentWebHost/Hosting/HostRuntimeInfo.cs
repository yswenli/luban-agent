/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Hosting
*文件名：HostRuntimeInfo
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/9
*描述：宿主版本、框架版本与运行环境（「关于」弹窗与 401 提示页共用）
*
*****************************************************************************/

using System.Runtime.InteropServices;

namespace LubanAgentWebHost.Hosting;

/// <summary>
/// 宿主运行信息：版本、框架、.NET 运行时、操作系统与用户数据目录。
/// </summary>
/// <remarks>
/// 同一套信息出现在「关于」弹窗（已登录）与 401 提示页（未登录），
/// 这里集中取值，避免两处各自读程序集导致版本口径不一致。
/// 401 页只取版本与环境，不输出数据目录等本机路径。
/// </remarks>
internal static class HostRuntimeInfo
{
    /// <summary>宿主程序集版本（只保留语义版本，去掉 <c>+commit</c> 后缀）。</summary>
    public static string HostVersion { get; } = ReadVersion(typeof(HostRuntimeInfo).Assembly);

    /// <summary>LuBan.AIAgent 框架版本。</summary>
    public static string FrameworkVersion { get; } = ReadVersion(typeof(LuBanAgentOptions).Assembly);

    /// <summary>当前 .NET 运行时描述，如 <c>.NET 10.0.0</c>。</summary>
    public static string DotnetVersion => RuntimeInformation.FrameworkDescription;

    /// <summary>操作系统描述。</summary>
    public static string OsDescription => RuntimeInformation.OSDescription;

    /// <summary>用户级数据根目录（<c>~/.luban-agent</c>）。</summary>
    public static string DataDirectory => AgentHome.Root;

    /// <summary>
    /// 组装「关于」弹窗的运行信息；端口与协议取当前宿主设置。
    /// </summary>
    /// <param name="settings">宿主启动参数。</param>
    /// <param name="includeDataDirectory">是否返回数据根路径（仅管理员）。</param>
    /// <returns>运行信息。</returns>
    public static HostRuntimeDto ToDto(WebHostSettings settings, bool includeDataDirectory = true) => new(
        FrameworkVersion,
        DotnetVersion,
        OsDescription,
        includeDataDirectory ? DataDirectory : string.Empty,
        settings.Port,
        settings.UseHttps);

    /// <summary>读取程序集信息版本；缺失时回退到文件版本，再缺失返回 <c>unknown</c>。</summary>
    /// <param name="assembly">目标程序集。</param>
    /// <returns>语义版本字符串。</returns>
    private static string ReadVersion(Assembly assembly)
    {
        var informational = assembly
            .GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion;
        if (!string.IsNullOrWhiteSpace(informational))
        {
            return informational.Split('+')[0];
        }

        return assembly.GetName().Version?.ToString() ?? "unknown";
    }
}
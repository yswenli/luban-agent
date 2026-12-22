/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：AgentConfigOverlay
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：把设置表里的智能体全局配置叠加到 IConfiguration 上，并最后重放宿主 overrides。
*
*****************************************************************************/

#nullable enable

namespace LubanAgentWebHost.Services;

using System.Text;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 配置叠加器：把设置表内为真源的智能体配置（<c>agent.config</c>）叠进 <see cref="IConfiguration"/>，
/// 再把宿主 overrides 重放为最高优先级。
/// </summary>
/// <remarks>
/// <para>
/// 生效顺序固定为 <b>base（文件 + 环境变量 + 命令行）→ 表内 <c>agent.config</c> → 宿主 overrides</b>。
/// overrides 必须最后叠：日志/审计/插件状态路径由宿主按数据根现算，
/// 若被表内旧值盖回去，装到只读目录（macOS 的 /usr/local、Windows 的 Program Files）就会启动即写盘失败。
/// </para>
/// <para>
/// 表内无记录、记录不是合法 JSON 或为空时跳过数据库那一层（仍重放 overrides），只记告警、不抛异常——
/// 启动路径上一份脏配置不应阻断整个宿主起来。
/// </para>
/// <para>只做一次性叠加，不做热更新：保存成功后由前端提示「重启服务后生效」。</para>
/// </remarks>
public static class AgentConfigOverlay
{
    /// <summary>
    /// 配置节名称（外层包装键名）。
    /// </summary>
    private const string SectionName = "LuBanAgent";

    /// <summary>
    /// 按 base → <c>agent.config</c> → <paramref name="hostOverrides"/> 的顺序重建配置。
    /// </summary>
    /// <param name="baseConfiguration">基线配置（文件 + 环境变量 + 命令行）。</param>
    /// <param name="store">设置存储，<c>agent.config</c> 取自其全局分区。</param>
    /// <param name="hostOverrides">宿主现算的覆盖项，最后叠加、优先级最高。</param>
    /// <returns>重建后的 <see cref="IConfigurationRoot"/>。</returns>
    /// <exception cref="ArgumentNullException">
    /// <paramref name="baseConfiguration"/> 或 <paramref name="store"/> 为 null。
    /// </exception>
    public static IConfiguration Apply(
        IConfiguration baseConfiguration,
        ISettingStore store,
        IDictionary<string, string?> hostOverrides)
    {
        ArgumentNullException.ThrowIfNull(baseConfiguration);
        ArgumentNullException.ThrowIfNull(store);

        var builder = new ConfigurationBuilder().AddConfiguration(baseConfiguration);

        // 表内格式容忍带 LuBanAgent 外壳与裸节两种写法：归一化成裸节后再包回外壳交给 JSON 提供程序
        var sectionJson = ReadSectionJson(store);
        if (sectionJson is not null)
        {
            builder.AddJsonStream(new MemoryStream(Encoding.UTF8.GetBytes(Wrap(sectionJson))));
        }

        if (hostOverrides is { Count: > 0 })
        {
            builder.AddInMemoryCollection(hostOverrides);
        }

        return builder.Build();
    }

    /// <summary>
    /// 读表内 <c>agent.config</c> 并归一化成裸节 JSON。读库失败、无记录或不是合法 JSON 一律返回 <c>null</c>（记告警）。
    /// </summary>
    /// <param name="store">设置存储。</param>
    private static string? ReadSectionJson(ISettingStore store)
    {
        string? raw;
        try
        {
            raw = AgentConfigService.Read(store);
        }
        catch (Exception ex)
        {
            // 启动路径上读库失败（库未就绪 / 连接异常）不应阻断整个宿主起来：跳过数据库层即可
            Logger.Warn("读取智能体配置失败，已跳过数据库配置层", ex);
            return null;
        }

        if (raw is null) return null;

        var sectionJson = AgentConfigJson.Normalize(raw);

        if (sectionJson is null) Logger.Warn("智能体配置表内记录不是合法 JSON，已跳过数据库配置层");

        return sectionJson;
    }

    /// <summary>
    /// 把裸节 JSON 包回 <c>{"LuBanAgent": ...}</c> 外壳。
    /// </summary>
    /// <param name="sectionJson">已归一化的裸节 JSON（合法 JSON 对象）。</param>
    private static string Wrap(string sectionJson) => $"{{\"{SectionName}\":{sectionJson}}}";
}

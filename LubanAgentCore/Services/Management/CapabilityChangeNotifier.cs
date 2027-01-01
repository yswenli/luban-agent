/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilityChangeNotifier
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：能力资产变更通知实现（刷新已加载会话的注册表并标记重载）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

using LuBan.AIAgent.Hosting;

/// <summary>
/// 能力资产变更通知实现。
/// </summary>
/// <remarks>
/// <para>
/// 只处理**已在内存中**的会话运行时：注册表按会话 scope 隔离，逐个从会话 scope 解析后重读配置。
/// 未加载会话不需要处理——下轮构建 Agent 时会走 config 读取器重新读表。
/// </para>
/// <para>
/// 重读之后只标记 <see cref="SessionRuntime.RequestReload"/>：正在跑的回合不会被打断，
/// 下一轮开头由框架重建 Agent（含技能提示词与 MCP 客户端）。
/// </para>
/// </remarks>
public sealed class CapabilityChangeNotifier(SessionRuntimeManager runtimes) : ICapabilityChangeNotifier
{
    /// <inheritdoc />
    public void Notify(string kind, string? name = null)
    {
        var refreshed = 0;

        foreach (var runtime in runtimes.GetAll())
        {
            try
            {
                switch (kind)
                {
                    case CapabilityKind.Skill:
                        runtime.Services.GetService<LuBan.AIAgent.Skills.SkillRegistry>()?.LoadFromConfig();
                        break;
                    case CapabilityKind.Mcp:
                        runtime.Services.GetService<LuBan.AIAgent.MCP.MCPRegistry>()?.Reload();
                        break;
                }

                runtime.RequestReload();
                refreshed++;
            }
            catch (Exception ex)
            {
                Logger.Warn($"刷新会话 {runtime.SessionId} 的 {kind} 注册表失败（下一轮构建时重新读取）: {ex.Message}");
            }
        }

        Logger.Debug($"能力变更已广播：kind={kind}, name={name ?? "-"}, 会话数={refreshed}");
    }
}

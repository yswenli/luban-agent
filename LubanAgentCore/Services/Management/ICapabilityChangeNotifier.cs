/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：ICapabilityChangeNotifier
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：能力资产变更通知（写表成功后刷新已加载会话，免重启）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 能力资产变更通知。
/// </summary>
/// <remarks>
/// 写表路径（工具写入、Web 编辑、导入）成功后必须调用一次：刷新**已加载会话**的注册表并标记延迟重载，
/// 未加载的会话在下次构建 Agent 时自然读到新数据，因此无需重启宿主。
/// </remarks>
public interface ICapabilityChangeNotifier
{
    /// <summary>
    /// 通知某类能力发生了变化。
    /// </summary>
    /// <param name="kind"><see cref="CapabilityKind"/> 之一。</param>
    /// <param name="name">变化的条目名（仅用于日志）。</param>
    void Notify(string kind, string? name = null);
}

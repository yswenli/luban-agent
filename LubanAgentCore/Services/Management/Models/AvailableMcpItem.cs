/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management.Models
*文件名：AvailableMcpItem
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：当前会话可用 MCP 服务器（运行期合并视图，含已启用项与连接状态）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management.Models;

/// <summary>
/// 当前会话可手动 <c>@</c> 引用的 MCP 服务器候选。
/// </summary>
/// <remarks>
/// 与设置页的 MCP 资产视图不同：本模型只包含「已启用」项，并附带 <see cref="Connected"/> 标志。
/// 未连接的条目同样可选（第一阶段 <c>@</c> 只做「可见 + 文本提及」，是否连上由会话决定，不阻塞候选展示）。
/// </remarks>
/// <param name="Id">MCP 服务器标识（输入 @ 后插入的文本）。</param>
/// <param name="Name">展示名。</param>
/// <param name="Description">描述。</param>
/// <param name="IsBuiltin">是否内置客户端。</param>
/// <param name="Connected">当前会话作用域内是否已连接。</param>
public sealed record AvailableMcpItem(
    string Id,
    string Name,
    string Description,
    bool IsBuiltin,
    bool Connected = false);

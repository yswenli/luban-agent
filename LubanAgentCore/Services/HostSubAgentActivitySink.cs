/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：HostSubAgentActivitySink
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：宿主 Task 子代理活动出口：把框架上报的思考/正文/工具调用转给 Web 会话
*
*****************************************************************************/

using LuBan.AIAgent.Tools.SubAgent;

namespace LubanAgentCore.Services;

/// <summary>
/// 宿主 Task 子代理活动出口。
/// </summary>
/// <remarks>
/// 子代理活动在 Task 工具调用内部产生，不经对话流；宿主每轮对话期间订阅
/// <see cref="Activity"/>，按 <c>subagent.activity</c> 帧推给客户端。
/// 与 <see cref="HostOrchestrationProgressSink"/> 同款实现，但两者语义不同：
/// 本出口只承载 Task 子代理，按派发它的工具调用标识归组。
/// </remarks>
public sealed class HostSubAgentActivitySink : ISubAgentActivitySink
{
    /// <summary>子代理活动事件：参数为派发的 Task 调用标识与活动条目。</summary>
    public event Action<string, NodeActivityItem>? Activity;

    /// <inheritdoc/>
    public void Publish(string callId, NodeActivityItem activity)
    {
        var handler = Activity;
        if (handler is null || activity is null)
        {
            return;
        }

        try
        {
            handler(callId ?? string.Empty, activity);
        }
        catch (Exception ex)
        {
            // 订阅方（UI）异常不应影响子代理执行
            Logger.Warn($"子代理活动事件处理失败: {ex.Message}");
        }
    }
}
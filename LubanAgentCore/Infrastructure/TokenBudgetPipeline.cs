/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TokenBudgetPipeline
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：把审计、工具结果预算、召回重排按固定顺序串成一条装饰器链。
*
*      顺序要求：回合计量观察者最内层（只计数、不改消息）；审计在其外（看到最终发出的消息且读到本请求的计量）；
*      召回在最外层（先重排再计量）。
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// token 预算装饰器链。
/// </summary>
public static class TokenBudgetPipeline
{
    /// <summary>
    /// 包装聊天客户端。总开关关闭时原样返回，行为回到改动前。
    /// </summary>
    /// <param name="inner">原始客户端（通常已包含请求转储）。</param>
    /// <param name="options">预算配置。</param>
    /// <param name="sessionId">会话标识提供器；路由/压缩等无会话场景可传 null。</param>
    /// <param name="workspaceRoot">工作区根目录提供器；工具结果溢出时写到该目录下，为 null 或取不到根时不落盘。</param>
    /// <param name="sessionBudget">会话生效上下文预算提供器（token 口径）；返回 null 时工具结果预算退回固定配置值。</param>
    /// <param name="model">实际路由模型提供器（如 provider:model）；仅用于审计记录的 model 字段。</param>
    /// <returns>包装后的客户端。</returns>
    public static IChatClient Wrap(
        IChatClient inner,
        TokenBudgetOptions options,
        Func<string?>? sessionId = null,
        Func<string?>? workspaceRoot = null,
        Func<CancellationToken, ValueTask<ContextBudget?>>? sessionBudget = null,
        Func<string?>? model = null)
    {
        ArgumentNullException.ThrowIfNull(inner);
        ArgumentNullException.ThrowIfNull(options);

        if (!options.Enabled) return inner;

        IChatClient client = inner;

        // 回合计量观察者：只计数，与审计开关解耦（重复 Read 短路依赖它更新的 LiveToolCallIds）。
        // 同时承担单回合上限检查：超限时经轮次入口的熔断回调收口，避免一个回合无限长跑。
        client = new TurnMetricsChatClient(client, trackLiveToolResults: options.ReadDedupEnabled, options);

        // 内 → 外：审计看到的是预算/召回处理后的最终消息。
        if (options.AuditEnabled)
        {
            client = new LlmCallAuditChatClient(client, options, sessionId, model);
        }

        if (options.ToolResultBudgetEnabled)
        {
            client = new ToolResultBudgetChatClient(client, options, workspaceRoot, sessionBudget);
        }

        if (options.RecallRelocationEnabled)
        {
            client = new RecallRelocationChatClient(client, enabled: true);
        }

        return client;
    }
}
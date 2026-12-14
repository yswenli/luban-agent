/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：CompactionOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/25
*描述：上下文压缩策略——窗口留白、最近原文保留量与摘要输入比例
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

/// <summary>
/// 上下文压缩策略：按模型窗口留白决定最早触发点，压缩后保留最近一段原文。
/// </summary>
/// <remarks>
/// 与框架的按条数压缩（<c>SessionOptions</c>）互补：条数兜底历史组装，
/// 这里按真实 token 长度决定「什么时候压、压完留多少」。
/// </remarks>
public sealed class CompactionOptions
{
    /// <summary>
    /// 触发线距窗口顶端的留白比例（%）。默认 15，即窗口用到 85% 时触发。
    /// </summary>
    public int BufferPercent { get; set; } = 15;

    /// <summary>
    /// 留白下限（token）。默认 16000；小窗口下按比例算出的留白过小，用下限兜住。
    /// </summary>
    public int MinBufferTokens { get; set; } = 16_000;

    /// <summary>
    /// 压缩后保留的最近原文 token 数。默认 30000，超出部分交给摘要。
    /// </summary>
    public int KeepTokens { get; set; } = 30_000;

    /// <summary>
    /// 压缩后保留的最近原文消息条数上限。默认 20，与 <see cref="KeepTokens"/> 同时生效、先到者为准。
    /// </summary>
    /// <remarks>
    /// 只按 token 保留时长会话仍可能留下过多消息，触发框架按条数的二次压缩；
    /// 条数上限把保留窗口一并收住，同时仍保证至少保留最新一条。
    /// </remarks>
    public int KeepMessages { get; set; } = 20;

    /// <summary>
    /// 摘要输入可占预算的比例（%）。默认 80，给系统提示与摘要输出留出余量。
    /// </summary>
    public int SummarizePercent { get; set; } = 80;

    /// <summary>
    /// 摘要输入 token 的硬上限。默认 60000；≤0 表示不额外限制，只受档位比例约束。
    /// </summary>
    /// <remarks>
    /// 档位 1M 时「80%×档位」可达 80 万 token，一次摘要就会成为全系统最贵的调用。
    /// 摘要只需要事实骨架，不必吞下全部原文；超出部分由摘要器自带的裁剪逻辑丢弃最老消息。
    /// </remarks>
    public int SummarizeMaxTokens { get; set; } = 60_000;

    /// <summary>
    /// 生成摘要专用的模型（<c>provider:model</c>）。留空表示沿用会话当前模型。
    /// </summary>
    /// <remarks>
    /// 摘要只需压缩事实，不追求创造力；用便宜的小模型可显著降低压缩成本。
    /// 配置的模型不可用（供应商被删、模型名失效）时回落到会话模型，不中断压缩。
    /// </remarks>
    public string? SummarizerModel { get; set; }

    /// <summary>
    /// 把选中档位收敛为实际触发阈值：取「档位」与「窗口减留白」的较小值。
    /// </summary>
    /// <param name="contextWindow">模型上下文窗口。</param>
    /// <param name="selectedBudget">用户选中或默认的预算档位。</param>
    /// <returns>实际触发阈值（token）。</returns>
    public int ResolveThreshold(int contextWindow, int selectedBudget)
    {
        if (contextWindow <= 0) return selectedBudget;

        var percent = Math.Clamp(BufferPercent, 1, 90);
        var buffer = (int)Math.Max(
            (long)contextWindow * percent / 100,
            Math.Max(1, MinBufferTokens));

        // 窗口本身很小时别让留白吃掉整个窗口：至少留一半可用
        buffer = Math.Min(buffer, Math.Max(1, contextWindow / 2));
        var ceiling = Math.Max(1, contextWindow - buffer);
        return Math.Min(selectedBudget, ceiling);
    }
}
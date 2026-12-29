import type { ChatItem, ToolCard, ToolStatus } from '../stores/chat';

/** 派发任务子智能体的工具名（与框架 TaskToolGroup.ToolName 一致）。 */
export const SUBAGENT_TOOL_NAME = 'TaskSubAgent';

/** 一次子智能体派发的对外信息：运行中与已结束共用，弹窗只看它拼副标题。 */
export interface SubAgentSummary {
  /** TaskSubAgent 工具调用标识；与子智能体活动流的归属键一致。 */
  callId: string;
  /**
   * 打开弹窗时的工具卡状态。
   *
   * 弹窗优先读会话池里的实时状态，只有查不到工具卡时才用它兜底：
   * 已结束的子智能体若按「运行中」兜底，会被标成还在跑、空态也说成「等待首个动作」。
   */
  status: ToolStatus;
  /** 子智能体标题：TaskSubAgent 的 description，缺失时取 prompt 首行。 */
  title: string;
  /** 子智能体角色（TaskSubAgent 的 agentType）。 */
  agentType: string;
  /** 子智能体任务提示词。 */
  prompt: string;
  /** 子智能体模型名；未指定时为空串。 */
  modelName: string;
}

/** 按 TaskSubAgent 调用标识在当前会话时间线中查找对应的工具卡。 */
export function findSubAgentTool(items: readonly ChatItem[], callId: string): ToolCard | undefined {
  // 倒序扫描：非历史气泡一旦命中即可返回（断线恢复可能产生同 id 两份，优先取非历史的最新状态）
  let fallback: ToolCard | undefined;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i];
    if (item.kind !== 'assistant') continue;
    for (const block of item.blocks) {
      if (block.kind !== 'tool' || block.tool.name !== SUBAGENT_TOOL_NAME) continue;
      if (block.tool.callId !== callId) continue;
      if (!item.history) return block.tool;
      fallback ??= block.tool;
    }
  }
  return fallback;
}
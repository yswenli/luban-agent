import { t } from '../i18n';
import type { AssistantBlock, ChatItem, ToolCard } from '../stores/chat';

/** 派发子代理的工具名。 */
export const SUBAGENT_TOOL_NAME = 'Task';

/** 正在运行的子代理（由会话时间线上的 Task 工具卡推导）。 */
export interface RunningSubAgent {
  /** Task 工具调用标识；与子代理活动流的归属键一致。 */
  callId: string;
  /** 子代理标题：Task 的 description，缺失时取 prompt 首行。 */
  title: string;
  /** 子代理角色（Task 的 agentType）。 */
  agentType: string;
  /** 子代理任务提示词。 */
  prompt: string;
  /** 子代理模型名；未指定时为空串。 */
  modelName: string;
}

/** 解析工具参数 JSON；不是合法对象时返回空对象。 */
function parseToolArguments(text: string): Record<string, unknown> {
  if (!text) return {};
  try {
    const value = JSON.parse(text) as unknown;
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** 按字符截断并加省略号。 */
function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/**
 * 提取本轮仍在运行的子代理（按派发顺序）。
 *
 * 只取最后一条非历史助手消息里的 Task 工具卡，且只保留 status = running 的行：
 * 已完成或历史轮次的子代理不再提供「查看」入口（其活动流不随历史持久化）。
 */
export function collectRunningSubAgents(items: readonly ChatItem[]): RunningSubAgent[] {
  // 从尾部找最近的当前轮助手气泡：通常就在最后一条，避免每帧扫描整条历史
  let blocks: AssistantBlock[] = [];
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i];
    if (item.kind === 'assistant' && !item.history) {
      blocks = item.blocks;
      break;
    }
  }

  const rows: RunningSubAgent[] = [];
  const seen = new Set<string>();
  for (const block of blocks) {
    if (block.kind !== 'tool' || block.tool.name !== SUBAGENT_TOOL_NAME) continue;
    if (block.tool.status !== 'running') continue;
    const tool = block.tool;
    const key = tool.callId || `${tool.name}@${tool.startedAt ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const args = parseToolArguments(tool.argumentsText);
    const prompt = String(args.prompt ?? '');
    const title =
      String(args.description ?? '').trim()
      || truncate(prompt.split('\n').find((line) => line.trim().length > 0)?.trim() ?? '', 60)
      || t('chat.subAgentUntitled');
    rows.push({
      callId: tool.callId,
      title,
      agentType: String(args.agentType ?? ''),
      prompt,
      modelName: String(args.modelName ?? ''),
    });
  }
  return rows;
}

/** 按 Task 调用标识在当前会话时间线中查找对应的工具卡。 */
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

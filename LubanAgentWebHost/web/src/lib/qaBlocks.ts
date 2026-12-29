/**
 * 问答留痕卡的吸附逻辑：把留痕卡放到发起提问的 AskUserQuestion 工具调用处。
 *
 * 实时作答后就地插入气泡；历史回放时整轮助手消息在轮次结束才落库，
 * 作答时写入的 qa 消息在历史顺序上排在它之前，这里把它并回所属气泡。
 */
import type { AssistantBlock, ChatItem, SubAgentActivityItem } from '../stores/chat';

/**
 * 提问工具的对外工具名（与框架 InteractionToolGroup 暴露名一致）。
 *
 * 它只是一次界面交互（弹窗作答），不是有产出的工具调用：活动行里不显示卡片，
 * 也不计入「工具运行中」；但它的工具块留在时间线里，作为问答留痕卡的吸附锚点。
 */
export const QUESTION_TOOL_NAME = 'AskUserQuestion';

/** 问答留痕段（吸附在提问工具块之后的卡片）。 */
export type QaBlock = Extract<AssistantBlock, { kind: 'qa' }>;

type QaItem = Extract<ChatItem, { kind: 'qa' }>;

/** 最近一次仍在运行中的提问工具调用：旧服务端的提问帧不带 callId，只能按时间线反推归属。 */
export function findQuestionOwner(blocks: AssistantBlock[]): string | undefined {
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const block = blocks[i];
    if (block.kind === 'tool' && block.tool.name === QUESTION_TOOL_NAME && block.tool.status === 'running') {
      return block.tool.callId;
    }
  }
  return undefined;
}

/**
 * 找当前在等作答的子智能体。
 *
 * 子智能体内部的提问工具块不在主时间线上，它活动流里的 AskUserQuestion 调用未收尾
 * （其后没有对应的 ToolResult）即说明该子智能体正在等作答，归属就是派发它的 TaskSubAgent 调用。
 * 带 callId 时只认内部调用标识相同的那条，避免并行子智能体或主时间线上同号调用互相串台。
 */
export function findPendingQuestionOwner(
  activities: Record<string, SubAgentActivityItem[]>,
  callId?: string,
): string | null {
  for (const [owner, list] of Object.entries(activities)) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const item = list[i];
      if (item.kind !== 'ToolCall' || item.toolName !== QUESTION_TOOL_NAME || !item.activityCallId) continue;
      if (callId !== undefined && item.activityCallId !== callId) continue;
      const answered = list
        .slice(i + 1)
        .some((later) => later.kind === 'ToolResult' && later.activityCallId === item.activityCallId);
      if (!answered) return owner;
    }
  }
  return null;
}

/**
 * 判定一次提问的留痕卡吸附锚点（工具调用标识），口径按来源分三种：
 *
 * - 主智能体提问：帧里的 callId 就是时间线上正在运行的 AskUserQuestion 工具块；
 * - 子智能体内部提问：提问工具块在子智能体活动流里，帧里的 callId 是子智能体内部的调用标识，
 *   吸附到派发它的 TaskSubAgent 行之后（内部调用标识与主时间线同号时也以活动流为准）；
 * - 旧服务端帧不带 callId：退回活动流 / 时间线上最近一个未收尾的提问调用。
 */
export function resolveQuestionOwner(
  blocks: AssistantBlock[],
  activities: Record<string, SubAgentActivityItem[]>,
  explicit: unknown,
): string | undefined {
  const callId = typeof explicit === 'string' && explicit ? explicit : undefined;
  if (!callId) return findPendingQuestionOwner(activities) ?? findQuestionOwner(blocks);

  const mainAsk = blocks.find(
    (block): block is Extract<AssistantBlock, { kind: 'tool' }> =>
      block.kind === 'tool' && block.tool.callId === callId && block.tool.name === QUESTION_TOOL_NAME,
  );
  if (mainAsk?.tool.status === 'running') return callId;
  const subOwner = findPendingQuestionOwner(activities, callId);
  if (subOwner) return subOwner;
  // 帧带了 callId 却两边都对不上（如时间线尚未收到该工具段）：保留原标识交给调用方兜底，
  // 不去猜活动流里别的子智能体
  return callId;
}

/**
 * 把问答留痕段吸附到 `callId` 对应的工具块之后；返回是否找到锚点。
 * 主智能体提问时该工具块是 AskUserQuestion，子智能体内部提问归属到派发它的 TaskSubAgent，
 * 因此这里只按调用标识匹配，不限定工具名（调用标识在同一条时间线里唯一）。
 * 同一调用可能有多张卡（子智能体内部多次提问归属到同一次派发），相邻的留痕段按时间顺序接续；
 * 同一张卡（时间相同）重复插入时忽略。
 */
export function insertQaBlock(blocks: AssistantBlock[], qa: QaBlock): boolean {
  if (!qa.callId) return false;
  const index = blocks.findIndex((block) => block.kind === 'tool' && block.tool.callId === qa.callId);
  if (index < 0) return false;
  let insertAt = index + 1;
  while (blocks[insertAt]?.kind === 'qa') {
    const existing = blocks[insertAt] as QaBlock;
    if (existing.time === qa.time) return true;
    insertAt += 1;
  }
  blocks.splice(insertAt, 0, qa);
  return true;
}

/** 快照重建气泡后，把断线前已吸附的问答留痕段放回各自的提问工具块之后。 */
export function carryQaBlocks(blocks: AssistantBlock[], previous: AssistantBlock[]): AssistantBlock[] {
  const carried = previous.filter((block): block is QaBlock => block.kind === 'qa');
  if (carried.length === 0) return blocks;
  const result = [...blocks];
  for (const qa of carried) insertQaBlock(result, qa);
  return result;
}

/**
 * 历史回放：把问答留痕消息并入其所属的助手气泡。
 *
 * qa 落库的 callId 与助手段落里的工具段精确匹配（含子智能体提问归属的 TaskSubAgent 派发段，
 * 与实时吸附口径一致）；旧数据没有 callId 时按出现顺序配对尚未认领的 AskUserQuestion 段。
 * 找不到归属的 qa（轮次没落库、编排节点提问）原位保留为顶层卡片。
 */
export function attachHistoryQa(items: ChatItem[]): ChatItem[] {
  const result: ChatItem[] = [];
  // 自上一个用户 / 助手消息以来积压的条目：qa 以及其间可能出现的分隔条 / 提示
  let held: ChatItem[] = [];
  for (const item of items) {
    if (item.kind === 'user') {
      result.push(...held, item);
      held = [];
      continue;
    }
    if (item.kind !== 'assistant') {
      held.push(item);
      continue;
    }

    const qas = held.filter((entry): entry is QaItem => entry.kind === 'qa');
    const rest: QaItem[] = [];
    let blocks = item.blocks;
    if (qas.length > 0) {
      const questionIndexes = item.blocks
        .map((block, index) => (block.kind === 'tool' && block.tool.name === QUESTION_TOOL_NAME ? index : -1))
        .filter((index) => index >= 0);
      const taken = new Set<number>();
      const pending = new Map<number, QaBlock[]>();
      for (const qa of qas) {
        // 带 callId 的记录只认精确匹配（含子智能体提问归属的 TaskSubAgent 派发段）：对不上说明提问发生在
        // 编排节点等主时间线之外，不能占别的提问的位置；同一 callId 可对应多张卡（同一次派发内多次提问），
        // 按落库顺序接续在同一锚点之后
        const target = qa.callId
          ? item.blocks.findIndex((block) => block.kind === 'tool' && block.tool.callId === qa.callId)
          : questionIndexes.find((index) => !taken.has(index));
        if (target === undefined || target < 0) {
          rest.push(qa);
          continue;
        }
        taken.add(target);
        const list = pending.get(target) ?? [];
        list.push({ kind: 'qa', callId: qa.callId, time: qa.time, cancelled: qa.cancelled, questions: qa.questions });
        pending.set(target, list);
      }
      if (pending.size > 0) {
        blocks = [...item.blocks];
        // 从后往前插，前面的索引才不会被挤偏；同一锚点下的多张卡按落库顺序排列
        for (const [index, list] of [...pending.entries()].sort((a, b) => b[0] - a[0])) {
          blocks.splice(index + 1, 0, ...list);
        }
      }
    }
    result.push(...held.filter((entry) => entry.kind !== 'qa' || rest.includes(entry)), { ...item, blocks });
    held = [];
  }
  return [...result, ...held];
}

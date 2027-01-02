import { createEffect, createRoot, createSignal } from 'solid-js';

import { ApiError, get, post } from '../lib/api';
import { fileReadUrl, MAX_PREVIEW_IMAGE_BYTES } from '../lib/filePreview';
import { extensionOf, formatBytes } from '../lib/format';
import { prepareImageForUpload } from '../lib/image';
import { notify } from '../lib/notify';
import { attachHistoryQa, carryQaBlocks, findPendingQuestionOwner, insertQaBlock, resolveQuestionOwner } from '../lib/qaBlocks';
import { DEFAULT_FIRST_FRAME_MS, DEFAULT_IDLE_MS, SseTimeoutError, streamPost } from '../lib/sse';
import type {
  AttachmentPolicy,
  AttachmentUploadResult,
  PendingAttachment,
  SessionHistoryPage,
  SessionMessage,
  StoredAttachment,
  StoredSegment,
  StoredToolCall,
} from '../lib/types';
import { joinWorkspacePath, type WorkspaceDropEntry } from '../lib/workspaceDrag';
import { draftWorkspaceId, isDraftSessionId } from '../lib/draftSession';

import { bootstrap, createSessionInWorkspace, refreshSessions, showToast } from './app';
import type { ChatStore } from './chats';
import { clearSessionStatus, setSessionStatus } from './sessionStatus';
import { t } from '../i18n';

export type ToolStatus = 'running' | 'done' | 'failed' | 'denied' | 'cancelled' | 'history';

export interface ToolCard {
  callId: string;
  name: string;
  argumentsText: string;
  status: ToolStatus;
  resultSummary?: string;
  error?: string;
  /** 本次调用耗时（毫秒）；运行中或历史缺数据时为空。 */
  durationMs?: number;
  /** 服务端给出的调用开始时刻（epoch 毫秒）；仅本页实时收到 `tool.started` 时有值。 */
  startedAt?: number;
  /**
   * 累计「非执行」时长（毫秒）：等待人工确认期间不计入执行耗时，
   * 否则一次长确认会把刚跑几秒的工具误判成长耗时。
   */
  pausedMs?: number;
  /** 进入等待确认的时刻（epoch 毫秒）；非空表示当前处于暂停计时状态。 */
  pausedAt?: number;
  /** 本页已发出停止请求、尚未收到结束帧；仅用于状态条文案。 */
  stopRequested?: boolean;
}

/** 助手气泡里的有序段落：思考、正文、工具调用按发生顺序排列。 */
export type AssistantBlock =
  | {
      kind: 'thinking';
      text: string;
      /** 思考区间耗时（毫秒）；进行中或历史缺数据时为空。 */
      durationMs?: number;
      /** 服务端给出的首/末帧时刻（epoch 毫秒），用于现场计时；历史回放只有 durationMs。 */
      startedAt?: number;
      endedAt?: number;
    }
  | { kind: 'text'; text: string }
  | { kind: 'tool'; tool: ToolCard }
  | {
      /** 中断原因块：轮次被手动停止 / 熔断 / 出错 / 抢占 / 关闭时落库的结构化原因。 */
      kind: 'interrupt';
      code: string;
      reason: string;
      detail?: string | null;
      completedCount: number;
      totalCount: number;
      remainingTodos: string[];
    }
  | {
      /** 上下文压缩分隔条：running = 摘要生成中，done = 已压缩，failed = 压缩未生效。 */
      kind: 'divider';
      state: 'running' | 'done' | 'failed';
      /** 主动压缩的工具调用标识（守卫触发的压缩没有工具调用，为空）。 */
      callId?: string;
    }
  | {
      /**
       * 问答留痕段：吸附在发起提问的 AskUserQuestion 工具块之后，位置即调用处。
       * 实时作答后就地插入；历史回放由 qa 消息并入所属助手气泡。
       */
      kind: 'qa';
      /** 发起提问的工具调用标识；用于定位吸附点与重连后重新吸附。 */
      callId?: string;
      time: string;
      /** 用户跳过 / 取消作答；true 时 answers 为空，卡片标注「已跳过」。 */
      cancelled: boolean;
      questions: QaAnswerItem[];
    };

/** 用户气泡的投递状态：缺省表示已发出，排队/发送中/失败时才带上标记。 */
export type UserItemState = 'queued' | 'sending' | 'failed';

export type ChatItem =
  | {
      kind: 'user';
      id: string;
      text: string;
      attachments: StoredAttachment[];
      time: string;
      state?: UserItemState;
    }
  | {
      kind: 'assistant';
      id: string;
      blocks: AssistantBlock[];
      streaming: boolean;
      history: boolean;
      time: string;
      /** 本轮服务端轮次标识；历史消息没有该字段，恢复/续流时用于精确匹配。 */
      runId?: string;
      /** 本轮真实 token 用量（后端采集，缺失时为空）。 */
      tokens?: number;
      /** 本轮回复耗时（毫秒，后端采集）。 */
      durationMs?: number;
      /** 历史消息是否为「中断轮次」的部分输出：落库时标了 interrupted，只用于回放。 */
      interrupted?: boolean;
    }
  | { kind: 'notice'; id: string; text: string; tone: 'info' | 'warn' | 'error' | 'ok' }
  | {
      /** 技能加载回执：在发生处显示 `@id` 已加载，证明技能指令确实注入了模型上下文。 */
      kind: 'skill-loaded';
      id: string;
      skillId: string;
      name: string;
      time: string;
    }
  | {
      /** 上下文压缩分隔条（历史回放：`summary` 消息就是一次压缩的分界）。 */
      kind: 'divider';
      id: string;
      state: 'running' | 'done' | 'failed';
    }
  | {
      /** Agent 提问与用户作答的留痕卡片：问题 + 答案聚在同一张卡片内。 */
      kind: 'qa';
      id: string;
      time: string;
      /** 用户跳过 / 取消作答；true 时 answers 为空，卡片标注「已跳过」。 */
      cancelled: boolean;
      questions: QaAnswerItem[];
      /** 发起提问的工具调用标识（历史 qa 消息落库时记录）；并入助手气泡时据此定位吸附点。 */
      callId?: string;
    };

export interface ToolConfirmOrigin {
  /** 编排节点标识；主智能体为空。 */
  nodeId?: string | null;
  /** 节点角色名。 */
  role?: string | null;
  /** 节点描述。 */
  description?: string | null;
  /** 来源类型：`subagent` 表示 TaskSubAgent 派发的子智能体；为空表示编排节点。 */
  kind?: string | null;
}

export interface ToolConfirmRequest {
  confirmationId: string;
  toolName: string;
  arguments: unknown;
  /** 等待上限（秒）；0 表示永久等待（不超时、无倒计时）。服务端旧版本缺省按 0 处理。 */
  timeoutSeconds: number;
  /** 确认来源（编排子智能体节点）；主智能体发起时为空。 */
  origin?: ToolConfirmOrigin | null;
  /** 本确认所属的工具调用标识；用于暂停该次调用的计时。服务端旧版本可能为空。 */
  callId?: string | null;
  /** 弹框前的安全审查告警（高风险，红色样式）；无告警时为空。 */
  alert?: { reason: string } | null;
  /** 安全审查判为不确定但给出原因时的中性提示（蓝色样式，不改变按钮语义）；与 alert 互斥。 */
  notice?: { reason: string } | null;
}

/** 把帧里的 `{ reason }` 对象（alert / notice 同构）归一化；非对象或 reason 为空白时返回 null。 */
function normalizeReasonObject(raw: unknown): { reason: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const reason = String((raw as Record<string, unknown>).reason ?? '').trim();
  return reason ? { reason } : null;
}

/** 把帧里的 alert 归一化为 `{ reason }`；非对象或 reason 为空白时返回 null。 */
function normalizeAlert(raw: unknown): { reason: string } | null {
  return normalizeReasonObject(raw);
}

/** 把帧里的 notice 归一化为 `{ reason }`；非对象或 reason 为空白时返回 null。 */
function normalizeNotice(raw: unknown): { reason: string } | null {
  return normalizeReasonObject(raw);
}

/** 单个候选项（对齐框架 UserQuestionOption）。 */
export interface UserQuestionOption {
  label: string;
  description?: string | null;
}

/** 单个问题（对齐框架 UserQuestion）。 */
export interface UserQuestion {
  question: string;
  /** 短标题（≤12 字），用作标签页/角标。 */
  header?: string | null;
  multiSelect?: boolean;
  options: UserQuestionOption[];
}

/** 等待用户作答的问题请求。 */
export interface PendingQuestionRequest {
  questionId: string;
  questions: UserQuestion[];
  /** 等待上限（秒）；0 表示永久等待（不超时、无倒计时、不会自动跳过）。 */
  timeoutSeconds: number;
  /** 截止时刻（Unix 毫秒）：仅 timeoutSeconds > 0 时存在；永久等待为 undefined。 */
  expiresAt?: number;
  /** 提问来源（编排子智能体节点）；主智能体发起时为空。 */
  origin?: ToolConfirmOrigin | null;
  /** 发起提问的 AskUserQuestion 工具调用标识；作答后据此把留痕卡吸附到调用位置。 */
  callId?: string | null;
}

/** 回传给服务端的单题答案。 */
export interface UserQuestionAnswer {
  question: string;
  /** 选中的选项文案，必须属于该题选项。 */
  labels: string[];
  /** 「其它」自由输入；未填写为 null。 */
  freeText?: string | null;
}

/** 问答留痕卡片里的单题题型：单选 / 多选 / 自由问答。 */
export type QaQuestionKind = 'single' | 'multi' | 'text';

/** 留存在对话流里的单题问答记录（问题元数据 + 用户作答）。 */
export interface QaAnswerItem {
  /** 问题正文。 */
  question: string;
  /** 短标题角标。 */
  header?: string | null;
  /** 题型。 */
  kind: QaQuestionKind;
  /** 选中的选项文案；自由问答题为空。 */
  labels: string[];
  /** 自由输入文本；未填写为 null。 */
  freeText?: string | null;
}

export interface PlanEntry {
  toolName: string;
  arguments: unknown;
}

/** 会话待办项：服务端权威快照（历史首屏 / `todo.updated` / `run.snapshot` / `done`）的统一结构。 */
export interface TodoEntry {
  /** 会话内稳定标识（由服务端分配，永不复用）。 */
  id: string;
  content: string;
  status: 'pending' | 'in_progress' | 'completed';
  activeForm?: string;
}

/** 任务子智能体（TaskSubAgent）的一条活动（思考 / 正文 / 工具调用 / 工具结果）。 */
export interface SubAgentActivityItem {
  kind: 'Thinking' | 'Text' | 'ToolCall' | 'ToolResult';
  content: string;
  /** 工具名；仅工具调用有值。 */
  toolName?: string;
  /** 子智能体内部工具调用标识；用于关联调用与结果。 */
  activityCallId?: string;
  /** 活动发生时刻（Unix 毫秒）。 */
  at: number;
}

/** 排队中的待发消息：入队时快照文本、附件与当时的会话参数，之后切换模型不影响已排队内容。 */
export interface QueuedMessage {
  id: string;
  text: string;
  attachments: { path: string; fileName: string; mediaType: string; size: number; webPath?: string }[];
  permissionMode: string;
  effort: string;
}

let seed = 0;
const nextId = () => `local-${++seed}`;

/** 把历史消息里的 `ToolCalls`（JSON 字符串）还原成工具卡片。 */
function parseToolCalls(raw: string | null | undefined): ToolCard[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as StoredToolCall[];
    return (list ?? []).map((item) => ({
      callId: item.callId ?? nextId(),
      name: item.name ?? 'unknown',
      argumentsText: pretty(item.arguments),
      // 落库不含工具结果，历史回放只能标注「历史记录」
      status: 'history' as const,
    }));
  } catch {
    return [];
  }
}

function parseAttachments(raw: string | null | undefined): StoredAttachment[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as StoredAttachment[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function pretty(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        return JSON.stringify(JSON.parse(trimmed), null, 2);
      } catch {
        return value;
      }
    }
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/** 追加文本段落：与末段同类型时并入，否则新开一段，保持时间线顺序。 */
function appendTextBlock(blocks: AssistantBlock[], kind: 'thinking' | 'text', delta: string): void {
  if (!delta) return;
  const last = blocks[blocks.length - 1];
  if (last && last.kind !== 'tool' && last.kind === kind) {
    last.text += delta;
    return;
  }
  blocks.push({ kind, text: delta });
}

/** 取帧时间戳（服务端 epoch 毫秒）；旧服务端不带该字段时退回本机时钟。 */
function frameAt(value: unknown): number {
  // 0 / 负数视为「未赋值」：不可由它反推区间，退回本机时钟更安全
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : Date.now();
}

/**
 * 是否存在「只拿到起点、无从落定」的思考段。
 *
 * 重连续传时快照只给 `startedAtMs`（服务端起点），`endedAt` 要等后续帧补齐；
 * 若快照之后就收尾，done 帧不带时刻，本地算不出耗时，只能回读历史取服务端落库值。
 */
function hasUnsettledThinking(blocksList: readonly ChatItem[]): boolean {
  return blocksList.some((item) => {
    if (item.kind !== 'assistant') return false;
    const last = item.blocks[item.blocks.length - 1];
    return (
      last?.kind === 'thinking' &&
      last.durationMs === undefined &&
      last.startedAt !== undefined &&
      last.endedAt === undefined
    );
  });
}

/** 落定末尾思考段的耗时：遇到正文 / 工具调用或本轮收尾时调用。 */
function closeThinking(blocks: AssistantBlock[], endAt?: number): void {
  const last = blocks[blocks.length - 1];
  if (!last || last.kind !== 'thinking' || last.durationMs !== undefined) return;
  // 重连后快照只给起点，末帧时刻由收口它的那一帧补齐
  const endedAt = last.endedAt ?? endAt;
  if (!last.startedAt || !endedAt) return;
  last.durationMs = Math.max(0, endedAt - last.startedAt);
}

/** 把历史 / 快照里落定的思考耗时并入当前段落（同类型相邻段落会被合并）。 */
function addThinkingDuration(blocks: AssistantBlock[], durationMs: number | null | undefined): void {
  if (!durationMs || durationMs <= 0) return;
  const last = blocks[blocks.length - 1];
  if (!last || last.kind !== 'thinking') return;
  last.durationMs = (last.durationMs ?? 0) + durationMs;
}

/** 上下文压缩工具的对外工具名（AIFunction 暴露名，与框架 CompactContextToolGroup 一致）。 */
const COMPACT_TOOL_NAME = 'CompactContextAsync';

/**
 * 追加一条子智能体活动。
 *
 * 连续的思考 / 正文合并到上一条：内容全量保留，但不会因为逐 token 上报把列表拆成上千条。
 * 工具调用与工具结果逐条独立，顺序即子智能体的执行顺序。
 */
function appendSubAgentActivity(
  map: Record<string, SubAgentActivityItem[]>,
  callId: string,
  item: SubAgentActivityItem,
): Record<string, SubAgentActivityItem[]> {
  const list = map[callId] ?? [];
  const last = list[list.length - 1];
  const textual = item.kind === 'Thinking' || item.kind === 'Text';
  const next =
    textual && last && last.kind === item.kind
      ? [...list.slice(0, -1), { ...last, content: last.content + item.content, at: item.at }]
      : [...list, item];
  return { ...map, [callId]: next };
}

/**
 * 归一化问题列表。
 *
 * 实时 `tool.question` 帧给的是数组，`run.snapshot` 给的是 `questionsJson` 原文，
 * 两种来源共用这一处解析；结构不符时返回空数组，调用方据此不开弹窗——
 * 空列表会让分步向导取不到当前题。
 */
function parseQuestions(value: unknown): UserQuestion[] {
  let list: unknown = value;
  if (typeof list === 'string') {
    if (!list.trim()) return [];
    try {
      list = JSON.parse(list);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) list = (list as { questions?: unknown } | null | undefined)?.questions;
  if (!Array.isArray(list)) return [];
  return (list as Record<string, unknown>[]).map((item) => ({
    question: String(item.question ?? ''),
    header: (item.header as string | null | undefined) ?? null,
    multiSelect: item.multiSelect === true,
    options: Array.isArray(item.options)
      ? (item.options as Record<string, unknown>[]).map((option) => ({
          label: String(option.label ?? ''),
          description: (option.description as string | null | undefined) ?? null,
        }))
      : [],
  }));
}

/**
 * 按守卫给出的压缩阶段更新气泡里的分隔条。
 *
 * started 追加一条「正在压缩」；done 就地把最近的「正在压缩」改成「已压缩」；failed 改成失败态。
 * 一轮里可能压缩多次（守卫预检 + 主动工具），所以不能假设只有一条分隔条；
 * 主动压缩的那条带 callId，由工具帧自己收尾，这里只认领没有 callId 的守卫分隔条。
 */
function setCompactionDivider(blocks: AssistantBlock[], phase: string): void {
  // 压缩发生在两种段之间：先落定可能还开着的思考段，避免历时丢失
  closeThinking(blocks);

  let running = -1;
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const block = blocks[i];
    if (block.kind === 'divider' && block.state === 'running' && !block.callId) {
      running = i;
      break;
    }
  }

  if (phase === 'started') {
    blocks.push({ kind: 'divider', state: 'running' });
    return;
  }
  if (phase !== 'done' && phase !== 'failed') return;

  if (running >= 0) blocks[running] = { kind: 'divider', state: phase };
  else blocks.push({ kind: 'divider', state: phase });
}

/** 按工具调用标识更新主动压缩的分隔条；不是压缩调用时返回 false。 */
function settleCompactionDivider(blocks: AssistantBlock[], callId: string, state: 'done' | 'failed'): boolean {
  if (!callId) return false;
  const index = blocks.findIndex((block) => block.kind === 'divider' && block.callId === callId);
  if (index < 0) return false;
  blocks[index] = { kind: 'divider', state, callId };
  return true;
}

/**
 * 重连时按快照通知重建分隔条。
 *
 * 分隔条只活在页面上、库里没有对应消息，重连时气泡按服务端段落重建，必须由通知帧补回来；
 * 预检压缩发生在回复之前，插在段首，超长兜底发生在中途，放在段尾。
 */
function syncCompactionDividers(blocks: AssistantBlock[], notices: { event?: string; data?: string }[]): void {
  for (const notice of notices) {
    if (notice.event !== 'context.compacted' || typeof notice.data !== 'string') continue;
    let phase = '';
    let trigger = '';
    try {
      const payload = JSON.parse(notice.data) as Record<string, unknown>;
      phase = String(payload.phase ?? '');
      trigger = String(payload.trigger ?? '');
    } catch {
      /* 坏载荷忽略 */
    }
    if (!phase) continue;

    const state = phase === 'done' ? 'done' : phase === 'failed' ? 'failed' : 'running';
    // started 只在「还没等到终态」时留下一条占位：后面的 done/failed 会顶上它，
    // 因此这里先按开始位置插入，终态帧出现时再就地改写同位置那条
    if (state === 'running') {
      blocks.splice(trigger === 'preflight' ? 0 : blocks.length, 0, { kind: 'divider', state });
      continue;
    }
    const pending = blocks.findIndex((block) => block.kind === 'divider' && block.state === 'running' && !block.callId);
    if (pending >= 0) blocks[pending] = { kind: 'divider', state };
    else blocks.splice(trigger === 'preflight' ? 0 : blocks.length, 0, { kind: 'divider', state });
  }
}

/** 历史消息里的有序段落（`Segments` JSON）；缺失或损坏时返回 null，由调用方退回旧口径。 */
function parseSegments(raw: string | null | undefined): AssistantBlock[] | null {
  if (!raw) return null;
  try {
    const list = JSON.parse(raw) as StoredSegment[];
    if (!Array.isArray(list) || list.length === 0) return null;
    const blocks: AssistantBlock[] = [];
    for (const segment of list) {
      if (segment.kind === 'interrupt') {
        const meta = segment.interrupt;
        if (meta?.reason) {
          blocks.push({
            kind: 'interrupt',
            code: meta.kindCode ?? 'unknown',
            reason: meta.reason,
            detail: meta.detail ?? null,
            completedCount: meta.completedCount ?? 0,
            totalCount: meta.totalCount ?? 0,
            remainingTodos: meta.remainingTodos ?? [],
          });
        }
        continue;
      }

      if (segment.kind === 'tool') {
        // 主动压缩由 `summary` 消息派生的分隔条代表（见 toHistoryItems），不再显示工具卡
        if (segment.name === COMPACT_TOOL_NAME) continue;
        blocks.push({
          kind: 'tool',
          tool: {
            callId: segment.callId ?? nextId(),
            name: segment.name ?? 'unknown',
            argumentsText: pretty(segment.arguments),
            // 落库不含工具结果，历史回放只能标注「历史记录」
            status: 'history',
            durationMs: segment.durationMs ?? undefined,
          },
        });
        continue;
      }
      const text = String(segment.text ?? '');
      if (text) {
        appendTextBlock(blocks, segment.kind === 'thinking' ? 'thinking' : 'text', text);
        if (segment.kind === 'thinking') addThinkingDuration(blocks, segment.durationMs);
      }
    }
    return blocks.length > 0 ? blocks : null;
  } catch {
    return null;
  }
}

/** 助手历史气泡的段落：优先用落库顺序，旧数据退回「思考 → 工具 → 正文」。 */
function historyBlocks(message: SessionMessage): AssistantBlock[] {
  const parsed = parseSegments(message.segments);
  if (parsed) return parsed;

  const blocks: AssistantBlock[] = [];
  const thinking = message.thinking ?? '';
  if (thinking.trim()) blocks.push({ kind: 'thinking', text: thinking });
  for (const tool of parseToolCalls(message.toolCalls)) {
    if (tool.name === COMPACT_TOOL_NAME) continue;
    blocks.push({ kind: 'tool', tool });
  }
  if (message.content) blocks.push({ kind: 'text', text: message.content });
  return blocks;
}

/** TodoWrite 的对外工具名（AIFunction 暴露名，与框架 TodoToolGroup.ToolName 一致）。 */
const TODO_TOOL_NAME = 'TodoWrite';

/** 快照里的工具卡（`AgentRunToolSnapshot`）。 */
function snapshotTool(raw: Record<string, unknown>): ToolCard {
  return {
    callId: String(raw.callId ?? nextId()),
    name: String(raw.name ?? 'tool'),
    argumentsText: pretty(raw.arguments),
    status: (raw.status as ToolStatus) ?? 'running',
    resultSummary:
      raw.resultSummary === undefined || raw.resultSummary === null ? undefined : String(raw.resultSummary),
    error: raw.error === undefined || raw.error === null ? undefined : String(raw.error),
    durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : undefined,
    startedAt: typeof raw.startedAtMs === 'number' ? raw.startedAtMs : undefined,
  };
}

/** 快照给出的有序段落（`AgentRunSegmentSnapshot[]`）；老服务端没有该字段时返回 null。 */
function snapshotBlocks(raw: unknown): AssistantBlock[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const blocks: AssistantBlock[] = [];
  for (const entry of raw as Record<string, unknown>[]) {
    const kind = String(entry.kind ?? '');
    if (kind === 'tool') {
      const tool = entry.tool as Record<string, unknown> | null | undefined;
      if (tool) {
        // 主动压缩在快照里仍是一张工具卡：换成同位置的分隔条，重连后与实时画面一致
        const card = snapshotTool(tool);
        if (card.name === COMPACT_TOOL_NAME) {
          const state = card.status === 'running' ? 'running' : card.status === 'failed' || card.status === 'cancelled' ? 'failed' : 'done';
          blocks.push({ kind: 'divider', state, callId: state === 'running' ? card.callId : undefined });
        } else {
          blocks.push({ kind: 'tool', tool: card });
        }
      }
      continue;
    }
    const text = String(entry.text ?? '');
    if (text) {
      const thinking = kind === 'thinking';
      appendTextBlock(blocks, thinking ? 'thinking' : 'text', text);
      if (thinking) {
        addThinkingDuration(blocks, typeof entry.durationMs === 'number' ? entry.durationMs : null);
        // 尚未落定的思考段：带上服务端起点，续传后与后续帧接上算完整耗时
        const block = blocks[blocks.length - 1];
        if (block?.kind === 'thinking' && block.startedAt === undefined && typeof entry.startedAtMs === 'number') {
          block.startedAt = entry.startedAtMs;
        }
      }
    }
  }
  return blocks.length > 0 ? blocks : null;
}

/** 按选项与多选标记判定单题题型：无选项视为自由问答。 */
function classifyQaKind(question: UserQuestion): QaQuestionKind {
  if (question.options.length === 0) return 'text';
  return question.multiSelect === true ? 'multi' : 'single';
}

/** 随作答请求回传的题目元数据（后端落库留痕用）。 */
function questionMetaList(request: PendingQuestionRequest) {
  return request.questions.map((q) => ({
    question: q.question,
    header: q.header ?? null,
    multiSelect: q.multiSelect === true,
    options: q.options.map((o) => o.label),
  }));
}

/** 把待作答题目快照与用户答案拼成留痕卡片的单题记录。 */
function buildQaAnswers(
  request: PendingQuestionRequest,
  answers: UserQuestionAnswer[] | null,
): QaAnswerItem[] {
  return request.questions.map((question): QaAnswerItem => {
    const answer = answers?.find((item) => item.question === question.question);
    return {
      question: question.question,
      header: question.header ?? null,
      kind: classifyQaKind(question),
      labels: answer?.labels ?? [],
      freeText: answer?.freeText ?? null,
    };
  });
}

/** 历史 qa 消息的 segments 结构：{ cancelled, questions, callId }。 */
interface QaSegments {
  cancelled?: boolean;
  questions?: QaAnswerItem[];
  /** 发起提问的工具调用标识；旧记录没有该字段。 */
  callId?: string | null;
}

/** 容错解析历史 qa 消息的 segments；解析失败降级为空留痕。 */
function parseQaSegments(segments: string | null | undefined): { cancelled: boolean; questions: QaAnswerItem[]; callId?: string } {
  if (!segments) return { cancelled: false, questions: [] };
  try {
    const raw = JSON.parse(segments) as QaSegments;
    const questions: QaAnswerItem[] = (Array.isArray(raw.questions) ? raw.questions : [])
      .filter((item) => item && typeof item.question === 'string')
      .map((item): QaAnswerItem => ({
        question: item.question,
        header: item.header ?? null,
        kind: item.kind === 'multi' || item.kind === 'text' ? item.kind : 'single',
        labels: Array.isArray(item.labels) ? item.labels : [],
        freeText: item.freeText ?? null,
      }));
    const callId = typeof raw.callId === 'string' && raw.callId ? raw.callId : undefined;
    return { cancelled: raw.cancelled === true, questions, callId };
  } catch {
    return { cancelled: false, questions: [] };
  }
}

/** 解析 role=skill 投影后的轻量回执（仅 id/name，不含 PromptTemplate）。 */
function parseSkillReceipt(content: string | null | undefined): { id: string; name: string } | null {
  if (!content) return null;
  try {
    const raw = JSON.parse(content) as { id?: unknown; name?: unknown };
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    return id ? { id, name: name || id } : null;
  } catch {
    return null;
  }
}

function toHistoryItems(messages: SessionMessage[]): ChatItem[] {
  const visible = messages.filter(
    (message) => message.role !== 'skill' || parseSkillReceipt(message.content) !== null,
  );
  return attachHistoryQa(
    visible.map<ChatItem>((message) => {
      const time = message.createdAt;
      if (message.role === 'skill') {
        const receipt = parseSkillReceipt(message.content)!;
        return {
          kind: 'skill-loaded',
          id: `msg-${message.id}`,
          skillId: receipt.id,
          name: receipt.name,
          time,
        };
      }
      if (message.role === 'user') {
        return {
          kind: 'user',
          id: `msg-${message.id}`,
          text: message.content ?? '',
          attachments: parseAttachments(message.attachments),
          time,
        };
      }

      if (message.role === 'assistant') {
        return {
          kind: 'assistant',
          id: `msg-${message.id}`,
          blocks: historyBlocks(message),
          streaming: false,
          history: true,
          time,
          tokens: message.tokens ?? undefined,
          durationMs: message.durationMs ?? undefined,
          // 中断轮次的部分输出：内容照常回放，但要标明「这一轮没跑完」，不能当成完整回答
          interrupted: message.status === 'interrupted' || undefined,
        };
      }

      if (message.role === 'summary') {
        // 压缩摘要不入对话正文：只留一条分隔条，摘要内容本身由服务端喂模型；
        // 文案按界面语言渲染，不用服务端拼好的中文提示
        return {
          kind: 'divider',
          id: `msg-${message.id}`,
          state: 'done',
        };
      }

      if (message.role === 'qa') {
        const qa = parseQaSegments(message.segments);
        return {
          kind: 'qa',
          id: `msg-${message.id}`,
          time,
          cancelled: qa.cancelled,
          questions: qa.questions,
          callId: qa.callId,
        };
      }

      return {
        kind: 'notice',
        id: `msg-${message.id}`,
        text: message.content ?? '',
        tone: 'info',
      };
    }),
  );
}

/**
 * 找出某一轮应该承接快照的 assistant 气泡。
 *
 * 优先 runId 精确匹配，其次未落库的本地气泡，最后匹配「创建时间不早于本轮起点」
 * 的历史气泡。最后一项覆盖服务端已把本轮回复落库、但轮次仍是 Running 的窗口：
 * 此时历史里已经有同一轮，不能再当成本轮的新气泡追加。
 */
function findAssistantForRun(
  list: readonly ChatItem[],
  runId: string | undefined,
  runStartedAtMs: number | undefined,
): Extract<ChatItem, { kind: 'assistant' }> | null {
  let historyMatch: Extract<ChatItem, { kind: 'assistant' }> | null = null;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const item = list[i];
    if (item.kind !== 'assistant') continue;
    if (runId && item.runId === runId) return item;
    if (!item.history) return item;
    if (!historyMatch && runStartedAtMs !== undefined) {
      const at = Date.parse(item.time);
      if (Number.isFinite(at) && at >= runStartedAtMs) historyMatch = item;
    }
  }
  return historyMatch;
}

/** 发送即落库的用户气泡与轮次起点的最大时间差：写库在起跑后毫秒级完成，留足时钟偏差余量。 */
const PromptProximityMs = 5 * 60 * 1000;

/**
 * 快照回带的本轮提问：在 assistant 气泡前补一条同轮用户气泡。
 *
 * 服务端发送时就把提问写进了历史，正常路径下这条只是兜底（写库失败、或写库与快照之间刷新）。
 * 判定「已经有了」不能只比正文：历史里的正文是剥掉 `@` 引用的版本，而快照带的是用户原文，
 * 两边不等时会把同一条提问画成两个气泡。因此以「锚点前一条就是本轮的用户气泡」为准——
 * 它的时间与轮次起点只差毫秒级，而上一轮的提问后必然隔着上一轮的助手气泡。
 */
function insertSnapshotPrompt(
  list: ChatItem[],
  assistantId: string,
  prompt: unknown,
  runStartedAtMs: number | undefined,
): ChatItem[] {
  const text = typeof prompt === 'string' ? prompt.trim() : '';
  if (!text) return list;

  const index = list.findIndex((item) => item.kind === 'assistant' && item.id === assistantId);
  if (index < 0) return list;

  const previous = index > 0 ? list[index - 1] : undefined;
  if (previous?.kind === 'user') {
    if (previous.text.trim() === text) return list;
    const at = Date.parse(previous.time);
    if (Number.isFinite(at) && runStartedAtMs !== undefined && Math.abs(at - runStartedAtMs) <= PromptProximityMs) {
      return list;
    }
  }

  const item: ChatItem = {
    kind: 'user',
    id: `snapshot-prompt-${assistantId}`,
    text,
    attachments: [],
    time: new Date(runStartedAtMs ?? Date.now()).toISOString(),
  };
  return [...list.slice(0, index), item, ...list.slice(index)];
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const index = text.indexOf(',');
      resolve(index >= 0 ? text.slice(index + 1) : text);
    };
    reader.onerror = () => reject(reader.error ?? new Error(t('common.fileReadFailed')));
    reader.readAsDataURL(file);
  });
}

/** 按扩展名判图片：MIME 可能缺失（部分系统对 .bmp/.tif 不给 type），服务端也是按扩展名判的。 */
function isImageAttachment(policy: AttachmentPolicy | undefined, file: File): boolean {
  const known = policy?.imageExtensions;
  if (known && known.length > 0) {
    return isImageExtension(policy, file.name);
  }
  return file.type.startsWith('image/');
}

/** 按文件名中的扩展名判定是否属于图片；仅依赖 policy.imageExtensions，不读 MIME。 */
function isImageExtension(policy: AttachmentPolicy | undefined, name: string): boolean {
  const known = policy?.imageExtensions;
  if (known && known.length > 0) {
    const ext = extensionOf(name);
    return known.some((item) => item.toLowerCase() === ext);
  }
  return false;
}

/** 按文件名给一个用于卡片图标与气泡 Kind 的媒体类型；真实类型由服务端按扩展名解析。 */
function mediaTypeOf(name: string, policy: AttachmentPolicy | undefined): string {
  if (isImageExtension(policy, name)) {
    const ext = extensionOf(name);
    switch (ext) {
      case '.png': return 'image/png';
      case '.jpg':
      case '.jpeg': return 'image/jpeg';
      case '.webp': return 'image/webp';
      case '.gif': return 'image/gif';
      case '.bmp': return 'image/bmp';
      case '.tif':
      case '.tiff': return 'image/tiff';
      default: return 'image/png';
    }
  }
  return 'text/plain';
}

/** 与上传同一套口径；返回可直接 toast 的拒绝原因，null 表示通过。 */
function rejectAttachment(name: string, size: number, isImage: boolean, policy: AttachmentPolicy | undefined): string | null {
  const extension = extensionOf(name);
  if (!extension) return t('chat.unknownFileType', { name });
  if (policy && !policy.extensions.some((item) => item.toLowerCase() === extension)) {
    return t('chat.unsupportedAttachment', { ext: extension });
  }
  if (policy && policy.undecodableExtensions.some((item) => item.toLowerCase() === extension)) {
    return t('chat.undecodable', { ext: extension });
  }
  if (policy && !isImage && size > policy.maxTextBytes) {
    return t('chat.textTooLarge', { size: formatBytes(policy.maxTextBytes) });
  }
  if (policy && isImage && size > policy.maxImageUploadBytes) {
    return t('chat.imageTooLarge', { size: formatBytes(policy.maxImageUploadBytes) });
  }
  return null;
}

/** 单次合帧允许累积的最大字符数：攒满即立刻冲刷，控制单次气泡更新的渲染体量。 */
const DELTA_FLUSH_LIMIT = 8192;

type DeltaKind = 'thinking' | 'text';

/** 合帧缓冲里的一段增量：连续同类型增量合并成一段。 */
interface DeltaEntry {
  kind: DeltaKind;
  delta: string;
  /** 本段首个增量的帧时刻；思考段用作起点，正文用不到。 */
  at: number;
  /** 本段最后一个增量的帧时刻；思考段用作终点，正文用作收口时刻。 */
  endAt: number;
}

/**
 * 草稿会话绑定真实会话时的宿主钩子（由会话池与对话页注入）。
 *
 * 建会话与单飞控制收口在 chat store（`ensureSessionId`），这里只承载宿主职责：
 * 池键迁移（chats.ts 注入）、草稿期设置/Agent 落库与路由/标签同步（ChatPage 注入）。
 */
export interface ChatBindHooks {
  /** 会话池键迁移：把当前实例从草稿标识登记到真实会话标识下（覆盖同键旧实例）。 */
  migratePoolKey?(fromSessionId: string, toSessionId: string, chat: ChatStore): void;
  /** 真实会话创建后、发送前：把草稿期暂存的设置/Agent 落到新会话；抛错不阻断发送。 */
  persistDraft?(createdSessionId: string, workspaceId: string): Promise<void>;
  /** 绑定完成后的通知：记忆最近会话、替换路由（不新增历史记录）。 */
  onSessionBound?(fromSessionId: string, toSessionId: string): void;
}

/** 单个会话的对话状态；实例由 `stores/chats.ts` 的会话池长期持有，只有销毁会话时才中止在途流。 */
export function createChat(initialSessionId: string, initialHooks?: ChatBindHooks) {
  /** 当前会话标识；草稿态首次发送创建真实会话后通过 `rebind` 迁移，无需重建实例。 */
  let sessionId = initialSessionId;
  /** 草稿会话：本地占位，无服务端历史与活跃轮次可查。 */
  let draft = isDraftSessionId(initialSessionId);
  /** 宿主钩子；页面挂载时通过 `setSessionBindHooks` 合并覆盖，池键迁移由 chats.ts 在创建时注入。 */
  let bindHooks: ChatBindHooks = { ...initialHooks };
  /** 草稿建会话单飞：并发发送/双击共享同一次创建，避免同一草稿建出多个会话。 */
  let binding: Promise<string | null> | null = null;
  const [items, setItems] = createSignal<ChatItem[]>([]);
  const [loadingHistory, setLoadingHistory] = createSignal(!draft);
  const [historyLoaded, setHistoryLoaded] = createSignal(draft);
  const [historyError, setHistoryError] = createSignal<string | null>(null);
  /** 是否还有更早消息（/session/history 的 hasMore）。 */
  const [hasMoreHistory, setHasMoreHistory] = createSignal(false);
  /** 下一页游标；null 表示没有更早消息。 */
  const [nextHistoryBeforeId, setNextHistoryBeforeId] = createSignal<number | null>(null);
  /** 正在加载更早消息。 */
  const [loadingEarlier, setLoadingEarlier] = createSignal(false);
  const [streaming, setStreaming] = createSignal(false);
  const [runId, setRunId] = createSignal<string | null>(null);
  // 并行子智能体可同时挂起多条确认 / 提问：内部按 id 维护有序队列，
  // 对外只暴露队列头（confirmation / pendingQuestion），兼容既有弹窗渲染与侧栏状态。
  const [confirmQueue, setConfirmQueue] = createSignal<ToolConfirmRequest[]>([]);
  const [questionQueue, setQuestionQueue] = createSignal<PendingQuestionRequest[]>([]);
  /** 队列头确认；队列为空返回 null。 */
  const confirmation = (): ToolConfirmRequest | null => confirmQueue()[0] ?? null;
  /** 队列头提问；队列为空返回 null。 */
  const pendingQuestion = (): PendingQuestionRequest | null => questionQueue()[0] ?? null;
  /** 提问答案提交中：弹窗保持挂载（已填选项与自由输入不丢），按钮禁用防重复提交。 */
  const [questionSubmitting, setQuestionSubmitting] = createSignal(false);
  const [pending, setPending] = createSignal<PendingAttachment[]>([]);

  /** 把确认请求入队；同 id 重复帧替换条目，否则追加到队尾。 */
  function enqueueConfirm(req: ToolConfirmRequest): void {
    setConfirmQueue((queue) => {
      const idx = queue.findIndex((x) => x.confirmationId === req.confirmationId);
      if (idx >= 0) {
        const next = queue.slice();
        next[idx] = req;
        return next;
      }
      return [...queue, req];
    });
  }

  /** 按确认标识出队；空标识清空整列。 */
  function removeConfirm(id: string): void {
    setConfirmQueue((queue) =>
      id.length === 0 ? [] : queue.filter((x) => x.confirmationId !== id),
    );
  }

  function clearConfirmQueue(): void {
    setConfirmQueue([]);
  }

  /**
   * 提问归属的工具调用：作答后的留痕卡吸附到它之后。
   *
   * 主智能体发起时，提问帧 / 快照给出的 callId 就是时间线上的提问工具块；
   * 子智能体内部提问时提问工具块在子智能体活动流里，吸附到派发它的任务子智能体行之后；
   * 旧服务端不带 callId，退回时间线上最近的运行中提问工具块。
   */
  function resolveQuestionCallId(assistantId: string, explicit: unknown): string | undefined {
    const bubble = items().find((item) => item.kind === 'assistant' && item.id === assistantId);
    const blocks = bubble?.kind === 'assistant' ? bubble.blocks : [];
    return resolveQuestionOwner(blocks, subAgentActivities(), explicit);
  }

  /** 把提问请求入队；同 id 重复帧替换条目，否则追加到队尾。 */
  function enqueueQuestion(req: PendingQuestionRequest): void {
    setQuestionQueue((queue) => {
      const idx = queue.findIndex((x) => x.questionId === req.questionId);
      if (idx >= 0) {
        const next = queue.slice();
        next[idx] = req;
        return next;
      }
      return [...queue, req];
    });
  }

  /** 按提问标识出队；空标识清空整列。 */
  function removeQuestion(id: string): void {
    setQuestionQueue((queue) =>
      id.length === 0 ? [] : queue.filter((x) => x.questionId !== id),
    );
  }

  function clearQuestionQueue(): void {
    setQuestionQueue([]);
  }

  /**
   * 把本会话的流式 / 授权 / 提问状态同步到全局会话状态表，
   * 供顶部标签和左侧会话列表在不订阅整条消息流的情况下渲染提示。
   */
  function syncSessionStatus(): void {
    const confirm = confirmation();
    const question = pendingQuestion();
    const running = streaming();
    if (confirm) {
      setSessionStatus(sessionId, {
        kind: 'waiting_approval',
        interactionId: confirm.confirmationId,
        toolName: confirm.toolName,
        // 永久等待（timeoutSeconds <= 0）不传过期时刻：侧栏等待标记不过期
        expiresAt: confirm.timeoutSeconds > 0 ? Date.now() + confirm.timeoutSeconds * 1000 : undefined,
      });
    } else if (question) {
      setSessionStatus(sessionId, {
        kind: 'waiting_question',
        interactionId: question.questionId,
        questionCount: question.questions.length,
        expiresAt: question.expiresAt,
      });
    } else if (running) {
      setSessionStatus(sessionId, { kind: 'running' });
    } else if (resumeProbed) {
      // 只有探活得出过结论才收掉状态；尚未 resume 的实例（如顶栏标签预热）保留
      // 服务端批量播种的等待 / 运行指示，避免被新建实例的空状态立刻抹掉。
      clearSessionStatus(sessionId);
    }
  }

  // createRoot 的回调返回 dispose 函数；若只返回 void，根对象上不会有 dispose 方法。
  const disposeStatusRoot = createRoot((dispose) => {
    createEffect(syncSessionStatus);
    return dispose;
  });
  /**
   * 输入区未发送草稿（纯文本，技能胶囊已序列化成 `@id`）。
   *
   * 与待发送附件同一生命周期：离开对话页 / 切换会话后实例常驻，切回来时由页面回填进编辑器。
   */
  const [composerDraft, setComposerDraft] = createSignal('');
  const [queue, setQueue] = createSignal<QueuedMessage[]>([]);
  const [plans, setPlans] = createSignal<PlanEntry[]>([]);
  const [progress, setProgress] = createSignal<string[]>([]);
  /** 会话待办清单（服务端权威快照）；空数组不渲染面板。 */
  const [todos, setTodos] = createSignal<TodoEntry[]>([]);
  /** 待办清单的服务端单调版本号：只接受更高 revision，清空会话后也不归零。 */
  let todoRevision = 0;

  /**
   * 应用服务端待办快照（历史首屏 / `todo.updated` / `run.snapshot` / `done` 的唯一入口）。
   * 载荷兼容 `revision`（`todo.updated`）与 `todoRevision`（历史/快照/done）；
   * 只接受更高版本：等值/更小、结构不符或从未建立待办（revision<=0）一律忽略，
   * 避免迟到帧或旧快照把已收敛的清单倒退覆盖。
   */
  function applyTodoSnapshot(raw: unknown): void {
    if (!raw || typeof raw !== 'object') return;
    const container = raw as Record<string, unknown>;
    if (!Array.isArray(container.todos)) return;
    const revision = Number(container.revision ?? container.todoRevision ?? 0);
    if (!Number.isFinite(revision) || revision <= todoRevision || revision <= 0) return;
    const next: TodoEntry[] = [];
    for (const entry of container.todos as Record<string, unknown>[]) {
      if (!entry || typeof entry !== 'object') continue;
      const content = String(entry.content ?? '').trim();
      if (!content) continue;
      const activeForm = String(entry.activeForm ?? '').trim();
      const statusRaw = String(entry.status ?? '').trim().toLowerCase();
      const status: TodoEntry['status'] =
        statusRaw === 'completed' || statusRaw === 'done' || statusRaw === 'complete'
          ? 'completed'
          : statusRaw === 'in_progress' ||
              statusRaw === 'in-progress' ||
              statusRaw === 'inprogress' ||
              statusRaw === 'doing'
            ? 'in_progress'
            : 'pending';
      next.push({
        id: String(entry.id ?? '').trim(),
        content,
        status,
        activeForm: activeForm || undefined,
      });
    }
    todoRevision = revision;
    setTodos(next);
  }
  /** 任务子智能体（TaskSubAgent）活动：按派发它的 TaskSubAgent 工具调用标识归组。 */
  const [subAgentActivities, setSubAgentActivities] = createSignal<Record<string, SubAgentActivityItem[]>>({});

  /**
   * 子智能体内部工具调用 → 派发它的 TaskSubAgent 调用。
   *
   * 子智能体内部的工具没有独立工具卡，确认/提问的等待时长要记到所属任务子智能体行上；
   * 确认帧只带内部调用标识，靠这条映射找回归属。每轮开始与快照恢复时重建。
   */
  const subAgentToolOwner = new Map<string, string>();

  let controller: AbortController | null = null;
  /** 队列正在逐条发送：防止 finishStream 与本轮收尾重复起跑。 */
  let draining = false;
  /** 断线续流进行中：此时不能起下一条队列消息，否则会把后台仍在跑的轮次挤成 409。 */
  let recovering = false;
  /** 会话实例是否已销毁（关标签）：销毁后不再挂新的订阅。 */
  let disposed = false;
  /** 已完成首次探活（resume 得出结论）：在此之前不清空服务端播种的全局状态。 */
  let resumeProbed = false;
  /** 本轮已实时渲染的提示条数；快照回放时跳过这段前缀，避免同页重连重复显示。 */
  let renderedNotices = 0;
  /** 本轮已收到的最大帧序号（服务端 `id:` 行）；续流时作为 `fromSeq`，缺省表示内存为空需快照。 */
  let lastSeq: number | undefined;
  /** 当前流式气泡的 id：可见性 / 联网恢复时用它接回同一条气泡。 */
  let activeAssistantId: string | null = null;
  /** 用户点了停止：服务端仍可能以 done 收尾，本地据此跳过完成提示音。 */
  let stoppedByUser = false;
  /** 本轮出过错：收尾的 done 不再报「完成」，避免同一次失败先响错、后响完成。 */
  let roundErrored = false;

  /**
   * 文本合帧缓冲。
   *
   * 流式期间 `text.delta` / `think.delta` 每秒可达上百帧，逐帧更新气泡会反复重建
   * blocks 并触发整段 Markdown 重渲染；这里把增量攒到下一个渲染帧，合并成一次
   * updateAssistant。上限 DELTA_FLUSH_LIMIT 字符：攒满立即冲刷，避免单次渲染过重。
   * 冲刷时机见 flushDeltas 的调用点（非文本帧、收尾、销毁、快照重建前）。
   */
  let deltaBuffer: { id: string; entries: DeltaEntry[]; chars: number } | null = null;
  /** 已排队的合帧回调；`deltaByTimeout` 区分 rAF 与 setTimeout 的取消方式。 */
  let deltaFrame: number | null = null;
  let deltaByTimeout = false;

  /** Web 历史单页条数：首屏与向上翻页同口径。 */
  const HISTORY_PAGE_SIZE = 30;

  /**
   * 拉一页历史消息。
   *
   * 新宿主走分页接口；旧宿主（404）回退一次旧口径，保证滚动发布期间页面还能打开。
   */
  async function fetchHistoryPage(
    limit: number,
    beforeId?: number | null,
  ): Promise<SessionHistoryPage> {
    try {
      return await get<SessionHistoryPage>('/session/history', {
        sessionId,
        limit,
        beforeId: beforeId ?? undefined,
        view: 'web',
      });
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 404) throw error;
      const messages = await get<SessionMessage[]>('/session/messages', { sessionId });
      return { items: messages ?? [], hasMore: false, nextBeforeId: null };
    }
  }

  /**
   * 拉取历史消息。
   *
   * 默认只在首次进入时执行：会话实例常驻，切回对话页不能把进行中的流式内容覆盖掉；
   * 清空消息等需要重新拉取时传 `force = true`。
   */
  async function loadHistory(force = false): Promise<void> {
    // 草稿会话尚无服务端记录：不拉历史，也不让回读覆盖本地消息
    if (draft) return;
    if (!force && (historyLoaded() || streaming())) return;
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const page = await fetchHistoryPage(HISTORY_PAGE_SIZE);
      const history = toHistoryItems(page.items ?? []);
      // 还没落到服务端的前端气泡（排队中 / 发送失败）不能被历史覆盖掉，否则消息会凭空消失
      setItems((list) => {
        const unsent = list.filter(
          (item): item is Extract<ChatItem, { kind: 'user' }> =>
            item.kind === 'user' && (item.state === 'queued' || item.state === 'failed'),
        );
        return unsent.length > 0 ? [...history, ...unsent] : history;
      });
      const nextBeforeId = page.nextBeforeId ?? null;
      setHasMoreHistory(page.hasMore === true && nextBeforeId != null);
      setNextHistoryBeforeId(nextBeforeId);
      setHistoryLoaded(true);
      // 首屏附会话权威待办快照（翻页不携带）；按 revision 单调收敛，迟到旧快照不覆盖
      applyTodoSnapshot(page);
    } catch (error) {
      setHistoryError((error as Error).message);
    } finally {
      setLoadingHistory(false);
    }
  }

  /**
   * 加载更早的一页历史（向上翻页）。
   *
   * 只允许在首屏已就绪、没有流式回合时触发；流式期间插入旧消息会让气泡顺序错乱。
   */
  async function loadEarlier(): Promise<void> {
    if (loadingEarlier() || streaming()) return;
    const beforeId = nextHistoryBeforeId();
    if (!hasMoreHistory() || beforeId == null) return;

    setLoadingEarlier(true);
    try {
      const page = await fetchHistoryPage(HISTORY_PAGE_SIZE, beforeId);
      const older = toHistoryItems(page.items ?? []);
      setItems((list) => {
        // 流式消息可能已经落库并出现在下一页里：按 id 去重，避免同一气泡出现两次。
        const existing = new Set(list.map((item) => item.id));
        const prepend = older.filter((item) => !existing.has(item.id));
        return prepend.length > 0 ? [...prepend, ...list] : list;
      });
      const nextBeforeId = page.nextBeforeId ?? null;
      setHasMoreHistory(page.hasMore === true && nextBeforeId != null);
      setNextHistoryBeforeId(nextBeforeId);
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setLoadingEarlier(false);
    }
  }

  /**
   * 更新指定 assistant 气泡。
   *
   * 只浅拷贝气泡与 blocks 数组，并额外拷贝可能被就地追加 / 改写的末块（思考 / 正文）；
   * 其余块——尤其是工具卡——保持引用，避免每一帧都深拷贝整条时间线。
   * 需要改工具卡时由 updateTool / markTool 单独复制那一张卡，保持下游按引用更新。
   * 新数组 / 新对象仍通过信号整体替换，保持不可变更新的语义。
   */
  function updateAssistant(id: string, mutate: (item: Extract<ChatItem, { kind: 'assistant' }>) => void): void {
    setItems((list) =>
      list.map((item) => {
        if (item.kind !== 'assistant' || item.id !== id) return item;
        const blocks = item.blocks.slice();
        const lastIndex = blocks.length - 1;
        const last = blocks[lastIndex];
        if (last?.kind === 'thinking') blocks[lastIndex] = { ...last };
        else if (last?.kind === 'text') blocks[lastIndex] = { ...last };
        const copy = { ...item, blocks };
        mutate(copy);
        return copy;
      }),
    );
  }

  /**
   * 本轮收尾后回填服务端采集的用量。
   *
   * `done` 帧不带耗时与 token，实时气泡只有本机起始时刻；耗时/token 是随助手消息
   * 落库的，收尾时回读最近一条助手消息补上，刷新页面前也能和历史回放保持一致。
   * 读取失败不提示：用量只是元信息，下次整页刷新会由历史回放补上。
   */
  async function syncRoundMetrics(assistantId: string): Promise<void> {
    try {
      const messages = await get<SessionMessage[]>('/session/latestMessages', {
        sessionId,
        count: 1,
        view: 'web',
      });
      // 只认「最新一条就是助手消息」：本轮还没落库时最新一条是用户/摘要，
      // 此时回读会拿到上一轮的用量，宁可不补也不能显示错数。
      const latest = messages?.[messages.length - 1];
      if (!latest || latest.role !== 'assistant') return;
      // 再按时间兜底：落库时刻早于本轮起点，说明这是上一轮的助手消息
      const bubble = items().find(
        (item): item is Extract<ChatItem, { kind: 'assistant' }> =>
          item.kind === 'assistant' && item.id === assistantId,
      );
      const startedAt = bubble ? Date.parse(bubble.time) : Number.NaN;
      const createdAt = Date.parse(latest.createdAt);
      if (Number.isFinite(startedAt) && Number.isFinite(createdAt) && createdAt < startedAt) return;
      updateAssistant(assistantId, (item) => {
        if (latest.tokens != null) item.tokens = latest.tokens;
        if (latest.durationMs != null) item.durationMs = latest.durationMs;
        if (latest.createdAt) item.time = latest.createdAt;
      });
    } catch {
      /* 用量回读失败保持现状 */
    }
  }

  /** 取消尚未执行的合帧回调。 */
  function cancelDeltaFrame(): void {
    if (deltaFrame === null) return;
    if (deltaByTimeout) window.clearTimeout(deltaFrame);
    else window.cancelAnimationFrame(deltaFrame);
    deltaFrame = null;
  }

  /** 把合帧缓冲一次性写回气泡；没有待处理增量时是空操作。 */
  function flushDeltas(): void {
    cancelDeltaFrame();
    const pending = deltaBuffer;
    deltaBuffer = null;
    if (!pending || pending.entries.length === 0) return;

    updateAssistant(pending.id, (item) => {
      for (const entry of pending.entries) {
        if (entry.kind === 'thinking') {
          appendTextBlock(item.blocks, 'thinking', entry.delta);
          const block = item.blocks[item.blocks.length - 1];
          if (block && block.kind === 'thinking') {
            if (!block.startedAt) block.startedAt = entry.at;
            block.endedAt = entry.endAt;
          }
          continue;
        }
        // 正文出现即思考区间结束，与后端「连续同类型」口径一致；用本段首个增量的时刻收口
        closeThinking(item.blocks, entry.at);
        appendTextBlock(item.blocks, 'text', entry.delta);
      }
    });
  }

  /** 排队一次合帧：优先 requestAnimationFrame，环境不支持时退回 16ms 定时器。 */
  function scheduleDeltaFrame(): void {
    if (deltaFrame !== null) return;
    if (typeof requestAnimationFrame === 'function') {
      deltaByTimeout = false;
      deltaFrame = requestAnimationFrame(() => {
        deltaFrame = null;
        flushDeltas();
      });
      return;
    }
    deltaByTimeout = true;
    deltaFrame = window.setTimeout(() => {
      deltaFrame = null;
      flushDeltas();
    }, 16);
  }

  /** 把一帧增量写入缓冲；同类型相邻增量合并，攒满上限时立即冲刷。 */
  function bufferDelta(id: string, kind: DeltaKind, delta: string, at: number): void {
    if (!delta) return;
    // 气泡切换（续流重建 / 新一轮）：先把上一气泡的残留写回，避免增量错位
    if (deltaBuffer && deltaBuffer.id !== id) flushDeltas();
    if (!deltaBuffer) deltaBuffer = { id, entries: [], chars: 0 };

    const entries = deltaBuffer.entries;
    const last = entries[entries.length - 1];
    if (last && last.kind === kind) {
      last.delta += delta;
      last.endAt = at;
    } else {
      entries.push({ kind, delta, at, endAt: at });
    }
    deltaBuffer.chars += delta.length;
    if (deltaBuffer.chars >= DELTA_FLUSH_LIMIT) flushDeltas();
    else scheduleDeltaFrame();
  }

  function updateTool(id: string, callId: string, mutate: (tool: ToolCard) => void): void {
    setItems((list) =>
      list.map((item) => {
        if (item.kind !== 'assistant' || item.id !== id) return item;
        const index = item.blocks.findIndex((entry) => entry.kind === 'tool' && entry.tool.callId === callId);
        const block = index >= 0 ? item.blocks[index] : undefined;
        if (!block || block.kind !== 'tool') return item;
        // 只复制被改的那张卡：新引用让下游列表更新该行，其余块保持引用
        const tool = { ...block.tool };
        mutate(tool);
        const blocks = item.blocks.slice();
        blocks[index] = { kind: 'tool', tool };
        return { ...item, blocks };
      }),
    );
  }

  /** 按调用标识改工具卡片（不关心它在哪个助手气泡里）；找不到时什么也不做。 */
  function markTool(callId: string, mutate: (tool: ToolCard) => void): void {
    if (!callId) return;
    setItems((list) =>
      list.map((item) => {
        if (item.kind !== 'assistant') return item;
        if (!item.blocks.some((block) => block.kind === 'tool' && block.tool.callId === callId)) return item;
        return {
          ...item,
          blocks: item.blocks.map((block) => {
            if (block.kind !== 'tool' || block.tool.callId !== callId) return block;
            const tool = { ...block.tool };
            mutate(tool);
            return { kind: 'tool' as const, tool };
          }),
        };
      }),
    );
  }

  /** 结束等待确认的暂停计时：把本轮暂停时长记入 `pausedMs`。 */
  function resumeTool(callId: string | null | undefined): void {
    if (!callId) return;
    // 子智能体内部工具的等待记在派发它的任务子智能体行上，这里先把归属换回来
    const target = subAgentToolOwner.get(callId) ?? callId;
    const now = Date.now();
    markTool(target, (tool) => {
      if (tool.pausedAt === undefined) return;
      tool.pausedMs = (tool.pausedMs ?? 0) + Math.max(0, now - tool.pausedAt);
      tool.pausedAt = undefined;
    });
  }

  /**
   * 追加一条提示；key 非空时按它去重（快照重放用，避免同页多次重连叠加同一条提示）。
   * 返回 true 表示本次真正追加了一条（被去重拦下时为 false）。
   */
  function pushNotice(text: string, tone: 'info' | 'warn' | 'error' | 'ok', key?: string): boolean {
    let appended = false;
    setItems((list) => {
      const id = key ?? nextId();
      if (key !== undefined && list.some((item) => item.kind === 'notice' && item.id === id)) {
        return list;
      }
      appended = true;
      return [...list, { kind: 'notice', id, text, tone }];
    });
    return appended;
  }

  /**
   * 渲染一条提示并按需累计实时条数。
   *
   * 实时帧（无稳定 key）每追加一条就记一笔，供快照回放跳过已渲染前缀；
   * 回放帧带 `${runId}#${序号}`，不计数，否则重连一次计数就翻倍。
   */
  function pushFrameNotice(
    text: string,
    tone: 'info' | 'warn' | 'error' | 'ok',
    noticeKey?: string,
  ): void {
    if (pushNotice(text, tone, noticeKey) && noticeKey === undefined) {
      renderedNotices += 1;
    }
  }

  /** 应用一帧到指定 assistant 气泡；返回 true 表示本轮已结束（done）。 */
  function applyFrame(assistantId: string, event: string, data: unknown, noticeKey?: string): boolean {
    // 非文本帧（工具、提示、收尾等）与正文有先后语义：先冲刷合帧缓冲，保证段落边界不错位
    if (event !== 'think.delta' && event !== 'text.delta') flushDeltas();
    const payload = (data ?? {}) as Record<string, unknown>;
    switch (event) {
      case 'session': {
        // 服务端权威会话标识：与本地不一致（如服务端首建/纠正了草稿标识）时同步迁移实例、池键与路由
        const serverSessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
        if (serverSessionId && serverSessionId !== sessionId && !isDraftSessionId(serverSessionId)) {
          const previousSessionId = sessionId;
          rebind(serverSessionId);
          bindHooks.migratePoolKey?.(previousSessionId, serverSessionId, chat);
          bindHooks.onSessionBound?.(previousSessionId, serverSessionId);
        }
        const nextRunId = typeof payload.runId === 'string' ? payload.runId : null;
        if (nextRunId) {
          setRunId(nextRunId);
          updateAssistant(assistantId, (item) => {
            item.runId = nextRunId;
          });
        }
        return false;
      }

      case 'think.delta': {
        bufferDelta(assistantId, 'thinking', String(payload.delta ?? ''), frameAt(payload.at));
        return false;
      }

      case 'text.delta': {
        bufferDelta(assistantId, 'text', String(payload.delta ?? ''), frameAt(payload.at));
        return false;
      }

      case 'tool.started': {
        const argumentsText = pretty(payload.arguments);
        const name = String(payload.name ?? 'tool');
        updateAssistant(assistantId, (item) => {
          const startAt = frameAt(payload.at);
          closeThinking(item.blocks, startAt);
          const callId = String(payload.callId ?? nextId());
          // 同一调用重试：先摘掉旧卡片，保证时间线上只有最新一次
          const index = item.blocks.findIndex((block) => block.kind === 'tool' && block.tool.callId === callId);
          if (index >= 0) item.blocks.splice(index, 1);
          // 主动压缩不显示工具卡：压缩是对话分界，直接落一条分隔条，完成帧再改成「已压缩」
          if (name === COMPACT_TOOL_NAME) {
            item.blocks.push({ kind: 'divider', state: 'running', callId });
            return;
          }
          // 待办清单是过程性进度，已由清单面板呈现，时间线上不再占一张工具卡
          if (name === TODO_TOOL_NAME) return;
          item.blocks.push({
            kind: 'tool',
            tool: {
              callId,
              name,
              argumentsText,
              status: 'running',
              startedAt: startAt,
            },
          });
        });
        // 待办只随服务端权威快照更新（todo.updated / 快照 / done），tool.started 不更新清单
        return false;
      }

      case 'tool.completed': {
        const at = frameAt(payload.at);
        const callId = String(payload.callId ?? '');
        let compacted = false;
        updateAssistant(assistantId, (item) => {
          compacted = settleCompactionDivider(item.blocks, callId, 'done');
        });
        if (!compacted) {
          updateTool(assistantId, callId, (tool) => {
            tool.status = 'done';
            tool.stopRequested = false;
            tool.pausedAt = undefined;
            tool.resultSummary = String(payload.resultSummary ?? '');
            if (tool.startedAt) tool.durationMs = Math.max(0, at - tool.startedAt);
          });
        }
        return false;
      }

      case 'tool.failed': {
        const at = frameAt(payload.at);
        // 运行中被用户停止（cancelled）与失败分开显示：回合仍在继续，不是错误
        const cancelled = payload.cancelled === true;
        const callId = String(payload.callId ?? '');
        let compacted = false;
        updateAssistant(assistantId, (item) => {
          // 压缩未生效也照实标出来：正文继续，但不能让人以为上下文已经腾出空间
          compacted = settleCompactionDivider(item.blocks, callId, 'failed');
        });
        if (!compacted) {
          updateTool(assistantId, callId, (tool) => {
            tool.status = cancelled ? 'cancelled' : 'failed';
            tool.stopRequested = false;
            tool.pausedAt = undefined;
            tool.error = String(payload.error ?? (cancelled ? t('chat.toolStopped') : t('chat.toolFailed')));
            if (tool.startedAt) tool.durationMs = Math.max(0, at - tool.startedAt);
          });
        }
        return false;
      }

      case 'tool.denied':
        pushFrameNotice(t('chat.toolDeniedNotice', { name: String(payload.toolName ?? '') }), 'warn', noticeKey);
        // 拒绝即终止本轮：服务端快照已清空待确认 / 待作答复列，本页同步收起，
        // 否则别的窗口还留着点不掉的弹窗（点下去只会拿到 404）
        clearConfirmQueue();
        clearQuestion();
        return false;

      case 'tool.confirm': {
        const callId = payload.callId === null || payload.callId === undefined ? null : String(payload.callId);
        enqueueConfirm({
          confirmationId: String(payload.confirmationId ?? ''),
          toolName: String(payload.toolName ?? t('chat.toolCallFallback')),
          arguments: payload.arguments,
          // 0（或旧帧缺省）= 永久等待
          timeoutSeconds: Number(payload.timeoutSeconds ?? 0),
          origin: (payload.origin as ToolConfirmOrigin | null | undefined) ?? null,
          callId,
          alert: normalizeAlert(payload.alert),
          notice: normalizeNotice(payload.notice),
        });
        // 等待人工确认不是执行时间：停表，确认返回成功后再续计
        if (callId) {
          const pausedAt = Date.now();
          // 子智能体内部的工具没有独立卡片：把等待记到派发它的任务子智能体行上
          markTool(subAgentToolOwner.get(callId) ?? callId, (tool) => {
            tool.pausedAt = pausedAt;
          });
        }
        notify('question');
        return false;
      }

      case 'tool.confirm.cancelled': {
        // 子智能体超时/回合取消后服务端主动撤回授权请求：关闭对应弹窗并恢复计时
        const cancelledId = String(payload.confirmationId ?? '');
        const cancelled = confirmQueue().find((x) => cancelledId.length === 0 || x.confirmationId === cancelledId);
        if (cancelled) {
          removeConfirm(cancelledId);
          resumeTool(cancelled.callId);
        }
        return false;
      }

      case 'tool.confirm.resolved': {
        // 用户已在某个窗口处理过（放行/拒绝）：服务端广播关闭帧，其余窗口与旧页面跟着收起弹窗。
        // 处理口径与撤回一致：出队并恢复计时；留着只会让人再点一次，而那次提交必然是 404
        const resolvedId = String(payload.confirmationId ?? '');
        const resolved = confirmQueue().find((x) => resolvedId.length === 0 || x.confirmationId === resolvedId);
        if (resolved) {
          removeConfirm(resolvedId);
          resumeTool(resolved.callId);
        }
        return false;
      }

      case 'tool.question': {
        const questions = parseQuestions(payload.questions ?? payload.questionsJson);
        // 问题列表解析不出来就不开弹窗：空列表的分步向导没有当前题，渲染必炸且答不了
        if (questions.length === 0) return false;
        // 0（或旧帧缺省）= 永久等待，无过期时刻
        const timeoutSeconds = Number(payload.timeoutSeconds ?? 0);
        setQuestionSubmitting(false);
        enqueueQuestion({
          questionId: String(payload.questionId ?? ''),
          questions,
          timeoutSeconds,
          // 帧里没有 expiresAt（提问时刻即现在），按超时换算出同一口径的截止时间；永久等待不给
          expiresAt: timeoutSeconds > 0 ? Date.now() + timeoutSeconds * 1000 : undefined,
          origin: (payload.origin as ToolConfirmOrigin | null | undefined) ?? null,
          callId: resolveQuestionCallId(assistantId, payload.callId),
        });
        // 子智能体在等作答：同样不计入它的执行时长（按帧里的内部调用标识精确找归属，找不到就不动）
        const askedBy = findPendingQuestionOwner(
          subAgentActivities(),
          typeof payload.callId === 'string' && payload.callId ? payload.callId : undefined,
        );
        if (askedBy) {
          const pausedAt = Date.now();
          markTool(askedBy, (tool) => {
            tool.pausedAt = pausedAt;
          });
        }
        notify('question');
        return false;
      }

      case 'tool.question.resolved': {
        // 用户已在某个窗口作答/跳过：服务端广播关闭帧，其余窗口收起同一弹窗（与确认同一口径）
        const resolvedQid = String(payload.questionId ?? '');
        if (resolvedQid.length === 0) {
          clearQuestion();
        } else {
          removeQuestion(resolvedQid);
          setQuestionSubmitting(false);
        }
        return false;
      }

      case 'attachment.added':
        // 附件加入成功不在对话里插提示：发送前后的附件列表已经展示文件与大小，逐条重复只会在正文下方刷屏
        return false;

      case 'attachment.skipped':
        pushFrameNotice(
          t('chat.attachmentSkipped', {
            source: String(payload.source ?? ''),
            reason: String(payload.reason ?? ''),
          }),
          'warn',
          noticeKey,
        );
        return false;

      case 'plan.item':
        setPlans((list) => [...list, { toolName: String(payload.toolName ?? ''), arguments: payload.arguments }]);
        return false;

      case 'orchestration.progress': {
        const text = String(payload.message ?? payload.text ?? '');
        if (text) setProgress((list) => [...list, text]);
        return false;
      }

      case 'subagent.activity': {
        const callId = String(payload.callId ?? '');
        const kind = String(payload.kind ?? '') as SubAgentActivityItem['kind'];
        if (!callId || !kind) return false;
        const item: SubAgentActivityItem = {
          kind,
          content: String(payload.content ?? ''),
          toolName: payload.toolName ? String(payload.toolName) : undefined,
          activityCallId: payload.activityCallId ? String(payload.activityCallId) : undefined,
          at: Number(payload.at ?? 0) || Date.now(),
        };
        setSubAgentActivities((map) => appendSubAgentActivity(map, callId, item));
        if (item.activityCallId) {
          if (item.kind === 'ToolCall') {
            // 内部工具 → 所属子智能体：确认/提问到达时据此把等待时间记到任务子智能体行上
            subAgentToolOwner.set(item.activityCallId, callId);
          } else if (item.kind === 'ToolResult') {
            // 工具收尾即等待结束：确认/提问的暂停在这里续计（没有暂停时是空操作）
            resumeTool(item.activityCallId);
          }
        }
        return false;
      }

      case 'api.retry': {
        // 自动重试是系统自愈过程：用可恢复的提示让用户知道「在重试」而不是卡死。
        // 不写具体等待秒数——提示经心跳节拍送出，到达时延已不可忽略
        const label = String(payload.label ?? payload.category ?? t('chat.requestFailed'));
        const attempt = Math.max(1, Number(payload.attempt ?? 1));
        const maxRetries = Math.max(1, Number(payload.maxAttempts ?? 2) - 1);
        pushFrameNotice(
          t('chat.retrying', { label, attempt, maxRetries }),
          'warn',
          noticeKey,
        );
        return false;
      }

      case 'context.compacted': {
        // 压缩不落库，也不该走提示条：在对话流里就地插一条分隔条，
        // 后续正文接在它后面，位置就是压缩发生处
        const phase = String(payload.phase ?? '');
        updateAssistant(assistantId, (item) => setCompactionDivider(item.blocks, phase));
        // 与快照 notices 的序号对齐：重连时按条数跳过已实时渲染的前缀
        if (noticeKey === undefined) renderedNotices += 1;
        return false;
      }

      case 'skill.loaded': {
        // 技能回执插在当前 assistant 气泡之前（用户消息之后），与历史时间线同位置
        const skillId = String(payload.id ?? '');
        const name = String(payload.name ?? skillId);
        if (skillId) {
          setItems((list) => {
            const index = list.findIndex((entry) => entry.kind === 'assistant' && entry.id === assistantId);
            const insertAt = index < 0 ? list.length : index;
            // 只防同一轮回执重复：跨轮再次 @ 同一技能时，历史回放每条 role=skill 都会留回执
            const prev = list[insertAt - 1];
            if (prev?.kind === 'skill-loaded' && prev.skillId === skillId) return list;
            const item: ChatItem = {
              kind: 'skill-loaded',
              id: `skill-${skillId}-${insertAt}`,
              skillId,
              name,
              time: new Date().toISOString(),
            };
            return [...list.slice(0, insertAt), item, ...list.slice(insertAt)];
          });
        }
        // 技能回执不入服务端 notices 快照（刷新后由历史 role=skill 投影恢复），不参与提示计数对齐
        return false;
      }

      case 'session.title':
        // 自动命名完成：重新拉一次会话列表，顶栏标签与首页列表一起更新
        void refreshSessions();
        return false;

      case 'error': {
        // 中断/失败卡片就地插入当前 assistant 气泡：位置即发生处，自动续跑内容自然跟在后面；
        // 与历史回放 parseSegments 的 interrupt 段保持同一口径，不再垫到消息列表末尾。
        roundErrored = true;
        const reason = String(payload.reason ?? payload.message ?? t('chat.chatFailed'));
        const code = String(payload.code ?? 'unknown');
        const failed = code === 'failed';
        const detail = payload.detail ? String(payload.detail) : null;
        const completedCount = Math.max(0, Number(payload.completedCount ?? 0) || 0);
        const totalCount = Math.max(0, Number(payload.totalCount ?? 0) || 0);
        const todos = Array.isArray(payload.todos) ? (payload.todos as string[]).filter(Boolean) : [];
        updateAssistant(assistantId, (item) => {
          closeThinking(item.blocks);
          // 仅吞掉同一帧的重复投递；自动续跑后再次中断时中间已有新内容，应另插一块
          const last = item.blocks[item.blocks.length - 1];
          if (last?.kind === 'interrupt' && last.code === code && last.reason === reason) return;
          item.blocks.push({
            kind: 'interrupt',
            code,
            reason,
            detail,
            completedCount,
            totalCount,
            remainingTodos: todos,
          });
        });
        // 与服务端 notices 快照的条数对齐（重连时跳过已实时渲染前缀）
        if (noticeKey === undefined) renderedNotices += 1;
        if (noticeKey === undefined && failed) notify('error');
        return false;
      }

      case 'todo.updated':
        // 工具提交成功后的权威快照（revision 单调递增）；乱序/重复帧由 applyTodoSnapshot 丢弃
        applyTodoSnapshot(payload);
        return false;

      case 'done': {
        // 收尾帧携带服务端权威待办：即使中途帧没送到本页，也能在回合结束时收敛
        applyTodoSnapshot(payload);
        return true;
      }

      default:
        return false;
    }
  }

  /** 用 run.snapshot 重建整条 assistant 气泡（仅页面刷新、内存为空时）。 */
  function restoreFromSnapshot(assistantId: string, payload: Record<string, unknown>): void {
    // 快照会整体替换气泡内容：先冲刷缓冲，避免待写增量在重建后重复追加一遍
    flushDeltas();
    const tools = Array.isArray(payload.tools)
      ? (payload.tools as Record<string, unknown>[]).map(snapshotTool)
      : [];

    // 快照优先给有序段落；老服务端只给 text/thinking/tools，退回固定序
    const legacy: AssistantBlock[] = [];
    const thinking = String(payload.thinking ?? '');
    if (thinking) legacy.push({ kind: 'thinking', text: thinking });
    for (const tool of tools) legacy.push({ kind: 'tool', tool });
    const legacyText = String(payload.text ?? '');
    if (legacyText) legacy.push({ kind: 'text', text: legacyText });

    // 快照携带本轮全部提示（服务端按发生顺序累积），文案由同一套 applyFrame 生成；
    // 按「轮次 + 序号」给稳定 id，同页多次重连不会把同一条提示叠多份。
    // 同页重连时断线前的提示已实时渲染过，跳过这段前缀只补新增部分；
    // 页面刷新后计数为 0，全部回放。
    const notices = (payload.notices as { event?: string; data?: string }[] | undefined) ?? [];
    // 压缩分隔条不落库：段落重建后按通知帧补回来，否则重连后标记会消失
    const blocks = snapshotBlocks(payload.segments) ?? legacy;
    syncCompactionDividers(blocks, notices);

    const snapshotRunId =
      typeof payload.runId === 'string' && payload.runId ? payload.runId : undefined;
    const snapshotStartedAt = Date.parse(String(payload.startedAt ?? ''));
    const snapshotStartedAtMs = Number.isFinite(snapshotStartedAt) ? snapshotStartedAt : undefined;

    const bubble: ChatItem = {
      kind: 'assistant',
      id: assistantId,
      blocks,
      streaming: true,
      history: false,
      time: String(payload.startedAt ?? new Date().toISOString()),
      runId: snapshotRunId,
    };

    // 同一轮只能有一条 assistant 气泡：
    // - 同页重连：替换未落库的本地半成品；
    // - 服务端已落库但轮次仍是 Running：时间不早于本轮起点的历史气泡就是同一轮，替换它；
    // - 确实找不到同一轮才追加。
    setItems((list) => {
      // 调用方已经指定了要重建的气泡（同页续流 / 复用历史气泡）时以它为准；
      // 找不到再按轮次身份匹配，避免误替换另一轮的气泡。
      const target = list.find((item) => item.kind === 'assistant' && item.id === assistantId);
      const existing = target ?? findAssistantForRun(list, snapshotRunId, snapshotStartedAtMs);
      // 段落按快照重建后，断线前已作答的留痕卡要放回各自的提问工具块之后
      const rebuilt =
        existing?.kind === 'assistant' ? { ...bubble, blocks: carryQaBlocks(bubble.blocks, existing.blocks) } : bubble;
      const next = !existing ? [...list, rebuilt] : list.map((item) => (item === existing ? rebuilt : item));
      // 运行中刷新时本轮用户消息还没落库：用快照里的提问把用户气泡补回来
      return insertSnapshotPrompt(next, assistantId, payload.userPrompt, snapshotStartedAtMs);
    });
    setPlans(Array.isArray(payload.plans) ? (payload.plans as PlanEntry[]) : []);
    setProgress(Array.isArray(payload.progress) ? (payload.progress as string[]) : []);
    // 待办快照随 run.snapshot 下发（todos / todoRevision / todoUpdatedAt），不再从段落反解
    applyTodoSnapshot(payload);

    // 子智能体活动同样按快照恢复：刷新后仍在跑的子智能体要能看到已有明细
    const restoredActivities: Record<string, SubAgentActivityItem[]> = {};
    // 归属映射同样从头重建：快照是服务端真值，旧的内部调用标识可能已失效
    subAgentToolOwner.clear();
    for (const entry of (Array.isArray(payload.subAgentActivities)
      ? payload.subAgentActivities
      : []) as Record<string, unknown>[]) {
      const callId = String(entry.callId ?? '');
      const kind = String(entry.kind ?? '') as SubAgentActivityItem['kind'];
      if (!callId || !kind) continue;
      const activityCallId = entry.activityCallId ? String(entry.activityCallId) : undefined;
      (restoredActivities[callId] ??= []).push({
        kind,
        content: String(entry.content ?? ''),
        toolName: entry.toolName ? String(entry.toolName) : undefined,
        activityCallId,
        at: Number(entry.atMs ?? 0) || 0,
      });
      if (kind === 'ToolCall' && activityCallId) {
        subAgentToolOwner.set(activityCallId, callId);
      }
    }
    setSubAgentActivities(restoredActivities);

    // 同页重连时断线前的提示已实时渲染过，跳过这段前缀只补新增部分
    const alreadyRendered = renderedNotices;
    const noticeKeyPrefix = `${String(payload.runId ?? '')}#`;
    for (const [noticeIndex, notice] of notices.entries()) {
      if (noticeIndex < alreadyRendered) continue;
      if (typeof notice.event !== 'string' || typeof notice.data !== 'string') continue;
      // 压缩帧已由 syncCompactionDividers 折成分隔条，不再渲染成提示
      if (notice.event === 'context.compacted') continue;
      try {
        applyFrame(assistantId, notice.event, JSON.parse(notice.data), `${noticeKeyPrefix}${noticeIndex}`);
      } catch {
        /* 坏载荷忽略 */
      }
    }
    // 计数按快照里的总条数对齐（不回退：快照理论上不会比已渲染的更少）
    renderedNotices = Math.max(alreadyRendered, notices.length);

    // 确认队列：优先取新列表，兼容旧单字段；快照是服务端真值，整体重建本地队列。
    // 字段缺失（undefined）时不覆盖本地；为 null / 空数组时清空，避免留下提交必 404 的弹窗。
    const confirmRaw = payload.pendingConfirmations ?? payload.pendingConfirmation;
    if (confirmRaw !== undefined) {
      const confirmList = Array.isArray(confirmRaw) ? confirmRaw : confirmRaw ? [confirmRaw] : [];
      const restoredConfirms: ToolConfirmRequest[] = [];
      for (const raw of confirmList) {
        const pendingConfirm = raw as Record<string, unknown>;
        const callId =
          pendingConfirm.callId === null || pendingConfirm.callId === undefined
            ? null
            : String(pendingConfirm.callId);
        restoredConfirms.push({
          confirmationId: String(pendingConfirm.confirmationId ?? ''),
          toolName: String(pendingConfirm.toolName ?? t('chat.toolCallFallback')),
          arguments: pendingConfirm.arguments,
          // 直接保留服务端原始超时秒数（0 = 永久等待），弹窗不再倒数，无需按 expiresAt 换算剩余时间
          timeoutSeconds: Number(pendingConfirm.timeoutSeconds ?? 0),
          origin: (pendingConfirm.origin as ToolConfirmOrigin | null | undefined) ?? null,
          callId,
          alert: normalizeAlert(pendingConfirm.alert),
          notice: normalizeNotice(pendingConfirm.notice),
        });
        // 刷新后仍在等确认：该次调用同样停表（已过去的等待时长无法回溯，只能从此处续算）
        if (callId) {
          const pausedAt = Date.now();
          // 子智能体内部的确认没有独立卡片：记到派发它的任务子智能体行上
          markTool(subAgentToolOwner.get(callId) ?? callId, (tool) => {
            tool.pausedAt = pausedAt;
          });
        }
      }
      setConfirmQueue(restoredConfirms);
    }

    // 提问队列：同样优先列表，兼容旧单字段；解析不出问题的条目丢弃。
    const questionRaw = payload.pendingQuestions ?? payload.pendingQuestion;
    if (questionRaw !== undefined) {
      const questionList = Array.isArray(questionRaw) ? questionRaw : questionRaw ? [questionRaw] : [];
      const restoredQuestions: PendingQuestionRequest[] = [];
      // 原始提问的工具调用标识（子智能体内部调用的标识）：用于按活动流找等在作答的子智能体
      const restoredQuestionCallIds: (string | undefined)[] = [];
      for (const raw of questionList) {
        const pendingQuestion = raw as Record<string, unknown>;
        const timeoutSeconds = Number(pendingQuestion.timeoutSeconds ?? 0);
        const parsedExpiresAt = Date.parse(String(pendingQuestion.expiresAt ?? ''));
        const questions = parseQuestions(pendingQuestion.questionsJson);
        if (questions.length === 0) continue;
        restoredQuestionCallIds.push(
          typeof pendingQuestion.callId === 'string' && pendingQuestion.callId ? pendingQuestion.callId : undefined,
        );
        restoredQuestions.push({
          questionId: String(pendingQuestion.questionId ?? ''),
          questions,
          // 原始超时秒数（0 = 永久等待）；仅有限超时才给过期时刻，永久等待为 undefined
          timeoutSeconds,
          expiresAt:
            timeoutSeconds > 0
              ? Number.isFinite(parsedExpiresAt)
                ? parsedExpiresAt
                : Date.now() + timeoutSeconds * 1000
              : undefined,
          origin: (pendingQuestion.origin as ToolConfirmOrigin | null | undefined) ?? null,
          callId: resolveQuestionCallId(assistantId, pendingQuestion.callId),
        });
      }
      setQuestionSubmitting(false);
      setQuestionQueue(restoredQuestions);
      // 子智能体在等作答：同样从它的执行时长里扣掉等待（按活动流找归属；仅匹配第一条）
      if (restoredQuestions.length > 0) {
        const askedBy = findPendingQuestionOwner(restoredActivities, restoredQuestionCallIds[0]);
        if (askedBy) {
          const pausedAt = Date.now();
          markTool(askedBy, (tool) => {
            tool.pausedAt = pausedAt;
          });
        }
      }
    }

    if (typeof payload.runId === 'string') setRunId(payload.runId);
  }

  /**
   * 结束本轮本地流状态（停止 / 断线 / 正常收尾共用）。
   *
   * @param keepInteraction 断线重连的过渡收尾：保留待作答提问与待确认操作。
   *   这一收尾只是给 `resume()` 让路，轮次在服务端仍活着，清掉后增量续流拿不回来
   *   （快照只在序号缺口时才下发），弹窗会一直不出现，直到整页刷新。
   */
  function finishStream(
    assistantId: string | null,
    done: boolean,
    stream?: AbortController,
    keepInteraction = false,
  ): void {
    // 这条流已被新流接替（切前台重连 / 续流重建）：它迟到的收尾不能再动气泡与全局状态，
    // 否则会把新流刚恢复的 streaming 标记、controller 一起清掉
    if (stream !== undefined && controller !== stream) return;

    // 收尾前先把合帧缓冲写回，否则末尾一段正文会随气泡落定而丢失
    flushDeltas();

    if (assistantId) {
      updateAssistant(assistantId, (item) => {
        item.streaming = false;
        // 以思考收尾时也要落定耗时
        closeThinking(item.blocks);
        // 没等到 done 就收尾（用户停止 / 断流 / 续流失败）：这一轮不会再走正常落库，
        // 服务端会把已产出内容作为「已中断」补写进历史；本地气泡同步标注，避免看起来像完整回答。
        // 续流让路（keepInteraction）时轮次仍在跑，不能标；正常跑完则要撤掉之前可能打上的标记。
        if (done) item.interrupted = false;
        else if (!keepInteraction) item.interrupted = true;
        // 轮次已收尾（keepInteraction 表示续流让路，轮次仍在服务端跑）时，
        // 残留的 running 工具卡不会再收到终态帧：就地收敛并停表，
        // 否则状态条会一直显示「执行中」、计时无限增长。
        if (!keepInteraction) {
          const now = Date.now();
          for (const block of item.blocks) {
            if (block.kind !== 'tool' || block.tool.status !== 'running') continue;
            block.tool.status = stoppedByUser ? 'cancelled' : 'failed';
            block.tool.stopRequested = false;
            block.tool.pausedAt = undefined;
            block.tool.error = stoppedByUser ? t('chat.toolStopped') : t('chat.toolFailed');
            if (block.tool.startedAt !== undefined) {
              block.tool.durationMs = Math.max(0, now - block.tool.startedAt - (block.tool.pausedMs ?? 0));
            }
          }
        }
      });
    }
    setStreaming(false);
    setRunId(null);
    if (!keepInteraction) {
      clearConfirmQueue();
      clearQuestion();
    }
    controller = null;
    if (done) {
      // 序号按轮次从 1 开始重编：本轮已收尾，留着旧序号会让下一次 attach 按错误起点切片
      lastSeq = undefined;
      void refreshSessions();
      // 有气泡才是本地看着跑完的一轮：attach 到「早已结束且无本地半成品」的轮次不补响。
      // 用户主动停止也不响——服务端取消后仍可能补一帧 done，不区分就会把「我让它停」当完成。
      // 本轮出过错同样不报完成：错误提示已经响过，再补一声完成会让画面上像是成功。
      if (assistantId && !stoppedByUser && !roundErrored) notify('done');
    }
    stoppedByUser = false;
    roundErrored = false;
    // 队列里还有消息：本轮收尾（跑完 / 被取消 / 出错）后按入队顺序继续发下一条
    if (!disposed) void drainQueue();
  }

  /** 探活结果：是否有活跃轮次，以及轮次标识与起点（用于复用同一轮气泡）。 */
  interface ActiveRunProbe {
    active: boolean;
    runId?: string;
    startedAt?: string;
  }

  /** 探活：null = 请求失败（网络未恢复，状态未知）。 */
  async function probeActive(): Promise<ActiveRunProbe | null> {
    // 草稿会话在服务端尚不存在：直接视为没有活跃轮次
    if (draft) return { active: false };
    try {
      const state = await post<{ active?: boolean; runId?: string; startedAt?: string }>(
        '/agent/active',
        { sessionId },
      );
      return {
        active: state?.active === true,
        runId: typeof state?.runId === 'string' ? state.runId : undefined,
        startedAt: typeof state?.startedAt === 'string' ? state.startedAt : undefined,
      };
    } catch {
      return null;
    }
  }

  /**
   * 探活并接上服务端正在进行的轮次；本地流还活着时直接返回。
   *
   * 返回值：true = 本轮已有结论（已接上并收到 done、attach 回 204 后已补历史、
   * 或探活显示已无活跃轮次且历史已补齐）；false = 没能判定/接上（探活失败、被中止、
   * 内部 attach 重试耗尽），调用方可据此重试。
   *
   * @param waitForActive 探活显示「没有活跃轮次」时是否再宽限重探（2s × 3）。
   *   首帧超时后服务端可能仍在初始化、轮次尚未登记，此时立刻按「已结束」收尾会让这一轮
   *   消息看起来凭空消失（消息在轮次体内落库，补历史拿不到）；宽限期专门覆盖这段空窗。
   */
  async function resume(assistantId?: string, waitForActive = false): Promise<boolean> {
    // 会话实例已销毁（关标签）：绝不再挂新的订阅，否则留下无人读取的流
    if (disposed) return false;

    // streaming 为真但 controller 已释放，说明上一轮流死在了半路（如 SSE 出错未复位），
    // 这种残留状态不能挡住续流，否则该会话永远接不上。
    // 反之本地流确实在跑：本轮已有订阅者，重试不该再插一手。
    if (streaming() && controller !== null) return true;

    let probe = await probeActive();
    if (probe?.active === false && waitForActive && !disposed) {
      for (let attempt = 0; attempt < 3 && probe?.active === false; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        if (disposed) return false;
        probe = await probeActive();
      }
    }

    // 探活本身失败（网络未恢复）：状态未知，交给调用方决定是否重试
    if (!probe) return false;
    // 探活已得出结论：本实例可以据此收敛全局状态（空闲时清掉）
    resumeProbed = true;

    if (!probe.active) {
      // 轮次已结束（跑完 / 被停止 / 失败）：历史是唯一真值，必须回读。
      // 本地若还留着这一轮的气泡（history=false），它要么已经入库（正常完成，或被标记为「已中断」），
      // 要么是彻底没落库的残留；不回读就会和下一轮的输出叠成内容相同的重复气泡。
      // 只认「有内容」的气泡：空气泡说明这一轮根本没产出，回读只会连用户那句一起抹掉（轮次没登记时用户消息也未入库）。
      // 服务端在把轮次移出登记表之前已完成落库（中断轮次同样补写），因此回读不会丢掉刚跑完的内容。
      const hasLocalBubble = items().some(
        (item) => item.kind === 'assistant' && !item.history && item.blocks.length > 0,
      );
      if (hasLocalBubble || !historyLoaded() || items().length === 0) await loadHistory(true);
      // 轮次已不在服务端：重连过渡期保留的提问/确认已无从提交，一并收掉，避免留下答不上的弹窗
      clearConfirmQueue();
      clearQuestion();
      return true;
    }

    // 同一轮复用已有气泡：本页实时气泡优先；页面刷新/重连时，历史里刚落库的
    // 同一轮也直接复用，避免再建一条内容相同的气泡。
    const runStartedAt = probe.startedAt ? Date.parse(probe.startedAt) : NaN;
    const runStartedAtMs = Number.isFinite(runStartedAt) ? runStartedAt : undefined;
    const reusable = assistantId ? undefined : findAssistantForRun(items(), probe.runId, runStartedAtMs);
    const targetId = assistantId ?? reusable?.id ?? nextId();
    // 复用历史气泡时必须走全量快照重建；按 fromSeq 增量只会在已落库的正文后再叠一遍
    if (!assistantId && reusable?.history) lastSeq = undefined;
    activeAssistantId = targetId;
    controller = new AbortController();
    // 本次续流的控制器：期间可能被更新的流接替，回调与收尾都要核对这条流本身
    const streamController = controller;
    setStreaming(true);
    setRunId(probe.runId ?? null);
    // 断线收尾时本地已把气泡落定为「非流式」；增量续传不会重建气泡，这里单独恢复进行中标记。
    // 轮次还活着：断线时可能打上的「已中断」要撤掉，否则会一直挂在气泡上。
    updateAssistant(targetId, (item) => {
      item.streaming = true;
      item.interrupted = false;
    });

    for (let attempt = 0; ; attempt += 1) {
      let done = false;
      // 探活通过、attach 时轮次已跑完（跑完与 attach 之间的竞态）
      let empty = false;
      let started = false;
      await streamPost(
        '/agent/attach',
        {
          sessionId,
          // 有本地序号就按增量续传；没有（页面刷新、内存为空）才让服务端下发快照
          ...(lastSeq !== undefined ? { fromSeq: lastSeq } : {}),
          // 绑定探活到的轮次：期间若已换成别的轮次，服务端回 204，避免接错
          ...(probe.runId ? { runId: probe.runId } : {}),
        },
        {
          onFrame: ({ event, data, id }) => {
            if (controller !== streamController) return;
            if (id !== undefined) lastSeq = id;
            if (event === 'run.snapshot') {
              const snapshot = (data ?? {}) as Record<string, unknown>;
              // 快照自带服务端已发布的序号：其后只补更大的帧，不能让 id 行覆盖它
              if (typeof snapshot.seq === 'number') lastSeq = snapshot.seq;
              restoreFromSnapshot(targetId, snapshot);
              started = true;
              return;
            }
            if (!started) {
              // 极端情况下快照帧之前先到实时帧：缺气泡才补一个空的，后续帧照常累积。
              // targetId 常常已经在列表里（调用方传入的 assistantId，或 findAssistantForRun 命中的复用气泡）：
              // 无条件追加会造出第二条同 id 气泡，同一批帧被写进两条——工具状态条就把同一个调用数两遍。
              started = true;
              setItems((list) => {
                const existing = list.find((item) => item.kind === 'assistant' && item.id === targetId);
                if (!existing) {
                  const bubble: ChatItem = {
                    kind: 'assistant',
                    id: targetId,
                    blocks: [],
                    streaming: true,
                    history: false,
                    time: new Date().toISOString(),
                    runId: probe.runId,
                  };
                  return [...list, bubble];
                }
                return list.map((item) =>
                  item.kind === 'assistant' && item.id === targetId
                    ? {
                        ...item,
                        // 命中的是历史气泡时不能留正文：这次按增量帧从头累积，留着会叠成重复内容
                        blocks: item.history ? [] : item.blocks,
                        history: false,
                        streaming: true,
                        interrupted: false,
                      }
                    : item,
                );
              });
            }
            if (applyFrame(targetId, event, data)) done = true;
          },
          onEmpty: () => {
            empty = true;
          },
          onError: () => {
            /* 由外层循环按 done / empty / aborted / 重试次数判定 */
          },
          onClose: () => {
            /* 同上 */
          },
        },
        streamController.signal,
        { idleMs: DEFAULT_IDLE_MS, firstFrameMs: DEFAULT_FIRST_FRAME_MS },
      );

      // 已被新流接替（切前台重连）：让位，避免两条流写同一条气泡
      if (controller !== streamController) return true;

      if (empty) {
        // 轮次已结束：内容在库里，直接补历史；不能重试（重试只会一直 204）
        await loadHistory(true);
        finishStream(started ? targetId : null, true, streamController);
        return true;
      }
      if (done) {
        // done 帧不带用量：回读刚落库的助手消息，把耗时/token 补回实时气泡，
        // 与历史回放保持同一结尾。思考段未落定时走整页历史重载，已含用量。
        if (hasUnsettledThinking(items())) await loadHistory(true);
        else await syncRoundMetrics(targetId);
        finishStream(targetId, true, streamController);
        return true;
      }
      if (streamController.signal.aborted) {
        finishStream(targetId, false, streamController);
        return false;
      }
      if (attempt >= 3) {
        finishStream(targetId, false, streamController);
        showToast(t('chat.resumeFailed'), 'error');
        notify('error');
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }

  /**
   * 流式响应中途出错后的自动续流。
   *
   * 断连只摘订阅者，服务端轮次通常仍在跑：按 1s / 2s / 4s 退避重新 attach，
   * 最多 3 次；任一成功即把后续帧接回同一条 assistant 气泡。
   * 3 次都失败才提示错误并交回原有收尾逻辑（不再重复提示一次）。
   *
   * @param awaitRunRegistration 这次断在「首帧之前」时置真：服务端可能仍在初始化、
   *   轮次尚未登记，探活会误报「没有活跃轮次」，需给 resume 留出宽限期再判定。
   */
  async function recoverAfterDrop(
    assistantId: string,
    error: unknown,
    awaitRunRegistration = false,
  ): Promise<void> {
    // 续流期间禁止队列抢跑：服务端旧轮次还在跑，起新消息只会 409
    recovering = true;
    try {
      // 先释放本地流状态：resume() 会被「streaming 且 controller 非空」直接短路。
      // 保留交互态：轮次还在服务端跑，提问/确认弹窗不能因为这次「让路」被清掉
      finishStream(assistantId, false, undefined, true);

      for (let attempt = 0; attempt < 3; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
        // 等待期间关掉了标签：不再续流，也不提示
        if (disposed) return;
        // 探活/attach 任一步得到结论即结束：本轮还在跑就接着收帧，已跑完就补历史
        if (await resume(assistantId, awaitRunRegistration)) return;
      }

      pushNotice((error as Error | undefined)?.message ?? t('chat.connectionFailed'), 'error');
      notify('error');
      finishStream(assistantId, false);
    } finally {
      recovering = false;
      // 续流收尾后（接上或失败）再决定队列去向
      void drainQueue();
    }
  }

  /**
   * 草稿会话发送前确保拿到真实会话标识（方案 A 的核心入口）。
   *
   * - 非草稿且已有 id：直接返回，不产生任何请求；
   * - 草稿：单飞调用 `/session/create` → 落库草稿期设置/Agent → `rebind` 迁移实例 →
   *   迁移会话池键 → 通知宿主记忆标签并替换路由；
   * - 失败：保持草稿态返回 null（输入与用户气泡由调用方保留，可重试）。
   */
  async function ensureSessionId(): Promise<string | null> {
    if (!draft && sessionId) return sessionId;
    if (binding) return binding;
    const fromSessionId = sessionId;
    const workspaceId = draftWorkspaceId(sessionId);
    if (!workspaceId) {
      showToast(t('sidebar.selectProjectFirst'), 'info');
      return null;
    }
    binding = (async (): Promise<string | null> => {
      try {
        const createdId = await createSessionInWorkspace(workspaceId);
        if (!createdId) return null;
        // 草稿期暂存的思考档位 / 绑定 Agent 落到真实会话；失败只提示，不阻断发送
        try {
          await bindHooks.persistDraft?.(createdId, workspaceId);
        } catch (error) {
          showToast((error as Error).message, 'error');
        }
        rebind(createdId);
        bindHooks.migratePoolKey?.(fromSessionId, createdId, chat);
        bindHooks.onSessionBound?.(fromSessionId, createdId);
        return createdId;
      } catch (error) {
        showToast((error as Error).message, 'error');
        return null;
      } finally {
        binding = null;
      }
    })();
    return binding;
  }

  /**
   * 发送一条消息；本轮还在跑时改为入队。
   *
   * 消息在调用的当下就作为用户气泡进入线程（排队中也立即可见、可取消），
   * 快照文本 / 已就绪附件 / 当时的权限模式与思考档位随队列条目保存，
   * 本轮收尾后由 drainQueue 按入队顺序自动发出。
   */
  async function send(text: string, permissionMode: string, effort: string): Promise<void> {
    const prompt = text.trim();
    if (!prompt) return;

    const attachments = pending();
    if (attachments.some((item) => item.status === 'uploading')) {
      showToast(t('chat.attachmentsUploading'), 'info');
      return;
    }

    const message: QueuedMessage = {
      id: nextId(),
      text: prompt,
      attachments: attachments
        .filter((item) => item.status === 'ready' && item.path)
        .map((item) => ({
          path: item.path ?? '',
          fileName: item.fileName,
          mediaType: item.mediaType,
          size: item.size,
          webPath: item.webPath,
        })),
      permissionMode,
      effort,
    };

    // 草稿建会话在途时后续消息先入队：等本轮收尾后由 drainQueue 带着真实 sessionId 发出，不丢消息也不并发撞 409
    const willQueue = streaming() || recovering || queue().length > 0 || binding !== null;

    // 气泡先进线程：即使这一轮发不出去（排队 / 失败），消息也不会离开视野
    setItems((list) => [
      ...list,
      {
        kind: 'user',
        id: message.id,
        text: prompt,
        attachments: message.attachments.map((item) => ({
          FileName: item.fileName,
          MediaType: item.mediaType,
          FileSize: item.size,
          SourcePath: item.path,
          Kind: item.mediaType.startsWith('image/') ? 'image' : 'file',
          WebPath: item.webPath,
        })),
        time: new Date().toISOString(),
        state: willQueue ? 'queued' : 'sending',
      },
    ]);

    // 附件随消息一起走，输入区的待发送列表清空并释放预览 URL
    for (const item of attachments) {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
    setPending([]);

    // 续流期间旧轮次还在服务端跑：先入队，等续流接上或收尾后再发；
    // 此时直接发会起新流打断续流（resume 会被「本地流还活着」短路），还会撞 409
    if (willQueue) {
      setQueue((list) => [...list, message]);
      // 队列里有更早的失败消息时也要按序补发，不能插队
      if (!streaming() && !recovering) void drainQueue();
      return;
    }
    // 直接发送被服务端拒（上一轮还没真正收尾）时同样放回队列，避免消息丢失
    if (!(await runMessage(message))) {
      setQueue((list) => [message, ...list]);
    }
  }

  /** 依次发出队列中的消息：同一时刻只跑一条，本轮收尾后自动接上。 */
  async function drainQueue(): Promise<void> {
    if (draining || disposed || recovering) return;
    draining = true;
    try {
      while (!disposed && !streaming() && queue().length > 0) {
        const next = queue()[0];
        setQueue((list) => list.slice(1));
        const sent = await runMessage(next);
        if (!sent) {
          // 服务端上一轮还没真正收尾：放回队首，等下一次收尾再发，绝不把用户消息丢掉
          setQueue((list) => [next, ...list]);
          break;
        }
      }
    } finally {
      draining = false;
    }
  }

  /** 取消一条排队中 / 发送失败的消息（气泡上的「取消」）。 */
  function removeQueued(id: string): void {
    const item = items().find((entry) => entry.id === id);
    if (item?.kind === 'user' && item.state === 'sending') return;
    setQueue((list) => list.filter((entry) => entry.id !== id));
    setItems((list) => list.filter((entry) => entry.id !== id));
  }

  /** 重试一条发送失败的消息（气泡上的「重试」）。 */
  function retryQueued(id: string): void {
    if (!queue().some((entry) => entry.id === id)) return;
    setUserItemState(id, 'queued');
    void drainQueue();
  }

  /** 改写用户气泡的投递状态；`undefined` 表示已发出（回归普通气泡）。 */
  function setUserItemState(id: string, state: UserItemState | undefined): void {
    setItems((list) =>
      list.map((item) => (item.kind === 'user' && item.id === id ? { ...item, state } : item)),
    );
  }

  /** 409：服务端仍登记着上一轮（done 帧先到、轮次表后清）。 */
  function isRunConflict(error: unknown): boolean {
    return error instanceof ApiError && error.code === 409;
  }

  /** 真正起一轮：消费 `/agent/chat` 的 SSE。返回 false 表示服务端拒绝（409 重试耗尽）或会话创建失败。 */
  async function runMessage(message: QueuedMessage): Promise<boolean> {
    const prompt = message.text.trim();
    if (!prompt) return true;

    // 草稿会话（或异常的空 id）：先把真实会话落到服务端再发，空/draft 标识不允许进入 /agent/chat
    if (!(await ensureSessionId())) {
      setUserItemState(message.id, 'failed');
      return false;
    }

    const assistantId = nextId();
    // 新一轮开始：重置提示计数，快照回放按「已实时渲染条数」跳过前缀
    renderedNotices = 0;
    stoppedByUser = false;
    roundErrored = false;

    const assistantItem: ChatItem = {
      kind: 'assistant',
      id: assistantId,
      blocks: [],
      streaming: true,
      history: false,
      time: new Date().toISOString(),
    };

    // 用户气泡已在线程里（发送时就追加），这里只改状态；
    // 助手占位紧跟这条用户消息，后面再排队的消息气泡不会被垫到它前面
    setUserItemState(message.id, 'sending');
    setItems((list) => {
      const index = list.findIndex((item) => item.kind === 'user' && item.id === message.id);
      if (index < 0) return [...list, assistantItem];
      return [...list.slice(0, index + 1), assistantItem, ...list.slice(index + 1)];
    });
    setPlans([]);
    setProgress([]);
    // 待办清单只随服务端快照/事件变化：新一轮开始不本地清空，避免与权威状态不一致
    setSubAgentActivities({});
    // 新一轮的内部调用标识从零开始，旧的归属不能留到下一轮
    subAgentToolOwner.clear();
    setStreaming(true);
    // 本地发起的轮次同样由本实例收敛状态：收尾空闲时可以清掉全局指示
    resumeProbed = true;
    setRunId(null);
    controller = new AbortController();
    activeAssistantId = assistantId;
    // 新轮次从 1 开始编号：上一轮留下的序号必须清掉，否则重连会按旧序号续传
    lastSeq = undefined;

    // 请求即将发出：气泡回归普通样式；此后断线由续流逻辑接管，不再算「未发出」
    setUserItemState(message.id, undefined);

    let done = false;
    // 本轮流的控制器：收尾可能把 controller 置空，回调里必须比对这条流自己的控制器
    const streamController = controller;
    // 正常跑完的本地实时气泡与 resume 一样回填服务端用量，再收尾（队列继续由 finishStream 驱动）
    const settleDone = () => {
      void (async () => {
        // done 帧不带用量：回读刚落库的助手消息，把耗时/token 补回实时气泡，
        // 与历史回放保持同一结尾。思考段未落定时走整页历史重载，已含用量。
        if (hasUnsettledThinking(items())) await loadHistory(true);
        else await syncRoundMetrics(assistantId);
        // 回读期间可能已被新流接替（切前台重连等）：让新流自己收尾
        if (controller !== streamController) return;
        finishStream(assistantId, true, streamController);
      })();
    };

    for (let attempt = 0; ; attempt += 1) {
      let conflict = false;
      await streamPost(
        '/agent/chat',
        {
          prompt,
          sessionId,
          attachments: message.attachments.map((item) => item.path),
          enableTools: true,
          permissionMode: message.permissionMode,
          reasoningEffort: message.effort || null,
        },
        {
          onFrame: ({ event, data, id }) => {
            if (controller !== streamController) return;
            if (id !== undefined) lastSeq = id;
            if (applyFrame(assistantId, event, data)) done = true;
          },
          onError: (error) => {
            // 这条流已被新流接替（切前台重连）：旧流的错误不再驱动收尾或续流
            if (controller !== streamController) return;
            // 用户主动停止时不续流，直接收尾
            if (streamController.signal.aborted) {
              if (done) settleDone();
              else finishStream(assistantId, false, streamController);
              return;
            }
            // 409：上一轮刚收尾、登记表还没清。短退避后重发同一条，不把排队消息丢掉
            if (!done && isRunConflict(error)) {
              conflict = true;
              return;
            }
            // 断线：按 1s / 2s / 4s 退避重试续流，最多 3 次；耗尽后才提示
            // 错误分支不会触发 onClose（sse.ts 在错误路径只调 onError），收尾由续流逻辑负责。
            // 首帧超时另给宽限：服务端可能还在初始化，此刻探活会误报「没有活跃轮次」
            const beforeFirstFrame = error instanceof SseTimeoutError && error.beforeFirstFrame;
            void recoverAfterDrop(assistantId, error, beforeFirstFrame);
          },
          onClose: () => {
            // 这条流已被新流接替：收尾、提示都交给新流
            if (controller !== streamController) return;
            // 主动中止（切前台重连 / 关闭页面）不算断线，由发起方决定后续
            if (streamController.signal.aborted) {
              if (done) settleDone();
              else finishStream(assistantId, false, streamController);
              return;
            }
            if (!done) {
              // 没收到 done 就断了：服务端轮次不受影响（断连只摘订阅者）。
              // 代理空闲回收、服务端寿命兜底都会走到这里，自动接回而不是让气泡静默停住
              void recoverAfterDrop(assistantId, new Error(t('chat.connectionInterrupted')));
              return;
            }
            settleDone();
          },
        },
        streamController.signal,
        { idleMs: DEFAULT_IDLE_MS, firstFrameMs: DEFAULT_FIRST_FRAME_MS },
      );

      if (!conflict) break;
      if (attempt >= 3) {
        // 撤回本轮的空助手占位；用户气泡留在原位并标记失败，可重试 / 取消
        finishStream(assistantId, false, streamController);
        setItems((list) => list.filter((item) => item.id !== assistantId));
        setUserItemState(message.id, 'failed');
        pushNotice(t('chat.previousRoundNotFinished'), 'warn');
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }

    return true;
  }

  async function stop(): Promise<void> {
    // 先置位再发请求：done 帧可能比取消响应更早到达，晚设置就拦不住完成提示音
    stoppedByUser = true;
    try {
      await post('/agent/cancel', { sessionId, runId: runId() });
      showToast(t('chat.stopRequested'), 'info');
    } catch (error) {
      // 取消没发出去，本轮仍会自然跑完：恢复完成提示音
      stoppedByUser = false;
      showToast((error as Error).message, 'error');
    }
  }

  async function resolveConfirm(result: 'allow' | 'deny' | 'allowAll' | 'allowSession'): Promise<void> {
    const request = confirmation();
    if (!request) return;
    try {
      await post('/agent/confirm', {
        sessionId,
        confirmationId: request.confirmationId,
        result,
      });
      // 确认已回到服务端：该工具从「等待」转回执行，计时续上；当前头出队，队列切到下一条
      removeConfirm(request.confirmationId);
      resumeTool(request.callId);
      if (result === 'deny') {
        showToast(t('chat.toolDenied'), 'info');
      }
    } catch (error) {
      // 404 = 服务端已无此确认（本轮内已处理过 / 已过期 / 换了会话）：重试没有意义。
      // 直接出队并按已放行续计，静默收敛——刷新回来的旧弹窗不能再挡着，也不要再弹一条错误提示
      if (error instanceof ApiError && error.code === 404) {
        removeConfirm(request.confirmationId);
        resumeTool(request.callId);
        return;
      }
      // 其余失败保留当前头：弹窗仍在，用户可直接重试
      showToast((error as Error).message, 'error');
    }
  }

  /**
   * 停止单个工具调用：工具终止、本轮继续。
   *
   * 只发一次请求；按钮随即置灰，结束帧（`tool.failed { cancelled:true }`）到达后卡片转「已停止」。
   */
  async function cancelTool(callId: string): Promise<void> {
    if (!callId) return;
    markTool(callId, (tool) => {
      tool.stopRequested = true;
    });
    const revert = () =>
      markTool(callId, (tool) => {
        tool.stopRequested = false;
      });
    try {
      const result = await post<{ stopped: boolean }>('/agent/stoptool', {
        sessionId,
        runId: runId(),
        callId,
      });
      if (!result?.stopped) {
        // 服务端判定工具已结束：不再把卡片留在 running（否则计时无限走），
        // 直接按完成收敛；终态帧迟到时 updateTool 只会改同一张卡，不冲突。
        markTool(callId, (tool) => {
          tool.status = 'done';
          tool.stopRequested = false;
          tool.pausedAt = undefined;
        });
        showToast(t('chat.toolStopMissed'), 'info');
      }
    } catch (error) {
      revert();
      showToast((error as Error).message, 'error');
    }
  }

  /** 清空待作答提问并复位提交态。 */
  function clearQuestion(): void {
    clearQuestionQueue();
    setQuestionSubmitting(false);
  }

  /**
   * 作答 / 取消收尾后，把问题与答案作为留痕卡片写进对话流（乐观记录，刷新后由历史消息还原）。
   * 卡片吸附到发起提问的工具块之后，即调用位置；找不到锚点才退回列表末尾的顶层卡片。
   */
  function appendQaItem(
    cancelled: boolean,
    request: PendingQuestionRequest,
    answers: UserQuestionAnswer[] | null,
    messageId?: number | string,
  ): void {
    const questions = buildQaAnswers(request, answers);
    const time = new Date().toISOString();
    const live = activeAssistantId
      ? items().find((item) => item.kind === 'assistant' && item.id === activeAssistantId)
      : undefined;
    if (live?.kind === 'assistant' && request.callId) {
      const blocks = [...live.blocks];
      if (insertQaBlock(blocks, { kind: 'qa', callId: request.callId, time, cancelled, questions })) {
        updateAssistant(live.id, (item) => {
          item.blocks = blocks;
        });
        return;
      }
    }
    setItems((list) => [
      ...list,
      {
        kind: 'qa',
        id: messageId != null ? `msg-${messageId}` : `qa-${request.questionId}`,
        time,
        cancelled,
        questions,
      },
    ]);
  }

  /** 回传问题答案；answers 必须覆盖本次提问的每一题（服务端按问题正文校验）。 */
  async function resolveQuestion(answers: UserQuestionAnswer[]): Promise<void> {
    const request = pendingQuestion();
    if (!request || questionSubmitting()) return;
    // 提交期间不卸载弹窗：失败时选项、自由输入与剩余时间都还在，可直接重试
    setQuestionSubmitting(true);
    try {
      const result = await post<{ resolved: boolean; qaMessageId?: number }>('/agent/answer', {
        sessionId,
        questionId: request.questionId,
        answers,
        questions: questionMetaList(request),
        callId: request.callId ?? null,
      });
      removeQuestion(request.questionId);
      appendQaItem(false, request, answers, result?.qaMessageId);
      setQuestionSubmitting(false);
    } catch (error) {
      // 404 = 服务端已无此提问（过期或已在别处作答），重试没有意义：直接收起弹窗、不弹错误，
      // 否则残留的旧弹窗会一直挡着页面；其余失败保留弹窗让用户重试
      if (error instanceof ApiError && error.code === 404) {
        removeQuestion(request.questionId);
        setQuestionSubmitting(false);
        return;
      }
      setQuestionSubmitting(false);
      restoreQuestion(request);
      showToast((error as Error).message, 'error');
    }
  }

  /** 用户取消作答：按「已取消」收尾，不算拒绝、不失败本轮。 */
  async function cancelQuestion(): Promise<void> {
    const request = pendingQuestion();
    if (!request || questionSubmitting()) return;
    setQuestionSubmitting(true);
    try {
      const result = await post<{ resolved: boolean; qaMessageId?: number }>('/agent/answer', {
        sessionId,
        questionId: request.questionId,
        cancelled: true,
        questions: questionMetaList(request),
        callId: request.callId ?? null,
      });
      removeQuestion(request.questionId);
      appendQaItem(true, request, null, result?.qaMessageId);
      setQuestionSubmitting(false);
    } catch (error) {
      // 与作答同一口径：404 说明提问已在别处收尾，静默收起，不再弹错误
      if (error instanceof ApiError && error.code === 404) {
        removeQuestion(request.questionId);
        setQuestionSubmitting(false);
        return;
      }
      setQuestionSubmitting(false);
      restoreQuestion(request);
      showToast((error as Error).message, 'error');
    }
  }

  /** 放回失败的提交；期间已收到新提问、或本轮已收尾时不再恢复。 */
  function restoreQuestion(request: PendingQuestionRequest): void {
    // 无论是否放回，提交态都要复位，否则下次进出弹窗仍是禁用状态
    setQuestionSubmitting(false);
    if (questionQueue().some((x) => x.questionId === request.questionId)) return;
    // 本轮已收尾（done / 断线收尾已清空提问）：再放回只会留下一个答不上的弹窗
    if (!streaming()) return;
    setQuestionQueue((queue) => [request, ...queue]);
  }

  /**
   * 按 id 顺序重排待发送队列；未在 ids 中的项保持相对顺序追加到末尾。
   * 输入区胶囊顺序据此与消息内的 `[[img:N]]` 序号对齐。
   */
  function reorderPending(ids: string[]): void {
    setPending((list) => {
      const byId = new Map(list.map((item) => [item.id, item]));
      const ordered = ids.map((id) => byId.get(id)).filter((x): x is PendingAttachment => !!x);
      const seen = new Set(ids);
      return [...ordered, ...list.filter((item) => !seen.has(item.id))];
    });
  }

  /** 把选中的文件加入待发送队列并逐个上传。 */
  async function addFiles(
    files: File[],
    onPendingAdded?: (item: PendingAttachment) => void,
  ): Promise<void> {
    if (files.length === 0) return;
    const policy = bootstrap()?.attachments;
    const current = pending();

    if (policy) {
      const remaining = policy.maxCount - current.length;
      if (remaining <= 0) {
        showToast(t('chat.maxAttachments', { count: policy.maxCount }), 'error');
        return;
      }
      if (files.length > remaining) {
        showToast(t('chat.maxAttachmentsIgnored', { count: policy.maxCount }), 'error');
        files = files.slice(0, remaining);
      }
    }

    const accepted: File[] = [];
    for (const file of files) {
      const reason = rejectAttachment(file.name, file.size, isImageAttachment(policy, file), policy);
      if (reason) {
        showToast(reason, 'error');
        continue;
      }
      accepted.push(file);
    }

    let compressedCount = 0;
    let originalTotal = 0;
    let compressedTotal = 0;

    for (const file of accepted) {
      const id = nextId();
      const imageLike = isImageAttachment(policy, file);

      // 先建 pending 项再压缩：解码 + 多轮重编码要几秒，不能期间界面毫无反馈
      let previewUrl = imageLike ? URL.createObjectURL(file) : undefined;
      const item: PendingAttachment = {
        id,
        fileName: file.name,
        mediaType: file.type || 'application/octet-stream',
        size: file.size,
        status: 'uploading',
        previewUrl,
      };
      setPending((list) => [...list, item]);
      // 同步回调：让输入区立刻显示 uploading 胶囊，不等压缩/上传完成
      onPendingAdded?.(item);

      /** 预处理阶段失败/超限：撤掉刚建的 pending 项并提示。 */
      const reject = (reason: string): void => {
        setPending((list) => list.filter((entry) => entry.id !== id));
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        showToast(`${file.name}：${reason}`, 'error');
      };

      let upload = file;
      if (policy && imageLike) {
        if (file.size > policy.maxImageUploadBytes) {
          reject(t('chat.imageTooLarge', { size: formatBytes(policy.maxImageUploadBytes) }));
          continue;
        }

        // 图片先在本地缩放/重编码：别把几 MB 原图整份 Base64 上传，解码压力也留在浏览器侧
        try {
          const prepared = await prepareImageForUpload(
            file,
            policy.maxImageEdge,
            policy.maxImageBytes,
            policy.maxImagePixels,
          );
          if (prepared.rejectReason) {
            reject(prepared.rejectReason);
            continue;
          }
          upload = prepared.file;
          if (prepared.compressed) {
            compressedCount += 1;
            originalTotal += file.size;
            compressedTotal += upload.size;
          }
        } catch (error) {
          reject((error as Error).message);
          continue;
        }

        if (upload !== file) {
          // 换成压缩后的结果：预览与体积一起更新，旧的对象 URL 立即回收
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          previewUrl = URL.createObjectURL(upload);
          setPending((list) =>
            list.map((entry) =>
              entry.id === id
                ? {
                    ...entry,
                    fileName: upload.name,
                    mediaType: upload.type || entry.mediaType,
                    size: upload.size,
                    previewUrl,
                  }
                : entry,
            ),
          );
        }
      }

      try {
        const contentBase64 = await fileToBase64(upload);
        // 草稿会话服务端尚不存在：按工作区落到同一暂存目录，首次发送前同样可预上传
        const workspaceId = draft ? draftWorkspaceId(sessionId) : null;
        const result = await post<AttachmentUploadResult>(
          '/file/upload',
          workspaceId
            ? { workspaceId, files: [{ fileName: upload.name, contentBase64 }] }
            : { sessionId, files: [{ fileName: upload.name, contentBase64 }] },
        );

        const uploaded = result?.accepted?.[0];
        const rejected = result?.rejected?.[0];
        if (uploaded) {
          setPending((list) =>
            list.map((entry) =>
              entry.id === id ? { ...entry, status: 'ready', path: uploaded.path, webPath: uploaded.webPath, size: uploaded.size } : entry,
            ),
          );
        } else {
          const reason = rejected?.reason ?? t('chat.uploadFailed');
          setPending((list) =>
            list.map((entry) => (entry.id === id ? { ...entry, status: 'error', error: reason } : entry)),
          );
          showToast(`${file.name}：${reason}`, 'error');
        }
      } catch (error) {
        const message = (error as Error).message;
        setPending((list) =>
          list.map((entry) => (entry.id === id ? { ...entry, status: 'error', error: message } : entry)),
        );
        showToast(`${file.name}：${message}`, 'error');
      }
    }

    if (compressedCount > 0) {
      showToast(
        t('chat.compressedImages', {
          count: compressedCount,
          from: formatBytes(originalTotal),
          to: formatBytes(compressedTotal),
        }),
        'info',
      );
    }
  }

  /** 把工作区文件条目直接加入附件队列（不经过 /file/upload，不上传任何字节）。 */
  function addWorkspaceEntries(
    entries: WorkspaceDropEntry[],
    context: { workspaceId: string; rootPath: string },
    onPendingAdded?: (item: PendingAttachment) => void,
  ): void {
    if (entries.length === 0) return;
    const policy = bootstrap()?.attachments;
    const current = pending();

    if (policy) {
      const remaining = policy.maxCount - current.length;
      if (remaining <= 0) {
        showToast(t('chat.maxAttachments', { count: policy.maxCount }), 'error');
        return;
      }
      if (entries.length > remaining) {
        showToast(t('chat.maxAttachmentsIgnored', { count: policy.maxCount }), 'error');
        entries = entries.slice(0, remaining);
      }
    }

    const processedPaths = new Set<string>();
    for (const entry of entries) {
      // 目录不能作为附件：提示后跳过该条，同批其余文件继续处理
      if (entry.type === 'dir') {
        showToast(t('chat.folderNotAttachable'), 'error');
        continue;
      }
      // 条目来自其他工作区：拼出的绝对路径不属于本会话的工作区，提示后同样跳过
      if (entry.workspaceId !== context.workspaceId) {
        showToast(t('chat.workspaceDropMismatch'), 'error');
        continue;
      }

      const absPath = joinWorkspacePath(context.rootPath, entry.path);
      // 大小写不敏感的路径去重：批内 + 队列（每轮重新读 pending，捕获上游并发写入）
      const key = absPath.toLowerCase();
      if (processedPaths.has(key)) continue;
      if (pending().some((item) => item.path?.toLowerCase() === key)) continue;

      const reason = rejectAttachment(entry.name, entry.size ?? 0, isImageExtension(policy, entry.name), policy);
      if (reason) {
        showToast(reason, 'error');
        continue;
      }

      const item: PendingAttachment = {
        id: nextId(),
        fileName: entry.name,
        mediaType: mediaTypeOf(entry.name, policy),
        size: entry.size ?? 0,
        status: 'ready',
        path: absPath,
        webPath: entry.path,
        previewSrc:
          isImageExtension(policy, entry.name) && (entry.size ?? 0) <= MAX_PREVIEW_IMAGE_BYTES
            ? fileReadUrl({ path: entry.path, workspaceId: context.workspaceId })
            : undefined,
      };
      setPending((list) => [...list, item]);
      processedPaths.add(key);
      // 工作区条目无需上传，同样立即显示胶囊
      onPendingAdded?.(item);
    }
  }

  function removePending(id: string): void {
    setPending((list) => {
      const target = list.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return list.filter((item) => item.id !== id);
    });
  }

  /**
   * 页面回到前台 / 网络恢复时主动接回后台轮次。
   *
   * 后台期间连接可能已被 NAT 或系统休眠断开，而本地 `controller` 仍在，`resume()` 会被
   * 「本地流还活着」的短路挡掉；这里走断线恢复流程，先释放本地流再探活续流。
   */
  function reconnect(): void {
    if (disposed || recovering || !streaming() || !activeAssistantId) return;
    // 先掐掉本地流：被 NAT / 休眠半死的连接可能永远不会自己报错，
    // 不收掉就会出现「旧流 + 新 attach」两条流同时写同一气泡
    controller?.abort();
    void recoverAfterDrop(activeAssistantId, new Error(t('chat.reconnecting')));
  }

  const onVisibilityChange = (): void => {
    if (document.visibilityState === 'visible') reconnect();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('online', reconnect);

  /**
   * 是否仍有未完成回合或等待用户的交互（只读，供会话池按 LRU 淘汰时判断）。
   *
   * 覆盖：流式回合、断线续流的过渡期、队列逐条发送中、等待工具确认、等待问题作答、
   * 已添加但未发送的附件、输入区已敲入的草稿。
   * 仍在排队或待发送的输入也算——实例被销毁会让用户已发出的消息、待发附件或草稿凭空消失。
   */
  function isBusy(): boolean {
    return (
      streaming() ||
      recovering ||
      draining ||
      confirmation() !== null ||
      pendingQuestion() !== null ||
      queue().length > 0 ||
      pending().length > 0 ||
      composerDraft().trim().length > 0
    );
  }

  /**
   * 清空会话消息后同步清掉待办：历史为空时 loadHistory 不会覆盖它。
   * 版本基线不得归零：取 max(当前, 清空接口返回的新 revision)，
   * 清空前在途的旧 revision 帧才会被拒绝，不会回灌旧清单。
   */
  function resetTodos(serverRevision?: number | null): void {
    const revision = Number(serverRevision ?? 0) || 0;
    if (revision > todoRevision) todoRevision = revision;
    setTodos([]);
  }

  /** 手动压缩成功后追加一条「已压缩」分隔条；刷新历史时由 summary 消息重建。 */
  function appendCompactionDivider(): void {
    setItems((list) => [
      ...list,
      { kind: 'divider', id: `manual-compaction-${Date.now()}`, state: 'done' },
    ]);
  }

  /** 草稿会话首次发送创建真实会话后，把实例绑定迁到真实会话标识（调用方同步迁移会话池键）。 */
  function rebind(nextSessionId: string): void {
    const previousSessionId = sessionId;
    sessionId = nextSessionId;
    draft = false;
    clearSessionStatus(previousSessionId);
    syncSessionStatus();
  }

  function dispose(): void {
    // 销毁前写回最后一批增量，避免残留缓冲随实例一起丢掉
    flushDeltas();
    disposed = true;
    disposeStatusRoot();
    clearSessionStatus(sessionId);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('online', reconnect);
    controller?.abort();
    pending().forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  }

  const chat = {
    get sessionId(): string {
      return sessionId;
    },
    items,
    loadingHistory,
    historyError,
    streaming,
    runId,
    confirmation,
    pendingQuestion,
    /** 待处理确认条数；弹窗在多条并行时提示「共 N 个」。 */
    confirmQueueCount: () => confirmQueue().length,
    /** 待作答提问条数。 */
    questionQueueCount: () => questionQueue().length,
    questionSubmitting,
    pending,
    composerDraft,
    setComposerDraft,
    queue,
    plans,
    progress,
    todos,
    subAgentActivities,
    loadHistory,
    hasMoreHistory,
    loadingEarlier,
    loadEarlier,
    resume,
    send,
    stop,
    cancelTool,
    resolveConfirm,
    resolveQuestion,
    cancelQuestion,
    addFiles,
    addWorkspaceEntries,
    reorderPending,
    removePending,
    removeQueued,
    retryQueued,
    /** 冲刷文本合帧缓冲（切换会话 / 卸载视图前由调用方显式落盘时使用）。 */
    flush: flushDeltas,
    /** 是否有进行中的回合或待处理交互；会话池据此跳过淘汰。 */
    isBusy,
    /** 清空会话消息后同步清掉待办，避免右侧面板残留上一份清单。 */
    resetTodos,
    /** 手动压缩成功后向对话流追加「已压缩」分隔条。 */
    appendCompactionDivider,
    rebind,
    /** 页面挂载/卸载时注入宿主钩子（合并覆盖，池键迁移钩子保持不变）。 */
    setSessionBindHooks(hooks: ChatBindHooks | null): void {
      const { migratePoolKey } = bindHooks;
      bindHooks = { ...(hooks ?? {}), migratePoolKey };
    },
    /** 草稿会话确保真实会话标识（单飞）；非草稿直接返回当前 id。 */
    ensureSessionId,
    dispose,
  };
  return chat;
}
import { createSignal } from 'solid-js';

/**
 * 跨会话实时状态。
 *
 * 会话池里的每个 ChatStore 只负责自己的 SSE 与消息流；左侧会话列表和顶部标签
 * 需要在不创建完整聊天实例的情况下读取状态，因此由 ChatStore 在状态变化时写入
 * 这个全局 Map。状态优先级：待授权 > 待回答 > 运行中 > 空闲。
 */
export type SessionLiveStatusKind = 'running' | 'waiting_approval' | 'waiting_question';

export interface SessionLiveStatus {
  sessionId: string;
  kind: SessionLiveStatusKind;
  /** 授权 / 提问交互 ID，用于区分同一类状态的新一轮请求。 */
  interactionId?: string;
  /** 待授权工具名，例如 Bash。 */
  toolName?: string;
  /** 待回答问题数量。 */
  questionCount?: number;
  /** 等待交互的截止时刻（Unix 毫秒）；运行中为空。 */
  expiresAt?: number;
  updatedAt: number;
}

const [statusMap, setStatusMap] = createSignal<Record<string, SessionLiveStatus>>({});

export function sessionStatuses(): Record<string, SessionLiveStatus> {
  return statusMap();
}

export function sessionStatus(sessionId: string): SessionLiveStatus | null {
  return statusMap()[sessionId] ?? null;
}

/** 写入或更新某个会话的实时状态；同一种等待交互重复写入时保留原截止时间。 */
export function setSessionStatus(
  sessionId: string,
  status: Omit<SessionLiveStatus, 'sessionId' | 'updatedAt'>,
): void {
  setStatusMap((map) => {
    const previous = map[sessionId];
    const sameInteraction =
      previous?.kind === status.kind &&
      Boolean(status.interactionId) &&
      previous.interactionId === status.interactionId;
    const next: SessionLiveStatus = {
      sessionId,
      kind: status.kind,
      interactionId: status.interactionId,
      toolName: status.toolName,
      questionCount: status.questionCount,
      updatedAt: Date.now(),
      // 同一交互的截止时间以首次写入为准：ChatStore effect 因其他信号重跑时不能把倒计时回满。
      expiresAt: sameInteraction && previous?.expiresAt ? previous.expiresAt : status.expiresAt,
    };
    return { ...map, [sessionId]: next };
  });
}

/** 清除某个会话状态；可指定只清除某一类，避免旧状态覆盖新状态。 */
export function clearSessionStatus(sessionId: string, kind?: SessionLiveStatusKind): void {
  setStatusMap((map) => {
    const current = map[sessionId];
    if (!current) return map;
    if (kind && current.kind !== kind) return map;
    const next = { ...map };
    delete next[sessionId];
    return next;
  });
}

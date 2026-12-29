import { createSignal } from 'solid-js';

import { get } from './api';
import type { SessionInfo, SessionSummary } from './types';

/**
 * 调度会话摘要兜底。
 *
 * 定时任务创建的会话不在 `/session/listDetailed`（普通会话列表已过滤），
 * 打开 `#/s/<sid>` 时 store 里找不到它，缺 `workspaceId`（标题、项目名、附件、目录面板都依赖）。
 * 这里并发取 `/session/get` 与 `/session/workspaceId` 拼成 `SessionSummary` 并缓存。
 * 兜底**不写回 `stores/app.ts` 的 `sessions()`**，避免调度会话进入侧栏与项目树。
 */

const cache = new Map<string, SessionSummary>();

/** 缓存版本号：兜底摘要写入后自增，供响应式读取方重算。 */
const [fallbackRevision, setFallbackRevision] = createSignal(0);

export { fallbackRevision };

/** 读取已缓存的兜底摘要（同步，供 memo / 标题计算）。 */
export function getCachedSessionSummary(sessionId: string): SessionSummary | null {
  fallbackRevision();
  return cache.get(sessionId) ?? null;
}

/**
 * 拉取并缓存会话摘要；成功写入并触发响应式更新，失败返回 null（不写入缓存，允许下次重试）。
 */
export async function ensureSessionSummary(sessionId: string): Promise<SessionSummary | null> {
  const id = (sessionId ?? '').trim();
  if (!id) return null;
  const cached = cache.get(id);
  if (cached) return cached;

  try {
    const [info, workspaceId] = await Promise.all([
      get<SessionInfo>('/session/get', { sessionId: id }),
      get<string | null>('/session/workspaceId', { sessionId: id }),
    ]);
    if (!info || !info.sessionId) return null;

    const summary: SessionSummary = {
      sessionId: info.sessionId,
      title: info.title ?? null,
      createdAt: info.createdAt,
      updatedAt: info.updatedAt ?? null,
      messageCount: info.messageCount,
      totalTokens: info.totalTokens,
      workspaceId: workspaceId ?? null,
      titleTokens: info.titleTokens ?? null,
      lastInputTokens: info.lastInputTokens ?? null,
    };
    cache.set(id, summary);
    setFallbackRevision((value) => value + 1);
    return summary;
  } catch {
    return null;
  }
}

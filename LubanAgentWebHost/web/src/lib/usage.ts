import { get } from './api';
import type { SessionUsage, SessionUsageOverview } from './types';

/** 单个会话的逐轮 Token 用量（/session/usage）。 */
export function loadSessionUsage(sessionId: string): Promise<SessionUsage> {
  return get<SessionUsage>('/session/usage', { sessionId });
}

/** 全部会话的 Token 用量总览（/session/usageOverview）。 */
export function loadUsageOverview(limit = 200): Promise<SessionUsageOverview> {
  return get<SessionUsageOverview>('/session/usageOverview', { limit });
}
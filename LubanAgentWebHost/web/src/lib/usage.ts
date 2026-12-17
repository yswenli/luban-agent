import { get, post } from './api';
import type { SessionUsage, SessionUsageOverview, UsageDaily } from './types';

/**
 * 按天聚合的 Token 用量趋势（/session/usageDaily）。
 *
 * @param days 统计天数，1-365，缺省 30。
 */
export function loadUsageDaily(days = 30): Promise<UsageDaily> {
  return get<UsageDaily>('/session/usageDaily', { days });
}

/** 单个会话的逐轮 Token 用量（/session/usage）。 */
export function loadSessionUsage(sessionId: string): Promise<SessionUsage> {
  return get<SessionUsage>('/session/usage', { sessionId });
}

/** 全部会话的 Token 用量总览（/session/usageOverview）。 */
export function loadUsageOverview(limit = 200): Promise<SessionUsageOverview> {
  return get<SessionUsageOverview>('/session/usageOverview', { limit });
}

/** 未压缩时给出的原因。 */
export type CompactSkipReason = 'nothing-to-archive' | 'summary-empty';

/** 手动压缩会话上下文的结果（/session/compact）。 */
export interface SessionCompactResult {
  /** 是否实际压缩；没有可归档消息（或摘要未生效）时为 false。 */
  compressed: boolean;
  archivedCount: number;
  keptCount: number;
  tokensBefore?: number | null;
  tokensAfter?: number | null;
  budget?: number | null;
  /** compressed=false 时的原因。 */
  reason?: CompactSkipReason;
  /** 可参与压缩的活跃正文 token（含附件重放估算）。 */
  activeBodyTokens?: number;
  /** 面板同口径的当前上下文 token（最近一次请求输入）。 */
  contextTokens?: number;
  /** 当前上下文中无法靠压缩降低的固定开销 token（系统提示/工具定义/缓存前缀）。 */
  fixedTokens?: number;
  keepTokens?: number;
  keepMessages?: number;
}

/** 手动压缩会话上下文（摘要 + 归档）。 */
export function compactSession(sessionId: string): Promise<SessionCompactResult> {
  return post<SessionCompactResult>('/session/compact', { sessionId });
}
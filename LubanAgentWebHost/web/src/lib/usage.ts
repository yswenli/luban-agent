import { get, post } from './api';
import type { InputBreakdown, SessionUsage, SessionUsageOverview, UsageDaily } from './types';

/** 用量时间范围取值：今日 / 7 天 / 30 天 / 全部。 */
export type UsageRangeValue = 'today' | '7d' | '30d' | 'all';

/** 范围对应的天数：today=1、7d=7、30d=30、all=0（全历史）。 */
export function rangeDays(range: UsageRangeValue): number {
  switch (range) {
    case 'today':
      return 1;
    case '7d':
      return 7;
    case '30d':
      return 30;
    case 'all':
      return 0;
  }
}

/**
 * 按天聚合的 Token 用量趋势（/session/usageDaily）。
 *
 * @param days 统计天数，1-365，缺省 30。
 * @param owner 管理员视角下指定查看的用户；不传时管理员为全部用户、普通用户为自己。
 * @param range 时间范围；缺省不传时行为与旧接口一致（按 days 窗口）。
 */
export function loadUsageDaily(days = 30, owner?: string | null, range?: UsageRangeValue | null): Promise<UsageDaily> {
  return get<UsageDaily>('/session/usageDaily', {
    days,
    ...(owner ? { owner } : {}),
    ...(range ? { range } : {}),
  });
}

/** 单个会话的逐轮 Token 用量（/session/usage）。 */
export function loadSessionUsage(sessionId: string): Promise<SessionUsage> {
  return get<SessionUsage>('/session/usage', { sessionId });
}

/** 当前会话的输入构成估算（/session/usageBreakdown，P0 审计字符画像聚合，懒加载）。 */
export function loadSessionInputBreakdown(sessionId: string): Promise<InputBreakdown> {
  return get<InputBreakdown>('/session/usageBreakdown', { sessionId });
}

/**
 * 全部会话的 Token 用量总览（/session/usageOverview）。
 *
 * @param limit 最多返回的会话数，缺省 200。
 * @param owner 管理员视角下指定查看的用户；不传时管理员为全部用户、普通用户为自己。
 * @param range 时间范围；缺省不传时行为与旧接口一致（全历史）。
 */
export function loadUsageOverview(
  limit = 200,
  owner?: string | null,
  range?: UsageRangeValue | null,
): Promise<SessionUsageOverview> {
  return get<SessionUsageOverview>('/session/usageOverview', {
    limit,
    ...(owner ? { owner } : {}),
    ...(range ? { range } : {}),
  });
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
  return post<SessionCompactResult>('/session/compact', { sessionId }, { timeoutMs: 0 });
}
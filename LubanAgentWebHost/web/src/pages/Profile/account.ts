import { get } from '../../lib/api';

/** 账号概览：与后端 ProfileSummaryDto 一一对应。 */
export interface ProfileSummary {
  userId: string;
  userName: string;
  displayName: string | null;
  isAdmin: boolean;
  isBuiltIn: boolean;
  language: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  isSelf: boolean;
  workspaceCount: number;
  sessionCount: number;
  ruleCount: number;
  skillCount: number;
  mcpCount: number;
  credentialCount: number;
  lockedUntil: string | null;
  failedLoginCount: number;
}

/**
 * 读取账号概览。管理员查看他人时传 owner；权限与视角归一由服务端完成，
 * 前端传入的 owner 在非管理员那里会被忽略。
 */
export function loadProfileSummary(owner?: string | null): Promise<ProfileSummary> {
  return get<ProfileSummary>('/profile/summary', { owner: owner ?? undefined });
}

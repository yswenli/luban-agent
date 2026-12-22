import { get, post } from './api';
import type {
  AgentCatalog,
  AgentCopyResult,
  AgentDetail,
  AgentDraftChat,
  AgentDraftData,
  AgentDraftFinish,
  AgentDraftStart,
  AgentSaveBody,
  AgentSaveResult,
  AgentStartSessionResult,
  AgentSummary,
} from './types';

/**
 * Agent 管理接口封装。
 *
 * 列表接口返回 `{ items }`，这里直接摊平成数组，页面无需再拆一层外壳。
 * 新建 / 修改、删除、发布、复制、开会话都是 POST，`post` 会把请求体包成 `{ payload }`。
 */
export async function listAgents(): Promise<AgentSummary[]> {
  const data = await get<{ items: AgentSummary[] }>('/agent/list');
  return data?.items ?? [];
}

/** 取详情；不存在或无权访问时接口返回 404，由调用方捕获 `ApiError`。 */
export function getAgent(agentId: string): Promise<AgentDetail> {
  return get<AgentDetail>('/agent/detail', { agentId });
}

export function saveAgent(body: AgentSaveBody): Promise<AgentSaveResult> {
  return post<AgentSaveResult>('/agent/save', body);
}

/**
 * 只更新名称与分组（重命名 / 移动），返回更新后的列表行。
 *
 * 服务端不重写定义与能力，避免用详情回填的旧快照覆盖别处的修改。
 */
export async function patchAgentMeta(
  agentId: string,
  name: string,
  groupName: string,
): Promise<AgentSummary> {
  const data = await post<{ agent: AgentSummary }>('/agent/patchMeta', { agentId, name, groupName });
  return data.agent;
}

export async function deleteAgent(agentId: string): Promise<boolean> {
  const data = await post<{ deleted: boolean }>('/agent/delete', { agentId });
  return data?.deleted === true;
}

/** 发布为共享或取消发布，返回更新后的列表行。 */
export function publishAgent(agentId: string, shared: boolean): Promise<AgentSummary> {
  return post<AgentSummary>('/agent/publish', { agentId, shared });
}

/** 复制为当前用户的私有 Agent。 */
export function copyAgent(agentId: string): Promise<AgentCopyResult> {
  return post<AgentCopyResult>('/agent/copy', { agentId });
}

/** 重命名分组；`to` 为空串表示把成员移到未分组。返回受影响的 Agent 数。 */
export async function renameGroup(from: string, to: string): Promise<number> {
  const data = await post<{ renamed: number }>('/agent/renameGroup', { from, to });
  return data?.renamed ?? 0;
}

/** 从 Agent 发起会话；缺省项目时作者可用 Agent 的默认项目。 */
export function startAgentSession(agentId: string, workspaceId?: string): Promise<AgentStartSessionResult> {
  return post<AgentStartSessionResult>('/agent/startSession', { agentId, workspaceId });
}

/** 当前项目作用域下可关联的能力目录；缺省项目只返回全局来源。 */
export function getAgentCatalog(workspaceId?: string): Promise<AgentCatalog> {
  return get<AgentCatalog>('/agent/catalog', { workspaceId });
}

/** 会话当前绑定的 Agent；未绑定或已不可见时为 null。 */
export async function getSessionAgent(sessionId: string): Promise<AgentSummary | null> {
  const data = await get<{ agent: AgentSummary | null }>('/agent/sessionAgent', { sessionId });
  return data?.agent ?? null;
}

/** 把已有会话切到某 Agent；`agentId` 为 null 表示清除绑定。 */
export async function attachSessionAgent(
  sessionId: string,
  agentId: string | null,
): Promise<AgentSummary | null> {
  const data = await post<{ agent: AgentSummary | null }>('/agent/attachSession', { sessionId, agentId });
  return data?.agent ?? null;
}

/** 开始草稿对话（固定开场白，不调用模型）。 */
export function startAgentDraft(): Promise<AgentDraftStart> {
  return post<AgentDraftStart>('/agent/startDraft');
}

/** 推进一步草稿对话。 */
export function chatAgentDraft(draftId: string, message: string): Promise<AgentDraftChat> {
  return post<AgentDraftChat>('/agent/chatDraft', { draftId, message }, { timeoutMs: 0 });
}

/** 结束草稿对话并按草稿新建 Agent；`draft` 为草稿卡上的最终字段，缺省时用服务端草稿。 */
export function finishAgentDraft(draftId: string, draft?: AgentDraftData | null): Promise<AgentDraftFinish> {
  return post<AgentDraftFinish>('/agent/finishDraft', { draftId, draft: draft ?? null });
}
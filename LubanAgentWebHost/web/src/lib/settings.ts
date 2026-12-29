import { get, post } from './api';
import type {
  AgentsMdInfo,
  AgentsMdResult,
  AvailableMcp,
  AvailableSkill,
  ConnectorItem,
  ConnectorProviderOption,
  ConnectorSaveRequest,
  ConnectorTestRequest,
  ConnectorTestResult,
  GlobalSessionStats,
  McpFile,
  ModelItem,
  ModelProfile,
  ProviderListItem,
  ProviderModels,
  ProviderPreset,
  RuleFile,
  SkillFile,
  SkillSummary,
  Workspace,
  WorkspaceCacheClean,
  WorkspaceCacheScan,
  WorkspaceTokens,
} from './types';

/**
 * 设置页接口封装。
 *
 * 作用域一律用字符串：`global` 表示全局目录（`~/.luban-agent`），
 * 其余值当作工作区标识（服务端换算成该工作区根目录）。
 */
export type ScopeValue = string;

/** 保存供应商的请求体；`originalName` 非空表示改名，服务端按重命名处理并迁移密钥与选中模型。 */
export interface ProviderSaveRequest {
  name: string;
  originalName?: string | null;
  apiKey?: string | null;
  baseUrl?: string | null;
  displayName?: string | null;
  networkTimeoutSeconds?: number | null;
  customModels?: string[];
  /** 管理员代管时指定归属用户；非管理员传入会被服务端忽略。 */
  ownerUserId?: string | null;
}

interface ListResponse<T> {
  items: T[];
}

/** 把管理员代管视角的 owner 拼成查询参数（未选用户时不带）。 */
const ownerQuery = (owner?: string | null): { owner?: string } => (owner ? { owner } : {});

/** 把管理员代管视角的 owner 写进 POST 请求体（未选用户时不带）。 */
const ownerBody = (owner?: string | null): { ownerUserId?: string } => (owner ? { ownerUserId: owner } : {});

export const settingsApi = {
  listAvailableSkills: async (sessionId?: string, workspaceId?: string): Promise<AvailableSkill[]> =>
    (await get<ListResponse<AvailableSkill>>('/skill/loaded', { sessionId, workspaceId }))?.items ?? [],
  listAvailableMcp: async (sessionId?: string, workspaceId?: string): Promise<AvailableMcp[]> =>
    (await get<ListResponse<AvailableMcp>>('/mcp/loaded', { sessionId, workspaceId }))?.items ?? [],
  listProviders: async (owner?: string | null): Promise<ProviderListItem[]> =>
    (await get<ListResponse<ProviderListItem>>('/provider/list', ownerQuery(owner)))?.items ?? [],
  listProviderPresets: async (): Promise<ProviderPreset[]> =>
    (await get<ListResponse<ProviderPreset>>('/provider/presets'))?.items ?? [],
  saveProvider: (body: ProviderSaveRequest, owner?: string | null): Promise<ProviderListItem> =>
    post<ProviderListItem>('/provider/save', { ...body, ...ownerBody(owner) }),
  deleteProvider: (name: string, owner?: string | null): Promise<void> =>
    post<void>('/provider/delete', { name, ...ownerBody(owner) }),
  /** 读取当前（或指定用户的）全局模型选择。 */
  getSelection: (owner?: string | null): Promise<{ providerId: string | null; modelId: string | null }> =>
    get<{ providerId: string | null; modelId: string | null }>('/provider/selection', ownerQuery(owner)),

  /* ── 模型 ── */
  listModels: async (providerId?: string, owner?: string | null): Promise<ProviderModels[]> =>
    (await get<{ providers: ProviderModels[] }>('/provider/model/list', { providerId, ...ownerQuery(owner) }))?.providers ?? [],
  refreshModels: (providerId: string, owner?: string | null): Promise<{ providerId: string; models: string[] }> =>
    get<{ providerId: string; models: string[] }>('/provider/models', { providerId, ...ownerQuery(owner) }),
  addModel: (providerId: string, modelId: string, owner?: string | null): Promise<ModelItem> =>
    post<ModelItem>('/provider/model/add', { providerId, modelId, ...ownerBody(owner) }),
  renameModel: (providerId: string, oldModelId: string, newModelId: string, owner?: string | null): Promise<ModelItem> =>
    post<ModelItem>('/provider/model/rename', { providerId, oldModelId, newModelId, ...ownerBody(owner) }),
  deleteModel: (providerId: string, modelId: string, owner?: string | null): Promise<void> =>
    post<void>('/provider/model/delete', { providerId, modelId, ...ownerBody(owner) }),
  /** 读取模型能力档案（档位与上下文窗口）。 */
  getModelProfile: (providerId: string, modelId: string, owner?: string | null): Promise<ModelProfile> =>
    get<ModelProfile>('/provider/model/profile', { providerId, modelId, ...ownerQuery(owner) }),
  /** 写入模型能力档案；`reset` 为 true 时删除用户登记、恢复内置默认。 */
  saveModelProfile: (
    body: {
      providerId: string;
      modelId: string;
      reasoningEfforts?: string[] | null;
      contextWindow?: number | null;
      /** `null` / 省略 = 不修改现有登记；布尔值 = 登记该能力；清除登记走 `reset: true`。 */
      supportsImage?: boolean | null;
      reset?: boolean;
    },
    owner?: string | null,
  ): Promise<ModelProfile> => post<ModelProfile>('/provider/model/saveProfile', { ...body, ...ownerBody(owner) }),
  selectModel: (providerId: string, modelId: string, owner?: string | null): Promise<void> =>
    post<void>('/provider/select', { providerId, modelId, ...ownerBody(owner) }),

  /* ── 用户级设置（通知 / 桌宠 / 数据清理等偏好） ── */
  getUserSettings: async (): Promise<Record<string, string>> => {
    const response = await get<{ items: { key: string; value: string }[] }>('/setting/user/all');
    const result: Record<string, string> = {};
    for (const item of response?.items ?? []) {
      result[item.key] = item.value;
    }
    return result;
  },
  saveUserSetting: (key: string, value: string): Promise<{ key: string }> =>
    post<{ key: string }>('/setting/user/save', { key, value }),

  /* ── 工作区 ── */
  listWorkspaces: async (): Promise<Workspace[]> => (await get<Workspace[]>('/workspace/list')) ?? [],
  authorizeWorkspace: (workspaceId: string): Promise<Workspace> =>
    post<Workspace>('/workspace/authorize', { workspaceId }),
  ensureWorkspaceConfig: (workspaceId: string): Promise<Workspace> =>
    post<Workspace>('/workspace/ensureConfig', { workspaceId }),
  /** 切换普通工作区共享可见性（创建者双向；管理员仅可取消他人共享）。 */
  setWorkspaceVisibility: (workspaceId: string, isPublic: boolean): Promise<Workspace> =>
    post<Workspace>('/workspace/visibility', { workspaceId, isPublic }),

  /* ── 连接器实例 ── */
  listConnectors: async (owner?: string | null): Promise<ConnectorItem[]> =>
    (await get<ListResponse<ConnectorItem>>('/connector/list', ownerQuery(owner)))?.items ?? [],
  connectorProviders: async (): Promise<ConnectorProviderOption[]> =>
    (await get<ListResponse<ConnectorProviderOption>>('/connector/providers'))?.items ?? [],
  saveConnector: (body: ConnectorSaveRequest): Promise<ConnectorItem> =>
    post<ConnectorItem>('/connector/save', body),
  deleteConnector: (id: number, owner?: string | null): Promise<void> =>
    post<void>('/connector/delete', { id, ...ownerBody(owner) }),
  testConnector: (body: ConnectorTestRequest): Promise<ConnectorTestResult> =>
    post<ConnectorTestResult>('/connector/test', body),

  /* ── 工作区根目录（机器级；仅管理员可改） ── */
  listWorkspaceRoots: async (): Promise<string[]> =>
    (await get<{ roots: string[] }>('/workspace/roots'))?.roots ?? [],
  saveWorkspaceRoots: async (roots: string[]): Promise<string[]> =>
    (await post<{ roots: string[] }>('/workspace/saveRoots', { roots }))?.roots ?? roots,
  /** 新增 / 修改根目录前确认目录存在：不存在、是文件或无权限时服务端直接报错。 */
  checkWorkspaceRoot: async (path: string): Promise<void> => {
    await get<{ dirs: { name: string; path: string }[] }>('/workspace/dirs', { path });
  },

  /* ── AGENTS.md ── */
  agentsMdInfo: (workspaceId: string): Promise<AgentsMdInfo> =>
    post<AgentsMdInfo>('/workspace/agents-md/info', { workspaceId }),
  agentsMdGenerate: (body: Record<string, unknown>): Promise<AgentsMdResult> =>
    post<AgentsMdResult>('/workspace/agents-md/generate', body, { timeoutMs: 0 }),
  agentsMdSave: (body: Record<string, unknown>): Promise<AgentsMdResult> =>
    post<AgentsMdResult>('/workspace/agents-md/save', body),

  /* ── 数据与用量 ── */
  globalStats: (days?: number | null): Promise<GlobalSessionStats> =>
    get<GlobalSessionStats>('/session/globalStats', { days }),
  clearAllSessions: (target: { workspaceId?: string | null; allWorkspaces?: boolean }): Promise<void> =>
    post<void>('/session/clearAll', {
      workspaceId: target.workspaceId ?? null,
      allWorkspaces: target.allWorkspaces === true,
    }),

  /* ── 项目词元用量 ── */
  workspaceTokens: (range?: string | null): Promise<WorkspaceTokens> =>
    get<WorkspaceTokens>('/session/workspaceTokens', { range }),

  /* ── 工作区缓存 ── */
  workspaceCacheScan: (keepDays: number): Promise<WorkspaceCacheScan> =>
    get<WorkspaceCacheScan>('/workspace/cache', { keepDays }),
  workspaceCacheClean: (body: {
    workspaceId?: string | null;
    allWorkspaces?: boolean;
    keepDays?: number | null;
    includeTempFiles: boolean;
    includeOrphanUploads: boolean;
    includeReferencedUploads: boolean;
  }): Promise<WorkspaceCacheClean> =>
    post<WorkspaceCacheClean>('/workspace/cacheClean', {
      workspaceId: body.workspaceId ?? null,
      allWorkspaces: body.allWorkspaces === true,
      keepDays: body.keepDays ?? null,
      includeTempFiles: body.includeTempFiles,
      includeOrphanUploads: body.includeOrphanUploads,
      includeReferencedUploads: body.includeReferencedUploads,
    }),
};

/**
 * 配置落盘后让宿主重建 Agent，使新配置对下一次对话生效。
 *
 * 失败不阻断保存动作：配置已经写盘，重建只是让当前进程立刻感知。
 */
export async function resetAgent(): Promise<void> {
  try {
    await post('/agent/reset', {});
  } catch {
    /* 配置已保存；重建失败在下一次发送时自然重试 */
  }
}
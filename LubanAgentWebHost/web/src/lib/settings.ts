import { get, post } from './api';
import type {
  AgentsMdInfo,
  AgentsMdResult,
  AvailableSkill,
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
}

interface ListResponse<T> {
  items: T[];
}

export const settingsApi = {
  /* ── 能力资产（技能 / 规则 / MCP 共用 asset 端点，用 kind 区分） ── */
  listSkills: async (scope: ScopeValue): Promise<SkillSummary[]> =>
    (await get<ListResponse<SkillSummary>>('/asset/list', { kind: 'skill', scope }))?.items ?? [],
  /**
   * 列出输入 `@` 时可选的技能：服务端按会话绑定的工作区取合并视图，
   * 只含已启用项（含内置、自定义与用户级 / 工作区文件技能）。
   */
  listAvailableSkills: async (sessionId?: string): Promise<AvailableSkill[]> =>
    (await get<ListResponse<AvailableSkill>>('/skill/loaded', { sessionId }))?.items ?? [],
  readSkill: (scope: ScopeValue, key: string): Promise<SkillFile> =>
    get<SkillFile>('/asset/read', { kind: 'skill', scope, key }),
  saveSkill: (body: Record<string, unknown>): Promise<{ key: string }> =>
    post<{ key: string }>('/asset/save?kind=skill', body),
  importSkills: (body: {
    scope: ScopeValue;
    fileName: string;
    contentBase64: string;
  }): Promise<{ imported: string[]; skipped: string[]; ignored: string[] }> =>
    post<{ imported: string[]; skipped: string[]; ignored: string[] }>('/skill/import', body),
  deleteSkill: (scope: ScopeValue, key: string): Promise<void> =>
    post<void>('/asset/delete?kind=skill', { scope, key }),

  /* ── 规则 ── */
  listRules: async (scope: ScopeValue): Promise<string[]> =>
    (await get<ListResponse<string>>('/asset/list', { kind: 'rule', scope }))?.items ?? [],
  readRule: (scope: ScopeValue, key: string): Promise<RuleFile> =>
    get<RuleFile>('/asset/read', { kind: 'rule', scope, key }),
  saveRule: (body: Record<string, unknown>): Promise<{ key: string }> =>
    post<{ key: string }>('/asset/save?kind=rule', body),
  deleteRule: (scope: ScopeValue, key: string): Promise<void> =>
    post<void>('/asset/delete?kind=rule', { scope, key }),

  /* ── MCP ── */
  listMcps: async (scope: ScopeValue): Promise<string[]> =>
    (await get<ListResponse<string>>('/asset/list', { kind: 'mcp', scope }))?.items ?? [],
  readMcp: (scope: ScopeValue, key: string): Promise<McpFile> =>
    get<McpFile>('/asset/read', { kind: 'mcp', scope, key }),
  saveMcp: (body: Record<string, unknown>): Promise<{ key: string }> =>
    post<{ key: string }>('/asset/save?kind=mcp', body),
  deleteMcp: (scope: ScopeValue, key: string): Promise<void> =>
    post<void>('/asset/delete?kind=mcp', { scope, key }),

  /* ── 供应商 ── */
  listProviders: async (): Promise<ProviderListItem[]> =>
    (await get<ListResponse<ProviderListItem>>('/provider/list'))?.items ?? [],
  listProviderPresets: async (): Promise<ProviderPreset[]> =>
    (await get<ListResponse<ProviderPreset>>('/provider/presets'))?.items ?? [],
  saveProvider: (body: ProviderSaveRequest): Promise<ProviderListItem> =>
    post<ProviderListItem>('/provider/save', body),
  deleteProvider: (name: string): Promise<void> => post<void>('/provider/delete', { name }),

  /* ── 模型 ── */
  listModels: async (providerId?: string): Promise<ProviderModels[]> =>
    (await get<{ providers: ProviderModels[] }>('/provider/model/list', { providerId }))?.providers ?? [],
  refreshModels: (providerId: string): Promise<{ providerId: string; models: string[] }> =>
    get<{ providerId: string; models: string[] }>('/provider/models', { providerId }),
  addModel: (providerId: string, modelId: string): Promise<ModelItem> =>
    post<ModelItem>('/provider/model/add', { providerId, modelId }),
  renameModel: (providerId: string, oldModelId: string, newModelId: string): Promise<ModelItem> =>
    post<ModelItem>('/provider/model/rename', { providerId, oldModelId, newModelId }),
  deleteModel: (providerId: string, modelId: string): Promise<void> =>
    post<void>('/provider/model/delete', { providerId, modelId }),
  /** 读取模型能力档案（档位与上下文窗口）。 */
  getModelProfile: (providerId: string, modelId: string): Promise<ModelProfile> =>
    get<ModelProfile>('/provider/model/profile', { providerId, modelId }),
  /** 写入模型能力档案；`reset` 为 true 时删除用户登记、恢复内置默认。 */
  saveModelProfile: (body: {
    providerId: string;
    modelId: string;
    reasoningEfforts?: string[] | null;
    contextWindow?: number | null;
    /** `null` / 省略 = 清除图片登记（回到未知）；布尔值 = 登记该能力。 */
    supportsImage?: boolean | null;
    reset?: boolean;
  }): Promise<ModelProfile> => post<ModelProfile>('/provider/model/saveProfile', body),
  selectModel: (providerId: string, modelId: string): Promise<void> =>
    post<void>('/provider/select', { providerId, modelId }),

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
    post<AgentsMdResult>('/workspace/agents-md/generate', body),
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
import { get, post } from './api';
import type { CapabilityVisibilityValue } from './types';

/** 检索命中（对应 skills.sh `/api/search` 的一条）。 */
export interface SkillSearchHit {
  id: string;
  repo: string;
  skill: string;
  name: string;
  installs: number;
  url: string;
}

/** 仓库元信息。 */
export interface SkillRepoInfo {
  repo: string;
  branch: string;
  stars: number;
  archived: boolean;
}

/** 仓库内候选技能目录。 */
export interface SkillCandidate {
  path: string;
  dir: string;
  fileCount: number;
  bytes: number;
}

/** 预览里的单个文件。 */
export interface SkillPreviewFile {
  path: string;
  size: number;
}

/** 技能预览。 */
export interface SkillPreview {
  repo: string;
  branch: string;
  ref: string;
  stars: number;
  archived: boolean;
  path: string;
  dir: string;
  name: string;
  description: string | null;
  files: SkillPreviewFile[];
  totalBytes: number;
  skillMdHead: string;
  truncated: boolean;
}

/** 详情：仓库元信息 + 候选目录 + 唯一命中时的预览。 */
export interface SkillMarketDetail {
  info: SkillRepoInfo;
  ref: string;
  candidates: SkillCandidate[];
  matched: SkillPreview | null;
}

/** 安装 / 覆盖结果。 */
export interface SkillInstallResult {
  id: number;
  name: string;
  renamed: boolean;
  overwritten: boolean;
  fileCount: number;
  contentHash: string;
  ref: string;
  path: string;
}

/** 更新检查结果。 */
export interface SkillUpdateStatus {
  id: number;
  latestRef: string | null;
  upToDate: boolean;
  note: string | null;
}

/** 安装请求体。 */
export interface SkillInstallBody {
  repo: string;
  path?: string | null;
  ref?: string | null;
  skill?: string | null;
  name?: string | null;
  visibility?: CapabilityVisibilityValue;
  enabled?: boolean;
  overwriteId?: number;
}

interface ListResponse<T> {
  items: T[];
}

/** 预览要等 GitHub 目录树，安装要下载整仓快照，默认 30 秒不够。 */
const DETAIL_TIMEOUT_MS = 30000;
const INSTALL_TIMEOUT_MS = 180000;

/**
 * 技能市场接口封装（服务端出站，前端不直连 skills.sh / GitHub）。
 *
 * 失败语义由后端给出：503 市场不可用、404 仓库或目录不存在、413 超限、
 * 403 目标不可覆盖、409 正在安装、400 参数不合法。
 */
export const skillMarketApi = {
  /** 检索 skills.sh（少于 2 字符后端直接返回空）。 */
  search: async (q: string, limit = 30): Promise<SkillSearchHit[]> =>
    (await get<ListResponse<SkillSearchHit>>('/skill/market/search', { q, limit }))?.items ?? [],

  /**
   * 读仓库详情与预览。
   * `repo` 与 `input` 二选一：`input` 交给后端解析（owner/repo、GitHub 链接、skills.sh 详情链接）。
   */
  detail: (params: {
    repo?: string;
    input?: string;
    path?: string | null;
    skill?: string | null;
    ref?: string | null;
  }): Promise<SkillMarketDetail> => get<SkillMarketDetail>('/skill/market/detail', params, { timeoutMs: DETAIL_TIMEOUT_MS }),

  /** 安装（overwriteId 大于 0 表示覆盖既有技能）。 */
  install: (body: SkillInstallBody): Promise<SkillInstallResult> =>
    post<SkillInstallResult>('/skill/market/install', body, { timeoutMs: INSTALL_TIMEOUT_MS }),

  /** 检查一批技能是否有上游更新。 */
  check: async (ids: number[]): Promise<SkillUpdateStatus[]> =>
    (await post<ListResponse<SkillUpdateStatus>>('/skill/market/check', { ids }, { timeoutMs: DETAIL_TIMEOUT_MS }))?.items ?? [],

  /** 用上游最新提交覆盖该技能。 */
  update: (id: number): Promise<SkillInstallResult> =>
    post<SkillInstallResult>('/skill/market/update', { id }, { timeoutMs: INSTALL_TIMEOUT_MS }),
};

/** 安装量缩写：259919 → 260.0K，与技能市场页展示口径一致。 */
export function formatInstalls(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value < 1000) return String(value);
  if (value < 1000 * 1000) return `${(value / 1000).toFixed(1)}K`;
  return `${(value / 1000 / 1000).toFixed(1)}M`;
}

/** 体积缩写：41234 → 40.3 KB。 */
export function formatBytes(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0 B';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

/** 提交短号：取前 7 位。 */
export function shortRef(ref: string | null | undefined): string {
  const value = String(ref ?? '').trim();
  return value.length > 7 ? value.slice(0, 7) : value;
}

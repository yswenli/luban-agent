import { get, post } from './api';
import { t } from '../i18n';
import type { CapabilityItem, CapabilityKind, CapabilityOwner, CapabilitySaveRequest } from './types';

/** 能力资产的专有字段：键随类别不同，值统一按字符串传递。 */
export type CapabilityExtra = Record<string, string | null>;

/** 技能 / 规则 / MCP 导入结果。 */
export interface CapabilityImportResult {
  imported: string[];
  renamed: string[];
  skipped?: string[];
  ignored?: string[];
}

/** 技能 ZIP 导出结果。 */
export interface CapabilityZipExport {
  fileName: string;
  contentBase64: string;
}

/** 规则 / MCP JSON 导出结果。 */
export interface CapabilityJsonExport {
  fileName: string;
  content: string;
}

/** 导入导出可能处理 16MB 包，关闭默认 30 秒超时，避免大包被误判为网络失败。 */
const PACKAGE_TIMEOUT_MS = 0;

interface ListResponse<T> {
  items: T[];
}

interface CapabilityListResponse {
  items: CapabilityItem[];
  isAdmin: boolean;
  currentUserId: string;
}

/**
 * 能力资产接口封装（规则 / 技能 / MCP 分成三个端点，用 kind 区分）。
 *
 * 归属与可见性判断全在服务端：`canWrite` 由后端给出，
 * 前端只负责按它决定是否渲染编辑入口，不自行推断权限。
 */
export const capabilityApi = {
  /** 列出当前用户可见的条目；管理员可传 owner 指定视角。 */
  list: async (kind: CapabilityKind, owner?: string | null): Promise<CapabilityListResponse> =>
    (await get<CapabilityListResponse>('/capability/list', {
      kind,
      ...(owner ? { owner } : {}),
    })) ?? { items: [], isAdmin: false, currentUserId: '' },

  /** 读取单个条目详情（含敏感字段的脱敏值）。 */
  get: (kind: CapabilityKind, id: number): Promise<CapabilityItem> =>
    get<CapabilityItem>('/capability/get', { kind, id }),

  /** 新增或更新条目；id 为 0 表示新增。 */
  save: (kind: CapabilityKind, body: CapabilitySaveRequest): Promise<CapabilityItem> =>
    post<CapabilityItem>(`/capability/save?kind=${kind}`, body),

  /** 删除条目（服务端软删除）。 */
  remove: (kind: CapabilityKind, id: number): Promise<{ id: number }> =>
    post<{ id: number }>(`/capability/delete?kind=${kind}&id=${id}`),

  /** 管理员切换视角用的归属用户列表。 */
  owners: async (): Promise<CapabilityOwner[]> =>
    (await get<ListResponse<CapabilityOwner>>('/capability/owners'))?.items ?? [],

  /** 导入技能 ZIP 包（Base64），不覆盖同名条目。 */
  importSkills: (contentBase64: string): Promise<CapabilityImportResult> =>
    post<CapabilityImportResult>('/skill/import', { contentBase64 }, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 导出当前用户全部技能为 ZIP。 */
  exportSkills: (): Promise<CapabilityZipExport> =>
    get<CapabilityZipExport>('/skill/export', undefined, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 导入规则 JSON，不覆盖既有条目与内置规则。 */
  importRules: (json: string): Promise<CapabilityImportResult> =>
    post<CapabilityImportResult>('/rule/import', { json }, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 导出当前用户规则（不含内置规则）。 */
  exportRules: (): Promise<CapabilityJsonExport> =>
    get<CapabilityJsonExport>('/rule/export', undefined, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 导入 MCP 声明 JSON，不覆盖同名条目。 */
  importMcp: (json: string): Promise<CapabilityImportResult> =>
    post<CapabilityImportResult>('/mcp/import', { json }, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 导出当前用户 MCP 声明（mcpServers 结构）。 */
  exportMcp: (): Promise<CapabilityJsonExport> =>
    get<CapabilityJsonExport>('/mcp/export', undefined, { timeoutMs: PACKAGE_TIMEOUT_MS }),

  /** 技能附件清单（只有路径与大小，二进制内容不返回）。 */
  skillFiles: async (skillId: number): Promise<CapabilitySkillFileEntry[]> =>
    (await get<ListResponse<CapabilitySkillFileEntry>>('/capability/skill/files', { skillId }))?.items ?? [],
};

/** 读文件为 Base64（不含 DataURL 前缀）。 */
export function readFileBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const index = text.indexOf(',');
      resolve(index >= 0 ? text.slice(index + 1) : text);
    };
    reader.onerror = () => reject(reader.error ?? new Error(t('capability.fileReadFailed')));
    reader.readAsDataURL(file);
  });
}

function downloadBlob(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 下载 Base64 内容（技能 ZIP）。 */
export function downloadBase64(fileName: string, contentBase64: string, type = 'application/octet-stream'): void {
  const binary = atob(contentBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  downloadBlob(fileName, new Blob([bytes], { type }));
}

/** 下载文本内容（规则 / MCP JSON）。 */
export function downloadText(fileName: string, content: string, type = 'application/json; charset=utf-8'): void {
  downloadBlob(fileName, new Blob([content], { type }));
}

/** 技能附件条目。 */
export interface CapabilitySkillFileEntry {
  relativePath: string;
  content: string | null;
  isBinary: boolean;
  size: number;
}
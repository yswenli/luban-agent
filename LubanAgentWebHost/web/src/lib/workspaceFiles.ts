import { ApiError, get, post } from './api';

/** 工作区目录列举结果里的一项：路径统一用 `/` 分隔、相对工作区根。 */
export interface WorkspaceEntry {
  name: string;
  path: string;
  type: 'dir' | 'file';
  size: number | null;
  /** 最近修改时间（UTC，ISO 字符串）。 */
  modified: string;
}

/** `/file/list` 的响应：一次只回一层子项，`truncated` 表示超过单目录上限被截断。 */
export interface WorkspaceListing {
  workspaceId: string;
  path: string;
  entries: WorkspaceEntry[];
  truncated: boolean;
}

/**
 * 列举工作区内某个目录的直接子项。
 *
 * `showIgnored` 为假时后端会跳过 `.git`、`node_modules`、`bin`、`obj` 等目录；
 * `workspaceId` 必传，后端按它定位项目根目录。
 */
export function listWorkspaceDir(
  workspaceId: string | null | undefined,
  path: string,
  showIgnored: boolean,
): Promise<WorkspaceListing> {
  return get<WorkspaceListing>('/file/list', {
    workspaceId: workspaceId ?? undefined,
    path: path || undefined,
    showIgnored: showIgnored ? 1 : undefined,
  });
}

/** `/file/listRecursive` 的响应：扁平分页，只含文件；`truncated` 表示遍历触顶被截断。 */
export interface WorkspaceFilePage {
  workspaceId: string;
  offset: number;
  limit: number;
  total: number;
  truncated: boolean;
  entries: WorkspaceEntry[];
}

/**
 * 递归列举工作区内文件（扁平分页，只含文件），供输入框 `@ 文件` 候选面板。
 *
 * 忽略规则与 `/file/list` 一致；`offset` 跳过条数、`limit` 本页条数（服务端夹在 1..100，默认 30）。
 */
export function listWorkspaceFiles(
  workspaceId: string | null | undefined,
  offset: number,
  limit: number,
  showIgnored: boolean,
): Promise<WorkspaceFilePage> {
  return get<WorkspaceFilePage>('/file/listRecursive', {
    workspaceId: workspaceId ?? undefined,
    offset,
    limit,
    showIgnored: showIgnored ? 1 : undefined,
  });
}

/** `/file/search` 返回的视图树节点：只含命中项及其祖先目录。 */
export interface WorkspaceSearchNode {
  path: string;
  name: string;
  type: 'dir' | 'file';
  /** 匹配分：精确 4 / 前缀 3 / 词边界 2 / 子序列 1；祖先目录为 0。 */
  score: number;
  children: WorkspaceSearchNode[];
}

/** `/file/search` 的响应。 */
export interface WorkspaceSearchResult {
  workspaceId: string;
  query: string;
  /** 截断前的命中总数。 */
  total: number;
  truncated: boolean;
  roots: WorkspaceSearchNode[];
}

/**
 * 全工作区按目录名或文件名搜索（大小写不敏感、子序列匹配）。
 *
 * 搜索词为空时调用方应直接展示原文件树，不发请求。
 */
export function searchWorkspaceFiles(
  workspaceId: string,
  query: string,
  showIgnored: boolean,
): Promise<WorkspaceSearchResult> {
  return get<WorkspaceSearchResult>('/file/search', {
    workspaceId,
    query,
    showIgnored: showIgnored ? 1 : undefined,
  });
}

/** 把搜索视图树拍平成文件条目（目录节点丢弃）；附件队列只接收文件。 */
export function flattenSearchFiles(roots: readonly WorkspaceSearchNode[]): WorkspaceEntry[] {
  const out: WorkspaceEntry[] = [];
  const stack: WorkspaceSearchNode[] = [...roots];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node.type === 'file') {
      out.push({ name: node.name, path: node.path, type: 'file', size: null, modified: '' });
    }
    stack.push(...node.children);
  }
  return out;
}

/** `/file/readText` 的响应：正文加上写回所需的编码、换行与内容指纹。 */
export interface WorkspaceTextFile {
  path: string;
  text: string;
  /** `utf-8` / `utf-16le` / `utf-16be` / `utf-32le` / `utf-32be` / `gb18030`。 */
  encoding: string;
  hasBom: boolean;
  /** `crlf` / `lf` / `cr`。 */
  eol: string;
  /** SHA-256 小写十六进制；保存时回传以检测并发修改。 */
  hash: string;
  size: number;
  /** 最近修改时间（UTC，ISO 字符串）。 */
  modified: string;
}

/** `/file/saveText` 的响应：写入后的指纹与编码信息。 */
export interface WorkspaceSaveResult {
  hash: string;
  size: number;
  modified: string;
  encoding: string;
  hasBom: boolean;
  eol: string;
}

/**
 * 读取可在线编辑的文本文件。
 *
 * 与会话里的 `/file/read` 分开：预览接口统一按 UTF-8 回传并丢掉 BOM，
 * 无法据此还原原编码；这里回传编码、换行与内容指纹，保存时按原样写回。
 */
export function readWorkspaceText(
  workspaceId: string | null | undefined,
  path: string,
): Promise<WorkspaceTextFile> {
  return get<WorkspaceTextFile>('/file/readText', {
    workspaceId: workspaceId ?? undefined,
    path,
  });
}

/**
 * 保存编辑中的文本。
 *
 * `expectedHash` 与磁盘现状不一致时后端返回 409（`ApiError.code`），
 * 用户确认覆盖后再以 `force` 重发；编码与换行始终以磁盘现状为准。
 */
export function saveWorkspaceText(input: {
  workspaceId: string;
  path: string;
  text: string;
  expectedHash: string;
  force?: boolean;
}): Promise<WorkspaceSaveResult> {
  return post<WorkspaceSaveResult>('/file/saveText', input);
}

/** 取扩展名（小写，含点）；无扩展名返回空串。 */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot).toLowerCase() : '';
}

/** 文件图标里的短标签：md → MD、dockerfile → DOC、无扩展名 → ·。 */
export function fileGlyph(name: string): string {
  const extension = fileExtension(name);
  if (!extension) return '·';
  return extension.slice(1).toUpperCase().slice(0, 3);
}

/**
 * 文件图标的配色分组。
 *
 * 只用于视觉区分，不影响任何行为：配色按「文档 / 代码 / 配置 / 图片 / 音视频」分五类。
 */
export function fileKindClass(name: string): string {
  const extension = fileExtension(name);
  if (['.md', '.markdown', '.txt', '.rst', '.adoc'].includes(extension)) return 'doc';
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico'].includes(extension)) return 'image';
  if (['.mp4', '.m4v', '.webm', '.ogv', '.mov', '.mp3', '.wav', '.ogg', '.oga', '.opus', '.m4a', '.aac', '.flac'].includes(extension)) {
    return 'media';
  }
  if (
    ['.json', '.jsonc', '.xml', '.yaml', '.yml', '.toml', '.ini', '.conf', '.cfg', '.properties', '.env'].includes(extension)
  ) {
    return 'config';
  }
  if (
    [
      '.cs', '.csproj', '.sln', '.slnx', '.props', '.targets', '.cshtml', '.razor', '.vb', '.fs', '.fsproj',
      '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.scss', '.less', '.html', '.htm',
      '.vue', '.svelte', '.axaml', '.xaml', '.ps1', '.psm1', '.sh', '.bash', '.bat', '.cmd', '.sql',
      '.py', '.java', '.kt', '.kts', '.go', '.rs', '.c', '.h', '.cpp', '.hpp', '.cc',
      '.m', '.swift', '.dart', '.rb', '.php', '.lua', '.r', '.pl', '.scala', '.gradle',
      // .svg 后端按文本预览（同源直出会执行脚本），树图标随之归到代码而不是图片
      '.svg',
    ].includes(extension)
  ) {
    return 'code';
  }
  return 'other';
}

/** 新建 / 重命名 / 移动 / 删除成功后的结果。 */
export interface WorkspaceOperationResult {
  /** 操作后的相对路径；删除时是原路径。 */
  path: string;
  type: 'dir' | 'file';
  /** 删除时条目被移入的回收路径（相对工作区根）；其它操作为空。 */
  trashPath?: string | null;
}

/** 冲突清单里的一项：目标位置已存在的条目。 */
export interface WorkspaceConflict {
  path: string;
  type: 'dir' | 'file';
}

/** 409 附加数据：会被覆盖的条目与总数。 */
export interface WorkspaceConflictInfo {
  conflicts: WorkspaceConflict[];
  count: number;
}

/**
 * 从失败响应里取冲突清单。
 *
 * 后端在覆盖前统一回 409 + `{ conflicts, count }`，前端据此弹确认；
 * 不是 409 或没有清单时返回 null，交给通用错误提示。
 */
export function workspaceConflictsOf(error: unknown): WorkspaceConflictInfo | null {
  if (!(error instanceof ApiError) || error.code !== 409) return null;
  const data = error.data as Partial<WorkspaceConflictInfo> | undefined;
  const conflicts = Array.isArray(data?.conflicts) ? data.conflicts : [];
  // 409 也可能只是「名字被占用」这类不需要覆盖确认的拒绝：没有清单就交给通用错误提示
  if (conflicts.length === 0) return null;
  return { conflicts, count: typeof data?.count === 'number' ? data.count : conflicts.length };
}

/** 新建空文件；同名文件已存在时后端拒绝，不做覆盖。 */
export function createWorkspaceEntry(input: {
  workspaceId: string;
  dirPath: string;
  name: string;
}): Promise<WorkspaceOperationResult> {
  return post<WorkspaceOperationResult>('/file/createFile', input);
}

/** 新建目录；同名目录已存在时后端拒绝。 */
export function createWorkspaceDir(input: {
  workspaceId: string;
  dirPath: string;
  name: string;
}): Promise<WorkspaceOperationResult> {
  return post<WorkspaceOperationResult>('/file/createDir', input);
}

/** 同目录内改名；目标已存在时先返回 409，确认后带 `overwrite` 重发。 */
export function renameWorkspaceEntry(input: {
  workspaceId: string;
  path: string;
  newName: string;
  overwrite?: boolean;
}): Promise<WorkspaceOperationResult> {
  return post<WorkspaceOperationResult>('/file/rename', input);
}

/** 移到另一个目录（保持原名）。 */
export function moveWorkspaceEntry(input: {
  workspaceId: string;
  path: string;
  targetDirPath: string;
  overwrite?: boolean;
}): Promise<WorkspaceOperationResult> {
  return post<WorkspaceOperationResult>('/file/move', input);
}

/** 删除条目（后端改名移入工作区临时目录，可手动找回）。 */
export function deleteWorkspaceEntry(input: {
  workspaceId: string;
  path: string;
}): Promise<WorkspaceOperationResult> {
  return post<WorkspaceOperationResult>('/file/delete', input);
}

/** 相对路径的父目录；根下条目返回空串。 */
export function parentDirOf(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}
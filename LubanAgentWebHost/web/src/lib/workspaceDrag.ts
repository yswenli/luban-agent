/** 工作区文件拖拽专用 MIME：跨组件传递文件路径而非内容，投放端据此区分工作区条目与外部文件。 */
export const WORKSPACE_DRAG_MIME = 'application/x-luban-workspace-entry';

export interface WorkspaceDropEntry {
  workspaceId: string;
  path: string;
  name: string;
  type: 'file' | 'dir';
  size: number | null;
}

/** 把工作区条目信息写入 dataTransfer，dragover 阶段才能读 types、drop 阶段取内容。 */
export function writeWorkspaceDrag(dataTransfer: DataTransfer | null, entry: WorkspaceDropEntry): void {
  if (!dataTransfer) return;
  dataTransfer.setData(WORKSPACE_DRAG_MIME, JSON.stringify(entry));
}

/** dragover 阶段只能读 types，用此函数判断是否为本系统拖拽。 */
export function hasWorkspaceDrag(dataTransfer: DataTransfer | null): boolean {
  return Array.from(dataTransfer?.types ?? []).includes(WORKSPACE_DRAG_MIME);
}

/** drop 阶段从 dataTransfer 读出条目信息；解析失败或字段缺失返回 null。 */
export function readWorkspaceDrag(dataTransfer: DataTransfer | null): WorkspaceDropEntry | null {
  if (!dataTransfer) return null;
  try {
    const raw = dataTransfer.getData(WORKSPACE_DRAG_MIME);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.workspaceId !== 'string' ||
      typeof parsed.path !== 'string' ||
      typeof parsed.name !== 'string' ||
      (parsed.type !== 'file' && parsed.type !== 'dir')
    ) {
      return null;
    }
    return {
      workspaceId: parsed.workspaceId,
      path: parsed.path,
      name: parsed.name,
      type: parsed.type,
      size: typeof parsed.size === 'number' ? parsed.size : null,
    };
  } catch {
    return null;
  }
}

/** 把工作区根路径和相对路径拼成服务端能识别的绝对路径。rootPath 尾部分隔符未归一化，调用方无需预处理。 */
export function joinWorkspacePath(rootPath: string, relativePath: string): string {
  const trimmed = rootPath.replace(/[\\/]+$/, '');
  return `${trimmed}/${relativePath}`;
}
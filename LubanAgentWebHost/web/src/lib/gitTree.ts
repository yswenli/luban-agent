import type { GitFileEntry } from './gitPanel';

/** 树里的文件节点：保留原始状态条目与是否目录型未跟踪条目（路径以 / 结尾）。 */
export interface GitTreeFileNode {
  type: 'file';
  name: string;
  /** 仓库内完整相对路径（已去掉末尾 /）。 */
  path: string;
  entry: GitFileEntry;
  directoryEntry: boolean;
}

/** 树里的目录节点。 */
export interface GitTreeDirNode {
  type: 'dir';
  name: string;
  path: string;
  children: GitTreeNode[];
}

export type GitTreeNode = GitTreeFileNode | GitTreeDirNode;

interface MutableDir {
  type: 'dir';
  name: string;
  path: string;
  children: Map<string, MutableNode>;
}

type MutableNode = MutableDir | GitTreeFileNode;

/** 把平铺的相对路径条目构建成目录树：目录在前、文件在后，名称忽略大小写排序。 */
export function buildGitTree(entries: readonly GitFileEntry[]): GitTreeNode[] {
  const root = new Map<string, MutableNode>();

  for (const entry of entries) {
    const directoryEntry = entry.path.endsWith('/');
    const clean = entry.path.replace(/\/+$/, '');
    if (!clean) continue;

    const parts = clean.split('/').filter(Boolean);
    let level = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const name = parts[i];
      const existing = level.get(name);
      if (existing && existing.type === 'dir') {
        level = existing.children;
        continue;
      }

      const dir: MutableDir = {
        type: 'dir',
        name,
        path: parts.slice(0, i + 1).join('/'),
        children: new Map(),
      };
      level.set(name, dir);
      level = dir.children;
    }

    const name = parts[parts.length - 1];
    level.set(name, { type: 'file', name, path: clean, entry, directoryEntry });
  }

  return sortLevel(root);
}

function sortLevel(level: Map<string, MutableNode>): GitTreeNode[] {
  return [...level.values()]
    .map((node): GitTreeNode =>
      node.type === 'dir' ? { ...node, children: sortLevel(node.children) } : node,
    )
    .sort(compareNodes);
}

function compareNodes(a: GitTreeNode, b: GitTreeNode): number {
  if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import type { GitFileEntry } from '../lib/gitPanel';
import { buildGitTree, type GitTreeNode } from '../lib/gitTree';
import { fileGlyph, fileKindClass } from '../lib/workspaceFiles';
import { Icon } from './Icons';

export interface WorkspaceGitFileTreeProps {
  entries: GitFileEntry[];
  staged: boolean;
  conflict: boolean;
  unchecked: ReadonlySet<string>;
  isActive: (entry: GitFileEntry) => boolean;
  onToggle: (path: string) => void;
  onSelect: (entry: GitFileEntry, conflict: boolean) => void;
  onContextMenu: (
    event: MouseEvent,
    entry: GitFileEntry,
    conflict: boolean,
    directoryEntry: boolean,
  ) => void;
}

/** 单个变更分区内的目录树：目录可折叠，文件行保留勾选框与状态字母。 */
export function WorkspaceGitFileTree(props: WorkspaceGitFileTreeProps): JSX.Element {
  const [collapsed, setCollapsed] = createSignal<ReadonlySet<string>>(new Set());
  const tree = createMemo(() => buildGitTree(props.entries));

  function toggle(path: string): void {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function stateClass(state: string, conflict: boolean): Record<string, boolean> {
    const code = state[0] ?? '';
    return {
      'is-add': code === 'A',
      'is-mod': code === 'M' || code === 'R',
      'is-del': code === 'D',
      'is-untracked': !conflict && (code === 'U' || code === '?'),
      'is-conflict': conflict,
    };
  }

  function Level(level: { nodes: GitTreeNode[]; depth: number }): JSX.Element {
    return (
      <For each={level.nodes}>
        {(node) =>
          node.type === 'dir' ? (
            <>
              <button
                class="ws-git-dir"
                style={{ 'padding-left': `${6 + level.depth * 12}px` }}
                aria-expanded={!collapsed().has(node.path)}
                title={node.path}
                onClick={() => toggle(node.path)}
              >
                <Icon name={collapsed().has(node.path) ? 'chevron-right' : 'chevron-down'} size={12} />
                <Icon name="folder" size={13} class="ws-git-dir-icon" />
                <span class="ws-git-dir-name">{node.name}</span>
              </button>
              <Show when={!collapsed().has(node.path)}>
                <Level nodes={node.children} depth={level.depth + 1} />
              </Show>
            </>
          ) : (
            <label
              class="ws-git-file"
              classList={{ active: props.isActive(node.entry) }}
              style={{ 'padding-left': `${6 + level.depth * 12}px` }}
              title={node.entry.path}
              onContextMenu={(event) =>
                props.onContextMenu(event, node.entry, props.conflict, node.directoryEntry)
              }
              onClick={(event) => {
                // 目录型未跟踪条目不能按单文件选中 / 勾选，只允许右键忽略
                if (node.directoryEntry) return;
                if ((event.target as HTMLElement).closest('.ws-git-file-check')) return;
                event.preventDefault();
                props.onSelect(node.entry, props.conflict);
              }}
            >
              <Show when={!props.conflict && !node.directoryEntry}>
                <input
                  type="checkbox"
                  class="ws-git-file-check"
                  checked={!props.unchecked.has(node.entry.path)}
                  onChange={() => props.onToggle(node.entry.path)}
                />
              </Show>
              <Show
                when={!node.directoryEntry}
                fallback={<Icon name="folder" size={13} class="ws-git-dir-icon" />}
              >
                <span class={`ws-glyph ${fileKindClass(node.name)}`}>{fileGlyph(node.name)}</span>
              </Show>
              <span class="ws-git-file-name">{node.name}</span>
              <Show when={node.entry.partial}>
                <span class="ws-git-file-badge">{t('workspaceGit.partial')}</span>
              </Show>
              <span class="ws-git-file-state" classList={stateClass(node.entry.state, props.conflict)}>
                {node.entry.state}
              </span>
            </label>
          )
        }
      </For>
    );
  }

  return <Level nodes={tree()} depth={0} />;
}
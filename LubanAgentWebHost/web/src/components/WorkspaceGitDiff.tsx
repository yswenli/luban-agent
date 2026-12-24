import { createEffect, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { getGitDiff, type GitDiff } from '../lib/gitPanel';
import { ErrorBlock } from './LoadingMask';

export interface WorkspaceGitDiffProps {
  workspaceId: string | null | undefined;
  /** 仓库相对工作区根的路径（`"."` 为根仓库）。 */
  repo: string;
  /** 文件相对仓库根的路径。 */
  path: string;
  /** 取暂存区（`--cached`）还是工作区 diff。 */
  staged: boolean;
  /** 比较基准：`index` 取暂存区 / 工作区，`head` 与最后一次提交比较，`commit:<hash>` 取指定提交。 */
  base?: 'index' | 'head' | `commit:${string}`;
}

/** 失败原因文案：后端错误的 message 更具体，其余异常退回自身 message。 */
function failureText(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * 单文件 diff 视图：双行号（旧 / 新）+ 增删标记 + 原文。
 *
 * 行号完全由后端给出（`add` 只占新号列、`del` 只占旧号列、hunk 两列皆空），
 * 前端不做任何推算。切换文件即重载，靠代际令牌丢弃迟到的旧响应。
 */
export function WorkspaceGitDiff(props: WorkspaceGitDiffProps): JSX.Element {
  const [diff, setDiff] = createSignal<GitDiff | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  // 代际序号：换文件 / 卸载后，迟到的旧响应直接丢弃
  let generation = 0;
  onCleanup(() => {
    generation += 1;
  });

  async function load(): Promise<void> {
    const token = ++generation;
    const workspaceId = props.workspaceId;
    setError(null);
    setDiff(null);
    if (!workspaceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await getGitDiff(
        workspaceId,
        props.repo,
        props.path,
        props.staged,
        props.base ?? 'index',
      );
      if (token !== generation) return;
      setDiff(result);
      setLoading(false);
    } catch (cause) {
      if (token !== generation) return;
      setLoading(false);
      setError(failureText(cause));
    }
  }

  // 挂载即加载（`defer` 会跳过首次执行，故首帧单独触发一次）
  onMount(() => void load());

  // 选中文件变化即重载
  createEffect(
    on(
      () => [props.repo, props.path, props.staged, props.base] as const,
      () => void load(),
      { defer: true },
    ),
  );

  return (
    <>
      <Show when={loading()}>
        <div class="ws-git-diff-loading">{t('workspaceGit.loading')}</div>
      </Show>
      <ErrorBlock
        when={!!error()}
        message={t('workspaceGit.diffFailed', { message: error() ?? '' })}
        onRetry={() => void load()}
        variant="press"
      />
      <Show when={diff()}>
        {(loaded) => (
          <Show
            when={!loaded().binary}
            fallback={<div class="ws-git-empty">{t('workspaceGit.binary')}</div>}
          >
            <Show
              when={loaded().lines.length > 0}
              fallback={<div class="ws-git-empty">{t('workspaceGit.noChanges')}</div>}
            >
              <div class="ws-git-diff">
                <div class="ws-git-diff-head">
                  <span class="ws-git-diff-path" title={props.path}>
                    {props.path}
                  </span>
                  <Show when={props.base === 'head'}>
                    <span class="ws-git-diff-compare">{t('workspaceGit.compareHead')}</span>
                  </Show>
                  <span class="ws-git-diff-stat">
                    {t('workspaceGit.addedRemoved', {
                      added: loaded().added,
                      removed: loaded().removed,
                    })}
                  </span>
                </div>
                <div class="ws-git-diff-body">
                  <For each={loaded().lines}>
                    {(line) => (
                      <div
                        class="ws-git-diff-line"
                        classList={{
                          'is-hunk': line.kind === 'hunk',
                          'is-add': line.kind === 'add',
                          'is-del': line.kind === 'del',
                          'is-ctx': line.kind === 'ctx',
                        }}
                      >
                        <span class="ws-git-diff-no">{line.oldNo ?? ''}</span>
                        <span class="ws-git-diff-no">{line.newNo ?? ''}</span>
                        <span class="ws-git-diff-mark">
                          {line.kind === 'add' ? '+' : line.kind === 'del' ? '−' : ''}
                        </span>
                        <span class="ws-git-diff-text">{line.text}</span>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </Show>
          </Show>
        )}
      </Show>
    </>
  );
}

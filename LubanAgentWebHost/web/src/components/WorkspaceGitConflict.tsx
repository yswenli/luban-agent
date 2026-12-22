import { createEffect, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import {
  finishGitConflict,
  getGitConflict,
  resolveGitConflict,
  type ConflictSide,
  type GitConflictDetail,
} from '../lib/gitPanel';
import { showToast } from '../stores/app';

import { ConfirmActionDialog } from './Dialog';
import { Icon } from './Icons';
import { ErrorBlock } from './LoadingMask';

export interface WorkspaceGitConflictProps {
  workspaceId: string | null | undefined;
  /** 仓库相对工作区根的路径（`"."` 为根仓库）。 */
  repo: string;
  /** 文件相对仓库根的路径。 */
  path: string;
  /** 标记已解决 / 中止合并成功后通知父级刷新 status 与 repos。 */
  onResolved?: () => void;
}

/** 失败原因文案：后端错误的 message 更具体，其余异常退回自身 message。 */
function failureText(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * 单文件冲突解决视图：按块左右对比 + 逐块取舍 + 全部取舍 + 标记已解决 / 中止合并。
 *
 * 冲突内容由后端解析文件里的冲突标记给出（块索引按原文顺序 0 基）。
 * 取舍是**立即写回文件**的：点击即生效、块随之消失，因此按钮不做「先选中后提交」的选中态。
 * 写回后剩余块会重新编号，所以「全部取 X」恒处理第 0 块直到没有块为止。
 */
export function WorkspaceGitConflict(props: WorkspaceGitConflictProps): JSX.Element {
  const [detail, setDetail] = createSignal<GitConflictDetail | null>(null);
  const [initialTotal, setInitialTotal] = createSignal(0);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [confirmingAbort, setConfirmingAbort] = createSignal(false);

  // 代际序号：换文件 / 卸载后，迟到的旧响应与在途批量操作直接放弃
  let generation = 0;
  // 进度基准（首次加载的块数）：换文件才重置，解决块期间保持不变
  let baselineSet = false;

  onCleanup(() => {
    generation += 1;
  });

  /** 拉一次详情；`token` 与代际不符说明已换文件，结果丢弃。 */
  async function fetchDetail(): Promise<void> {
    const workspaceId = props.workspaceId;
    const token = ++generation;
    if (!workspaceId) {
      setDetail(null);
      setLoading(false);
      return;
    }
    try {
      const result = await getGitConflict(workspaceId, props.repo, props.path);
      if (token !== generation) return;
      if (!baselineSet) {
        baselineSet = true;
        setInitialTotal(result.blocks.length);
      }
      setDetail(result);
      setError(null);
      setLoading(false);
    } catch (cause) {
      if (token !== generation) return;
      setLoading(false);
      setError(failureText(cause));
    }
  }

  /** 换文件：清空进度基准与旧内容后重拉。 */
  async function reload(): Promise<void> {
    baselineSet = false;
    setInitialTotal(0);
    setDetail(null);
    setError(null);
    setLoading(true);
    await fetchDetail();
  }

  onMount(() => void reload());

  // 选中文件变化即重载（`defer` 会跳过首次执行，故首帧单独由 onMount 触发）
  createEffect(
    on(
      () => [props.repo, props.path] as const,
      () => void reload(),
      { defer: true },
    ),
  );

  /** 已解决块数：首次加载的块数减去当前剩余块数。 */
  const resolvedCount = (): number => {
    const loaded = detail();
    if (!loaded) return 0;
    return Math.max(0, initialTotal() - loaded.blocks.length);
  };

  const blocks = (): number => detail()?.blocks.length ?? 0;

  /** 解决单个块：后端立即写回文件，随后重拉拿最新块（索引会重排）。 */
  async function resolveBlock(index: number, side: ConflictSide): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || busy()) return;
    setBusy(true);
    try {
      await resolveGitConflict(workspaceId, props.repo, props.path, index, side);
      await fetchDetail();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      setBusy(false);
    }
  }

  /**
   * 全部取左侧 / 右侧：每次写回后剩余块重新编号，故恒处理第 0 块，
   * 直到后端回「没有块」为止；任一步失败即中断，保留已完成的进度。
   */
  async function resolveAll(side: 'ours' | 'theirs'): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || busy()) return;
    const token = generation;
    setBusy(true);
    try {
      for (;;) {
        const current = await getGitConflict(workspaceId, props.repo, props.path);
        if (token !== generation) return;
        setDetail(current);
        setError(null);
        if (current.blocks.length === 0) return;
        await resolveGitConflict(workspaceId, props.repo, props.path, 0, side);
        if (token !== generation) return;
      }
    } catch (cause) {
      if (token !== generation) return;
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      if (token === generation) setBusy(false);
    }
  }

  /** 标记已解决：暂存该文件；仅当没有剩余块时才允许。 */
  async function markResolved(): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || busy() || blocks() > 0) return;
    setBusy(true);
    try {
      await finishGitConflict(workspaceId, props.repo, props.path, 'mark');
      showToast(t('workspaceGit.marked'), 'success');
      props.onResolved?.();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      setBusy(false);
    }
  }

  /** 中止合并 / 变基（已由确认弹窗二次确认）。 */
  async function abortMerge(): Promise<void> {
    const workspaceId = props.workspaceId;
    setConfirmingAbort(false);
    if (!workspaceId || busy()) return;
    setBusy(true);
    try {
      await finishGitConflict(workspaceId, props.repo, props.path, 'abort');
      showToast(t('workspaceGit.aborted'), 'success');
      props.onResolved?.();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div class="ws-git-conflict">
      <div class="ws-git-conflict-head">
        <span class="ws-git-diff-path" title={props.path}>
          {props.path}
        </span>
        <button
          class="btn"
          disabled={busy() || blocks() === 0}
          onClick={() => void resolveAll('ours')}
        >
          <Icon name="arrow-left" size={14} />
          {t('workspaceGit.resolveOursAll')}
        </button>
        <button
          class="btn"
          disabled={busy() || blocks() === 0}
          onClick={() => void resolveAll('theirs')}
        >
          <Icon name="arrow-right" size={14} />
          {t('workspaceGit.resolveTheirsAll')}
        </button>
      </div>

      <ErrorBlock
        when={!!error()}
        message={t('workspaceGit.diffFailed', { message: error() ?? '' })}
        onRetry={() => void reload()}
        variant="press"
      />

      <Show when={!error() && loading()}>
        <div class="ws-git-empty">{t('workspaceGit.loading')}</div>
      </Show>

      <Show when={!error() && detail()}>
        {(loaded) => (
          <Show
            when={loaded().blocks.length > 0}
            fallback={
              <div class="ws-git-empty">
                <div>{t('workspaceGit.noChanges')}</div>
                <Show when={initialTotal() > 0}>
                  <div>{t('workspaceGit.marked')}</div>
                </Show>
              </div>
            }
          >
            <For each={loaded().blocks}>
              {(block, index) => (
                <div class="ws-git-conflict-block">
                  <div class="ws-git-conflict-block-head">
                    <span>#{index() + 1}</span>
                    <span class="ws-git-conflict-block-line">L{block.startLine}</span>
                  </div>
                  <div class="ws-git-conflict-side ours">
                    <div class="ws-git-conflict-side-head">
                      {t('workspaceGit.oursSide', { branch: loaded().oursBranch ?? 'HEAD' })}
                    </div>
                    <For each={block.ours}>
                      {(line) => <div class="ws-git-conflict-line">{line.text || ' '}</div>}
                    </For>
                  </div>
                  <div class="ws-git-conflict-side theirs">
                    <div class="ws-git-conflict-side-head">
                      {t('workspaceGit.theirsSide', {
                        branch: loaded().theirsRef ?? 'MERGE_HEAD',
                      })}
                    </div>
                    <For each={block.theirs}>
                      {(line) => <div class="ws-git-conflict-line">{line.text || ' '}</div>}
                    </For>
                  </div>
                  <div class="ws-git-conflict-block-actions">
                    <button
                      class="btn"
                      disabled={busy()}
                      onClick={() => void resolveBlock(index(), 'ours')}
                    >
                      <Icon name="arrow-left" size={14} />
                      {t('workspaceGit.resolveOurs')}
                    </button>
                    <button
                      class="btn"
                      disabled={busy()}
                      onClick={() => void resolveBlock(index(), 'theirs')}
                    >
                      <Icon name="arrow-right" size={14} />
                      {t('workspaceGit.resolveTheirs')}
                    </button>
                    <button
                      class="btn"
                      disabled={busy()}
                      onClick={() => void resolveBlock(index(), 'both')}
                    >
                      <Icon name="copy" size={14} />
                      {t('workspaceGit.resolveBoth')}
                    </button>
                  </div>
                </div>
              )}
            </For>
          </Show>
        )}
      </Show>

      <div class="ws-git-conflict-actions">
        <Show when={!error() && detail()}>
          <span class="ws-git-conflict-progress">
            {t('workspaceGit.resolvedProgress', {
              resolved: resolvedCount(),
              total: initialTotal(),
            })}
          </span>
        </Show>
        <button
          class="btn primary"
          disabled={busy() || blocks() > 0}
          title={blocks() > 0 ? t('workspaceGit.conflictInvalid') : undefined}
          onClick={() => void markResolved()}
        >
          <Icon name="check" size={14} />
          {t('workspaceGit.markResolved')}
        </button>
        <button
          class="btn danger"
          disabled={busy()}
          onClick={() => setConfirmingAbort(true)}
        >
          <Icon name="close" size={14} />
          {t('workspaceGit.abortMerge')}
        </button>
      </div>

      <Show when={confirmingAbort()}>
        <ConfirmActionDialog
          title={t('workspaceGit.abortMerge')}
          message={t('workspaceGit.abortConfirm')}
          confirmText={t('common.confirm')}
          onConfirm={() => void abortMerge()}
          onClose={() => setConfirmingAbort(false)}
        />
      </Show>
    </div>
  );
}

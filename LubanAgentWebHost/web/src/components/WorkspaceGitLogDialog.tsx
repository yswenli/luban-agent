import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { formatAbsoluteTime } from '../lib/format';
import {
  listGitCommitFiles,
  listRepoGitLog,
  type GitCommitEntry,
  type GitCommitFile,
} from '../lib/gitPanel';
import { ErrorBlock } from './LoadingMask';
import { Modal } from './Dialog';
import { Icon } from './Icons';
import { WorkspaceGitDiff } from './WorkspaceGitDiff';

/** 每页条数：下拉到底再请求下一批，禁止一次性全量拉取。 */
const PAGE_SIZE = 30;
/** 行高（px）：图谱叠加 SVG 与 HTML 行共用同一行高，保证圆点/走线逐行对齐。 */
const ROW_H = 46;
const COL_GAP = 18;
const NODE_R = 5;
const GRAPH_PAD_X = 6;

export interface WorkspaceGitLogDialogProps {
  workspaceId: string;
  /** 仓库相对工作区根的路径。 */
  repo: string;
  onClose: () => void;
}

interface GraphEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface GraphModel {
  col: Map<string, number>;
  width: number;
  edges: GraphEdge[];
}

/** 为每条提交分配图谱列：第一父沿用其列，合并提交的第二父另起一列。 */
function buildGraph(commits: GitCommitEntry[]): GraphModel {
  const col = new Map<string, number>();
  const index = new Map<string, number>();
  commits.forEach((commit, i) => index.set(commit.hash, i));
  let max = -1;
  // 列表为新→旧，先倒序按旧→新处理：父提交先占列，子提交才能沿用父列，避免每条未知父提交都另起一列把图谱撑宽。
  const ordered = [...commits].reverse();
  for (const commit of ordered) {
    const parentCols = commit.parents
      .map((parent) => col.get(parent))
      .filter((value): value is number => value !== undefined);
    col.set(commit.hash, parentCols[0] ?? ++max);
  }
  const width = (max + 1) * COL_GAP + GRAPH_PAD_X * 2;
  const x = (hash: string) => GRAPH_PAD_X + (col.get(hash) ?? 0) * COL_GAP;
  const edges: GraphEdge[] = [];

  const pushEdge = (edge: GraphEdge): void => {
    if (edge.x1 === edge.x2 && edge.y1 === edge.y2) return;
    edges.push(edge);
  };

  commits.forEach((commit, i) => {
    const yi = i * ROW_H + ROW_H / 2;
    const xi = x(commit.hash);
    commit.parents.forEach((parent, k) => {
      const j = index.get(parent);
      // 父提交不在当前已加载窗口内：走线止于本行，待下一批加载后再补全。
      if (j === undefined) return;
      const yj = j * ROW_H + ROW_H / 2;
      const xj = x(parent);
      if (k === 0) {
        // 主父：竖脊跨提交行相连；父在异列时底部以横线折到父列。
        pushEdge({ x1: xi, y1: yi, x2: xi, y2: yj });
        if (xi !== xj) pushEdge({ x1: xi, y1: yj, x2: xj, y2: yj });
      } else {
        // 次父（合并）：本行水平汇入父列，再沿父列向下延伸到父提交。
        pushEdge({ x1: xi, y1: yi, x2: xj, y2: yi });
        pushEdge({ x1: xj, y1: yi, x2: xj, y2: yj });
      }
    });
  });

  return { col, width, edges };
}

/** 失败原因文案：后端错误的 message 更具体，其余异常退回自身 message。 */
function failureText(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return cause instanceof Error ? cause.message : String(cause);
}

/** 上溯到首个可滚动容器作为观察根：左栏被长内容撑高时自身不滚动，需落到外层真实滚动盒。 */
function scrollRootOf(el: HTMLElement | null): HTMLElement | null {
  let cur = el;
  while (cur) {
    if (cur.scrollHeight > cur.clientHeight + 2) return cur;
    cur = cur.parentElement;
  }
  return null;
}

/** 状态码 → 文案：A 添加 / M 修改 / D 删除 / R·C 重命名或复制。 */
function statusLabel(status: string): string {
  switch (status) {
    case 'A':
      return t('workspaceGit.statusA');
    case 'M':
      return t('workspaceGit.statusM');
    case 'D':
      return t('workspaceGit.statusD');
    case 'R':
    case 'C':
      return t('workspaceGit.statusR');
    default:
      return status;
  }
}

/**
 * 仓库提交历史图谱弹窗：左栏提交列表（分页无限滚动，每页 30 条），
 * 右栏选中提交的文件变更清单，点击文件进入该提交的 diff 视图。
 */
export function WorkspaceGitLogDialog(props: WorkspaceGitLogDialogProps): JSX.Element {
  const [commits, setCommits] = createSignal<GitCommitEntry[]>([]);
  const [total, setTotal] = createSignal(0);
  const [loading, setLoading] = createSignal(true);
  const [loadingMore, setLoadingMore] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const [selectedHash, setSelectedHash] = createSignal<string | null>(null);
  const [files, setFiles] = createSignal<GitCommitFile[] | null>(null);
  const [filesLoading, setFilesLoading] = createSignal(false);
  const [filesError, setFilesError] = createSignal<string | null>(null);
  const [selectedFile, setSelectedFile] = createSignal<string | null>(null);

  /** 还有没有下一批：末页返回不足 30 条或已达总数即到底。 */
  const [hasMore, setHasMore] = createSignal(true);

  // 代际序号：列表 / 文件清单各自独立，换提交 / 卸载后迟到的旧响应直接丢弃
  let listGeneration = 0;
  let filesGeneration = 0;
  onCleanup(() => {
    listGeneration += 1;
    filesGeneration += 1;
  });

  const graph = createMemo(() => buildGraph(commits()));
  const reachedEnd = () => !hasMore();
  const selectedCommit = () => commits().find((commit) => commit.hash === selectedHash()) ?? null;

  async function loadFirst(): Promise<void> {
    const token = ++listGeneration;
    setLoading(true);
    setError(null);
    try {
      const page = await listRepoGitLog(props.workspaceId, props.repo, 0, PAGE_SIZE);
      if (token !== listGeneration) return;
      setCommits(page.commits);
      setTotal(page.total);
      setHasMore(page.commits.length === PAGE_SIZE && page.commits.length < page.total);
    } catch (cause) {
      if (token !== listGeneration) return;
      setError(failureText(cause));
    } finally {
      if (token === listGeneration) {
        setLoading(false);
        // 加载态期间观察器回调被拦截；结束后重新观察，让仍在视口内的哨兵触发下一批
        observer?.disconnect();
        if (sentinel) observer?.observe(sentinel);
      }
    }
  }

  async function loadMore(): Promise<void> {
    if (loading() || loadingMore() || !hasMore() || error()) return;
    const token = ++listGeneration;
    setLoadingMore(true);
    setError(null);
    try {
      const page = await listRepoGitLog(props.workspaceId, props.repo, commits().length, PAGE_SIZE);
      if (token !== listGeneration) return;
      const next = [...commits(), ...page.commits];
      setCommits(next);
      setTotal(page.total);
      setHasMore(page.commits.length === PAGE_SIZE && next.length < page.total);
    } catch (cause) {
      if (token !== listGeneration) return;
      setError(failureText(cause));
    } finally {
      if (token === listGeneration) setLoadingMore(false);
    }
  }

  async function loadFiles(hash: string): Promise<void> {
    const token = ++filesGeneration;
    setFilesLoading(true);
    setFilesError(null);
    setFiles(null);
    try {
      const list = await listGitCommitFiles(props.workspaceId, props.repo, hash);
      if (token !== filesGeneration) return;
      setFiles(list);
    } catch (cause) {
      if (token !== filesGeneration) return;
      setFilesError(failureText(cause));
    } finally {
      if (token === filesGeneration) setFilesLoading(false);
    }
  }

  function selectCommit(hash: string): void {
    if (selectedHash() === hash) return;
    setSelectedHash(hash);
  }

  // 选中提交变化：拉取该提交的文件清单，并回到文件列表视图
  createEffect(
    on(
      () => selectedHash(),
      (hash) => {
        setSelectedFile(null);
        if (hash) void loadFiles(hash);
      },
    ),
  );

  // 无限滚动：哨兵进入可视区即加载下一批 30 条
  let observer: IntersectionObserver | null = null;
  let sentinel: HTMLDivElement | null = null;
  let listRef: HTMLDivElement | null = null;

  onMount(() => {
  void loadFirst();
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { root: scrollRootOf(listRef), rootMargin: '160px 0px' },
    );
    if (sentinel) observer.observe(sentinel);
  });

  onCleanup(() => observer?.disconnect());

  return (
    <Modal
      title={t('workspaceGit.historyTitle')}
      subtitle={props.repo}
      wide
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <div class="ws-git-log-dialog">
        <div class="ws-git-log-left" ref={(el) => { listRef = el; }}>
          <div class="ws-git-log-summary">
            <Show when={total() > 0}>{t('workspaceGit.logTotal', { total: total() })}</Show>
          </div>
          <Show when={error()}>
            {(message) => (
              <ErrorBlock
                when
                message={t('workspaceGit.logRepoFailed', { message: message() })}
                onRetry={() => void (commits().length > 0 ? loadMore() : loadFirst())}
                variant="press"
              />
            )}
          </Show>

          <Show when={loading()}>
            <div class="ws-git-note">{t('workspaceGit.loading')}</div>
          </Show>
          <Show when={!loading() && !error() && commits().length === 0}>
            <div class="ws-git-note">{t('workspaceGit.logRepoEmpty')}</div>
          </Show>
          <ul class="ws-git-log-list">
            <svg
              class="ws-git-log-graph-overlay"
              width={graph().width}
              height={commits().length * ROW_H}
              aria-hidden="true"
            >
              <For each={graph().edges}>
                {(edge) => (
                  <line
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke="var(--text-faint)"
                    stroke-width="1"
                  />
                )}
              </For>
              <For each={commits()}>
                {(commit, i) => (
                  <circle
                    cx={GRAPH_PAD_X + (graph().col.get(commit.hash) ?? 0) * COL_GAP}
                    cy={i() * ROW_H + ROW_H / 2}
                    r={NODE_R}
                    class="ws-git-log-dot"
                  />
                )}
              </For>
            </svg>
            <For each={commits()}>
              {(commit) => (
                <li
                  class="ws-git-log-row"
                  classList={{ active: selectedHash() === commit.hash }}
                  style={{ 'grid-template-columns': `${graph().width}px minmax(0, 1fr)` }}
                  onClick={() => selectCommit(commit.hash)}
                >
                  <span class="ws-git-log-graph-spacer" />
                  <div class="ws-git-log-main">
                    <div class="ws-git-log-head">
                      <span class="ws-git-log-hash" title={commit.hash}>
                        {commit.shortHash}
                      </span>
                      <span class="ws-git-log-subject" title={commit.subject}>
                        {commit.subject}
                      </span>
                    </div>
                    <div class="ws-git-log-meta">
                      <span>
                        {commit.author} · {formatAbsoluteTime(commit.date)}
                      </span>
                      <For each={commit.refs}>
                        {(ref) => (
                          <span class="ws-git-log-ref" title={ref}>
                            {ref}
                          </span>
                        )}
                      </For>
                    </div>
                  </div>
                </li>
              )}
            </For>
          </ul>
          <div
            ref={(el) => { sentinel = el; }}
            class="ws-git-log-sentinel"
            aria-hidden="true"
          />
          <Show when={loadingMore()}>
            <div class="ws-git-note">{t('workspaceGit.logLoadingMore')}</div>
          </Show>
          <Show when={!loadingMore() && reachedEnd() && commits().length > 0}>
            <div class="ws-git-note">{t('workspaceGit.logAllLoaded')}</div>
          </Show>
        </div>

        <div class="ws-git-log-right">
          <Show when={selectedCommit()} fallback={<div class="ws-git-empty">{t('workspaceGit.logSelectHint')}</div>}>
            {(current) => (
              <Show
                when={selectedFile()}
                fallback={
                  <div class="ws-git-log-detail">
                    <div class="ws-git-log-detail-head">
                      <span class="ws-git-log-hash" title={current().hash}>
                        {current().shortHash}
                      </span>
                      <span class="ws-git-log-subject" title={current().subject}>
                        {current().subject}
                      </span>
                    </div>
                    <div class="ws-git-log-meta">
                      {current().author} · {formatAbsoluteTime(current().date)}
                    </div>
                    <ErrorBlock
                      when={!!filesError()}
                      message={t('workspaceGit.logFilesFailed', { message: filesError() ?? '' })}
                      onRetry={() => {
                        const hash = selectedHash();
                        if (hash) void loadFiles(hash);
                      }}
                      variant="press"
                    />
                    <Show when={filesLoading()}>
                      <div class="ws-git-note">{t('workspaceGit.loading')}</div>
                    </Show>
                    <Show when={files()}>
                      {(list) => (
                        <Show
                          when={list().length > 0}
                          fallback={<div class="ws-git-note">{t('workspaceGit.logFilesEmpty')}</div>}
                        >
                          <table class="ws-git-log-files">
                            <thead>
                              <tr>
                                <th>{t('workspaceGit.logColPath')}</th>
                                <th>{t('workspaceGit.logColExt')}</th>
                                <th>{t('workspaceGit.logColStatus')}</th>
                                <th class="num">{t('workspaceGit.logColAdded')}</th>
                                <th class="num">{t('workspaceGit.logColRemoved')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              <For each={list()}>
                                {(file) => (
                                  <tr onClick={() => setSelectedFile(file.path)} title={t('workspaceGit.logViewDiff')}>
                                    <td class="ws-git-log-file-path" title={file.path}>
                                      {file.path}
                                    </td>
                                    <td class="ws-git-log-file-ext">{file.ext || '—'}</td>
                                    <td>
                                      <span class="ws-git-log-status" data-status={file.status}>
                                        {statusLabel(file.status)}
                                      </span>
                                    </td>
                                    <td class="num is-add">+{file.added}</td>
                                    <td class="num is-del">−{file.removed}</td>
                                  </tr>
                                )}
                              </For>
                            </tbody>
                          </table>
                        </Show>
                      )}
                    </Show>
                  </div>
                }
              >
                {(path) => (
                  <div class="ws-git-log-diff">
                    <button class="btn ghost ws-git-log-back" onClick={() => setSelectedFile(null)}>
                      <Icon name="arrow-left" size={12} />
                      {t('workspaceGit.logBack')}
                    </button>
                    <WorkspaceGitDiff
                      workspaceId={props.workspaceId}
                      repo={props.repo}
                      path={path()}
                      staged={false}
                      base={`commit:${current().hash}`}
                    />
                  </div>
                )}
              </Show>
            )}
          </Show>
        </div>
      </div>
    </Modal>
  );
}

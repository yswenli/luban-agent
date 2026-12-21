import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';

import { ConfirmActionDialog } from '../components/Dialog';
import { Icon } from '../components/Icons';
import { LoadingMask } from '../components/LoadingMask';
import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { copyText } from '../lib/copyText';
import { formatAbsoluteTime, formatBytes, formatNumber } from '../lib/format';
import {
  cleanupLogs,
  deleteLog,
  listLogs,
  logDownloadUrl,
  readLogChunk,
  type LogFile,
  type LogGroup,
  type LogList,
  type LogSource,
} from '../lib/logs';
import { showToast } from '../stores/app';

interface LogRow {
  line: number | null;
  raw: string;
  time: string;
  text: string;
  service: string;
}

const GROUPS: { id: LogGroup; labelKey: 'logs.groupActive' | 'logs.groupArchive' | 'logs.groupAudit' }[] = [
  { id: 'active', labelKey: 'logs.groupActive' },
  { id: 'archive', labelKey: 'logs.groupArchive' },
  { id: 'audit', labelKey: 'logs.groupAudit' },
];

const CLEANUP_DAYS = 30;
const CLEANUP_CUTOFF_MS = CLEANUP_DAYS * 24 * 60 * 60 * 1000;

/**
 * 日志管理页（仅内置管理员）。
 *
 * 页面本身只负责展示与交互：目录解析、文件名白名单、分段读取与删除权限都在服务端。
 * 阅读器只持有已加载窗口的行，不把整个文件读进浏览器。
 */
export function LogsPage() {
  const [listing, setListing] = createSignal<LogList | null>(null);
  const [selected, setSelected] = createSignal<{ source: LogSource; name: string } | null>(null);
  const [rows, setRows] = createSignal<LogRow[]>([]);
  const [nextOffset, setNextOffset] = createSignal(0);
  const [totalBytes, setTotalBytes] = createSignal(0);
  const [loadedBytes, setLoadedBytes] = createSignal(0);
  const [eof, setEof] = createSignal(true);
  const [tailMode, setTailMode] = createSignal(false);
  const [truncated, setTruncated] = createSignal(false);
  const [chunkLoading, setChunkLoading] = createSignal(false);
  const [search, setSearch] = createSignal('');
  const [wrap, setWrap] = createSignal(false);
  const [follow, setFollow] = createSignal(false);
  const [jump, setJump] = createSignal('');
  const [detailRaw, setDetailRaw] = createSignal<string | null>(null);
  const [fileFilter, setFileFilter] = createSignal('');
  const [autoRefresh, setAutoRefresh] = createSignal(true);
  const [forbidden, setForbidden] = createSignal(false);
  const [listError, setListError] = createSignal<string | null>(null);
  const [listBusy, setListBusy] = createSignal(true);
  const [chunkError, setChunkError] = createSignal<string | null>(null);
  const [deleteTarget, setDeleteTarget] = createSignal<LogFile | null>(null);
  const [cleanupOpen, setCleanupOpen] = createSignal(false);

  let requestSeq = 0;
  let scrollEl: HTMLDivElement | undefined;

  const files = () => listing()?.files ?? [];
  const currentFile = createMemo(() => {
    const target = selected();
    if (!target) return null;
    return files().find((file) => file.source === target.source && file.name === target.name) ?? null;
  });

  const visibleFiles = createMemo(() => {
    const keyword = fileFilter().trim().toLowerCase();
    if (!keyword) return files();
    return files().filter((file) => file.name.toLowerCase().includes(keyword));
  });

  const visibleRows = createMemo(() => {
    const keyword = search().trim().toLowerCase();
    if (!keyword) return rows();
    return rows().filter((row) => (row.text + ' ' + row.service + ' ' + row.raw).toLowerCase().includes(keyword));
  });

  const progress = () => (totalBytes() > 0 ? Math.min(100, (loadedBytes() / totalBytes()) * 100) : 0);
  const cleanupCandidates = createMemo(() =>
    files().filter(
      (file) =>
        file.source === 'log'
        && file.group === 'archive'
        && new Date(file.modifiedUtc).getTime() < Date.now() - CLEANUP_CUTOFF_MS,
    ),
  );
  const cleanupBytes = createMemo(() => cleanupCandidates().reduce((sum, file) => sum + file.size, 0));

  async function loadList(): Promise<void> {
    setListBusy(true);
    try {
      const data = await listLogs();
      setListing(data);
      setListError(null);
      setForbidden(false);

      const target = selected();
      const stillThere = target
        ? data.files.find((file) => file.source === target.source && file.name === target.name)
        : undefined;
      if (stillThere) {
        if (stillThere.size < loadedBytes()) {
          // 同名基础文件被滚动/重建后重新出现：旧内容已不属于当前文件。
          selectFile(stillThere);
          return;
        }
        setTotalBytes(stillThere.size);
        if (stillThere.size > loadedBytes()) setEof(false);
        return;
      }

      const next = data.files.find((file) => file.active) ?? data.files[0] ?? null;
      if (next) {
        selectFile(next);
      } else {
        ++requestSeq;
        setSelected(null);
        setRows([]);
        setTotalBytes(0);
        setLoadedBytes(0);
        setNextOffset(0);
        setEof(true);
        setFollow(false);
        setTailMode(false);
        setTruncated(false);
      }
    } catch (error) {
      const cause = error as ApiError;
      if (cause.code === 403) {
        setForbidden(true);
        return;
      }
      setListError(cause.message);
    } finally {
      setListBusy(false);
    }
  }

  function selectFile(file: LogFile): void {
    ++requestSeq;
    setSelected({ source: file.source, name: file.name });
    setRows([]);
    setSearch('');
    setDetailRaw(null);
    setFollow(false);
    setTailMode(false);
    setTruncated(false);
    setChunkError(null);
    setNextOffset(0);
    setLoadedBytes(0);
    setTotalBytes(file.size);
    setEof(true);
    void loadChunk({ offset: 0 });
  }

  async function loadChunk(options: { offset?: number; tail?: boolean; line?: number }): Promise<void> {
    const target = selected();
    if (!target) return;

    const sequence = ++requestSeq;
    const append = !options.tail && options.line === undefined && (options.offset ?? 0) > 0;
    const stick = isNearBottom();
    setChunkLoading(true);
    setChunkError(null);

    try {
      const chunk = await readLogChunk({
        source: target.source,
        name: target.name,
        offset: options.offset,
        tail: options.tail,
        line: options.line,
      });
      if (sequence !== requestSeq) return;

      const last = rows().length ? rows()[rows().length - 1] : null;
      const hasStartLine = chunk.startLine != null;
      const firstLine = hasStartLine ? chunk.startLine! : append ? last?.line ?? null : null;
      const lineOffset = hasStartLine ? 0 : append && last?.line != null ? 1 : 0;
      const parsed = chunk.lines.map((raw, index) => ({
        ...parseLogLine(raw),
        line: firstLine === null ? null : firstLine + lineOffset + index,
      }));

      setRows(append ? [...rows(), ...parsed] : parsed);
      setNextOffset(chunk.nextOffset);
      setTotalBytes(chunk.totalBytes);
      setLoadedBytes(chunk.nextOffset);
      setEof(chunk.eof);
      setTailMode(options.tail === true);
      setTruncated(chunk.truncatedLine);
      setDetailRaw(null);

      if (options.line !== undefined && chunk.startLine) {
        showToast(t('logs.located', { line: formatNumber(chunk.startLine) }), 'info');
      }

      // 首段回到顶部；跟随/跳到末尾时贴底；用户已向上翻时不强行拉回。
      window.requestAnimationFrame(() => {
        if (sequence !== requestSeq || !scrollEl) return;
        if (options.tail) {
          if (!follow() || stick) scrollEl.scrollTop = scrollEl.scrollHeight;
        } else if (!append) {
          scrollEl.scrollTop = 0;
        } else if (follow()) {
          scrollEl.scrollTop = scrollEl.scrollHeight;
        }
      });
    } catch (error) {
      if (sequence !== requestSeq) return;
      const cause = error as ApiError;
      if (cause.code === 403) {
        setForbidden(true);
        return;
      }
      setChunkError(cause.message);
      setFollow(false);
      showToast(cause.message, 'error');
    } finally {
      if (sequence === requestSeq) setChunkLoading(false);
    }
  }

  function isNearBottom(): boolean {
    if (!scrollEl) return true;
    return scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight < 40;
  }

  function toggleFollow(): void {
    const next = !follow();
    setFollow(next);
    if (next) void loadChunk({ tail: true });
  }

  function jumpToLine(): void {
    const value = Number(jump().trim());
    if (!Number.isInteger(value) || value < 1) {
      showToast(t('logs.invalidLine'), 'error');
      return;
    }

    setFollow(false);
    void loadChunk({ line: value });
  }

  function download(file: LogFile | null): void {
    if (!file) return;
    window.open(logDownloadUrl(file.source, file.name), '_blank', 'noopener');
  }

  async function confirmDelete(): Promise<void> {
    const target = deleteTarget();
    if (!target) return;
    setDeleteTarget(null);
    try {
      await deleteLog(target.source, target.name);
      showToast(t('logs.deleted', { name: target.name }), 'success');
      await loadList();
    } catch (error) {
      showToast((error as ApiError).message, 'error');
    }
  }

  async function confirmCleanup(): Promise<void> {
    setCleanupOpen(false);
    try {
      const result = await cleanupLogs(CLEANUP_DAYS);
      showToast(t('logs.cleanupDone', { count: result.deleted, size: formatBytes(result.bytes) }), 'success');
      if (result.failed > 0) showToast(t('logs.cleanupFailed', { count: result.failed }), 'error');
      await loadList();
    } catch (error) {
      showToast((error as ApiError).message, 'error');
    }
  }

  function focusErrors(): void {
    const errorFiles = files().filter((file) => file.kind === 'error');
    const target = errorFiles.find((file) => file.active) ?? errorFiles[0];
    if (!target) {
      showToast(t('logs.noFiles'), 'info');
      return;
    }
    selectFile(target);
  }

  onMount(() => {
    void loadList();
    const timer = window.setInterval(() => {
      if (autoRefresh() && !forbidden() && document.visibilityState === 'visible') void loadList();
    }, 10_000);
    onCleanup(() => window.clearInterval(timer));
  });

  // 跟随末尾只在开启时轮询；换文件会关闭 follow，effect 随之清理定时器。
  createEffect(() => {
    if (!follow()) return;
    const timer = window.setInterval(() => {
      if (!forbidden() && document.visibilityState === 'visible') void loadChunk({ tail: true });
    }, 5_000);
    onCleanup(() => window.clearInterval(timer));
  });

  return (
    <div class="logs-page">
      <Show
        when={!forbidden()}
        fallback={
          <div class="logs-blocked">
            <Icon name="shield" size={28} />
            <div class="logs-blocked-title">{t('logs.adminOnly')}</div>
          </div>
        }
      >
        <div class="logs-head">
          <div class="logs-title-row">
            <h1>{t('logs.title')}</h1>
            <span class="logs-badge">
              <Icon name="shield" size={12} />
              {t('logs.adminOnly')}
            </span>
            <div class="spacer" />
            <button class="btn ghost" onClick={() => void loadList()}>
              <Icon name="refresh" size={14} />
              {t('common.refresh')}
            </button>
            <button class="btn ghost" onClick={() => (cleanupCandidates().length ? setCleanupOpen(true) : showToast(t('logs.cleanupEmpty'), 'info'))}>
              <Icon name="trash" size={14} />
              {t('logs.cleanup')}
            </button>
          </div>
          <div class="logs-path-row">
            <span class="logs-path-chip" title={listing()?.directory ?? ''}>
              <Icon name="folder" size={14} />
              <span class="logs-path-label">{t('logs.pathLabel')}</span>
              <b>{listing()?.directory ?? '—'}</b>
            </span>
            <button class="logs-link" onClick={() => void copyText(listing()?.directory ?? '')}>
              <Icon name="copy" size={13} />
              {t('logs.copyPath')}
            </button>
          </div>
        </div>

        <div class="logs-stats">
          <div class="logs-stat">
            <div class="logs-stat-key">{t('logs.total')}</div>
            <div class="logs-stat-value">{formatBytes(listing()?.stats.totalBytes ?? 0)}</div>
            <div class="logs-stat-sub">
              {t('logs.filesCount', { count: listing()?.stats.fileCount ?? 0 })}
              <Show when={listing()?.stats.diskFreeBytes != null}>
                {' · '}
                {t('logs.diskFree', { size: formatBytes(listing()?.stats.diskFreeBytes) })}
              </Show>
            </div>
          </div>
          <div class="logs-stat">
            <div class="logs-stat-key">{t('logs.today')}</div>
            <div class="logs-stat-value">{formatBytes(listing()?.stats.activeBytes ?? 0)}</div>
            <div class="logs-stat-sub">{t('logs.activeFiles', { count: listing()?.stats.activeFiles ?? 0 })}</div>
          </div>
          <div
            class="logs-stat is-action"
            role="button"
            tabIndex={0}
            onClick={focusErrors}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                focusErrors();
              }
            }}
          >
            <div class="logs-stat-key">{t('logs.errors')}</div>
            <div class="logs-stat-value logs-stat-error">{formatNumber(listing()?.stats.errors24h ?? 0)}</div>
            <div class="logs-stat-sub">
              <Show when={listing()?.stats.errorsLowerBound}>
                {t('logs.errorsApprox', { count: formatNumber(listing()?.stats.errors24h ?? 0) })}
              </Show>
            </div>
          </div>
          <div class="logs-stat">
            <div class="logs-stat-key">{t('logs.earliest')}</div>
            <div class="logs-stat-value is-small">
              {listing()?.stats.earliestUtc ? formatAbsoluteTime(listing()?.stats.earliestUtc) : '—'}
            </div>
            <div class="logs-stat-sub" />
          </div>
        </div>

        <Show when={listError()}>
          <div class="logs-notice">
            <Icon name="alert" size={16} />
            <span>{listError()}</span>
            <button class="btn sm ghost" onClick={() => void loadList()}>{t('common.retry')}</button>
          </div>
        </Show>

        <div class="logs-workbench has-loading-mask" classList={{ 'is-first-load': !listing() }}>
          <Show when={listBusy() && !listing()}>
            <LoadingMask when />
          </Show>
          <aside class="logs-files">
            <div class="logs-file-toolbar">
              <label class="logs-search">
                <Icon name="search" size={14} />
                <input
                  type="search"
                  placeholder={t('logs.searchFiles')}
                  value={fileFilter()}
                  onInput={(event) => setFileFilter(event.currentTarget.value)}
                />
              </label>
              <label class="logs-auto" title={t('logs.autoRefresh')}>
                <input
                  type="checkbox"
                  aria-label={t('logs.autoRefresh')}
                  checked={autoRefresh()}
                  onChange={(event) => setAutoRefresh(event.currentTarget.checked)}
                />
              </label>
            </div>
            <div class="logs-file-list">
              <For each={GROUPS}>
                {(group) => (
                  <Show when={visibleFiles().some((file) => file.group === group.id)}>
                    <div class="logs-group-label">
                      {t(group.labelKey)}
                      <span>{visibleFiles().filter((file) => file.group === group.id).length}</span>
                    </div>
                    <For each={visibleFiles().filter((file) => file.group === group.id)}>
                      {(file) => (
                        <div
                          class="logs-file"
                          classList={{
                            active: selected()?.source === file.source && selected()?.name === file.name,
                          }}
                          role="button"
                          tabIndex={0}
                          onClick={() => selectFile(file)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              selectFile(file);
                            }
                          }}
                        >
                          <span class="logs-file-glyph">
                            <Icon name="file" size={14} />
                          </span>
                          <span class="logs-file-main">
                            <span class="logs-file-name">{file.name}</span>
                            <span class="logs-file-meta">
                              <span class="logs-kind" data-kind={file.kind}>
                                {file.kind.toUpperCase()}
                              </span>
                              <span>{formatAbsoluteTime(file.modifiedUtc)}</span>
                            </span>
                          </span>
                          <span class="logs-file-side">
                            <span class="logs-file-size">{formatBytes(file.size)}</span>
                            <Show
                              when={file.active}
                              fallback={
                                <span class="logs-file-actions">
                                  <button
                                    class="logs-mini"
                                    title={t('common.download')}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      download(file);
                                    }}
                                  >
                                    <Icon name="download" size={13} />
                                  </button>
                                  <Show when={file.group === 'archive'}>
                                    <button
                                      class="logs-mini is-danger"
                                      title={t('common.delete')}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setDeleteTarget(file);
                                      }}
                                    >
                                      <Icon name="trash" size={13} />
                                    </button>
                                  </Show>
                                </span>
                              }
                            >
                              <span class="logs-live-dot" title={t('logs.live')} />
                            </Show>
                          </span>
                        </div>
                      )}
                    </For>
                  </Show>
                )}
              </For>
              <Show when={files().length === 0}>
                <div class="logs-file-empty">{t('logs.noFiles')}</div>
              </Show>
            </div>
            <div class="logs-file-foot">
              <span>{t('logs.autoRefresh')}</span>
              <span>{autoRefresh() ? '10s' : '—'}</span>
            </div>
          </aside>

          <section class="logs-viewer">
            <div class="logs-viewer-head">
              <div class="logs-viewer-title">
                <Icon name="file" size={15} />
                <span class="logs-viewer-name">{currentFile()?.name ?? '—'}</span>
                <Show when={currentFile()}>
                  {(file) => (
                    <span class="logs-viewer-meta">
                      {formatBytes(file().size)} · {formatAbsoluteTime(file().modifiedUtc)}
                    </span>
                  )}
                </Show>
                <div class="spacer" />
                <button class="btn sm ghost" disabled={!currentFile()} onClick={() => download(currentFile())}>
                  <Icon name="download" size={14} />
                  {t('common.download')}
                </button>
                <Show when={currentFile()?.group === 'archive'}>
                  <button class="btn sm ghost is-danger" onClick={() => setDeleteTarget(currentFile())}>
                    <Icon name="trash" size={14} />
                    {t('common.delete')}
                  </button>
                </Show>
              </div>
              <div class="logs-tools">
                <label class="logs-search is-wide">
                  <Icon name="search" size={14} />
                  <input
                    type="search"
                    placeholder={t('logs.searchInChunk')}
                    value={search()}
                    onInput={(event) => setSearch(event.currentTarget.value)}
                  />
                </label>
                <button class="logs-chip" classList={{ on: follow() }} onClick={toggleFollow}>
                  <Icon name={follow() ? 'pause' : 'play'} size={13} />
                  {follow() ? t('logs.pause') : t('logs.follow')}
                </button>
                <button class="logs-chip" classList={{ on: wrap() }} onClick={() => setWrap(!wrap())}>
                  <Icon name="wrap" size={13} />
                  {t('logs.wrap')}
                </button>
              </div>
            </div>

            <Show when={chunkError()}>
              <div class="logs-notice is-inside">
                <Icon name="alert" size={15} />
                <span>{chunkError()}</span>
                <div class="spacer" />
                <button
                  class="btn sm ghost"
                  onClick={() => void loadChunk({ offset: nextOffset(), tail: tailMode() })}
                >
                  {t('common.retry')}
                </button>
              </div>
            </Show>

            <div
              class="logs-scroll has-loading-mask"
              classList={{ wrap: wrap(), 'is-first-load': chunkLoading() && visibleRows().length === 0 }}
              ref={(element) => (scrollEl = element)}
            >
              <Show
                when={visibleRows().length > 0}
                fallback={<div class="logs-empty">{currentFile() ? t('logs.emptyChunk') : t('logs.noFiles')}</div>}
              >
                <For each={visibleRows()}>
                  {(row) => (
                    <>
                      <div
                        class="logs-line"
                        classList={{ 'is-error': currentFile()?.kind === 'error', 'is-warn': currentFile()?.kind === 'warn' }}
                        onClick={() => setDetailRaw(detailRaw() === row.raw ? null : row.raw)}
                      >
                        <span class="logs-line-no">{row.line === null ? '–' : formatNumber(row.line)}</span>
                        <span class="logs-line-time">{row.time || '—'}</span>
                        <span class="logs-line-msg">
                          <Show when={row.service}>
                            <span class="logs-line-service">[{row.service}]</span>
                          </Show>
                          <Highlight text={row.text} query={search()} />
                        </span>
                      </div>
                      <Show when={detailRaw() === row.raw}>
                        <pre class="logs-raw">{row.raw}</pre>
                      </Show>
                    </>
                  )}
                </For>
              </Show>
              <Show when={truncated()}>
                <div class="logs-truncated">{t('logs.truncatedLine')}</div>
              </Show>
              <LoadingMask when={chunkLoading()} tone={visibleRows().length > 0 ? 'refresh' : 'page'} />
            </div>

            <div class="logs-loadbar">
              <span class="logs-load-info">
                {t('logs.loaded', {
                  lines: formatNumber(rows().length),
                  size: formatBytes(loadedBytes()),
                  total: formatBytes(totalBytes()),
                })}
              </span>
              <div class="logs-progress">
                <i style={{ width: `${progress()}%` }} />
              </div>
              <div class="logs-jump">
                <span>{t('logs.jumpToLine')}</span>
                <input
                  class="text-input"
                  inputMode="numeric"
                  placeholder={t('logs.linePlaceholder')}
                  value={jump()}
                  onInput={(event) => setJump(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.isComposing) jumpToLine();
                  }}
                />
                <button class="btn sm" onClick={jumpToLine}>{t('logs.locate')}</button>
              </div>
              <button
                class="btn sm"
                disabled={chunkLoading() || eof() || tailMode() || !currentFile()}
                onClick={() => void loadChunk({ offset: nextOffset() })}
              >
                <Icon name="chevron-down" size={14} />
                {t('logs.nextChunk')}
              </button>
              <button class="btn sm" disabled={chunkLoading() || !currentFile()} onClick={() => { setFollow(false); void loadChunk({ tail: true }); }}>
                {t('logs.jumpEnd')}
              </button>
            </div>
          </section>
          <LoadingMask when={listBusy() && !!listing()} tone="refresh" />
        </div>
      </Show>

      <Show when={deleteTarget()}>
        {(file) => (
          <ConfirmActionDialog
            title={t('logs.deleteTitle')}
            message={t('logs.deleteBody', { name: file().name })}
            confirmText={t('common.confirmDelete')}
            onConfirm={() => void confirmDelete()}
            onClose={() => setDeleteTarget(null)}
          />
        )}
      </Show>

      <Show when={cleanupOpen()}>
        <ConfirmActionDialog
          title={t('logs.cleanup')}
          message={t('logs.cleanupBody', {
            count: cleanupCandidates().length,
            size: formatBytes(cleanupBytes()),
          })}
          onConfirm={() => void confirmCleanup()}
          onClose={() => setCleanupOpen(false)}
        />
      </Show>
    </div>
  );
}

function parseLogLine(raw: string): Omit<LogRow, 'line'> {
  const clean = raw.replace(/^\uFEFF/, '');
  try {
    const value = JSON.parse(clean) as Record<string, unknown>;
    const time = timeOf(value.created) || timeOf(value.ts);
    const service = typeof value.serviceName === 'string' ? value.serviceName.trim() : '';
    const text = summaryOf(value) || clean;
    return { raw: clean, time, text, service };
  } catch {
    return { raw: clean, time: '', text: clean, service: '' };
  }
}

/** 从 `created`（无时区）或 `ts`（带时区）的原文里取 HH:mm:ss.SSS，不经过 Date 转换。 */
function timeOf(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = value.match(/(?:T| )(\d{2}:\d{2}:\d{2}(?:\.\d+)?)/);
  return match ? match[1].slice(0, 12) : '';
}

function summaryOf(value: Record<string, unknown>): string {
  if (typeof value.description === 'string' && value.description.trim()) {
    return value.description.trim();
  }

  const api = [
    textOf(value.requestMethod),
    textOf(value.url),
    value.statusCode === undefined || value.statusCode === null ? '' : `→ ${String(value.statusCode)}`,
    value.cost === undefined || value.cost === null ? '' : `(${String(value.cost)}ms)`,
  ].filter(Boolean);
  if (api.length) return api.join(' ');

  const audit = [
    textOf(value.model),
    textOf(value.purpose),
    value.input === undefined || value.input === null ? '' : `in ${String(value.input)}`,
    value.output === undefined || value.output === null ? '' : `out ${String(value.output)}`,
    value.ms === undefined || value.ms === null ? '' : `${String(value.ms)}ms`,
  ].filter(Boolean);
  return audit.join(' · ');
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function Highlight(props: { text: string; query: string }) {
  const parts = createMemo(() => {
    const query = props.query.trim();
    if (!query) return [{ text: props.text, hit: false }];

    const source = props.text;
    const lowerSource = source.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const result: { text: string; hit: boolean }[] = [];
    let from = 0;

    while (from < source.length) {
      const index = lowerSource.indexOf(lowerQuery, from);
      if (index < 0) break;
      if (index > from) result.push({ text: source.slice(from, index), hit: false });
      result.push({ text: source.slice(index, index + query.length), hit: true });
      from = index + query.length;
    }

    if (from < source.length) result.push({ text: source.slice(from), hit: false });
    return result;
  });

  return <>{parts().map((part) => (part.hit ? <mark>{part.text}</mark> : part.text))}</>;
}
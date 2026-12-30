import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';

import { ConfirmActionDialog, Modal } from './Dialog';
import { Icon } from './Icons';
import { t } from '../i18n';
import { capabilityApi } from '../lib/capability';
import type { CapabilityItem, CapabilitySaveRequest } from '../lib/types';
import { toMcpSaveRequest, uniqueName, type McpMarketItem } from '../lib/mcpMarket';
import { searchMcpMarket } from '../lib/mcpMarketApi';
import { parseMcpPaste, type McpPasteResult, type McpPasteServer } from '../lib/mcpPaste';

type Tab = 'search' | 'paste';

/** 一页 30 条：和注册表默认一致，抽屉一屏能读完，不做无限加载。 */
const PAGE_SIZE = 30;

/** 搜索框防抖：输入停顿 300ms 再查，避免每敲一个字打一次上游。 */
const SEARCH_DEBOUNCE_MS = 300;

/**
 * 从 MCP 市场导入的右侧抽屉。
 *
 * 两条路径：
 * 1. 市场搜索：走后端代理查官方 MCP Registry，分页（上一页 / 下一页）浏览或按关键词检索；
 * 2. 粘贴导入：认 `mcpServers` JSON、`claude mcp add`、`npx/uvx/docker` 命令行、单行地址。
 *
 * 两条路径都在确认前把「将写入的字段」摊开给用户看；同名默认另存为 `name-2`（保留两者），
 * 覆盖是次要的破坏性选项且要二次确认。落库统一走 `/capability/save?kind=mcp`。
 */
export function McpImportDrawer(props: {
  /** 当前可见的 MCP 条目，用于判重名与覆盖目标。 */
  existing: CapabilityItem[];
  onClose: () => void;
  /** 导入成功：调用方刷新列表并展开编辑表单。 */
  onImported: (item: CapabilityItem) => void;
}) {
  const [tab, setTab] = createSignal<Tab>('search');

  const [query, setQuery] = createSignal('');
  const [filterStdio, setFilterStdio] = createSignal(false);
  const [filterRemote, setFilterRemote] = createSignal(false);
  const [filterNoAuth, setFilterNoAuth] = createSignal(false);
  const [cursors, setCursors] = createSignal<(string | null)[]>([null]);
  const [items, setItems] = createSignal<McpMarketItem[]>([]);
  const [nextCursor, setNextCursor] = createSignal<string | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [searched, setSearched] = createSignal(false);
  const [error, setError] = createSignal('');
  const [openId, setOpenId] = createSignal('');

  const [paste, setPaste] = createSignal('');
  const [parsed, setParsed] = createSignal<McpPasteResult | null>(null);

  const [busy, setBusy] = createSignal(false);
  const [notice, setNotice] = createSignal('');
  const [pendingOverwrite, setPendingOverwrite] = createSignal<{ item: McpMarketItem; target: CapabilityItem } | null>(null);

  const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));

  /** 请求序号：只认最后一次检索的结果，避免防抖/翻页交叠时旧结果盖掉新结果。 */
  let requestSeq = 0;

  /** 打开抽屉就把焦点放进搜索框：多数人是来搜的，不是来贴的。 */
  let searchInput: HTMLInputElement | undefined;

  const load = async (cursor: string | null) => {
    const seq = ++requestSeq;
    setLoading(true);
    setError('');
    try {
      const page = await searchMcpMarket({ q: query().trim(), limit: PAGE_SIZE, cursor });
      if (seq !== requestSeq) return;
      setItems(page.items ?? []);
      setNextCursor(page.nextCursor ?? null);
      setSearched(true);
    } catch (err) {
      if (seq !== requestSeq) return;
      setItems([]);
      setNextCursor(null);
      setSearched(true);
      setError(message(err));
    } finally {
      if (seq === requestSeq) setLoading(false);
    }
  };

  onMount(() => {
    searchInput?.focus();
    void load(null);
  });

  let debounce: number | undefined;
  onCleanup(() => {
    if (debounce) window.clearTimeout(debounce);
  });

  /** 检索词变化：清游标栈回到第一页，防抖后再查。 */
  const onQueryInput = (value: string) => {
    setQuery(value);
    if (debounce) window.clearTimeout(debounce);
    debounce = window.setTimeout(() => {
      setCursors([null]);
      void load(null);
    }, SEARCH_DEBOUNCE_MS);
  };

  const resetToFirstPage = () => {
    setCursors([null]);
    void load(null);
  };

  /** 筛选只对当前页生效：注册表没有服务端过滤参数。 */
  const visible = createMemo(() => items().filter((item) => {
    if (filterStdio() && item.transport !== 'stdio') return false;
    if (filterRemote() && item.transport === 'stdio') return false;
    // 「免鉴权」= 不需要浏览器 OAuth：env / token / none 都能连上，只需补值
    if (filterNoAuth() && item.auth === 'oauth') return false;
    return true;
  }));

  const pageNumber = () => cursors().length;
  const hasPrev = () => cursors().length > 1;
  const hasNext = () => !!nextCursor() && !loading();

  const goPrev = () => {
    if (!hasPrev() || loading()) return;
    const stack = cursors().slice(0, -1);
    setCursors(stack);
    setOpenId('');
    void load(stack[stack.length - 1]);
  };

  const goNext = () => {
    const cursor = nextCursor();
    if (!cursor || loading()) return;
    setCursors([...cursors(), cursor]);
    setOpenId('');
    void load(cursor);
  };

  /** 落库名：注册表全名最后一段，去掉非法字符。 */
  const baseName = (item: McpMarketItem): string => {
    const tail = item.name.split('/').pop() ?? item.name;
    const cleaned = tail.replace(/[^A-Za-z0-9._-]/g, '-');
    return cleaned || 'mcp';
  };

  const takenNames = () => props.existing.map((item) => item.name);

  const conflictOf = (base: string): CapabilityItem | null =>
    props.existing.find((item) => item.name.trim().toLowerCase() === base.toLowerCase()) ?? null;

  /** 内置或只读条目不能覆盖（后端也会拒绝）。 */
  const canOverwrite = (target: CapabilityItem | null): boolean =>
    !!target && target.canWrite && String(target.extra.source ?? '') !== 'builtin';

  const saveRequest = (item: McpMarketItem, name: string, id = 0): CapabilitySaveRequest => {
    const body = toMcpSaveRequest(item, name) as CapabilitySaveRequest;
    body.id = id;
    return body;
  };

  const commit = async (body: CapabilitySaveRequest, done: string, close: boolean) => {
    if (busy()) return;
    setBusy(true);
    setError('');
    try {
      const saved = await capabilityApi.save('mcp', body);
      setNotice(done);
      props.onImported(saved);
      if (close) props.onClose();
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  /** 导入市场条目：同名一律另存（保留两者），覆盖走单独的二次确认入口。 */
  const importItem = async (item: McpMarketItem) => {
    const name = uniqueName(baseName(item), takenNames());
    await commit(saveRequest(item, name), t('capability.mcp.market.added', { name }), true);
  };

  const overwrite = async () => {
    const pending = pendingOverwrite();
    if (!pending) return;
    setPendingOverwrite(null);
    await commit(
      saveRequest(pending.item, pending.target.name, pending.target.id),
      t('capability.mcp.market.overwritten', { name: pending.target.name }),
      true,
    );
  };

  const parseInput = (value: string) => {
    setPaste(value);
    setParsed(value.trim() ? parseMcpPaste(value) : null);
  };

  const importPasted = async (server: McpPasteServer) => {
    const base = server.name.replace(/[^A-Za-z0-9._-]/g, '-') || 'mcp';
    const name = uniqueName(base, takenNames());
    const body: CapabilitySaveRequest = {
      id: 0,
      name,
      description: null,
      visibility: 'private',
      enabled: true,
      ownerUserId: null,
      extra: {
        transport: server.transport,
        command: server.command ? server.command : null,
        url: server.url ? server.url : null,
        args: JSON.stringify(server.args ?? []),
        headers: JSON.stringify(server.headers ?? {}),
        environment: JSON.stringify(server.env ?? {}),
      },
    };
    await commit(body, t('capability.mcp.market.added', { name }), false);
    setParsed(null);
    setPaste('');
  };

  const authLabel = (auth: string): string => {
    if (auth === 'oauth') return t('capability.mcp.market.auth.oauth');
    if (auth === 'token') return t('capability.mcp.market.auth.token');
    if (auth === 'env') return t('capability.mcp.market.auth.env');
    return t('capability.mcp.market.auth.none');
  };

  const sourceLabel = (source: string): string => {
    if (source === 'json') return t('capability.mcp.market.source.json');
    if (source === 'claude') return t('capability.mcp.market.source.claude');
    if (source === 'command') return t('capability.mcp.market.source.command');
    return t('capability.mcp.market.source.url');
  };

  const footer = () => (
    <>
      <a
        class="link"
        href="https://mcpservers.org/all"
        target="_blank"
        rel="noreferrer noopener"
      >
        {t('capability.mcp.market.external')}
      </a>
      <span class="spacer" />
      <button class="btn ghost" disabled={busy()} onClick={props.onClose}>
        {t('common.close')}
      </button>
    </>
  );

  return (
    <Modal
      title={t('capability.mcp.market.title')}
      subtitle={t('capability.mcp.market.sub')}
      className="market-drawer mcp-market-drawer"
      busy={busy()}
      onClose={props.onClose}
      footer={footer()}
    >
      <div class="mcp-tabs">
        <button
          class="mcp-tab"
          classList={{ active: tab() === 'search' }}
          onClick={() => setTab('search')}
        >
          {t('capability.mcp.market.tab.search')}
        </button>
        <button
          class="mcp-tab"
          classList={{ active: tab() === 'paste' }}
          onClick={() => setTab('paste')}
        >
          {t('capability.mcp.market.tab.paste')}
        </button>
      </div>

      <Show when={error()}>
        <div class="notice warn">{error()}</div>
      </Show>
      <Show when={notice()}>
        <div class="notice ok">{notice()}</div>
      </Show>

      <Show when={tab() === 'search'}>
        <div class="market-bar">
          <input
            ref={searchInput}
            class="input"
            value={query()}
            placeholder={t('capability.mcp.market.search.ph')}
            onInput={(event) => onQueryInput(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.isComposing || event.keyCode === 229) return;
              if (event.key === 'Enter') resetToFirstPage();
            }}
          />
          <button class="btn" disabled={loading()} onClick={resetToFirstPage}>
            <Icon name="search" size={14} />
            {t('capability.mcp.market.search.run')}
          </button>
        </div>

        <div class="mcp-filters">
          <button
            class="mcp-filter"
            classList={{ active: filterStdio() }}
            onClick={() => setFilterStdio(!filterStdio())}
          >
            {t('capability.mcp.market.filter.stdio')}
          </button>
          <button
            class="mcp-filter"
            classList={{ active: filterRemote() }}
            onClick={() => setFilterRemote(!filterRemote())}
          >
            {t('capability.mcp.market.filter.remote')}
          </button>
          <button
            class="mcp-filter"
            classList={{ active: filterNoAuth() }}
            onClick={() => setFilterNoAuth(!filterNoAuth())}
          >
            {t('capability.mcp.market.filter.noAuth')}
          </button>
        </div>

        <Show when={loading()}>
          <div class="market-loading">{t('capability.mcp.market.loading')}</div>
        </Show>

        <Show when={!loading() && error()}>
          <div class="market-hint">
            <button class="link" onClick={() => void load(cursors()[cursors().length - 1])}>
              {t('common.retry')}
            </button>
          </div>
        </Show>

        <div class="mcp-items">
          <For each={visible()}>
            {(item) => (
              <>
                <button
                  class="mcp-item"
                  classList={{ open: openId() === item.name }}
                  onClick={() => setOpenId(openId() === item.name ? '' : item.name)}
                >
                  <span class="mcp-item-head">
                    <span class="mcp-item-name">{item.displayName || item.name}</span>
                    <span class="mcp-badge">{item.registryType}</span>
                    <span class="mcp-badge">{item.transport}</span>
                    <span class="mcp-badge" classList={{ 'auth-oauth': item.auth === 'oauth' }}>
                      {authLabel(item.auth)}
                    </span>
                    <span class="mcp-badge">v{item.version}</span>
                  </span>
                  <span class="mcp-item-full">{item.name}</span>
                  <Show when={item.description}>
                    <span class="mcp-item-desc">{item.description}</span>
                  </Show>
                </button>

                <Show when={openId() === item.name}>
                  <div class="mcp-preview">
                    <div class="mcp-preview-title">{t('capability.mcp.market.previewTitle')}</div>
                    <div class="mcp-preview-row">
                      <span class="mcp-preview-key">{t('capability.mcp.col.transport')}</span>
                      <span class="mcp-preview-val">{item.transport}</span>
                    </div>
                    <Show when={item.transport === 'stdio'}>
                      <div class="mcp-preview-row">
                        <span class="mcp-preview-key">{t('capability.mcp.col.command')}</span>
                        <span class="mcp-preview-val">{item.command}</span>
                      </div>
                      <div class="mcp-preview-row">
                        <span class="mcp-preview-key">{t('capability.mcp.col.args')}</span>
                        <span class="mcp-preview-val">{JSON.stringify(item.args)}</span>
                      </div>
                    </Show>
                    <Show when={item.transport !== 'stdio'}>
                      <div class="mcp-preview-row">
                        <span class="mcp-preview-key">{t('capability.mcp.col.url')}</span>
                        <span class="mcp-preview-val">{item.url}</span>
                      </div>
                    </Show>
                    <Show when={item.environment.length > 0}>
                      <div class="mcp-preview-row">
                        <span class="mcp-preview-key">{t('capability.mcp.col.environment')}</span>
                        <span class="mcp-preview-val">
                          {item.environment.map((entry) => `${entry.name}${entry.isRequired ? '*' : ''}`).join(', ')}
                        </span>
                      </div>
                    </Show>
                    <Show when={Object.keys(item.headers).length > 0}>
                      <div class="mcp-preview-row">
                        <span class="mcp-preview-key">{t('capability.mcp.col.headers')}</span>
                        <span class="mcp-preview-val">{Object.keys(item.headers).join(', ')}</span>
                      </div>
                    </Show>
                    <Show when={item.auth === 'oauth'}>
                      <div class="market-conflict">
                        <div class="market-option-desc">{t('capability.mcp.market.oauthWarn')}</div>
                      </div>
                    </Show>
                    <Show when={item.auth !== 'oauth' && (item.environment.length > 0 || Object.keys(item.headers).length > 0)}>
                      <div class="market-option-desc">
                        {t('capability.mcp.market.secretWarn', {
                          count: item.environment.length + Object.keys(item.headers).length,
                        })}
                      </div>
                    </Show>
                    <Show when={conflictOf(baseName(item))}>
                      <div class="market-option-desc">
                        {t('capability.mcp.market.dupNotice', { name: baseName(item) })}
                      </div>
                    </Show>
                    <div class="form-actions">
                      <button class="btn" disabled={busy()} onClick={() => void importItem(item)}>
                        {conflictOf(baseName(item))
                          ? t('capability.mcp.market.saveAs', { name: uniqueName(baseName(item), takenNames()) })
                          : t('capability.mcp.market.confirm')}
                      </button>
                      <Show when={canOverwrite(conflictOf(baseName(item)))}>
                        <button
                          class="btn danger"
                          disabled={busy()}
                          onClick={() => setPendingOverwrite({ item, target: conflictOf(baseName(item))! })}
                        >
                          {t('capability.mcp.market.overwrite', { name: conflictOf(baseName(item))!.name })}
                        </button>
                      </Show>
                    </div>
                  </div>
                </Show>
              </>
            )}
          </For>
        </div>

        <Show when={!loading() && searched() && visible().length === 0 && !error()}>
          <div class="market-hint">{t('capability.mcp.market.empty')}</div>
        </Show>

        <div class="mcp-pager">
          <button class="btn ghost" disabled={!hasPrev() || loading()} onClick={goPrev}>
            {t('capability.mcp.market.prev')}
          </button>
          <span>
            {t('capability.mcp.market.summary', { count: visible().length, page: pageNumber() })}
          </span>
          <button class="btn ghost" disabled={!hasNext()} onClick={goNext}>
            {t('capability.mcp.market.next')}
          </button>
        </div>
      </Show>

      <Show when={tab() === 'paste'}>
        <div class="form-row">
          <label class="form-label">{t('capability.mcp.market.paste.label')}</label>
          <textarea
            class="input cell-mono"
            rows={8}
            value={paste()}
            placeholder={t('capability.mcp.market.paste.ph')}
            onInput={(event) => parseInput(event.currentTarget.value)}
          />
        </div>

        <Show when={parsed() && !parsed()!.ok && paste().trim()}>
          <div class="notice warn">{t('capability.mcp.market.parseFailed')}</div>
        </Show>

        <Show when={parsed()?.ok}>
          <div class="market-hint">
            {t('capability.mcp.market.parsedAs', {
              source: sourceLabel((parsed() as { source: string }).source),
              count: (parsed() as { servers: McpPasteServer[] }).servers.length,
            })}
          </div>
          <For each={(parsed() as { servers: McpPasteServer[] }).servers}>
            {(server) => (
              <div class="mcp-preview">
                <div class="mcp-preview-row">
                  <span class="mcp-preview-key">{t('capability.col.name')}</span>
                  <span class="mcp-preview-val">{server.name}</span>
                </div>
                <div class="mcp-preview-row">
                  <span class="mcp-preview-key">{t('capability.mcp.col.transport')}</span>
                  <span class="mcp-preview-val">{server.transport}</span>
                </div>
                <div class="mcp-preview-row">
                  <span class="mcp-preview-key">
                    {server.transport === 'stdio' ? t('capability.mcp.col.command') : t('capability.mcp.col.url')}
                  </span>
                  <span class="mcp-preview-val">
                    {server.transport === 'stdio'
                      ? [server.command, ...server.args].join(' ')
                      : server.url}
                  </span>
                </div>
                <Show when={Object.keys(server.env).length > 0}>
                  <div class="mcp-preview-row">
                    <span class="mcp-preview-key">{t('capability.mcp.col.environment')}</span>
                    <span class="mcp-preview-val">{Object.keys(server.env).join(', ')}</span>
                  </div>
                </Show>
                <Show when={Object.keys(server.headers).length > 0}>
                  <div class="mcp-preview-row">
                    <span class="mcp-preview-key">{t('capability.mcp.col.headers')}</span>
                    <span class="mcp-preview-val">{Object.keys(server.headers).join(', ')}</span>
                  </div>
                </Show>
                <div class="form-actions">
                  <button class="btn" disabled={busy()} onClick={() => void importPasted(server)}>
                    {t('capability.mcp.market.savePasted')}
                  </button>
                </div>
              </div>
            )}
          </For>
        </Show>
      </Show>

      <div class="mcp-foot">
        <span>{t('capability.mcp.market.footHint')}</span>
      </div>

      <Show when={pendingOverwrite()}>
        <ConfirmActionDialog
          title={t('capability.mcp.market.overwriteTitle')}
          message={t('capability.mcp.market.overwriteMessage', { name: pendingOverwrite()!.target.name })}
          onConfirm={() => void overwrite()}
          onClose={() => setPendingOverwrite(null)}
        />
      </Show>
    </Modal>
  );
}

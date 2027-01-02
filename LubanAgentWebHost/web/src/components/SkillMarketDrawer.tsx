import { createMemo, createSignal, For, Show } from 'solid-js';

import { Icon } from './Icons';
import { MarketSearchBar } from './MarketSearchBar';
import { canRunSkillSearch, isSearchStale } from '../lib/marketSearch';
import { Modal } from './Dialog';
import { t } from '../i18n';
import type { CapabilityItem, CapabilityVisibilityValue } from '../lib/types';
import {
  formatBytes,
  formatInstalls,
  shortRef,
  skillMarketApi,
  type SkillInstallResult,
  type SkillMarketDetail,
  type SkillPreview,
  type SkillSearchHit,
} from '../lib/skillMarket';

/**
 * skills.sh 技能引入抽屉。
 *
 * 三条路径：搜索 skills.sh → 选中命中；粘贴仓库/链接 → 直接读仓库；
 * 同名冲突时默认「保留两者」（后端自动改名为 name1），覆盖是次要破坏项。
 */
export function SkillMarketDrawer(props: {
  /** 当前可见技能，用于判重名与判断能否覆盖。 */
  existing: CapabilityItem[];
  onClose: () => void;
  /** 安装成功：调用方刷新列表并高亮新行。 */
  onInstalled: (result: SkillInstallResult) => void;
}) {
  type View = 'search' | 'preview' | 'done';
  type Tab = 'search' | 'paste';

  const [view, setView] = createSignal<View>('search');
  const [tab, setTab] = createSignal<Tab>('search');
  const [query, setQuery] = createSignal('');
  const [submittedQuery, setSubmittedQuery] = createSignal('');
  const [hits, setHits] = createSignal<SkillSearchHit[]>([]);
  const [searched, setSearched] = createSignal(false);
  const [searching, setSearching] = createSignal(false);
  const [searchError, setSearchError] = createSignal('');

  const [paste, setPaste] = createSignal('');
  const [loadingDetail, setLoadingDetail] = createSignal(false);
  const [detailError, setDetailError] = createSignal('');

  const [detail, setDetail] = createSignal<SkillMarketDetail | null>(null);
  const [preview, setPreview] = createSignal<SkillPreview | null>(null);
  const [name, setName] = createSignal('');
  const [visibility, setVisibility] = createSignal<CapabilityVisibilityValue>('private');
  const [enabled, setEnabled] = createSignal(true);
  const [overwriteId, setOverwriteId] = createSignal(0);

  const [installing, setInstalling] = createSignal(false);
  const [installError, setInstallError] = createSignal('');
  const [done, setDone] = createSignal<SkillInstallResult | null>(null);

  const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));

  /** 同名目标：按名称（去空格、忽略大小写）在当前可见技能里找。 */
  const conflict = createMemo<CapabilityItem | null>(() => {
    const wanted = (name().trim() || preview()?.name || '').trim().toLowerCase();
    if (!wanted) return null;
    return props.existing.find((item) => item.name.trim().toLowerCase() === wanted) ?? null;
  });

  /** 内置技能与他人技能不可覆盖（后端同样会拒绝）。 */
  const canOverwrite = createMemo(() => {
    const target = conflict();
    return !!target && target.canWrite && String(target.extra.source ?? '') !== 'builtin';
  });

  const runSearch = async () => {
    const keyword = query().trim();
    if (keyword.length < 2 || searching()) return;
    setSearching(true);
    setSearchError('');
    try {
      const items = await skillMarketApi.search(keyword);
      setHits(items);
      setSubmittedQuery(keyword);
      setSearched(true);
    } catch (err) {
      setHits([]);
      setSearched(true);
      setSearchError(message(err));
    } finally {
      setSearching(false);
    }
  };

  /** 载入仓库详情；path 为空时由后端按 slug 匹配唯一目录。 */
  const loadDetail = async (params: {
    repo?: string;
    input?: string;
    path?: string | null;
    skill?: string | null;
    ref?: string | null;
  }) => {
    if (loadingDetail() || installing()) return;
    setLoadingDetail(true);
    setDetailError('');
    setInstallError('');
    try {
      const info = await skillMarketApi.detail(params);
      setDetail(info);
      setPreview(info.matched);
      setName(info.matched?.name ?? '');
      setOverwriteId(0);
      setVisibility('private');
      setEnabled(true);
      setView('preview');
    } catch (err) {
      setDetailError(message(err));
    } finally {
      setLoadingDetail(false);
    }
  };

  const openHit = (hit: SkillSearchHit) => void loadDetail({ repo: hit.repo, skill: hit.skill });

  const openPaste = () => {
    const text = paste().trim();
    if (!text) return;
    void loadDetail({ input: text });
  };

  const pickCandidate = (path: string) => void loadDetail({ repo: detail()?.info.repo, path, ref: detail()?.ref });

  const install = async () => {
    const target = preview();
    if (!target || installing()) return;
    setInstalling(true);
    setInstallError('');
    try {
      const result = await skillMarketApi.install({
        repo: target.repo,
        path: target.path,
        ref: target.ref,
        skill: target.dir,
        name: name().trim() || target.name,
        visibility: visibility(),
        enabled: enabled(),
        overwriteId: overwriteId(),
      });
      setDone(result);
      setView('done');
      props.onInstalled(result);
    } catch (err) {
      setInstallError(message(err));
    } finally {
      setInstalling(false);
    }
  };

  const reset = () => {
    setView('search');
    setTab('search');
    setDetail(null);
    setPreview(null);
    setDone(null);
    setInstallError('');
    setOverwriteId(0);
    setPaste('');
  };

  const busy = () => installing();

  const footer = () => {
    if (view() !== 'preview' || !preview()) return undefined;
    const overwrite = overwriteId() > 0;
    return (
      <>
        <button class="btn ghost" disabled={busy()} onClick={() => setView('search')}>
          {t('common.cancel')}
        </button>
        <button
          class={overwrite ? 'btn danger' : 'btn'}
          disabled={busy() || (overwrite && !canOverwrite())}
          onClick={() => void install()}
        >
          {installing() ? t('skillMarket.installing') : overwrite ? t('skillMarket.conflict.overwrite') : t('skillMarket.install')}
        </button>
      </>
    );
  };

  return (
    <Modal
      title={t('skillMarket.title')}
      subtitle={t('skillMarket.sub')}
      className="market-drawer"
      busy={busy()}
      onClose={props.onClose}
      footer={footer()}
    >
      <Show when={view() === 'search'}>
        <div class="drawer-tabs" role="tablist" aria-label={t('skillMarket.title')}>
          <button
            class="drawer-tab"
            role="tab"
            aria-selected={tab() === 'search'}
            classList={{ active: tab() === 'search' }}
            onClick={() => setTab('search')}
          >
            {t('skillMarket.tab.search')}
          </button>
          <button
            class="drawer-tab"
            role="tab"
            aria-selected={tab() === 'paste'}
            classList={{ active: tab() === 'paste' }}
            onClick={() => setTab('paste')}
          >
            {t('skillMarket.tab.paste')}
          </button>
        </div>

        <Show when={detailError()}>
          <div class="notice warn">{detailError()}</div>
        </Show>

        <Show when={loadingDetail()}>
          <div class="market-loading">{t('skillMarket.loadingDetail')}</div>
        </Show>

        <Show when={tab() === 'search'}>
          <div class="market-search">
            <MarketSearchBar
              value={query()}
              placeholder={t('skillMarket.search.ph')}
              busy={searching()}
              submitText={t('skillMarket.search')}
              canSubmit={canRunSkillSearch(query(), searching())}
              onInput={setQuery}
              onSubmit={() => void runSearch()}
              autoFocus
            />

            <Show when={searchError()}>
              <div class="notice warn">{searchError()}</div>
            </Show>

            <Show when={searching()}>
              <div class="market-loading">{t('skillMarket.searching')}</div>
            </Show>

            <Show when={searched() && isSearchStale(query(), submittedQuery())}>
              <div class="market-hint">{t('capability.market.search.stale')}</div>
            </Show>

            <div class="market-hits">
              <For each={hits()}>
                {(hit) => (
                  <button class="market-hit" onClick={() => openHit(hit)}>
                    <span class="market-hit-name">{hit.name}</span>
                    <span class="market-hit-meta">
                      <span class="market-hit-repo">{hit.repo}</span>
                      <span class="market-hit-installs">{t('skillMarket.installs', { n: formatInstalls(hit.installs) })}</span>
                    </span>
                  </button>
                )}
              </For>
            </div>

            <Show when={!searching() && searched() && hits().length === 0 && !searchError()}>
              <div class="market-hint">{t('skillMarket.search.empty')}</div>
            </Show>
            <Show when={!searched() && !searching()}>
              <div class="market-hint">{t('skillMarket.search.hint')}</div>
            </Show>
          </div>
        </Show>

        <Show when={tab() === 'paste'}>
          <div class="market-search">
            <div class="market-bar">
              <input
                class="input"
                value={paste()}
                placeholder={t('skillMarket.paste.ph')}
                onInput={(event) => setPaste(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.isComposing || event.keyCode === 229) return;
                  if (event.key === 'Enter') openPaste();
                }}
              />
              <button class="btn ghost" disabled={!paste().trim() || loadingDetail()} onClick={openPaste}>
                {t('skillMarket.open')}
              </button>
            </div>
          </div>
        </Show>
      </Show>

      <Show when={view() === 'preview'}>
        <button class="link market-back" disabled={busy()} onClick={() => setView('search')}>
          ← {t('skillMarket.back')}
        </button>

        <Show when={installError()}>
          <div class="notice warn">{installError()}</div>
        </Show>

        <Show when={detail()}>
          <div class="market-meta">
            <span class="badge">{detail()!.info.repo}</span>
            <span class="badge">{t('skillMarket.refLabel', { ref: shortRef(detail()!.ref) })}</span>
            <span class="badge">{t('skillMarket.stars', { n: formatInstalls(detail()!.info.stars) })}</span>
            <Show when={detail()!.info.archived}>
              <span class="badge badge-warn">{t('skillMarket.archived')}</span>
            </Show>
          </div>
        </Show>

        <Show when={detail() && !preview()}>
          <div class="market-section-title">{t('skillMarket.candidates', { n: detail()!.candidates.length })}</div>
          <div class="market-candidates">
            <For each={detail()!.candidates}>
              {(candidate) => (
                <button class="market-candidate" onClick={() => pickCandidate(candidate.path)}>
                  <span class="market-candidate-path">{candidate.dir || '/'}</span>
                  <span class="market-candidate-meta">
                    {t('skillMarket.candidateMeta', {
                      n: candidate.fileCount,
                      size: formatBytes(candidate.bytes),
                    })}
                  </span>
                </button>
              )}
            </For>
          </div>
        </Show>

        <Show when={preview()}>
          <div class="market-meta">
            <span class="badge badge-accent">{preview()!.name}</span>
            <Show when={preview()!.path}>
              <span class="badge">{preview()!.path}</span>
            </Show>
            <span class="badge">
              {t('skillMarket.fileMeta', {
                n: preview()!.files.length,
                size: formatBytes(preview()!.totalBytes),
              })}
            </span>
          </div>

          <Show when={preview()!.description}>
            <div class="market-desc">{preview()!.description}</div>
          </Show>

          <div class="market-section-title">{t('skillMarket.skillMd')}</div>
          <pre class="market-skillmd">{preview()!.skillMdHead}</pre>
          <Show when={preview()!.truncated}>
            <div class="form-hint">{t('skillMarket.skillMd.truncated')}</div>
          </Show>

          <div class="market-form">
            <div class="form-row">
              <label class="form-label">{t('skillMarket.field.name')}</label>
              <input class="input" value={name()} onInput={(event) => setName(event.currentTarget.value)} />
            </div>
            <div class="form-row">
              <label class="form-label">{t('skillMarket.field.visibility')}</label>
              <select
                class="input"
                value={visibility()}
                onChange={(event) => setVisibility(event.currentTarget.value as CapabilityVisibilityValue)}
              >
                <option value="private">{t('capability.visibility.private')}</option>
                <option value="public">{t('capability.visibility.public')}</option>
              </select>
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.col.enabled')}</label>
              <label class="market-switch">
                <input type="checkbox" checked={enabled()} onChange={(event) => setEnabled(event.currentTarget.checked)} />
                <span>{enabled() ? t('skillMarket.field.enabledOn') : t('skillMarket.field.enabledOff')}</span>
              </label>
            </div>
          </div>

          <Show when={conflict()}>
            <div class="market-conflict">
              <div class="market-conflict-title">{t('skillMarket.conflict.title', { name: conflict()!.name })}</div>
              <label class="market-option">
                <input type="radio" name="market-conflict" checked={overwriteId() === 0} onChange={() => setOverwriteId(0)} />
                <span class="market-option-body">
                  <span class="market-option-label">{t('skillMarket.conflict.keep')}</span>
                  <span class="market-option-desc">{t('skillMarket.conflict.keep.desc', { name: conflict()!.name })}</span>
                </span>
              </label>
              <label class="market-option" classList={{ disabled: !canOverwrite() }}>
                <input
                  type="radio"
                  name="market-conflict"
                  disabled={!canOverwrite()}
                  checked={overwriteId() > 0}
                  onChange={() => setOverwriteId(conflict()!.id)}
                />
                <span class="market-option-body">
                  <span class="market-option-label danger">{t('skillMarket.conflict.overwrite')}</span>
                  <span class="market-option-desc">
                    {canOverwrite() ? t('skillMarket.conflict.overwrite.desc') : t('skillMarket.conflict.locked')}
                  </span>
                </span>
              </label>
            </div>
          </Show>

          <div class="market-safety">{t('skillMarket.safety')}</div>
        </Show>
      </Show>

      <Show when={view() === 'done'}>
        <div class="market-done">
          <div class="market-done-icon">
            <Icon name="check" size={22} />
          </div>
          <div class="market-done-title">{t('skillMarket.done.title')}</div>
          <div class="market-done-desc">
            {t('skillMarket.done.desc', { name: done()!.name, n: done()!.fileCount })}
          </div>
          <Show when={done()!.renamed}>
            <div class="notice ok">{t('skillMarket.done.renamed', { name: done()!.name })}</div>
          </Show>
          <Show when={done()!.overwritten}>
            <div class="notice ok">{t('skillMarket.done.overwritten', { name: done()!.name })}</div>
          </Show>
          <div class="market-done-actions">
            <button class="btn ghost" onClick={reset}>
              {t('skillMarket.done.again')}
            </button>
            <button class="btn" onClick={props.onClose}>
              {t('common.close')}
            </button>
          </div>
        </div>
      </Show>
    </Modal>
  );
}

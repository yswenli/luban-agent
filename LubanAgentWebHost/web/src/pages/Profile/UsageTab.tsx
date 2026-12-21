import { createResource, createSignal, For, Show } from 'solid-js';

import { UsageModelChart, UsageTrendChart } from '../../components/UsageCharts';
import { Icon } from '../../components/Icons';
import { ErrorBlock, LoadingMask } from '../../components/LoadingMask';
import { t, type MessageKey } from '../../i18n';
import { formatAbsoluteTime, formatTokenCompact } from '../../lib/format';
import { profileViewUserId } from '../../lib/profileView';
import { loadUsageDaily, loadUsageOverview, rangeDays, type UsageRangeValue } from '../../lib/usage';

/** 固定四档时间范围：今日 / 7 天 / 30 天 / 全部。 */
const USAGE_RANGES: { key: UsageRangeValue; labelKey: MessageKey }[] = [
  { key: 'today', labelKey: 'usage.range.today' },
  { key: '7d', labelKey: 'usage.range.7d' },
  { key: '30d', labelKey: 'usage.range.30d' },
  { key: 'all', labelKey: 'usage.range.all' },
];

/**
 * 词元用量页：区间工具条 + 汇总卡 + 逐日趋势 + 按模型分布 + 会话用量表。
 *
 * 时间范围作用于全页：趋势、模型分布、汇总与会话表都随所选区间重载。
 * 管理员视角由第二栏用户列表决定：选中用户时看该用户，未选择时看全部用户；
 * 普通用户只能看到自己。图表是手写 SVG，无第三方图表库，颜色随主题变量。
 */
export function UsageTab() {
  const [range, setRange] = createSignal<UsageRangeValue>('30d');
  const ownerKey = () => profileViewUserId() ?? '';
  const [daily, { refetch: refetchDaily }] = createResource(
    () => ({ range: range(), owner: ownerKey() }),
    (input) => loadUsageDaily(rangeDays(input.range), input.owner || null, input.range),
  );
  const [overview, { refetch: refetchOverview }] = createResource(
    () => ({ range: range(), owner: ownerKey() }),
    (input) => loadUsageOverview(200, input.owner || null, input.range),
  );

  const totals = () => {
    const points = daily()?.points ?? [];
    return points.reduce(
      (acc, point) => ({
        input: acc.input + point.inputTokens,
        output: acc.output + point.outputTokens,
        cached: acc.cached + point.cachedInputTokens,
        reasoning: acc.reasoning + point.reasoningTokens,
        total: acc.total + point.totalTokens,
      }),
      { input: 0, output: 0, cached: 0, reasoning: 0, total: 0 },
    );
  };

  /** 逐日与会话两份数据任一在取数，都算本页加载中。 */
  const loading = () => daily.loading || overview.loading;

  /** 两份数据任一失败即视为本页失败（任一失败都会让汇总/图表失真）。 */
  const failed = () => Boolean(daily.error || overview.error);

  /** 已有可展示的数据：用于区分「首次加载」和「切换区间后的刷新」，后者遮罩更淡。 */
  const hasData = () => totals().total > 0 || (overview()?.sessions?.length ?? 0) > 0;

  /** 首次加载：此时不能先渲染 0 值汇总卡与空图表，否则会被误读成「加载完但没数据」。 */
  const firstLoad = () => loading() && !hasData();

  const reload = () => {
    void refetchDaily();
    void refetchOverview();
  };

  /** 页面级空态：区间内既无逐日用量、也无会话用量时只留工具条与空态提示。 */
  const isEmpty = () =>
    !daily.loading &&
    !overview.loading &&
    !daily.error &&
    !overview.error &&
    totals().total === 0 &&
    (overview()?.sessions?.length ?? 0) === 0;

  return (
    <div class="settings-section">
      <div class="usage-toolbar">
        <span class="usage-toolbar-label">{t('usage.range.label')}</span>
        <div class="segmented" role="group" aria-label={t('usage.range.label')}>
          <For each={USAGE_RANGES}>
            {(item) => (
              <button
                class="btn"
                classList={{ active: range() === item.key }}
                onClick={() => setRange(item.key)}
              >
                {t(item.labelKey)}
              </button>
            )}
          </For>
        </div>
      </div>

      <ErrorBlock
        when={failed() && !loading()}
        message={t('usage.trend.error')}
        onRetry={reload}
        variant={hasData() ? 'press' : 'inline'}
      />

      <Show when={isEmpty()}>
        <div class="usage-empty">
          <Icon name="grid" size={26} />
          <div class="usage-empty-title">{t('usage.empty.title')}</div>
          <div class="usage-empty-sub">{t('usage.empty.sub')}</div>
        </div>
      </Show>

      <div class="usage-body has-loading-mask" classList={{ 'is-first-load': firstLoad() }}>
        <Show when={!isEmpty() && !firstLoad()}>
          <Show when={!daily.error}>
            <div class="stat-row">
              <div class="stat-card">
                <div class="stat-label">{t('usage.stat.total')}</div>
                <div class="stat-value">{formatTokenCompact(totals().total)}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">{t('usage.stat.input')}</div>
                <div class="stat-value">{formatTokenCompact(totals().input)}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">{t('usage.stat.output')}</div>
                <div class="stat-value">{formatTokenCompact(totals().output)}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">{t('usage.stat.cached')}</div>
                <div class="stat-value">{formatTokenCompact(totals().cached)}</div>
              </div>
            </div>

            <div class="section-head">
              <div>
                <div class="section-title">{t('usage.trend.title')}</div>
                <div class="section-sub">{t('usage.trend.sub')}</div>
              </div>
            </div>
            <UsageTrendChart points={daily()?.points ?? []} />
          </Show>

          <div class="section-head" style={{ 'margin-top': '18px' }}>
            <div>
              <div class="section-title">{t('usage.model.title')}</div>
              <div class="section-sub">{t('usage.model.sub')}</div>
            </div>
          </div>

          <UsageModelChart slices={daily()?.models ?? []} />

          <div class="section-head" style={{ 'margin-top': '18px' }}>
            <div>
              <div class="section-title">{t('usage.sessions.title')}</div>
              <div class="section-sub">{t('usage.sessions.sub')}</div>
            </div>
          </div>

          <div class="table usage-session-table">
            <div class="table-head usage-session-row">
              <span>{t('usage.table.session')}</span>
              <span>{t('usage.table.turns')}</span>
              <span>{t('usage.table.tokens')}</span>
              <span>{t('usage.table.active')}</span>
            </div>
            <For
              each={(overview()?.sessions ?? []).slice(0, 20)}
              fallback={<div class="empty">{t('usage.sessions.empty')}</div>}
            >
              {(session) => (
                <div class="table-row usage-session-row">
                  <span class="cell-strong" title={session.title ?? ''}>
                    {session.title || '—'}
                  </span>
                  <span>{session.turns.length}</span>
                  <span>{formatTokenCompact(session.totalTokens)}</span>
                  <span>{formatAbsoluteTime(session.updatedAt) || '—'}</span>
                </div>
              )}
            </For>
          </div>
        </Show>

        <LoadingMask when={loading()} tone={hasData() ? 'refresh' : 'page'} />
      </div>
    </div>
  );
}

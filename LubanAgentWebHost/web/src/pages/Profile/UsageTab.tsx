import { createResource, createSignal, For, Show } from 'solid-js';

import { UsageModelChart, UsageTrendChart } from '../../components/UsageCharts';
import { t } from '../../i18n';
import { formatTokenCompact } from '../../lib/format';
import { profileViewUserId } from '../../lib/profileView';
import { loadUsageOverview, loadUsageDaily } from '../../lib/usage';

const RANGES = [7, 30, 90] as const;

/**
 * 词元用量页：区间汇总卡 + 逐日趋势 + 按模型分布 + 会话用量表。
 *
 * 趋势数据来自 /session/usageDaily（后端按天聚合、逐日补零）。
 * 管理员视角由第二栏用户列表决定：选中用户时看该用户，未选择时看全部用户；
 * 普通用户只能看到自己。图表是手写 SVG，无第三方图表库，颜色随主题变量。
 * 改动前的存量轮次没有记录模型名，分布图会落到「未知」，不伪造归因。
 */
export function UsageTab() {
  const [days, setDays] = createSignal<number>(30);
  const ownerKey = () => profileViewUserId() ?? '';
  const [daily] = createResource(
    () => ({ days: days(), owner: ownerKey() }),
    (input) => loadUsageDaily(input.days, input.owner || null),
  );
  const [overview] = createResource(ownerKey, (owner) => loadUsageOverview(200, owner || null));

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

  return (
    <div class="settings-section">
      <div class="section-head">
        <div>
          <div class="section-title">{t('usage.trend.title')}</div>
          <div class="section-sub">{t('usage.trend.sub')}</div>
        </div>
        <div class="segmented">
          <For each={RANGES}>
            {(span) => (
              <button
                class="segmented-item"
                classList={{ active: days() === span }}
                onClick={() => setDays(span)}
              >
                {t('usage.range.days', { count: String(span) })}
              </button>
            )}
          </For>
        </div>
      </div>

      <Show when={daily.error}>
        <div class="notice warn">{t('usage.trend.error')}</div>
      </Show>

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

      <div class="table">
        <div class="table-head">
          <span>{t('usage.table.session')}</span>
          <span>{t('usage.table.turns')}</span>
          <span>{t('usage.table.tokens')}</span>
          <span>{t('usage.table.updated')}</span>
        </div>
        <For
          each={(overview()?.sessions ?? []).slice(0, 20)}
          fallback={<div class="empty">{t('usage.sessions.empty')}</div>}
        >
          {(session) => (
            <div class="table-row">
              <span class="cell-strong" title={session.title ?? ''}>
                {session.title || '—'}
              </span>
              <span>{session.turns.length}</span>
              <span>{formatTokenCompact(session.totalTokens)}</span>
              <span>{session.updatedAt ?? ''}</span>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
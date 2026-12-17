import { createMemo, For, Show } from 'solid-js';

import { t } from '../i18n';
import { formatTokenCompact } from '../lib/format';
import type { DailyUsagePoint, ModelUsageSlice } from '../lib/types';

/**
 * 逐日 Token 用量折线图。
 *
 * 手写 SVG，不引入图表库：颜色全部走 theme 变量，随主题切换；
 * 无数据时画一条基线并给出提示，不出现空白塌陷。
 */
export function UsageTrendChart(props: {
  /** 逐日用量点，日期升序、已由后端补零。 */
  points: DailyUsagePoint[];
  /** 图表高度，默认 180。 */
  height?: number;
}) {
  const width = 720;
  const padLeft = 56;
  const padRight = 12;
  const padTop = 12;
  const padBottom = 24;

  const height = () => props.height ?? 180;

  const maxValue = createMemo(() => {
    const peak = Math.max(1, ...props.points.map((p) => p.totalTokens));
    // 向上取整到万，避免 y 轴出现零碎刻度
    const step = peak <= 10_000 ? 1_000 : peak <= 100_000 ? 10_000 : 100_000;
    return Math.ceil(peak / step) * step;
  });

  const plotWidth = () => width - padLeft - padRight;
  const plotHeight = () => height() - padTop - padBottom;

  const x = (index: number) => {
    const count = props.points.length;
    if (count <= 1) return padLeft + plotWidth() / 2;
    return padLeft + (plotWidth() * index) / (count - 1);
  };

  const y = (value: number) => padTop + plotHeight() - (plotHeight() * value) / maxValue();

  const linePath = createMemo(() => {
    if (props.points.length === 0) return '';
    return props.points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.totalTokens).toFixed(1)}`)
      .join(' ');
  });

  const areaPath = createMemo(() => {
    if (props.points.length === 0) return '';
    const bottom = padTop + plotHeight();
    const first = x(0).toFixed(1);
    const last = x(props.points.length - 1).toFixed(1);
    return `${linePath()} L${last},${bottom} L${first},${bottom} Z`;
  });

  const ticks = createMemo(() => [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxValue() * r)));

  const labelEvery = createMemo(() => {
    const count = props.points.length;
    if (count <= 8) return 1;
    return Math.ceil(count / 8);
  });

  const isEmpty = createMemo(() => props.points.every((p) => p.totalTokens === 0));

  return (
    <div class="usage-chart">
      <div class="usage-chart-scroll">
      <svg
        viewBox={`0 0 ${width} ${height()}`}
        style={{ 'min-width': `${props.points.length * 14}px` }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={t('usage.chart.trendAria')}
      >
        <defs>
          <linearGradient id="usageAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <For each={ticks()}>
          {(tick) => (
            <>
              <line
                x1={padLeft}
                y1={y(tick)}
                x2={width - padRight}
                y2={y(tick)}
                stroke="var(--border)"
                stroke-width="1"
                stroke-dasharray={tick === 0 ? '0' : '3 4'}
              />
              <text
                x={padLeft - 8}
                y={y(tick) + 4}
                text-anchor="end"
                font-size="10"
                fill="var(--muted, var(--border-strong))"
              >
                {formatTokenCompact(tick)}
              </text>
            </>
          )}
        </For>

        <Show when={!isEmpty()}>
          <path d={areaPath()} fill="url(#usageAreaFill)" />
          <path
            d={linePath()}
            fill="none"
            stroke="var(--accent)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <For each={props.points}>
            {(point, index) => (
              <circle cx={x(index())} cy={y(point.totalTokens)} r="2.5" fill="var(--accent)">
                <title>{`${point.date}: ${point.totalTokens.toLocaleString()} tokens`}</title>
              </circle>
            )}
          </For>
        </Show>

        <For each={props.points}>
          {(point, index) => (
            <Show when={index() % labelEvery() === 0 || index() === props.points.length - 1}>
              <text
                x={x(index())}
                y={height() - 6}
                text-anchor="middle"
                font-size="10"
                fill="var(--muted, var(--border-strong))"
              >
                {point.date.slice(5)}
              </text>
            </Show>
          )}
        </For>
      </svg>
      </div>

      <Show when={isEmpty()}>
        <p class="usage-chart-empty">{t('usage.chart.emptyTrend')}</p>
      </Show>
    </div>
  );
}

/**
 * 按模型分布的水平条形图。
 *
 * 用条形而非饼图：模型名较长时需要可读标签，条形图不必做引线。
 */
export function UsageModelChart(props: {
  /** 按用量降序的模型切片。 */
  slices: ModelUsageSlice[];
}) {
  const total = createMemo(() => props.slices.reduce((sum, s) => sum + s.totalTokens, 0));

  const percent = (value: number) => {
    const all = total();
    return all <= 0 ? 0 : Math.round((value / all) * 1000) / 10;
  };

  return (
    <div class="usage-model-chart">
      <Show
        when={props.slices.length > 0}
        fallback={<p class="usage-chart-empty">{t('usage.chart.emptyModel')}</p>}
      >
        <For each={props.slices}>
          {(slice) => (
            <div class="usage-model-row">
              <span class="usage-model-name" title={slice.model}>
                {slice.model}
              </span>
              <span class="usage-model-bar">
                <span
                  class="usage-model-bar-fill"
                  style={{ width: `${Math.max(percent(slice.totalTokens), 1)}%` }}
                />
              </span>
              <span class="usage-model-value">{formatTokenCompact(slice.totalTokens)}</span>
              <span class="usage-model-percent">{percent(slice.totalTokens)}%</span>
            </div>
          )}
        </For>
      </Show>
    </div>
  );
}
/**
 * 折算成本：把不同计价的 Token 折成「按输入单价计的等效 Token」。
 *
 * 权重与审计脚本保持一致：输入按 1x（缓存命中部分按 0.1x）、输出按 4x。
 * `input` 已包含缓存命中量，`output` 已是供应商返回的完成量（含思考），因此不另加 reasoning。
 * 结果只是估算，不等于供应商账单。
 */

/** 缓存命中的输入按输入单价的 1/10 计。 */
const CACHE_READ_RATE = 0.1;
/** 输出按输入单价的 4 倍计。 */
const OUTPUT_RATE = 4;

/**
 * 折算成本。
 *
 * 输入与输出都缺失时返回 `null`（旧数据没有明细，应显示「—」而不是 0）。
 */
export function effectiveCost(
  input?: number | null,
  cached?: number | null,
  output?: number | null,
): number | null {
  if (input == null && output == null) return null;
  const total = input ?? 0;
  const hit = cached ?? 0;
  return Math.max(0, total - hit) + hit * CACHE_READ_RATE + (output ?? 0) * OUTPUT_RATE;
}

/** 折算成本的展示文本：百万级用 `M` 压缩，其余取整并加千分位；缺失显示「—」。 */
export function formatEffectiveCost(value: number | null | undefined): string {
  if (value == null) return '—';
  return value >= 1_000_000 ? `${(value / 1_000_000).toFixed(2)}M` : Math.round(value).toLocaleString();
}
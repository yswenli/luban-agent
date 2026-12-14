/**
 * 模型上下文窗口的候选值。
 *
 * 设置页「模型能力」的窗口下拉与对话页上下文 pill 共用同一份刻度；
 * 1M 取 1024K，与内置档案的 1M 窗口口径一致。
 */
export const WINDOW_PRESETS = [
  { value: 128_000, label: '128K' },
  { value: 200_000, label: '200K' },
  { value: 300_000, label: '300K' },
  { value: 400_000, label: '400K' },
  { value: 600_000, label: '600K' },
  { value: 1_048_576, label: '1M' },
] as const;
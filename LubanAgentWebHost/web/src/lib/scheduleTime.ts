/**
 * 定时任务时间与展示纯函数。
 *
 * 所有服务端时间都是**不带时区的服务器本地时间字符串**（`yyyy-MM-ddTHH:mm:ss`），
 * 这里按字面截取显示，不交给 `new Date()` 跨时区换算。cron 表达式按服务器本地时区解释。
 *
 * 文案类函数不直接依赖 i18n 运行时：入参给出翻译器（缺省返回文案键本身），
 * 页面传 `(key, params) => t(key as MessageKey, params)`，模块本身保持纯函数可直接被 node 单测导入。
 */

/** 翻译器：`(文案键, 占位符参数) => 本地化文案`。 */
export type ScheduleTranslate = (key: string, params?: Record<string, string | number>) => string;

/** 缺省翻译器：原样返回文案键（无词表场景 / 单测）。 */
const rawTranslate: ScheduleTranslate = (key) => key;

/** 触发规则预设（`describeCron` 命中时优先返回中文标签）。 */
export const CRON_PRESETS: { cron: string; label: string }[] = [
  { cron: '0 9 * * *', label: '每天 09:00' },
  { cron: '0 18 * * *', label: '每天 18:00' },
  { cron: '30 8 * * 1', label: '每周一 08:30' },
  { cron: '0 */6 * * *', label: '每 6 小时' },
  { cron: '45 8 * * 1-5', label: '工作日 08:45' },
];

function normalizeCron(cron: string | null | undefined): string {
  return (cron ?? '').trim().replace(/\s+/g, ' ');
}

/** 把 cron 表达式转成可读描述：命中预设优先，否则原样返回。 */
export function describeCron(cron: string | null | undefined): string {
  const raw = (cron ?? '').trim();
  const normalized = normalizeCron(raw);
  const preset = CRON_PRESETS.find((item) => item.cron === normalized);
  return preset ? preset.label : raw;
}

/** 服务器时区偏移标签：`UTC+8` / `UTC-5` / `UTC+5:30`。 */
export function utcOffsetLabel(minutes: number): string {
  if (!Number.isFinite(minutes)) return 'UTC';
  const sign = minutes >= 0 ? '+' : '-';
  const abs = Math.abs(Math.trunc(minutes));
  const hours = Math.floor(abs / 60);
  const rest = abs % 60;
  return rest === 0 ? `UTC${sign}${hours}` : `UTC${sign}${hours}:${String(rest).padStart(2, '0')}`;
}

/** 把服务端本地时间或 Date 转成 `<input type="datetime-local">` 的值（`yyyy-MM-ddTHH:mm`）。 */
export function toLocalInput(value: string | Date | null | undefined): string {
  if (!value) return '';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
  }
  return value.trim().replace(' ', 'T').slice(0, 16);
}

/** 把输入框值规整为服务端接受的本地时间格式 `yyyy-MM-ddTHH:mm`。 */
export function fromLocalInput(text: string | null | undefined): string {
  return (text ?? '').trim().replace(' ', 'T').slice(0, 16);
}

/** 字面截取 `YYYY-MM-DD HH:mm`；空值返回空串。 */
export function formatServerTime(iso: string | null | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 16).replace('T', ' ');
}

/** 输入时间是否晚于服务器当前时间（两侧都按 `yyyy-MM-ddTHH:mm` 比较，可字典序比较）。 */
export function isFuture(iso: string | null | undefined, serverNow: string | null | undefined): boolean {
  const target = fromLocalInput(iso);
  const now = fromLocalInput(serverNow);
  if (!target || !now) return false;
  return target > now;
}

/** 执行记录统计：只计 Success / Failed，跳过 Running / Skipped。 */
export function runStats(
  items: { status?: string | null; durationMs?: number | null }[],
): { total: number; success: number; failed: number; avgDurationMs: number } {
  let success = 0;
  let failed = 0;
  let durationSum = 0;
  let durationCount = 0;
  for (const item of items) {
    if (item.status === 'Success') success += 1;
    else if (item.status === 'Failed') failed += 1;
    else continue;
    if (item.durationMs != null) {
      durationSum += item.durationMs;
      durationCount += 1;
    }
  }
  return {
    total: success + failed,
    success,
    failed,
    avgDurationMs: durationCount === 0 ? 0 : Math.round(durationSum / durationCount),
  };
}

/** 任务触发规则摘要（列表副标题 / 详情卡）。 */
export function triggerSummary(
  task: { triggerType?: string | null; cron?: string | null; runAt?: string | null },
  translate: ScheduleTranslate = rawTranslate,
): string {
  if (task.triggerType === 'Once') {
    const when = formatServerTime(task.runAt);
    const label = translate('schedule.trigger.once');
    return when ? `${label} ${when}` : label;
  }
  return describeCron(task.cron);
}

/** 会话方式标签。 */
export function sessionModeLabel(newSessionEachRun: boolean, translate: ScheduleTranslate = rawTranslate): string {
  return newSessionEachRun ? translate('schedule.sessionMode.new') : translate('schedule.sessionMode.reuse');
}

/** 执行记录状态文案。 */
export function statusLabel(status: string | null | undefined, translate: ScheduleTranslate = rawTranslate): string {
  switch (status) {
    case 'Success':
      return translate('schedule.status.success');
    case 'Failed':
      return translate('schedule.status.failed');
    case 'Skipped':
      return translate('schedule.status.skipped');
    case 'Running':
      return translate('schedule.status.running');
    default:
      return status ?? '';
  }
}

/** 执行记录状态色调（供样式类后缀使用）。 */
export function statusTone(status: string | null | undefined): 'ok' | 'fail' | 'running' | 'muted' {
  switch (status) {
    case 'Success':
      return 'ok';
    case 'Failed':
      return 'fail';
    case 'Running':
      return 'running';
    default:
      return 'muted';
  }
}

/** 触发来源文案。 */
export function triggerKindLabel(kind: string | null | undefined, translate: ScheduleTranslate = rawTranslate): string {
  switch (kind) {
    case 'Manual':
      return translate('schedule.triggerKind.manual');
    case 'CatchUp':
      return translate('schedule.triggerKind.catchUp');
    case 'Scheduled':
      return translate('schedule.triggerKind.scheduled');
    default:
      return kind ?? '';
  }
}

/** 任务状态键：已完成优先，其次停用，再按上次执行是否失败区分。 */
export function taskStatusLabel(
  task: { enabled?: boolean; completed?: boolean; lastRunStatus?: string | null },
  translate: ScheduleTranslate = rawTranslate,
): string {
  if (task.completed) return translate('schedule.status.completed');
  if (!task.enabled) return translate('schedule.status.disabled');
  if (task.lastRunStatus === 'Failed') return translate('schedule.status.lastFailed');
  return translate('schedule.status.enabled');
}

/** 触发类型下拉的选项文案。 */
export function triggerTypeLabel(triggerType: string | null | undefined, translate: ScheduleTranslate = rawTranslate): string {
  if (triggerType === 'Once') return translate('schedule.trigger.once');
  return translate('schedule.trigger.cron');
}

/** cron 表达式是否合法（5 段，拒绝 6 段含秒写法）。 */
export function isValidCron(cron: string | null | undefined): boolean {
  const parts = normalizeCron(cron).split(' ');
  if (parts.length !== 5) return false;
  return parts.every((part) => /^[0-9*/,\-]+$/.test(part));
}

/** 触发规则表单提交时的组装与校验结果。 */
export interface TriggerPayloadResult {
  payload?: { triggerType: 'Cron' | 'Once'; cron?: string; runAt?: string };
  error?: string;
}

/**
 * 把触发规则表单值组装为 `/schedule/save` 的触发字段；
 * 校验失败返回错误文案键（`schedule.err.*`），由调用方就地提示。
 */
export function buildTriggerPayload(
  triggerType: string,
  fields: { cron?: string | null; runAt?: string | null },
  serverNow: string | null | undefined,
): TriggerPayloadResult {
  if (triggerType === 'Once') {
    const runAt = fromLocalInput(fields.runAt);
    if (!runAt) return { error: 'schedule.err.runAtRequired' };
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(runAt)) return { error: 'schedule.err.runAtRequired' };
    if (serverNow && !isFuture(runAt, serverNow)) return { error: 'schedule.err.runAtPast' };
    return { payload: { triggerType: 'Once', runAt } };
  }
  const cron = normalizeCron(fields.cron);
  if (!isValidCron(cron)) return { error: 'schedule.err.cronInvalid' };
  return { payload: { triggerType: 'Cron', cron } };
}

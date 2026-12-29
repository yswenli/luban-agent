/**
 * 定时任务对话创建的纯函数：模板、光标处补全、草稿合并与配置卡校验。
 */

/** 对话创建输入框预填模板。 */
export const DRAFT_TEMPLATE = '我想要创建一个自动化任务。\n任务内容是：\n执行时间是：';

/** 输入框左下「+」插入的前缀文本。 */
export const PLUS_TEMPLATE = '补充说明：';

/** 在光标处插入「补充说明：」，返回新文本与新光标位置。 */
export function applyPlusTemplate(text: string, caret: number): { text: string; caret: number } {
  const source = text ?? '';
  const position = Math.min(Math.max(0, Number.isFinite(caret) ? caret : source.length), source.length);
  const next = source.slice(0, position) + PLUS_TEMPLATE + source.slice(position);
  return { text: next, caret: position + PLUS_TEMPLATE.length };
}

/**
 * 把服务端返回的草稿合并到当前草稿卡：只覆盖非空字段，其余保留旧值。
 * 服务端 `null` 字段被序列化省略，故 `== null` 同时覆盖 undefined 与 null。
 */
export function mergeDraft<T extends Record<string, unknown>>(previous: T, serverDraft: Record<string, unknown> | null | undefined): T {
  const merged: Record<string, unknown> = { ...previous };
  if (!serverDraft) return merged as T;
  for (const [key, value] of Object.entries(serverDraft)) {
    if (value != null) merged[key] = value;
  }
  return merged as T;
}

export interface ScheduleDraftLike {
  name?: string | null;
  agentId?: string | null;
  workspaceId?: string | null;
  prompt?: string | null;
  triggerType?: string | null;
  cron?: string | null;
  runAt?: string | null;
  newSessionEachRun?: boolean | null;
}

const CRON_SEGMENTS = 5;

function validCron(cron: string | null | undefined): boolean {
  const parts = (cron ?? '').trim().replace(/\s+/g, ' ').split(' ');
  if (parts.length !== CRON_SEGMENTS) return false;
  return parts.every((part) => /^[0-9*/,\-]+$/.test(part));
}

/**
 * 校验配置卡/草稿，返回错误文案键数组（与 i18n `schedule.err.*` 对齐）。
 *
 * @param agents 可选智能体清单（`agentId` 字段）；为空时不校验候选归属。
 * @param workspaces 可选工作目录清单（`workspaceId` 字段）；为空时不校验候选归属。
 */
export function validateDraft(
  draft: ScheduleDraftLike,
  agents: { agentId: string }[],
  workspaces: { workspaceId: string }[],
): string[] {
  const errors: string[] = [];
  const name = (draft.name ?? '').trim();
  if (!name) errors.push('schedule.err.nameRequired');
  else if (name.length > 64) errors.push('schedule.err.nameTooLong');

  const prompt = (draft.prompt ?? '').trim();
  if (!prompt) errors.push('schedule.err.promptRequired');
  else if (prompt.length > 8000) errors.push('schedule.err.promptTooLong');

  const agentId = (draft.agentId ?? '').trim();
  if (!agentId) errors.push('schedule.err.agentRequired');
  else if (agents.length > 0 && !agents.some((item) => item.agentId === agentId)) {
    errors.push('schedule.err.agentUnavailable');
  }

  const workspaceId = (draft.workspaceId ?? '').trim();
  if (!workspaceId) errors.push('schedule.err.workspaceRequired');
  else if (workspaces.length > 0 && !workspaces.some((item) => item.workspaceId === workspaceId)) {
    errors.push('schedule.err.workspaceUnavailable');
  }

  if (draft.triggerType === 'Cron') {
    if (!validCron(draft.cron)) errors.push('schedule.err.cronInvalid');
  } else if (draft.triggerType === 'Once') {
    if (!(draft.runAt ?? '').trim()) errors.push('schedule.err.runAtRequired');
  } else {
    errors.push('schedule.err.triggerRequired');
  }

  return errors;
}

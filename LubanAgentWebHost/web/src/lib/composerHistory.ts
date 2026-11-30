/**
 * 输入区历史：跨会话保留最近若干条已发送文本，供输入框 ↑/↓ 召回。
 *
 * 只存纯文本：附件与技能胶囊不落存储，召回后按 `@id` 重新解析成胶囊；
 * 斜杠命令是本地动作、不是对话内容，不入历史。
 */
const STORAGE_KEY = 'luban.web.composerHistory';
const MAX_ENTRIES = 50;

/** 读取历史（新的在前）；隐私模式读不到或存了旧格式一律按空历史处理。 */
export function composerHistory(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      : [];
  } catch {
    return [];
  }
}

/**
 * 记录一条已发送文本。
 *
 * 连续重复不重复记录；同一内容再次发送时提到最前，避免 ↑ 要按很多次才回到常用内容。
 */
export function rememberComposerInput(text: string): void {
  const value = text.trim();
  if (!value || value.startsWith('/')) return;

  const entries = composerHistory();
  if (entries[0] === value) return;

  const next = [value, ...entries.filter((item) => item !== value)].slice(0, MAX_ENTRIES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* 隐私模式或配额满：只影响下次刷新能否召回，不影响本次输入与发送 */
  }
}
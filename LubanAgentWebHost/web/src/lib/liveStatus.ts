/**
 * 会话页「生成中指示」的文案处理。
 *
 * 指示语后跟的「具体内容」只展示单行、最多 30 字（含结尾省略号）；
 * 完整内容留给悬停提示。这里只放纯函数，便于 node 直接跑单测。
 */

/** 指示语后内容的最大字数（含结尾省略号）。 */
export const LIVE_DETAIL_MAX = 30;

/** 压成单行：折叠所有空白（换行、制表符、连续空格）并去掉首尾空白。 */
export function singleLine(text: string): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** 单行化后截断到 max 个字符（按完整字符计数，含结尾 …）；未超限原样返回。 */
export function truncateDetail(text: string, max = LIVE_DETAIL_MAX): string {
  const chars = Array.from(singleLine(text));
  if (chars.length <= max) return chars.join('');
  return `${chars.slice(0, Math.max(0, max - 1)).join('')}…`;
}

/** 多行文本最后一个非空行（仅去掉首尾空白）；无内容返回空串。 */
export function lastMeaningfulLine(text: string): string {
  const lines = (text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return lines.length > 0 ? lines[lines.length - 1] : '';
}

/** 助手消息内容块的最小结构：只关心思考 / 正文文本。 */
export interface LiveTextBlock {
  kind: string;
  text?: string;
}

/**
 * 「正在思考」的具体内容：助手消息最后一个内容块为思考或正文时，取它的最后一个非空行。
 * 最后一块是工具等非文本块（等待下一段生成）或文本为空时返回空串。
 */
export function thinkingDetail(blocks: readonly LiveTextBlock[]): string {
  const last = blocks[blocks.length - 1];
  if (!last || (last.kind !== 'thinking' && last.kind !== 'text')) return '';
  return lastMeaningfulLine(last.text ?? '');
}

/** 「等待你的回答」的具体内容：第一道题的问题文本，为空时回退短标题。 */
export function questionDetail(
  questions: readonly { question?: string | null; header?: string | null }[],
): string {
  const first = questions[0];
  if (!first) return '';
  return (first.question ?? '').trim() || (first.header ?? '').trim();
}

/** 生成中指示的展示文本（30 字截断）与悬停全文。 */
export interface LiveStatusTexts {
  /** 一行展示用：指示语 + 分隔符 + 截断后的内容。 */
  display: string;
  /** 悬停提示用：指示语 + 分隔符 + 单行化后的完整内容。 */
  title: string;
}

/** 组装生成中指示的展示文本与悬停全文；内容为空时只保留指示语。 */
export function buildLiveStatusTexts(
  label: string,
  detail: string,
  separator = ' ',
): LiveStatusTexts {
  const content = singleLine(detail);
  if (!content) return { display: label, title: label };
  return {
    display: `${label}${separator}${truncateDetail(content)}`,
    title: `${label}${separator}${content}`,
  };
}

/**
 * 会话列表搜索的纯前端规则：智能大小写 + 把文本切成「普通 / 命中」片段。
 *
 * 后端 `WebSessionSearchService` 使用同一套智能大小写口径；这里只负责把返回的
 * 标题与片段渲染成可高亮的 JSX，不参与检索。
 */

export type SessionSearchScope = 'all' | 'title' | 'content';

export interface SearchHighlightSegment {
  text: string;
  hit: boolean;
}

/** 查询含 ASCII 大写字母即区分大小写；全小写 / 中文忽略大小写。 */
export function isSessionSearchCaseSensitive(query: string): boolean {
  return /[A-Z]/.test(query);
}

/** 按智能大小写把文本拆成命中 / 非命中片段，保持原始顺序与全部字符。 */
export function splitSessionSearchHighlight(text: string, query: string): SearchHighlightSegment[] {
  const needle = query.trim();
  if (!needle) return [{ text, hit: false }];

  const caseSensitive = isSessionSearchCaseSensitive(needle);
  const haystack = caseSensitive ? text : text.toLowerCase();
  const target = caseSensitive ? needle : needle.toLowerCase();

  const segments: SearchHighlightSegment[] = [];
  let from = 0;
  for (;;) {
    const index = haystack.indexOf(target, from);
    if (index < 0) break;
    if (index > from) segments.push({ text: text.slice(from, index), hit: false });
    segments.push({ text: text.slice(index, index + target.length), hit: true });
    from = index + target.length;
  }
  if (from < text.length) segments.push({ text: text.slice(from), hit: false });
  return segments.length > 0 ? segments : [{ text, hit: false }];
}
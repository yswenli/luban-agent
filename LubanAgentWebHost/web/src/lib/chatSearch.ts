/**
 * 会话内搜索：只在当前已渲染的消息内容里按子串查找。
 *
 * 高亮优先走 CSS Custom Highlight API：它用 Range 描述命中位置，不改 Solid 渲染出的 DOM；
 * 浏览器不支持时退化为给「当前命中」所在块加描边，至少保证跳转可见。
 */

export type ChatSearchRole = 'user' | 'assistant' | 'tool' | 'notice' | 'other';

export interface ChatSearchMatch {
  /** 命中的精确位置，用于高亮与滚动定位。 */
  range: Range;
  /** 命中所在块级元素：回退高亮与兜底滚动都用它。 */
  block: HTMLElement;
  role: ChatSearchRole;
  /** 消息时间原值（后端格式），由调用方决定如何本地化展示。 */
  time: string;
  /** 命中前文（已按字符截断）。 */
  before: string;
  /** 命中后文（已按字符截断）。 */
  after: string;
  /** 前 / 后文是否被截断，渲染时补省略号。 */
  lead: boolean;
  tail: boolean;
}

export interface ChatSearchResult {
  matches: ChatSearchMatch[];
  /** 命中超过上限，只返回了前 `CHAT_SEARCH_MATCH_LIMIT` 处。 */
  truncated: boolean;
}

/** 单次搜索最多处理多少处命中：避免超长会话把主线程拖住。 */
export const CHAT_SEARCH_MATCH_LIMIT = 500;

const HIGHLIGHT_ALL = 'chat-search-all';
const HIGHLIGHT_CURRENT = 'chat-search-current';
const FALLBACK_CLASS = 'chat-search-fallback-current';

/** 只搜消息内容，不搜「加载更早」「计划」「进度」这类操作区文本。 */
const MESSAGE_SELECTOR = '.msg, .notice, .compaction-divider';

/** 时间、状态等元信息不是会话正文，不参与命中。 */
const SKIP_SELECTOR = '.msg-meta, script, style, textarea, input, select, option, [data-chat-search-ignore]';

/** 片段取这些块元素的文本；找不到时退回命中节点的父元素。 */
const SNIPPET_BLOCK_SELECTOR = 'p, li, td, th, h1, h2, h3, h4, h5, h6, pre, blockquote, .bubble, .tool-head, .notice';

interface HighlightRegistryLike {
  set(name: string, highlight: unknown): void;
  delete(name: string): void;
}

interface HighlightCtor {
  new (...ranges: Range[]): unknown;
}

interface HighlightApi {
  ctor: HighlightCtor;
  registry: HighlightRegistryLike;
}

function highlightApi(): HighlightApi | null {
  const ctor = (globalThis as unknown as { Highlight?: HighlightCtor }).Highlight;
  const registry = (globalThis as unknown as { CSS?: { highlights?: HighlightRegistryLike } }).CSS?.highlights;
  return ctor && registry ? { ctor, registry } : null;
}

/**
 * 智能大小写：查询里出现大写字母就区分大小写（`HEAD` 不再命中 `ahead`），
 * 全小写或中文时忽略大小写，更符合代码 / 技术词检索习惯。
 */
export function isChatSearchCaseSensitive(query: string): boolean {
  return /[A-Z]/.test(query);
}

function isHidden(node: Node): boolean {
  const parent = node.parentElement;
  return !parent || Boolean(parent.closest('[hidden], details:not([open])'));
}

function roleOf(node: Node): ChatSearchRole {
  const parent = node.parentElement;
  if (!parent) return 'other';
  if (parent.closest('.tool-card')) return 'tool';

  const msg = parent.closest<HTMLElement>('.msg');
  const role = msg?.dataset.msgRole;
  if (role === 'user' || role === 'assistant' || role === 'tool' || role === 'notice') return role;
  if (parent.closest('.notice')) return 'notice';
  return 'other';
}

function timeOf(node: Node): string {
  const msg = node.parentElement?.closest<HTMLElement>('.msg');
  return msg?.dataset.msgTime ?? '';
}

function blockOf(node: Node, root: HTMLElement): HTMLElement {
  const parent = node.parentElement;
  const block = parent?.closest<HTMLElement>(SNIPPET_BLOCK_SELECTOR);
  if (block && root.contains(block)) return block;
  if (parent && root.contains(parent)) return parent;
  return root;
}

/** 以命中位置为中心截取上下文；偏移用 Range 计算，嵌套 <code> 等也能算准。 */
function snippetOf(block: HTMLElement, range: Range, needleLength: number): Pick<ChatSearchMatch, 'before' | 'after' | 'lead' | 'tail'> {
  const prefix = document.createRange();
  prefix.selectNodeContents(block);
  prefix.setEnd(range.startContainer, range.startOffset);
  const position = prefix.toString().length;
  const text = block.textContent ?? '';

  const start = Math.max(0, position - 26);
  const end = Math.min(text.length, position + needleLength + 52);
  return {
    before: text.slice(start, position),
    after: text.slice(position + needleLength, end),
    lead: start > 0,
    tail: end < text.length,
  };
}

/**
 * 在 `root`（消息线程容器）里找 `query` 的全部命中。
 *
 * 只覆盖当前 DOM 里已加载的内容；调用方负责在流式输出结束或加载更早历史后重跑。
 */
export function collectChatSearchMatches(root: HTMLElement, query: string): ChatSearchResult {
  const raw = query.trim();
  if (!raw) return { matches: [], truncated: false };

  const caseSensitive = isChatSearchCaseSensitive(raw);
  const needle = caseSensitive ? raw : raw.toLowerCase();

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || !node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (!parent.closest(MESSAGE_SELECTOR)) return NodeFilter.FILTER_REJECT;
      if (parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
      if (isHidden(node)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const textNodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    textNodes.push(node as Text);
  }

  const matches: ChatSearchMatch[] = [];
  let truncated = false;

  outer: for (const node of textNodes) {
    const text = node.nodeValue ?? '';
    const haystack = caseSensitive ? text : text.toLowerCase();
    let from = 0;

    for (;;) {
      const index = haystack.indexOf(needle, from);
      if (index < 0) break;
      if (matches.length >= CHAT_SEARCH_MATCH_LIMIT) {
        truncated = true;
        break outer;
      }

      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + needle.length);

      const block = blockOf(node, root);
      matches.push({
        range,
        block,
        role: roleOf(node),
        time: timeOf(node),
        ...snippetOf(block, range, needle.length),
      });

      from = index + needle.length;
    }
  }

  return { matches, truncated };
}

let fallbackBlock: HTMLElement | null = null;

/** 应用全部命中高亮，并把第 `index` 处标成当前命中。 */
export function applyChatSearchHighlight(matches: ChatSearchMatch[], index: number): void {
  const api = highlightApi();
  if (api) {
    const HighlightCtor = api.ctor;
    api.registry.set(HIGHLIGHT_ALL, new HighlightCtor(...matches.map((match) => match.range)));
    const current = matches[index];
    if (current) api.registry.set(HIGHLIGHT_CURRENT, new HighlightCtor(current.range));
    else api.registry.delete(HIGHLIGHT_CURRENT);

    // 从支持 Highlight API 的环境切回来时，清掉可能残留的兜底描边
    fallbackBlock?.classList.remove(FALLBACK_CLASS);
    fallbackBlock = null;
    return;
  }

  fallbackBlock?.classList.remove(FALLBACK_CLASS);
  fallbackBlock = matches[index]?.block ?? null;
  fallbackBlock?.classList.add(FALLBACK_CLASS);
}

/** 清除高亮（退出搜索、会话切换、组件卸载时调用）。 */
export function clearChatSearchHighlight(): void {
  const api = highlightApi();
  if (api) {
    api.registry.delete(HIGHLIGHT_ALL);
    api.registry.delete(HIGHLIGHT_CURRENT);
  }
  fallbackBlock?.classList.remove(FALLBACK_CLASS);
  fallbackBlock = null;
}
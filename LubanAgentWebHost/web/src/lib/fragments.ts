/**
 * 收拢流式输出中被「空行」切碎的文本段落。
 *
 * 上游按帧下发时可能在句子中间补出空行（形如「第二\n\n个文件已读」）。
 * 正文走 Markdown 渲染，服务端落库前已收拢；思考过程按纯文本原样铺开
 * （`.thinking-body` 的 `white-space: pre-wrap`），同样的碎片会直接摊成十几行。
 *
 * 规则与服务端 `FragmentedTextNormalizer` 保持一致：只在整段文本明显碎片化时出手，
 * 不跨越标题、列表、表格、引用、代码块等块级结构；判断为正常文档时原样返回。
 */

/** 判定为「被切碎」所需的最少段落数。 */
const MIN_PARTS = 6;

/** 不长于该长度的段落按碎片计。 */
const FRAGMENT_MAX_LENGTH = 8;

/** 判定为「被切碎」所需的最少碎片段落数。 */
const MIN_FRAGMENTS = 2;

/** 「极短残句」的字符数上限：正常写作不会有一两个字的独立段落，被空行隔开即为切碎证据。 */
const TINY_FRAGMENT_LENGTH = 2;

/** 以这些符号结尾的行按代码行处理，不作极短残句证据。 */
const CODE_TAIL_CHARACTERS = '{};]';

/** 句末标点：其后出现的空行是真实段落边界。 */
const SENTENCE_TERMINATORS = '。！？；：…!?;:）)」』】》”’"';

/** 块级行的首字符。 */
const BLOCK_STARTS = '#>-|+*`~<';

const BLANK_LINE_RUN = /(?:\r?\n){2,}/g;

/** 连续空行（行距 ≥ 2）的区间。 */
interface Span {
  start: number;
  end: number;
}

/** 收拢碎片空行；文本未被切碎（或本就是单行）时原样返回。 */
export function collapseFragmentedText(text: string | null | undefined): string {
  if (!text || !text.includes('\n')) return text ?? '';
  if (!looksFragmented(text)) return text;
  return collapse(text);
}

/**
 * 判断文本是否被流式空行切碎。代码块内容不参与判定。
 *
 * 三条判据任一成立即算切碎，覆盖实测出现的三种形态：整段重度碎片（段落多且短段多）、
 * 一条回复只被切了几处（短段占比过半）、以及只有一处切点但切出了极短残句。
 */
export function looksFragmented(text: string | null | undefined): boolean {
  if (!text || !text.includes('\n')) return false;

  const parts = splitParts(stripFencedBlocks(text));
  let fragments = 0;
  for (const part of parts) {
    if (part.length <= FRAGMENT_MAX_LENGTH && !isBlockPart(part)) fragments += 1;
  }

  // 整段重度碎片
  if (parts.length >= MIN_PARTS && fragments >= MIN_FRAGMENTS) return true;

  // 短段但过半是碎片：整段只有两三处切点、段落数到不了 MIN_PARTS
  if (fragments >= MIN_FRAGMENTS && fragments * 2 >= parts.length) return true;

  // 单处切点：切出了极短残句
  return hasTinyFragmentAtSentenceMiddle(text);
}

/**
 * 判断是否存在「极短残句被空行隔开」：一两个字的独立行、出现在句子中间（上一行未收尾、下一行非块级）。
 */
function hasTinyFragmentAtSentenceMiddle(text: string): boolean {
  const fences = findFencedBlocks(text);
  const inInlineCode = buildInlineCodeMap(text, fences);

  BLANK_LINE_RUN.lastIndex = 0;
  let match: RegExpExecArray | null;
  let found = false;
  while (!found && (match = BLANK_LINE_RUN.exec(text)) !== null) {
    const start = match.index;
    if (insideAny(fences, start)) continue;

    const prevLineStart = firstNonSpaceOfLine(text, start - 1);
    if (prevLineStart < 0) continue;

    let prevLineEnd = start;
    while (prevLineEnd > prevLineStart && (text[prevLineEnd - 1] === ' ' || text[prevLineEnd - 1] === '\t')) {
      prevLineEnd -= 1;
    }

    const lineLength = prevLineEnd - prevLineStart;
    if (lineLength <= 0 || lineLength > TINY_FRAGMENT_LENGTH) continue;

    const tail = text[prevLineEnd - 1];
    if (SENTENCE_TERMINATORS.includes(tail) || CODE_TAIL_CHARACTERS.includes(tail)) continue;

    // 行内代码里的空行不是正文碎片
    if (inInlineCode[prevLineStart] || inInlineCode[prevLineEnd - 1]) continue;

    if (isBlockStart(text, prevLineStart)) continue;

    let nextIndex = start + match[0].length;
    while (nextIndex < text.length && (text[nextIndex] === ' ' || text[nextIndex] === '\t')) nextIndex += 1;
    if (nextIndex >= text.length || isBlockStart(text, nextIndex)) continue;

    found = true;
  }

  BLANK_LINE_RUN.lastIndex = 0;
  return found;
}

/** 逐处判断空行是否该收拢；代码块内的空行原样保留。 */
function collapse(text: string): string {
  const fences = findFencedBlocks(text);
  const inInlineCode = buildInlineCodeMap(text, fences);
  let out = '';
  let last = 0;

  BLANK_LINE_RUN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = BLANK_LINE_RUN.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    out += text.slice(last, start);
    last = end;

    if (insideAny(fences, start)) {
      out += match[0];
      continue;
    }

    const prev = start > 0 ? text[start - 1] : '\0';
    let nextIndex = end;
    while (nextIndex < text.length && (text[nextIndex] === ' ' || text[nextIndex] === '\t')) nextIndex += 1;
    const next = nextIndex < text.length ? text[nextIndex] : '\0';

    // 上一行若是表格行、标题、列表项等块级结构，空行同样必须保留
    const prevLineStart = firstNonSpaceOfLine(text, start - 1);
    const keep =
      prev === '\0' ||
      next === '\0' ||
      SENTENCE_TERMINATORS.includes(prev) ||
      isBlockStart(text, nextIndex) ||
      isBlockStart(text, prevLineStart);
    if (keep) {
      out += match[0].includes('\r') ? '\r\n\r\n' : '\n\n';
      continue;
    }

    // 无空格的情况下直接拼接：英文单词相接补一个空格；数字相接不补，避免把「462」还原成「4 62」
    // （行内代码里一律不补，避免破坏路径与标识符）
    if (
      start > 0 &&
      !inInlineCode[start - 1] &&
      isAsciiLetterOrDigit(prev) &&
      isAsciiLetterOrDigit(next) &&
      !(isAsciiDigit(prev) && isAsciiDigit(next))
    ) {
      out += ' ';
    }
  }

  return out + text.slice(last);
}

/** 去掉围栏代码块后的文本，用于碎片化判定（避免把代码里的空行算成碎片）。 */
function stripFencedBlocks(text: string): string {
  const fences = findFencedBlocks(text);
  if (fences.length === 0) return text;

  let out = '';
  let last = 0;
  for (const span of fences) {
    out += text.slice(last, span.start);
    out += '\n';
    last = span.end;
  }
  return out + text.slice(last);
}

/** 按空行切段，去掉首尾空白并丢弃空段。 */
function splitParts(text: string): string[] {
  const parts: string[] = [];
  let last = 0;
  BLANK_LINE_RUN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = BLANK_LINE_RUN.exec(text)) !== null) {
    addPart(parts, text, last, match.index);
    last = match.index + match[0].length;
  }
  addPart(parts, text, last, text.length);
  return parts;
}

function addPart(parts: string[], text: string, start: number, end: number): void {
  let s = start;
  let e = end;
  while (s < e && isWhiteSpace(text[s])) s += 1;
  while (e > s && isWhiteSpace(text[e - 1])) e -= 1;
  if (e > s) parts.push(text.slice(s, e));
}

/** 判断段落本身是不是块级 Markdown 结构（标题 / 列表 / 表格 / 分隔线 / 代码围栏）。 */
function isBlockPart(part: string): boolean {
  if (part.length === 0) return true;
  if (BLOCK_STARTS.includes(part[0])) return true;

  if (isAsciiDigit(part[0])) {
    let i = 0;
    while (i < part.length && isAsciiDigit(part[i])) i += 1;
    if (i < part.length && (part[i] === '.' || part[i] === ')') && (i + 1 >= part.length || part[i + 1] === ' ')) {
      return true;
    }
  }

  for (const ch of part) {
    if (!'-*_=|#+~. '.includes(ch)) return false;
  }
  return true;
}

/** 判断指定位置的字符是否开启一个块级行（行首已跳过缩进）。 */
function isBlockStart(text: string, index: number): boolean {
  if (index < 0 || index >= text.length) return true;

  const c = text[index];
  if (c === '*') return index + 1 < text.length && text[index + 1] === ' ';
  if (c === '-') return index + 1 < text.length && (text[index + 1] === ' ' || text[index + 1] === '-');
  if (c === '`') return index + 2 < text.length && text[index + 1] === '`' && text[index + 2] === '`';
  if (BLOCK_STARTS.includes(c)) return true;

  if (isAsciiDigit(c)) {
    let i = index;
    while (i < text.length && isAsciiDigit(text[i])) i += 1;
    return i < text.length && text[i] === '.' && (i + 1 >= text.length || text[i + 1] === ' ');
  }
  return false;
}

/** 返回 `pos` 所在行第一个非空白字符的下标；空行返回 -1。 */
function firstNonSpaceOfLine(text: string, pos: number): number {
  if (pos < 0 || text.length === 0) return -1;

  const start = text.lastIndexOf('\n', Math.min(pos, text.length - 1)) + 1;
  let i = start;
  while (i < text.length && (text[i] === ' ' || text[i] === '\t')) i += 1;
  return i < text.length ? i : -1;
}

/** 找出所有围栏代码块（``` 或 ~~~）的区间；未闭合的围栏保护到文末。 */
function findFencedBlocks(text: string): Span[] {
  const fences: Span[] = [];
  let lineStart = 0;
  let openStart = -1;
  let openChar = '\0';

  while (lineStart <= text.length) {
    let lineEnd = text.indexOf('\n', lineStart);
    if (lineEnd < 0) lineEnd = text.length;

    let p = lineStart;
    while (p < lineEnd && (text[p] === ' ' || text[p] === '\t')) p += 1;

    if (
      p + 2 < text.length &&
      (text[p] === '`' || text[p] === '~') &&
      text[p + 1] === text[p] &&
      text[p + 2] === text[p]
    ) {
      if (openStart < 0) {
        openStart = lineStart;
        openChar = text[p];
      } else if (text[p] === openChar) {
        fences.push({ start: openStart, end: lineEnd });
        openStart = -1;
      }
    }

    if (lineEnd >= text.length) break;
    lineStart = lineEnd + 1;
  }

  if (openStart >= 0) fences.push({ start: openStart, end: text.length });
  return fences;
}

/** 标记每个字符是否处于行内代码（`...`）之内；围栏代码块整体跳过。 */
function buildInlineCodeMap(text: string, fences: Span[]): boolean[] {
  const map = new Array<boolean>(text.length).fill(false);
  let inside = false;
  let i = 0;

  while (i < text.length) {
    const fence = fences.find((f) => i >= f.start && i < f.end);
    if (fence) {
      i = fence.end;
      inside = false;
      continue;
    }

    if (text[i] === '`') {
      let run = 1;
      while (i + run < text.length && text[i + run] === '`') run += 1;
      if (run >= 3) {
        i += run;
        continue;
      }
      inside = !inside;
      map[i] = inside;
      i += run;
      continue;
    }

    map[i] = inside;
    i += 1;
  }

  return map;
}

function insideAny(fences: Span[], index: number): boolean {
  return fences.some((span) => index >= span.start && index < span.end);
}

function isAsciiDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

function isAsciiLetterOrDigit(ch: string): boolean {
  return (ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');
}

function isWhiteSpace(ch: string): boolean {
  return /\s/.test(ch);
}

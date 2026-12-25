import { createEffect, onCleanup, onMount } from 'solid-js';
import { t } from '../i18n';
import { isImageMediaType } from '../lib/format';
import { splitInlineContent } from '../lib/inlineContent';
import { fileGlyph, fileKindClass } from '../lib/workspaceFiles';
import { SKILL_CHIP_ICON } from './SkillChip';

/** 输入区内联附件的显示数据；真源是 store 的 PendingAttachment。 */
export interface ComposerAttachment {
  id: string;
  fileName: string;
  mediaType?: string;
  previewUrl?: string;
  previewSrc?: string;
  status: 'uploading' | 'ready' | 'error';
}

/**
 * 编辑器内的不可变插入点快照。
 *
 * 不用活的 Range：Range 边界会随之后的 DOM 变更漂移（拆分文本、删除节点），
 * 批量插入或跨入口（文件选择器、拖放）复用时位置会失准。快照只记节点引用 + 当时偏移，
 * 真正插入前再重建 Range 并校验节点仍在编辑器内。
 */
export interface ComposerAnchor {
  startContainer: Node;
  startOffset: number;
  endContainer: Node;
  endOffset: number;
}

/**
 * 输入区富文本编辑器：`@技能` 以「图标 + 名称」胶囊形式内嵌。
 *
 * 为什么不是 textarea：胶囊带图标与内边距，宽度大于同长度文本，
 * textarea 的光标与换行按纯文本宽度计算，一出现胶囊就整体错位；
 * 只有把胶囊做成真实 DOM 节点，光标、选区、点击才能跟着它走。
 *
 * 对外只有纯文本：`onInput` 上报序列化结果（胶囊还原成 `@id`），
 * 发送链路（submit / optimize）无需知道胶囊存在。
 */

/** 胶囊显示用的引用信息：`id` 参与序列化，`label` 只是显示名；`kind` 区分技能 / MCP。 */
export interface ComposerSkill {
  id: string;
  label: string;
  kind?: 'skill' | 'mcp';
}

/**
 * 光标前的 `@token` / `#token` 及其 DOM 定位。
 * 调用方把它当作不透明句柄：只用于回传给 `applyToken` / `removeToken`，不要读 `node` 系列字段。
 */
export interface MentionToken {
  /** `@` 之后的输入片段（可能为空串，即刚敲下 `@`）。 */
  query: string;
  node: Text;
  nodeStart: number;
  nodeEnd: number;
}

export interface ComposerEditorHandle {
  /** 当前内容的纯文本（胶囊序列化为 `@id`）。 */
  text(): string;
  /** 整段替换内容；`hydrate` 为真时把能解析到的 `@id` 还原成胶囊。 */
  setText(text: string, hydrate?: boolean): void;
  clear(): void;
  focus(): void;
  /** 光标前的 `@token`；不满足条件返回 null。 */
  tokenAtCaret(): MentionToken | null;
  /** 光标前的 `#token`（Agent 选择器）；不满足条件返回 null。 */
  agentTokenAtCaret(): MentionToken | null;
  /** 删除 token 覆盖的文本（`agentTokenAtCaret` 选完后抹掉 `#query`），光标留在删除点。 */
  removeToken(token: MentionToken): void;
  /** 光标是否在首行（含空内容）；多行内容里 ↑ 属于光标移动，不做历史召回。 */
  caretAtFirstLine(): boolean;
  /** 把 token 原地替换成技能胶囊（token 必须是最近一次 `tokenAtCaret` 的返回值）。 */
  applyToken(token: MentionToken, skill: ComposerSkill): void;
  /**
   * 在插入点（显式锚点 → 当前选区 → 最近光标 → 文末）处追加附件胶囊；
   * 非折叠选区会被替换。返回插入内容之后的锚点，供同一批下一枚接续追加。
   */
  insertAttachments(items: ComposerAttachment[], anchor?: ComposerAnchor): ComposerAnchor | undefined;
  /** 捕获当前插入点快照：编辑器内选区优先，其次最近一次编辑器内光标；都没有返回 null。 */
  captureAnchor(): ComposerAnchor | null;
  removeAttachment(id: string): void;
  /** 外部删除/状态更新后对齐 DOM；仅 id 集合或 src 变化时写 DOM，返回是否变化。 */
  syncAttachments(items: ComposerAttachment[]): boolean;
  /** DOM 中仍在 pending 且非 error 的胶囊 id，按 DOM 顺序。 */
  attachmentIds(): string[];
}

export interface ComposerEditorProps {
  placeholder: string;
  disabled?: boolean;
  /** 内容变化（含程序化 setText / 胶囊增删）。 */
  onInput: (text: string) => void;
  /** 光标位置可能变化（输入、点击、方向键），用于重算候选。 */
  onCaret?: () => void;
  /** 把已完整键入的 `@id` 解析成胶囊；返回 null 表示保留纯文本。 */
  resolveSkill?: (id: string) => ComposerSkill | null;
  api?: (handle: ComposerEditorHandle) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** 仅处理带文件的粘贴（图片/文件附件）；第二参数为粘贴时的不可变插入点快照。 */
  onPaste?: (event: ClipboardEvent, anchor?: ComposerAnchor) => void;
  /** 默认 false：不传则本组件不接收附件（Agent 草稿页即此形态）。 */
  attachmentsEnabled?: boolean;
  /** 判断 id 是否仍是有效附件（在 pending 且非 error）；缺省一律有效。 */
  isAttachmentValid?: (id: string) => boolean;
  /** 回填时把 `[[img:N]]` 解析成附件胶囊；取不到返回 null，标记保留纯文本。 */
  resolveAttachment?: (index: number) => ComposerAttachment | null;
  onRemoveAttachment?: (id: string) => void;
  onOpenAttachment?: (id: string) => void;
}

/** 允许出现在 `@token` 里的字符：路径特征（`@D:\a.cs`、`@./src`）不算技能。 */
const TOKEN_BEFORE = /(^|\s)@([^\s@\\/:~]*)$/;
/** Agent 选择器的 `#token`：与 `@` 同形，但 `#` 本身不算 token 内容。 */
const AGENT_TOKEN_BEFORE = /(^|\s)#([^\s#@\\/:~]*)$/;
export function ComposerEditor(props: ComposerEditorProps) {
  let editorEl!: HTMLDivElement;
  /** 最近一次编辑器内的光标/选区快照：失焦上传、文件选择器、拖放等入口都从它取插入点。 */
  let lastCaret: ComposerAnchor | null = null;

  function makeChip(skill: ComposerSkill): HTMLSpanElement {
    const chip = document.createElement('span');
    chip.className = 'mention-chip';
    chip.contentEditable = 'false';
    chip.dataset.chipId = skill.id;
    chip.title = t(skill.kind === 'mcp' ? 'composer.mcpPill' : 'composer.skillPill', { name: skill.id });

    const icon = document.createElement('span');
    icon.className = 'chip-icon';
    icon.innerHTML = SKILL_CHIP_ICON;

    const name = document.createElement('span');
    name.className = 'chip-name';
    name.textContent = skill.label;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-x';
    remove.tabIndex = -1;
    remove.title = t('common.remove');
    remove.textContent = '×';
    // 按下就阻止默认行为，避免点 × 时输入区失焦、候选弹层跟着关掉
    remove.addEventListener('mousedown', (event) => event.preventDefault());
    remove.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      removeChip(chip);
    });

    chip.appendChild(icon);
    chip.appendChild(name);
    chip.appendChild(remove);
    // 胶囊整体不可编辑：按下即可聚焦输入区，点一下把光标放到胶囊之后，随后退格整体删除
    chip.addEventListener('mousedown', (event) => event.preventDefault());
    chip.addEventListener('click', (event) => {
      event.preventDefault();
      editorEl.focus();
      placeCaretAfter(chip);
      notifyCaret();
    });
    return chip;
  }

  function isChip(node: Node | null): node is HTMLElement {
    return (
      !!node &&
      node.nodeType === Node.ELEMENT_NODE &&
      !!(node as HTMLElement).dataset?.chipId
    );
  }

  function isAttachmentChip(node: Node | null): node is HTMLElement {
    return (
      !!node &&
      node.nodeType === Node.ELEMENT_NODE &&
      !!(node as HTMLElement).dataset?.attachmentId
    );
  }

  /** 插入点容器是否合法：在编辑器内、是文本/元素节点，且不落在胶囊内部。 */
  function isEditorPoint(node: Node | null | undefined): node is Node {
    if (!node || !editorEl || !editorEl.contains(node)) return false;
    if (node.nodeType !== Node.TEXT_NODE && node.nodeType !== Node.ELEMENT_NODE) return false;
    const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
    return !element?.closest('[data-chip-id], [data-attachment-id]');
  }

  /** 文本节点按字符长度、元素节点按子节点数量取最大合法偏移。 */
  function maxOffsetOf(node: Node): number {
    return node.nodeType === Node.TEXT_NODE ? (node as Text).data.length : node.childNodes.length;
  }

  function clampOffset(node: Node, offset: number): number {
    const safe = Number.isFinite(offset) ? Math.trunc(offset) : 0;
    return Math.max(0, Math.min(safe, maxOffsetOf(node)));
  }

  function snapshotRange(range: Range): ComposerAnchor {
    return {
      startContainer: range.startContainer,
      startOffset: range.startOffset,
      endContainer: range.endContainer,
      endOffset: range.endOffset,
    };
  }

  /** 当前选区在编辑器内且落点合法时返回快照，否则 null。 */
  function currentAnchor(): ComposerAnchor | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    if (!isEditorPoint(range.startContainer) || !isEditorPoint(range.endContainer)) return null;
    return snapshotRange(range);
  }

  /** 把不可变快照还原成 Range；节点已脱离编辑器/文档时返回 null。 */
  function rangeFromAnchor(anchor: ComposerAnchor): Range | null {
    if (!isEditorPoint(anchor.startContainer) || !isEditorPoint(anchor.endContainer)) return null;
    if (!anchor.startContainer.isConnected || !anchor.endContainer.isConnected) return null;
    const range = document.createRange();
    try {
      range.setStart(anchor.startContainer, clampOffset(anchor.startContainer, anchor.startOffset));
      range.setEnd(anchor.endContainer, clampOffset(anchor.endContainer, anchor.endOffset));
    } catch {
      return null;
    }
    return range;
  }

  /** 插入点解析顺序：显式锚点 → 当前选区 → 最近光标 → 文末兜底。 */
  function resolveInsertionRange(anchor?: ComposerAnchor | null): Range {
    for (const candidate of [anchor, currentAnchor(), lastCaret]) {
      if (!candidate) continue;
      const range = rangeFromAnchor(candidate);
      if (range) return range;
    }
    const fallback = document.createRange();
    fallback.setStart(editorEl, editorEl.childNodes.length);
    fallback.collapse(true);
    return fallback;
  }

  function captureAnchor(): ComposerAnchor | null {
    const direct = currentAnchor();
    if (direct) return direct;
    if (lastCaret && rangeFromAnchor(lastCaret)) return lastCaret;
    return null;
  }

  /** 光标/选区变化时刷新「最近光标」（只在选区位于编辑器内时更新，失焦后保留最后一次）。 */
  function trackSelection(): void {
    const anchor = currentAnchor();
    if (anchor) lastCaret = anchor;
  }

  function attachmentSrc(item: ComposerAttachment): string {
    return item.previewUrl || item.previewSrc || '';
  }

  /** 胶囊左侧前导元素：图片走 16×16 缩略图；其余文件用与工作区文件列表同款的扩展名徽章。 */
  function attachmentLeading(item: ComposerAttachment): HTMLElement {
    if (isImageMediaType(item.mediaType)) {
      const thumb = document.createElement('img');
      thumb.className = 'attachment-thumb';
      thumb.src = attachmentSrc(item);
      thumb.alt = '';
      return thumb;
    }
    const badge = document.createElement('span');
    badge.className = `attachment-glyph ws-glyph ${fileKindClass(item.fileName)}`;
    badge.textContent = fileGlyph(item.fileName);
    return badge;
  }

  /** 附件胶囊：`@技能` 胶囊同款不可编辑节点，内部 16×16 前导图标 + 文件名 + 删除按钮。 */
  function makeAttachmentChip(item: ComposerAttachment): HTMLSpanElement {
    const chip = document.createElement('span');
    chip.className = 'mention-chip inline-attachment-chip';
    chip.contentEditable = 'false';
    chip.dataset.attachmentId = item.id;
    chip.title = item.fileName;
    chip.classList.toggle('uploading', item.status === 'uploading');
    chip.classList.toggle('error', item.status === 'error');

    const leading = attachmentLeading(item);
    const isImage = isImageMediaType(item.mediaType);
    chip.dataset.isImage = isImage ? '1' : '0';

    const name = document.createElement('span');
    name.className = 'chip-name';
    name.textContent = item.fileName;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-x';
    remove.tabIndex = -1;
    remove.title = t('common.remove');
    remove.textContent = '×';
    remove.addEventListener('mousedown', (event) => event.preventDefault());
    remove.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      removeInlineChip(chip);
    });

    chip.appendChild(leading);
    chip.appendChild(name);
    chip.appendChild(remove);
    chip.addEventListener('mousedown', (event) => event.preventDefault());
    chip.addEventListener('click', (event) => {
      event.preventDefault();
      editorEl.focus();
      placeCaretAfter(chip);
      notifyCaret();
      const id = chip.dataset.attachmentId;
      // 仅图片缩略图可点开全屏查看器；非图片徽章不响应
      if (id && chip.dataset.isImage === '1') props.onOpenAttachment?.(id);
    });
    return chip;
  }

  /**
   * 在 parent 内按节点类型夹取偏移后插入 fragment：
   * 文本节点拆字符（偏移按字符长度），元素节点按子节点下标。
   */
  function insertFragmentAt(parent: Node, offset: number, fragment: DocumentFragment): void {
    const at = clampOffset(parent, offset);
    if (parent.nodeType === Node.TEXT_NODE) {
      const rest = (parent as Text).splitText(at);
      parent.parentNode?.insertBefore(fragment, rest);
      return;
    }
    parent.insertBefore(fragment, parent.childNodes[at] ?? null);
  }

  function placeCaretAfter(node: Node): void {
    const parent = node.parentNode;
    if (!parent) return;
    const index = Array.prototype.indexOf.call(parent.childNodes, node) as number;
    collapseCaretTo(parent, index + 1);
  }

  function collapseCaretTo(node: Node, offset: number): void {
    const safe = clampOffset(node, offset);
    const range = document.createRange();
    range.setStart(node, safe);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    // 程序化移动光标同步记为「最近光标」，不依赖异步的 selectionchange
    if (isEditorPoint(node)) {
      lastCaret = { startContainer: node, startOffset: safe, endContainer: node, endOffset: safe };
    }
  }

  function removeInlineChip(chip: HTMLElement): void {
    const parent = chip.parentNode;
    if (!parent) return;
    const attachmentId = chip.dataset.attachmentId;
    const next = chip.nextSibling;
    // 胶囊后自动补了一个空格：删除时一并吞掉，避免留下两个空格
    if (next && next.nodeType === Node.TEXT_NODE) {
      (next as Text).data = (next as Text).data.replace(/^[ \u00a0]+/, '');
    }
    const index = Array.prototype.indexOf.call(parent.childNodes, chip) as number;
    chip.remove();
    editorEl.focus();

    if (next && next.nodeType === Node.TEXT_NODE && next.isConnected) {
      collapseCaretTo(next, 0);
    } else {
      collapseCaretTo(parent, Math.max(0, Math.min(index, parent.childNodes.length)));
    }
    if (attachmentId) props.onRemoveAttachment?.(attachmentId);
    emitInput();
  }

  /** 保留技能胶囊的旧调用入口。 */
  function removeChip(chip: HTMLElement): void {
    removeInlineChip(chip);
  }

  /** 序列化：文本取原文，`<br>` / 块级元素还原成换行，技能胶囊还原成 `@id`，附件胶囊还原成 `[[img:N]]`。 */
  function serialize(): string {
    const out: string[] = [];
    let imageOrdinal = 0;
    const walk = (node: Node): void => {
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) {
          out.push((child.nodeValue ?? '').replace(/\u00a0/g, ' '));
          continue;
        }
        if (child.nodeName === 'BR') {
          out.push('\n');
          continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE) continue;
        const element = child as HTMLElement;
        if (element.dataset.chipId) {
          out.push(`@${element.dataset.chipId}`);
          continue;
        }
        if (element.dataset.attachmentId) {
          // 与 attachmentIds() 同口径：无效（如上传失败）附件不参与编号，
          // 否则 [[img:N]] 的 N 会与实际发送的 pending 数组错位
          if (props.isAttachmentValid?.(element.dataset.attachmentId) ?? true) {
            out.push(`[[img:${++imageOrdinal}]]`);
          }
          continue;
        }
        // 粘贴/回车可能留下 div/p：当作换行，避免多行被粘成一行
        const block = element.nodeName === 'DIV' || element.nodeName === 'P';
        if (block) {
          const last = out[out.length - 1] ?? '';
          if (last && !last.endsWith('\n')) out.push('\n');
        }
        walk(element);
      }
    };
    walk(editorEl);
    return out.join('').replace(/\u200b/g, '');
  }

  function syncEmpty(): void {
    editorEl.classList.toggle('is-empty', serialize().trim() === '');
  }

  function emitInput(): void {
    syncEmpty();
    props.onInput(serialize());
    notifyCaret();
  }

  function notifyCaret(): void {
    props.onCaret?.();
  }

  function tokenAtCaret(): MentionToken | null {
    if (!editorEl) return null;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) return null;
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !editorEl.contains(node)) return null;
    const text = (node as Text).data;
    const before = text.slice(0, range.startOffset);
    const match = TOKEN_BEFORE.exec(before);
    if (!match) return null;
    const query = match[2];
    return {
      query,
      node: node as Text,
      nodeStart: range.startOffset - query.length - 1,
      nodeEnd: range.startOffset,
    };
  }

  /** 光标前的 `#token`；正则与 `@` 同形，`nodeStart` 指向 `#`。 */
  function agentTokenAtCaret(): MentionToken | null {
    if (!editorEl) return null;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) return null;
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !editorEl.contains(node)) return null;
    const text = (node as Text).data;
    const before = text.slice(0, range.startOffset);
    const match = AGENT_TOKEN_BEFORE.exec(before);
    if (!match) return null;
    const query = match[2];
    return {
      query,
      node: node as Text,
      nodeStart: range.startOffset - query.length - 1,
      nodeEnd: range.startOffset,
    };
  }

  /** 抹掉 token 覆盖的文本（不插入胶囊），光标落到删除点。 */
  function removeToken(token: MentionToken): void {
    const { node } = token;
    if (!node.isConnected || !editorEl.contains(node)) return;
    const text = node.data;
    const start = Math.max(0, Math.min(token.nodeStart, text.length));
    const end = Math.max(start, Math.min(token.nodeEnd, text.length));
    node.data = text.slice(0, start) + text.slice(end);
    editorEl.focus();
    collapseCaretTo(node, start);
    emitInput();
  }

  /**
   * 光标之前是否没有换行：`<br>` 由 Shift+Enter 产生，`div` / `p` 由粘贴带入，
   * 序列化时都还原成换行（见 `serialize`），因此一并算作已跨行。
   */
  function caretAtFirstLine(): boolean {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;
    const range = selection.getRangeAt(0);
    // 有选区时 ↑ 先收拢选区，不做召回
    if (!range.collapsed || !editorEl.contains(range.startContainer)) return false;
    const before = range.cloneRange();
    before.selectNodeContents(editorEl);
    before.setEnd(range.startContainer, range.startOffset);
    return !before.cloneContents().querySelector('br, div, p');
  }

  function applyToken(token: MentionToken, skill: ComposerSkill): void {
    const { node } = token;
    if (!node.isConnected || !editorEl.contains(node)) return;
    const text = node.data;
    // 先定位再改文本：改完 node 的偏移就失效了
    const after = text.slice(token.nodeEnd);
    node.data = text.slice(0, token.nodeStart);

    const parent = node.parentNode;
    if (!parent) return;
    const chip = makeChip(skill);
    parent.insertBefore(chip, node.nextSibling);
    // 与手写 `@id ` 同口径：胶囊后补一个空格，吞掉原位置的重复空白
    const tail = document.createTextNode(` ${after.replace(/^[ \u00a0]+/, '')}`);
    parent.insertBefore(tail, chip.nextSibling);

    editorEl.focus();
    collapseCaretTo(tail, 1);
    emitInput();
  }

  /** 一行纯文本按 `@id` / `[[img:N]]` 拆开：能解析的落成胶囊，其余保持文本。 */
  function appendInline(line: string, parent: Node, hydrate: boolean): void {
    if (!hydrate) {
      parent.appendChild(document.createTextNode(line));
      return;
    }
    const segments = splitInlineContent(
      line,
      (id) => props.resolveSkill?.(id) ?? null,
      () => true,
    );
    for (const segment of segments) {
      if (segment.kind === 'text') {
        parent.appendChild(document.createTextNode(segment.text));
      } else if (segment.kind === 'skill' && segment.skill) {
        parent.appendChild(makeChip(segment.skill));
      } else if (segment.kind === 'image' && segment.attachmentIndex) {
        const item = props.resolveAttachment?.(segment.attachmentIndex) ?? null;
        if (item) parent.appendChild(makeAttachmentChip(item));
        else parent.appendChild(document.createTextNode(`[[img:${segment.attachmentIndex}]]`));
      }
    }
  }

  function setText(text: string, hydrate = true): void {
    editorEl.replaceChildren();
    lastCaret = null;
    const lines = text.split('\n');
    lines.forEach((line, index) => {
      if (index > 0) editorEl.appendChild(document.createElement('br'));
      appendInline(line, editorEl, hydrate);
    });
    emitInput();
  }

  function clear(): void {
    setText('');
  }

  function focus(): void {
    editorEl.focus();
    const end = editorEl.childNodes.length;
    const range = document.createRange();
    range.setStart(editorEl, end);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    lastCaret = { startContainer: editorEl, startOffset: end, endContainer: editorEl, endOffset: end };
  }

  /** 光标紧邻胶囊（或胶囊后那个空格）时，退格整体删掉胶囊。 */
  function deleteChipBefore(): boolean {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !selection.isCollapsed) return false;
    const range = selection.getRangeAt(0);
    const container = range.startContainer;
    const offset = range.startOffset;
    let prev: Node | null = null;
    if (container.nodeType === Node.TEXT_NODE) {
      if (offset === 0) prev = container.previousSibling;
      else if (offset === 1 && /^[ \u00a0]/.test((container as Text).data)) prev = container.previousSibling;
    } else {
      prev = container.childNodes[offset - 1] ?? null;
    }
    if (isChip(prev) || isAttachmentChip(prev)) {
      removeInlineChip(prev);
      return true;
    }
    return false;
  }

  /** 空格处把已完整键入的 `@id` 落成胶囊；返回 true 表示已消费这次按键。 */
  function convertAtCaret(): boolean {
    const token = tokenAtCaret();
    if (!token || !token.query) return false;
    const skill = props.resolveSkill?.(token.query) ?? null;
    if (!skill) return false;
    applyToken(token, skill);
    return true;
  }

  /** Shift+Enter：插一个换行，并在后面留一个零宽占位（不占文本，序列化时剔除）。 */
  function insertLineBreak(): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) range.deleteContents();
    const br = document.createElement('br');
    const filler = document.createTextNode('\u200b');
    range.insertNode(filler);
    filler.parentNode?.insertBefore(br, filler);
    collapseCaretTo(filler, 0);
    emitInput();
  }

  /** 粘贴纯文本：按行插入 `<br>`，末尾留零宽占位放光标（不经 execCommand，换行不会被吞）。 */
  function insertPlainText(value: string): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) range.deleteContents();

    const fragment = document.createDocumentFragment();
    value.replace(/\r\n?/g, '\n').split('\n').forEach((line, index) => {
      if (index > 0) fragment.appendChild(document.createElement('br'));
      if (line) fragment.appendChild(document.createTextNode(line));
    });
    const filler = document.createTextNode('\u200b');
    fragment.appendChild(filler);
    range.insertNode(fragment);
    collapseCaretTo(filler, 0);
    emitInput();
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.isComposing) return;

    if (event.key === 'Enter' && event.shiftKey) {
      event.preventDefault();
      insertLineBreak();
      return;
    }

    if (event.key === ' ' || event.key === 'Spacebar') {
      if (convertAtCaret()) {
        event.preventDefault();
        return;
      }
    }

    if (event.key === 'Backspace' && deleteChipBefore()) {
      event.preventDefault();
      return;
    }

    // 候选导航与发送仍由页面决定
    props.onKeyDown?.(event);
  }

  function handleKeyUp(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
      notifyCaret();
    }
  }

  /**
   * 在插入点处追加附件胶囊：显式锚点 → 当前选区 → 最近光标 → 文末兜底。
   * 非折叠选区会被替换，选区里被删掉的附件胶囊同步通知外部队列。
   * 返回插入内容之后的锚点，批量追加时逐枚接续，保证顺序且始终排在上一个后面。
   */
  function insertAttachments(items: ComposerAttachment[], anchor?: ComposerAnchor): ComposerAnchor | undefined {
    if (!props.attachmentsEnabled || items.length === 0) return anchor;
    const range = resolveInsertionRange(anchor);

    // 选区替换：先整体删掉选中内容；其中包含的附件胶囊要通知外部移除，避免队列残留
    const removedIds: string[] = [];
    if (!range.collapsed) {
      range.cloneContents().querySelectorAll<HTMLElement>('[data-attachment-id]').forEach((chip) => {
        const id = chip.dataset.attachmentId;
        if (id) removedIds.push(id);
      });
      range.deleteContents();
      range.collapse(true);
    }

    const fragment = document.createDocumentFragment();
    for (const item of items) fragment.appendChild(makeAttachmentChip(item));
    const filler = document.createTextNode('\u200b');
    fragment.appendChild(filler);
    insertFragmentAt(range.startContainer, range.startOffset, fragment);

    editorEl.focus();
    const caretOffset = (filler as Text).data.length;
    collapseCaretTo(filler, caretOffset);
    for (const id of removedIds) props.onRemoveAttachment?.(id);
    emitInput();

    return {
      startContainer: filler,
      startOffset: caretOffset,
      endContainer: filler,
      endOffset: caretOffset,
    };
  }

  function removeAttachment(id: string): void {
    const chip = Array.from(editorEl.querySelectorAll<HTMLElement>('[data-attachment-id]')).find(
      (node) => node.dataset.attachmentId === id,
    );
    if (chip) removeInlineChip(chip);
  }

  /** 外部状态变化后对齐 DOM；返回是否真的改过（供调用方避免 effect 循环）。 */
  function syncAttachments(items: ComposerAttachment[]): boolean {
    let changed = false;
    const byId = new Map(items.map((item) => [item.id, item]));
    const chips = Array.from(editorEl.querySelectorAll<HTMLElement>('[data-attachment-id]'));
    for (const chip of chips) {
      const id = chip.dataset.attachmentId;
      const item = id ? byId.get(id) : undefined;
      if (!item) {
        chip.remove();
        changed = true;
        continue;
      }
      const thumb = chip.querySelector<HTMLImageElement>('.attachment-thumb');
      const src = attachmentSrc(item);
      // 比较 attribute 而非 .src：后者会被浏览器补成绝对 URL，相对路径会永远判为变化
      if (thumb && thumb.getAttribute('src') !== src) {
        thumb.setAttribute('src', src);
        changed = true;
      }
      const uploading = item.status === 'uploading';
      const error = item.status === 'error';
      if (chip.classList.contains('uploading') !== uploading || chip.classList.contains('error') !== error) {
        chip.classList.toggle('uploading', uploading);
        chip.classList.toggle('error', error);
        changed = true;
      }
    }
    if (changed) emitInput();
    return changed;
  }

  function attachmentIds(): string[] {
    return Array.from(editorEl.querySelectorAll<HTMLElement>('[data-attachment-id]'))
      .map((chip) => chip.dataset.attachmentId ?? '')
      .filter((id) => !!id && (props.isAttachmentValid?.(id) ?? true));
  }

  function handlePaste(event: ClipboardEvent): void {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length > 0) {
      props.onPaste?.(event, captureAnchor() ?? undefined);
      return;
    }
    // 只收纯文本：富文本粘贴会把外部样式塞进输入区
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain') ?? '';
    if (text) insertPlainText(text);
  }

  createEffect(() => {
    if (!editorEl) return;
    editorEl.contentEditable = props.disabled ? 'false' : 'true';
  });

  onMount(() => {
    // 用户拖动选区、点选光标都会触发；只记录落在编辑器内的位置，失焦后仍保留最后一次
    document.addEventListener('selectionchange', trackSelection);
  });
  onCleanup(() => {
    document.removeEventListener('selectionchange', trackSelection);
  });

  const handle: ComposerEditorHandle = {
    text: serialize,
    setText,
    clear,
    focus,
    tokenAtCaret,
    agentTokenAtCaret,
    removeToken,
    caretAtFirstLine,
    applyToken,
    insertAttachments,
    captureAnchor,
    removeAttachment,
    syncAttachments,
    attachmentIds,
  };
  props.api?.(handle);

  return (
    <div
      ref={editorEl}
      class="composer-editor is-empty"
      contenteditable="true"
      spellcheck={false}
      data-placeholder={props.placeholder}
      onInput={() => emitInput()}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onClick={() => notifyCaret()}
      onFocus={() => props.onFocus?.()}
      onBlur={() => props.onBlur?.()}
      onPaste={handlePaste}
    />
  );
}
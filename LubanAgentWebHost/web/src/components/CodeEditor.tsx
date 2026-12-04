import { createEffect, createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { SearchQuery, highlightSelectionMatches } from '@codemirror/search';
import { tags } from '@lezer/highlight';

import { loadEditorLanguage } from '../lib/codeEditor';
import { Icon } from './Icons';
import { t } from '../i18n';

/** 一次查找最多收集的匹配数：再多也只影响「全部替换」的范围提示，不拖住输入。 */
const MAX_MATCHES = 2000;

/** 语法着色：色值全部取工作区面板的 `--hl-*` 令牌，随深浅主题自动切换。 */
const editorHighlightStyle = HighlightStyle.define([
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'var(--hl-comment)', fontStyle: 'italic' },
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.controlKeyword, tags.definitionKeyword], color: 'var(--hl-keyword)' },
  { tag: [tags.string, tags.special(tags.string), tags.character], color: 'var(--hl-string)' },
  { tag: [tags.number, tags.bool, tags.null, tags.integer, tags.float], color: 'var(--hl-number)' },
  { tag: [tags.typeName, tags.className, tags.namespace, tags.definition(tags.variableName), tags.function(tags.variableName)], color: 'var(--hl-title)' },
  // legacy 模式把 builtin 映射成 standard(variableName)，这里按同一形状取色
  { tag: [tags.propertyName, tags.attributeName, tags.standard(tags.variableName)], color: 'var(--hl-builtin)' },
  { tag: [tags.meta, tags.annotation, tags.tagName, tags.angleBracket], color: 'var(--hl-meta)' },
  { tag: [tags.invalid], color: 'var(--danger)' },
]);

/** 编辑器外观：只用现有主题令牌，不额外引 CodeMirror 自带主题包。 */
const editorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '12.5px',
    backgroundColor: 'transparent',
    color: 'var(--text)',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.6' },
  '.cm-content': { padding: '4px 0' },
  '.cm-gutters': {
    backgroundColor: 'var(--surface-2)',
    color: 'var(--text-faint)',
    border: 'none',
    borderRight: '1px solid var(--border)',
  },
  '.cm-activeLine': { backgroundColor: 'var(--surface-2)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--text-dim)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 22%, transparent)',
  },
  '.cm-cursor': { borderLeftColor: 'var(--text)' },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 26%, transparent)',
    outline: 'none',
  },
  '.cm-searchMatch': { backgroundColor: 'color-mix(in srgb, var(--warn) 24%, transparent)' },
});

/**
 * 工作区面板里的就地编辑器。
 *
 * 只在编辑态挂载：CodeMirror 与语言模式都在按需分块里，只读预览不受影响。
 * 查找替换覆盖当前文件（`literal` 匹配，可选区分大小写），不提供跨文件搜索。
 */
export function CodeEditor(props: {
  path: string;
  text: string;
  onChange: (text: string) => void;
  onSave: () => void;
  /** 宿主是否可见：从 display:none 恢复时主动重测量一次（隐藏态尺寸为 0）。 */
  active?: boolean;
}) {
  let host!: HTMLDivElement;
  let findBar: HTMLDivElement | undefined;
  let view: EditorView | null = null;
  const languageCompartment = new Compartment();

  const [query, setQuery] = createSignal('');
  const [replacement, setReplacement] = createSignal('');
  const [matchCase, setMatchCase] = createSignal(false);
  const [findOpen, setFindOpen] = createSignal(false);
  // 文档每次变化都 bump 一次，让匹配统计重新计算（编辑器状态不是信号）
  const [docVersion, setDocVersion] = createSignal(0);
  // 选区变化同样不是信号：单独记一个版本号，供「当前第几个匹配」重新计算
  const [selectionVersion, setSelectionVersion] = createSignal(0);

  /** 当前查询的全部匹配（按出现顺序、最多 <see cref="MAX_MATCHES"/> 条）。 */
  const matches = createMemo(() => {
    docVersion();
    const text = query();
    if (!view || !text) return [];
    const search = new SearchQuery({ search: text, caseSensitive: matchCase(), literal: true });
    if (!search.valid) return [];

    const found: { from: number; to: number }[] = [];
    const cursor = search.getCursor(view.state);
    for (let step = cursor.next(); !step.done && found.length < MAX_MATCHES; step = cursor.next()) {
      found.push(step.value);
    }
    return found;
  });

  /** 当前选区所在的匹配序号（1 起）；不在任何匹配上时为 0。 */
  const currentOrdinal = createMemo(() => {
    selectionVersion();
    const list = matches();
    if (!view || list.length === 0) return 0;
    const selection = view.state.selection.main;
    const index = list.findIndex((match) => match.from === selection.from && match.to === selection.to);
    return index < 0 ? 0 : index + 1;
  });

  function selectMatch(match: { from: number; to: number }): void {
    view?.dispatch({
      selection: { anchor: match.from, head: match.to },
      scrollIntoView: true,
    });
    view?.focus();
  }

  /** 跳到下一个 / 上一个匹配，越界后回到首尾。 */
  function stepMatch(reverse: boolean): void {
    const list = matches();
    if (!view || list.length === 0) return;

    const selection = view.state.selection.main;
    const target = reverse
      ? [...list].reverse().find((match) => match.to <= selection.from)
        ?? list[list.length - 1]
      : list.find((match) => match.from >= selection.to)
        ?? list[0];
    selectMatch(target);
  }

  /** 替换当前匹配（选区正好落在匹配上时替换它，否则先跳过去再替换）。 */
  function replaceCurrent(): void {
    if (!view) return;
    const list = matches();
    if (list.length === 0) return;

    const selection = view.state.selection.main;
    const target = list.find((match) => match.from === selection.from && match.to === selection.to);
    if (!target) {
      stepMatch(false);
      return;
    }

    const insert = replacement();
    view.dispatch({
      changes: { from: target.from, to: target.to, insert },
      selection: { anchor: target.from + insert.length },
    });
    view.focus();
    // 文档变更后匹配区间整体位移，下一拍再跳，避免用旧区间定位
    window.setTimeout(() => stepMatch(false), 0);
  }

  /** 替换全部匹配：一次性提交，可整体撤销。 */
  function replaceAll(): void {
    const list = matches();
    if (!view || list.length === 0) return;

    const insert = replacement();
    view.dispatch({
      changes: list.map((match) => ({ from: match.from, to: match.to, insert })),
    });
    view.focus();
  }

  const openFind = () => {
    setFindOpen(true);
    // 查找栏在编辑器之外渲染，焦点要从它自己的节点里找
    window.setTimeout(() => {
      const input = findBar?.querySelector<HTMLInputElement>('.ws-find-input');
      input?.focus();
      input?.select();
    }, 0);
  };

  onMount(() => {
    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: props.text,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          drawSelection(),
          dropCursor(),
          EditorState.allowMultipleSelections.of(true),
          indentOnInput(),
          bracketMatching(),
          rectangularSelection(),
          crosshairCursor(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          syntaxHighlighting(editorHighlightStyle),
          editorTheme,
          EditorView.updateListener.of((update) => {
            if (update.selectionSet) setSelectionVersion((value) => value + 1);
            if (!update.docChanged) return;
            setDocVersion((value) => value + 1);
            props.onChange(update.state.doc.toString());
          }),
          keymap.of([
            {
              key: 'Mod-s',
              preventDefault: true,
              run: () => {
                props.onSave();
                return true;
              },
            },
            {
              key: 'Mod-f',
              preventDefault: true,
              run: () => {
                openFind();
                return true;
              },
            },
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          languageCompartment.of([]),
        ],
      }),
    });
    view.focus();
  });

  // 外部换文件 / 冲突后重新加载：把正文同步进编辑器（用户键入时两值相同，不会回写）
  createEffect(() => {
    const text = props.text;
    if (!view || text === view.state.doc.toString()) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
  });

  // 换文件时重配语言；分块加载完成前先按纯文本编辑
  createEffect(() => {
    const path = props.path;
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    void loadEditorLanguage(path).then((extension) => {
      if (cancelled || !view) return;
      view.dispatch({ effects: languageCompartment.reconfigure(extension) });
    });
  });

  // 面板切回文件页签时容器从 display:none 恢复，尺寸由 0 变回真实值：
  // 主动重测量一次，避免 CodeMirror 按 0 宽保留错误的视口
  createEffect(() => {
    if (props.active === false) return;
    const frame = window.requestAnimationFrame(() => view?.requestMeasure());
    onCleanup(() => window.cancelAnimationFrame(frame));
  });

  onCleanup(() => {
    view?.destroy();
    view = null;
  });

  return (
    <div class="ws-editor">
      <Show when={findOpen()}>
        <div class="ws-find" ref={(element) => { findBar = element; }} onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            setFindOpen(false);
            view?.focus();
          } else if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
            event.preventDefault();
            stepMatch(event.shiftKey);
          }
        }}>
          <div class="ws-find-row">
            <input
              class="ws-find-input"
              value={query()}
              placeholder={t('workspacePanel.find')}
              aria-label={t('workspacePanel.find')}
              onInput={(event) => setQuery(event.currentTarget.value)}
            />
            <span class="ws-find-count">
              <Show when={query()} fallback={null}>
                <Show when={matches().length} fallback={t('workspacePanel.noMatch')}>
                  {currentOrdinal() > 0 ? `${currentOrdinal()}/` : ''}
                  {t('workspacePanel.matchCount', { count: matches().length })}
                </Show>
              </Show>
            </span>
            <button
              class="icon-btn"
              title={t('workspacePanel.findPrev')}
              aria-label={t('workspacePanel.findPrev')}
              onClick={() => stepMatch(true)}
            >
              <Icon name="arrow-up" size={14} />
            </button>
            <button
              class="icon-btn"
              title={t('workspacePanel.findNext')}
              aria-label={t('workspacePanel.findNext')}
              onClick={() => stepMatch(false)}
            >
              <Icon name="arrow-down" size={14} />
            </button>
            <button
              class="ws-find-case"
              classList={{ active: matchCase() }}
              title={t('workspacePanel.matchCase')}
              aria-pressed={matchCase()}
              onClick={() => setMatchCase((value) => !value)}
            >
              Aa
            </button>
            <button class="icon-btn" title={t('common.close')} onClick={() => setFindOpen(false)}>
              <Icon name="close" size={14} />
            </button>
          </div>
          <div class="ws-find-row">
            <input
              class="ws-find-input"
              value={replacement()}
              placeholder={t('workspacePanel.replace')}
              aria-label={t('workspacePanel.replace')}
              onInput={(event) => setReplacement(event.currentTarget.value)}
            />
            <button class="btn ghost ws-find-btn" onClick={replaceCurrent}>
              {t('workspacePanel.replace')}
            </button>
            <button class="btn ghost ws-find-btn" onClick={replaceAll}>
              {t('workspacePanel.replaceAll')}
            </button>
          </div>
        </div>
      </Show>
      <div class="ws-editor-host" ref={host} />
    </div>
  );
}
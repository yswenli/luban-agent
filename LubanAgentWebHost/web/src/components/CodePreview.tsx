import { createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js';

import { canHighlight, codeLanguageOf, codeLineCount, highlightCode } from '../lib/codeHighlight';

/**
 * 源码预览：左侧行号 + 语法高亮，超长行横向滚动。
 *
 * 识别不了的语言（如 `.txt`、`.csv`）与超过着色上限的大文件按原文换行展示，
 * 与原先的 `<pre>` 行为一致；行号只在真正按代码排版时出现，否则换行会让行号错位。
 */
export function CodePreview(props: { text: string; path: string }) {
  const [html, setHtml] = createSignal<string | null>(null);

  const language = () => codeLanguageOf(props.path);
  const decorated = () => !!language() && canHighlight(props.text);
  const lineCount = createMemo(() => (decorated() ? codeLineCount(props.text) : 0));
  const lineNumbers = createMemo(() => {
    const count = lineCount();
    if (!count) return '';
    return Array.from({ length: count }, (_, index) => index + 1).join('\n');
  });
  const gutterWidth = createMemo(() => `${String(lineCount()).length + 2}ch`);

  // 换文件或正文变化时先回到原文，避免把上一个文件的高亮结果留在屏幕上
  createEffect(() => {
    const text = props.text;
    const target = language();
    setHtml(null);
    if (!target || !canHighlight(text)) return;

    let active = true;
    onCleanup(() => {
      active = false;
    });
    void highlightCode(text, target).then((value) => {
      if (active) setHtml(value);
    });
  });

  return (
    <div class="ws-code" classList={{ 'is-plain': !decorated() }}>
      <Show when={decorated()}>
        <div class="ws-code-gutter" aria-hidden="true" style={{ 'min-width': gutterWidth() }}>
          {lineNumbers()}
        </div>
      </Show>
      <pre class="ws-code-pre"><Show when={html()} fallback={<code>{props.text}</code>}>{(value) => <code class="hljs" innerHTML={value()} />}</Show></pre>
    </div>
  );
}
/**
 * 工具调用的人话展示组件：工具卡收起行与工具组组头摘要共用。
 *
 * 描述口径在 lib/toolDescribe.ts（工具名 → 动作词 + 参数对象），
 * 这里只负责排版与翻译，避免会话页与子智能体弹窗各写一套。
 */
import { createMemo, For, Show } from 'solid-js';

import { t } from '../i18n';
import { describeToolCall, type ToolDescriptor } from '../lib/toolDescribe';
import { Icon } from './Icons';

/** 调用方统一传入的最小结构：工具名 + 参数文本（主会话是 JSON，子智能体可能是压缩纯文本）。 */
export interface ToolActionRef {
  name: string;
  argsText?: string | null;
}

/** 悬停全量文案：动作 + 对象 + 副对象 + 原始工具名（有差异时）。 */
function fullTitle(desc: ToolDescriptor): string {
  return [
    t(desc.actionKey),
    desc.subject,
    desc.secondary,
    desc.rawName !== desc.name ? desc.rawName : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** 工具卡收起行：图标 + 动作 + 主对象 + 副对象，原始工具名弱化为等宽小字。 */
export function ToolActionLine(props: { tool: ToolActionRef; showRawName?: boolean }) {
  const desc = createMemo(() => describeToolCall(props.tool.name, props.tool.argsText));

  return (
    <span class="tool-action-line" title={fullTitle(desc())}>
      <Icon name={desc().icon} size={13} class="tool-action-icon" />
      <span class="tool-action-label">{t(desc().actionKey)}</span>
      <Show when={desc().subject}>
        <span class="tool-action-subject">{desc().subject}</span>
      </Show>
      <Show when={desc().secondary}>
        <span class="tool-action-secondary">{desc().secondary}</span>
      </Show>
      <Show when={props.showRawName}>
        <span class="tool-raw-name">{desc().rawName}</span>
      </Show>
    </span>
  );
}

/**
 * 工具组组头摘要：最多平铺前 `max` 条动作（默认 2 条），超出显示「等 N 项」。
 * 整段单行省略，hover 标题列出本组全部调用的动作与对象。
 */
export function ToolGroupPreview(props: { tools: ToolActionRef[]; max?: number }) {
  const max = () => props.max ?? 2;
  const items = createMemo(() =>
    props.tools.slice(0, max()).map((tool) => describeToolCall(tool.name, tool.argsText)),
  );
  const moreCount = createMemo(() => Math.max(0, props.tools.length - items().length));

  const title = createMemo(() =>
    props.tools
      .map((tool) => {
        const desc = describeToolCall(tool.name, tool.argsText);
        return [t(desc.actionKey), desc.subject, desc.secondary].filter(Boolean).join(' ');
      })
      .join('\n'),
  );

  return (
    <span class="tool-group-preview" title={title()}>
      <For each={items()}>
        {(desc, index) => (
          <span class="tool-preview-item">
            <Show when={index() > 0}>
              <span class="activity-sep tool-preview-sep">·</span>
            </Show>
            <Icon name={desc.icon} size={12} class="tool-preview-icon" />
            <span class="tool-preview-action">{t(desc.actionKey)}</span>
            <Show when={desc.subject}>
              <span class="tool-preview-subject">{desc.subject}</span>
            </Show>
            <Show when={desc.secondary}>
              <span class="tool-preview-secondary">{desc.secondary}</span>
            </Show>
          </span>
        )}
      </For>
      <Show when={moreCount() > 0}>
        <span class="tool-preview-more">{t('chat.toolGroupMore', { count: moreCount() })}</span>
      </Show>
    </span>
  );
}

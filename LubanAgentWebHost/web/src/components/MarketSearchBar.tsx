import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { Icon } from './Icons';

/** 市场搜索栏：填充式搜索框（内嵌图标）+ 方形图标提交按钮 */
export function MarketSearchBar(props: {
  value: string;
  placeholder: string;
  submitText: string;
  /** 请求进行中：输入框只读并禁用提交按钮 */
  busy: boolean;
  /** 是否允许提交（技能侧需 trim 后至少 2 个字符，MCP 侧非加载中即可） */
  canSubmit: boolean;
  onInput: (value: string) => void;
  onSubmit: () => void;
  /** 挂载后自动聚焦输入框（MCP 市场打开即搜索） */
  autoFocus?: boolean;
}): JSX.Element {
  let input: HTMLInputElement | undefined;

  onMount(() => {
    if (props.autoFocus) input?.focus();
  });

  return (
    <div class="market-searchbar">
      <div class="market-searchbar-field">
        <span class="market-searchbar-icon">
          <Icon name="search" size={14} />
        </span>
        <input
          ref={input}
          class="input"
          value={props.value}
          placeholder={props.placeholder}
          readonly={props.busy}
          onInput={(event) => props.onInput(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.isComposing || event.keyCode === 229) return;
            if (event.key === 'Enter' && props.canSubmit) props.onSubmit();
          }}
        />
      </div>
      <button
        class="btn ghost sq"
        title={props.submitText}
        aria-label={props.submitText}
        disabled={props.busy || !props.canSubmit}
        onClick={props.onSubmit}
      >
        <Icon name="search" size={14} />
      </button>
    </div>
  );
}

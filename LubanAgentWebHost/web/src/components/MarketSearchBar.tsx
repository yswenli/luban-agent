import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { Icon } from './Icons';

/** ?????????????????????? + ??????? */
export function MarketSearchBar(props: {
  value: string;
  placeholder: string;
  submitText: string;
  /** ??????????????????? canSubmit ??? */
  busy: boolean;
  /** ????????????????? 2 ???MCP ??????????? */
  canSubmit: boolean;
  onInput: (value: string) => void;
  onSubmit: () => void;
  /** ?????????MCP ???????????? */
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
        class="btn"
        disabled={props.busy || !props.canSubmit}
        onClick={props.onSubmit}
      >
        <Icon name="search" size={14} />
        {props.submitText}
      </button>
    </div>
  );
}

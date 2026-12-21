import { Show } from 'solid-js';

import { t } from '../i18n';
import { Icon } from './Icons';

/**
 * 区块级加载遮罩：覆盖在父容器（需 position: relative）上，半透明底 + 转圈 + 文案。
 *
 * 只表达「这块内容正在取数」，不做全局拦截：遮罩层面不阻断整页交互，
 * 但会盖住所属区块，避免用户对着尚未刷新的数字或「暂无数据」下判断。
 * 首次加载用默认 tone，已有旧数据时的刷新用 tone="refresh"（更淡，旧数据仍可辨认）。
 */
export function LoadingMask(props: {
  /** 是否显示遮罩；省略视为不显示。 */
  when?: boolean;
  /** 遮罩文案，默认「加载中…」。 */
  text?: string;
  /** refresh 用于已有数据时的刷新，底色更淡。 */
  tone?: 'page' | 'refresh';
}) {
  return (
    <Show when={props.when}>
      <div
        class="loading-mask"
        classList={{ 'tone-refresh': props.tone === 'refresh' }}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div class="loading-mask-body">
          <span class="spinner" aria-hidden="true" />
          <span class="loading-mask-text">{props.text ?? t('common.loading')}</span>
        </div>
      </div>
    </Show>
  );
}

/**
 * 区块级失败提示：一行说明 + 可选「重试」。
 *
 * 首屏失败时用它替代空态（否则「暂无数据」会被误读成真的没有数据）；
 * 已有旧数据时的刷新失败用 variant="press"，压成一条窄提示，旧数据保留。
 */
export function ErrorBlock(props: {
  /** 是否显示；省略视为不显示。 */
  when?: boolean;
  /** 说明文案；缺省用通用「加载失败」。 */
  message?: string;
  /** 重试回调；不传则不显示重试按钮。 */
  onRetry?: () => void;
  /** inline 占版面（首屏失败），press 是内容上方的窄提示条。 */
  variant?: 'inline' | 'press';
}) {
  return (
    <Show when={props.when}>
      <div class="load-error" classList={{ press: props.variant === 'press' }} role="alert">
        <Icon name="alert" size={16} />
        <span class="load-error-text">{props.message ?? t('common.loadFailed')}</span>
        <Show when={props.onRetry}>
          <button class="btn" type="button" onClick={() => props.onRetry?.()}>
            <Icon name="refresh" size={14} />
            {t('common.retry')}
          </button>
        </Show>
      </div>
    </Show>
  );
}
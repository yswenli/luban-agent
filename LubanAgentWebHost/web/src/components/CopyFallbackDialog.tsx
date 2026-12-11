import { Show } from 'solid-js';

import { t } from '../i18n';
import { closeCopyFallback, copyFallback } from '../stores/copyFallback';

import { Modal } from './Dialog';

/**
 * 手动复制兜底面板。
 *
 * 自动写剪贴板失败（非安全上下文且 `execCommand` 被拒、企业策略禁剪贴板等）时打开，
 * 把待复制的文本铺在只读输入框里并预先全选，用户按 Ctrl+C 即可，不会出现「提示手动复制但无处可选」。
 */
export function CopyFallbackDialog() {
  return (
    <Show when={copyFallback()}>
      {(fallback) => (
        <Modal
          title={t(fallback().message)}
          onClose={closeCopyFallback}
          footer={
            <button class="btn primary" onClick={closeCopyFallback}>
              {t('common.gotIt')}
            </button>
          }
        >
          <input
            class="text-input"
            readOnly
            value={fallback().text}
            aria-label={t(fallback().message)}
            ref={(element) => {
              // 打开即聚焦并全选：内容已选中，直接 Ctrl+C 就是完整文本
              window.setTimeout(() => {
                element.focus();
                element.select();
              }, 30);
            }}
          />
        </Modal>
      )}
    </Show>
  );
}
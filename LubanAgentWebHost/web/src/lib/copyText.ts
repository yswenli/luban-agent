import { t, type MessageKey } from '../i18n';
import { showToast } from '../stores/app';
import { showCopyFallback } from '../stores/copyFallback';

import { writeClipboard } from './clipboard';

/**
 * 复制文本并统一反馈：成功给提示，失败弹出手动复制面板。
 *
 * 内网 `http://` 属于非安全上下文，只有 `execCommand` 可用；企业剪贴板策略或非 Chromium 内核
 * 还可能把兜底也拒掉，此时至少要能把文本摆出来让用户自己选中复制，不能只给一句失败提示。
 */
export async function copyText(
  value: string,
  success: MessageKey = 'common.copied',
  failure: MessageKey = 'common.copyFailed',
): Promise<boolean> {
  if (await writeClipboard(value)) {
    showToast(t(success), 'success');
    return true;
  }

  showCopyFallback(value, failure);
  return false;
}
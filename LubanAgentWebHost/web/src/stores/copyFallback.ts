import { createSignal } from 'solid-js';

import type { MessageKey } from '../i18n';

/** 写剪贴板被拒绝后待手动复制的文本与失败提示。 */
export interface CopyFallbackState {
  text: string;
  /** 失败原因文案：不同入口的提示不同（文件内容、邀请链接、示例文本等）。 */
  message: MessageKey;
}

const [state, setState] = createSignal<CopyFallbackState | null>(null);

/** 非 null 即说明自动复制失败，需要把手动复制面板摆出来。 */
export const copyFallback = state;

export function showCopyFallback(text: string, message: MessageKey = 'common.copyFailed'): void {
  setState({ text, message });
}

export function closeCopyFallback(): void {
  setState(null);
}
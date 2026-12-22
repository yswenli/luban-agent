/**
 * 组合外部取消信号与请求超时信号。
 *
 * 网络不可达时 fetch 通常会立即 reject；但连接被丢弃、服务端不响应时可能一直挂起。
 * 这里统一给 API 请求加超时，避免页面的 loading 状态永不结束。
 */
export interface TimeoutSignal {
  signal: AbortSignal;
  clear: () => void;
  /** 是否由内部超时触发；外部主动取消时为 false，调用方应保留 AbortError。 */
  timedOut: boolean;
}

export function createTimeoutSignal(externalSignal?: AbortSignal, timeoutMs?: number): TimeoutSignal {
  if (!timeoutMs || timeoutMs <= 0) {
    return {
      signal: externalSignal ?? new AbortController().signal,
      clear: () => undefined,
      timedOut: false,
    };
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException('Request timed out', 'TimeoutError'));
  }, timeoutMs);

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener(
        'abort',
        () => controller.abort(externalSignal.reason),
        { once: true },
      );
    }
  }

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
    get timedOut() {
      return timedOut;
    },
  };
}

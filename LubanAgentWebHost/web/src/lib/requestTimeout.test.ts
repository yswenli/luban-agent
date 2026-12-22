import test from 'node:test';
import assert from 'node:assert/strict';

import { createTimeoutSignal } from './requestTimeout.ts';

test('超时后中止请求并标记为内部超时', async () => {
  const timeout = createTimeoutSignal(undefined, 10);

  assert.equal(timeout.signal.aborted, false);
  await new Promise((resolve) => setTimeout(resolve, 25));

  assert.equal(timeout.signal.aborted, true);
  assert.equal(timeout.timedOut, true);
  timeout.clear();
});

test('timeoutMs 为 0 时不启用超时并透传外部信号', () => {
  const external = new AbortController().signal;
  const timeout = createTimeoutSignal(external, 0);

  assert.equal(timeout.signal, external);
  assert.equal(timeout.timedOut, false);
});

test('外部主动取消时不把取消误判成网络超时', () => {
  const externalController = new AbortController();
  const timeout = createTimeoutSignal(externalController.signal, 1000);

  externalController.abort();

  assert.equal(timeout.signal.aborted, true);
  assert.equal(timeout.timedOut, false);
  timeout.clear();
});

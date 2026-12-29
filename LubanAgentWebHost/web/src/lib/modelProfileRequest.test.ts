import test from 'node:test';
import assert from 'node:assert/strict';

import { consumeModelProfileRequest, peekModelProfileRequest, requestModelProfile } from './modelProfileRequest.ts';

test('未请求时消费返回 null', () => {
  consumeModelProfileRequest();
  assert.equal(peekModelProfileRequest(), null);
  assert.equal(consumeModelProfileRequest(), null);
});

test('请求写入后可读且只能消费一次', () => {
  requestModelProfile('yswenli', 'glm-5.2');
  assert.deepEqual(peekModelProfileRequest(), { providerId: 'yswenli', modelId: 'glm-5.2' });
  assert.deepEqual(consumeModelProfileRequest(), { providerId: 'yswenli', modelId: 'glm-5.2' });
  assert.equal(consumeModelProfileRequest(), null);
});

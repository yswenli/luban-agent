import test from 'node:test';
import assert from 'node:assert/strict';

import { filterModels, filterModelGroups, matchesModelQuery } from './modelSearch.ts';

const groups = [
  { providerId: 'yswenli', displayName: 'YSWENLI', models: ['deepseek-v4.1-flash', 'glm-5.2'] },
  { providerId: 'openai', displayName: 'OpenAI', models: ['gpt-5.2', 'o4-mini'] },
];

test('空查询命中所有模型', () => {
  assert.equal(matchesModelQuery('gpt-5.2', ''), true);
  assert.equal(matchesModelQuery('gpt-5.2', '   '), true);
});

test('查询大小写不敏感且按子串匹配', () => {
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'DEEPSEEK'), true);
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'v4.1'), true);
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'gpt'), false);
});

test('过滤模型列表保留原顺序', () => {
  assert.deepEqual(
    filterModels([{ modelId: 'gpt-5.2' }, { modelId: 'glm-5.2' }, { modelId: 'o4-mini' }], 'gl'),
    [{ modelId: 'glm-5.2' }],
  );
});

test('分组过滤隐藏无命中的供应商', () => {
  const result = filterModelGroups(groups, 'glm');
  assert.equal(result.length, 1);
  assert.equal(result[0].providerId, 'yswenli');
  assert.deepEqual(result[0].models, ['glm-5.2']);
  assert.deepEqual(filterModelGroups(groups, 'nope'), []);
});

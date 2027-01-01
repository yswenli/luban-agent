import test from 'node:test';
import assert from 'node:assert/strict';
import { canRunMcpSearch, canRunSkillSearch, isSearchStale } from './marketSearch.ts';

test('canRunSkillSearch 要求 trim 后至少 2 个字符', () => {
  assert.equal(canRunSkillSearch('pdf', false), true);
  assert.equal(canRunSkillSearch('p', false), false);
  assert.equal(canRunSkillSearch(' a ', false), false);
  assert.equal(canRunSkillSearch(' p d ', false), true);
});

test('canRunSkillSearch 请求中不允许重复提交', () => {
  assert.equal(canRunSkillSearch('pdf', true), false);
});

test('canRunSkillSearch 空串、纯空格与中文单字边界', () => {
  assert.equal(canRunSkillSearch('', false), false);
  assert.equal(canRunSkillSearch('   ', false), false);
  assert.equal(canRunSkillSearch('规则', false), true);
});

test('canRunMcpSearch 空关键词也允许（浏览全部）', () => {
  assert.equal(canRunMcpSearch(false), true);
  assert.equal(canRunMcpSearch(true), false);
});

test('isSearchStale 比较 trim 后的输入与已提交关键词', () => {
  assert.equal(isSearchStale('pdf', 'pdf'), false);
  assert.equal(isSearchStale(' pdf ', 'pdf'), false);
  assert.equal(isSearchStale('text', 'pdf'), true);
  assert.equal(isSearchStale('', 'pdf'), true);
  assert.equal(isSearchStale('   ', ''), false);
});

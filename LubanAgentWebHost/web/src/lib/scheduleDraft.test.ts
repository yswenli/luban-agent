import test from 'node:test';
import assert from 'node:assert/strict';
import { DRAFT_TEMPLATE, applyPlusTemplate, mergeDraft, validateDraft } from './scheduleDraft.ts';

test('模板常量', () => {
  assert.equal(DRAFT_TEMPLATE, '我想要创建一个自动化任务。\n任务内容是：\n执行时间是：');
});

test('applyPlusTemplate 在光标处追加', () => {
  const r = applyPlusTemplate('看看', 1);
  assert.equal(r.text, '看补充说明：看');
  assert.equal(typeof r.caret, 'number');
});

test('mergeDraft 保留旧值', () => {
  const merged = mergeDraft({ name: '旧名', prompt: '旧指令' }, { name: '新名' });
  assert.equal(merged.name, '新名');
  assert.equal(merged.prompt, '旧指令');
});

test('validateDraft 缺字段', () => {
  const errs = validateDraft({ name: '' }, [], []);
  assert.ok(errs.length > 0);
  assert.ok(errs.includes('schedule.err.nameRequired'));
});

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  LIVE_DETAIL_MAX,
  buildLiveStatusTexts,
  lastMeaningfulLine,
  questionDetail,
  singleLine,
  thinkingDetail,
  truncateDetail,
} from './liveStatus.ts';

test('singleLine 折叠换行与连续空白', () => {
  assert.equal(singleLine('  a\n  b\t c  '), 'a b c');
  assert.equal(singleLine(''), '');
  assert.equal(singleLine('\n\n'), '');
});

test('truncateDetail：未超限原样（单行化），超限截到 30 字并以 … 收尾', () => {
  const exact = '一'.repeat(LIVE_DETAIL_MAX);
  assert.equal(truncateDetail(exact), exact);
  assert.equal(truncateDetail('短\n文本'), '短 文本');

  const over = '一'.repeat(LIVE_DETAIL_MAX + 10);
  const cut = truncateDetail(over);
  assert.equal(Array.from(cut).length, LIVE_DETAIL_MAX);
  assert.ok(cut.endsWith('…'));
  assert.equal(cut, `${'一'.repeat(LIVE_DETAIL_MAX - 1)}…`);
});

test('truncateDetail：按完整字符截断，不劈开代理对', () => {
  const cut = truncateDetail('😀'.repeat(31));
  assert.equal(Array.from(cut).length, LIVE_DETAIL_MAX);
  assert.ok(cut.endsWith('…'));
  // 不能残留半个代理对：逐字符重组后应与截断结果一致
  assert.equal(Array.from(cut).join(''), cut);
});

test('lastMeaningfulLine：取最后一个非空行，忽略首尾空白', () => {
  assert.equal(lastMeaningfulLine('第一行\n\n   \n 最后一行  \n'), '最后一行');
  assert.equal(lastMeaningfulLine('只有一行'), '只有一行');
  assert.equal(lastMeaningfulLine('  \n \n'), '');
  assert.equal(lastMeaningfulLine(''), '');
});

test('thinkingDetail：最后一块是思考/正文时取末尾非空行；最后一块是工具时无内容', () => {
  assert.equal(thinkingDetail([{ kind: 'thinking', text: '先看日志\n再确认配置' }]), '再确认配置');
  assert.equal(thinkingDetail([{ kind: 'thinking', text: '旧的思考' }, { kind: 'text', text: '正在输出\n第二行' }]), '第二行');
  assert.equal(thinkingDetail([{ kind: 'thinking', text: '思考中' }, { kind: 'tool', text: '' }]), '');
  assert.equal(thinkingDetail([]), '');
  assert.equal(thinkingDetail([{ kind: 'thinking', text: '   ' }]), '');
});

test('questionDetail：取第一道题的 question，空则回退 header', () => {
  assert.equal(questionDetail([{ question: '选哪个方案？', header: '方案' }]), '选哪个方案？');
  assert.equal(questionDetail([{ question: '   ', header: '方案' }]), '方案');
  assert.equal(questionDetail([{ question: '', header: '' }]), '');
  assert.equal(questionDetail([]), '');
  assert.equal(questionDetail([{ question: '第一题', header: '甲' }, { question: '第二题', header: '乙' }]), '第一题');
});

test('buildLiveStatusTexts：detail 为空时仅显示指示语，title 与 display 相同', () => {
  const texts = buildLiveStatusTexts('正在思考', '');
  assert.deepEqual(texts, { display: '正在思考', title: '正在思考' });
});

test('buildLiveStatusTexts：未超限时 display 与 title 一致；支持自定义分隔符', () => {
  const texts = buildLiveStatusTexts('正在派遣子智能体', '排查构建脚本', ' · ');
  assert.equal(texts.display, '正在派遣子智能体 · 排查构建脚本');
  assert.equal(texts.title, '正在派遣子智能体 · 排查构建脚本');
});

test('buildLiveStatusTexts：超 30 字时 display 截断、title 保留完整内容（单行化）', () => {
  const detail = `第一行内容\n${'长命令参数'.repeat(12)}`;
  const texts = buildLiveStatusTexts('正在执行', detail);
  assert.ok(texts.display.startsWith('正在执行 '));
  const shown = texts.display.slice('正在执行 '.length);
  assert.equal(Array.from(shown).length, LIVE_DETAIL_MAX);
  assert.ok(shown.endsWith('…'));
  assert.equal(texts.title, `正在执行 ${singleLine(detail)}`);
  assert.ok(texts.title.length > texts.display.length);
});

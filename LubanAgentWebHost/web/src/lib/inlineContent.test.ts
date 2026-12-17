import test from 'node:test';
import assert from 'node:assert/strict';
import { splitInlineContent, stripImageTokens, type SkillLike } from './inlineContent.ts';

const skill = (id: string): SkillLike | null => (id === 'review' ? { id, label: 'review' } : null);
const attached = (n: number) => n >= 1 && n <= 3;

test('图文混编按出现顺序拆分', () => {
  const segs = splitInlineContent('看 [[img:1]] 然后 @review 图 [[img:2]]', skill, attached);
  assert.deepEqual(
    segs.map((s) => s.kind),
    ['text', 'image', 'text', 'skill', 'text', 'image'],
  );
  assert.equal(segs[1].attachmentIndex, 1);
  assert.equal(segs[3].skill?.id, 'review');
  assert.equal(segs[5].attachmentIndex, 2);
});

test('越界与零号标记保留纯文本', () => {
  const segs = splitInlineContent('[[img:0]][[img:9]]', skill, attached);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].text, '[[img:0]][[img:9]]');
});

test('三位数标记不匹配，整串保留纯文本', () => {
  const segs = splitInlineContent('x [[img:123]] y', skill, attached);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].text, 'x [[img:123]] y');
});

test('未解析技能保留纯文本', () => {
  const segs = splitInlineContent('@nope', skill, attached);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].text, '@nope');
});

test('技能前导空白保留在文本段', () => {
  const segs = splitInlineContent('先 @review 后', skill, attached);
  assert.deepEqual(segs.map((s) => s.kind), ['text', 'skill', 'text']);
  assert.equal(segs[0].text, '先 ');
  assert.equal(segs[2].text, ' 后');
});

test('stripImageTokens 只剥离图片标记', () => {
  assert.equal(stripImageTokens('a [[img:1]] b @review'), 'a  b @review');
});

test('无标记文本原样返回', () => {
  assert.deepEqual(splitInlineContent('hello', skill, attached), [{ kind: 'text', text: 'hello' }]);
});

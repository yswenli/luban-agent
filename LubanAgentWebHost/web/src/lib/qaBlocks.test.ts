import test from 'node:test';
import assert from 'node:assert/strict';
import type { AssistantBlock, ChatItem, SubAgentActivityItem } from '../stores/chat.ts';
import {
  attachHistoryQa,
  carryQaBlocks,
  findPendingQuestionOwner,
  findQuestionOwner,
  insertQaBlock,
  QUESTION_TOOL_NAME,
  resolveQuestionOwner,
} from './qaBlocks.ts';

const tool = (callId: string, name = 'ReadFile', status: 'running' | 'done' | 'history' = 'history'): AssistantBlock => ({
  kind: 'tool',
  tool: { callId, name, argumentsText: '{}', status },
});
const ask = (callId: string, status: 'running' | 'done' | 'history' = 'history'): AssistantBlock =>
  tool(callId, QUESTION_TOOL_NAME, status);
const text = (value: string): AssistantBlock => ({ kind: 'text', text: value });

const user = (id: string): ChatItem => ({ kind: 'user', id, text: id, attachments: [], time: 't0' });
const assistant = (id: string, blocks: AssistantBlock[]): ChatItem => ({
  kind: 'assistant',
  id,
  blocks,
  streaming: false,
  history: true,
  time: 't1',
});
const qa = (id: string, callId?: string): ChatItem => ({
  kind: 'qa',
  id,
  time: 't-qa',
  cancelled: false,
  questions: [{ question: `q-${id}`, kind: 'single', labels: ['a'], freeText: null }],
  callId,
});

/** 按段落顺序输出可读骨架：文本取内容、工具取名、留痕取 qa id。 */
const skeleton = (item: Extract<ChatItem, { kind: 'assistant' }>): string[] =>
  item.blocks.map((block) =>
    block.kind === 'text' ? `text:${block.text}`
    : block.kind === 'tool' ? `${block.tool.name}@${block.tool.callId}`
    : block.kind === 'qa' ? `qa:${block.questions[0]?.question}`
    : block.kind,
  );

test('历史回放：qa 按 callId 精确吸附到对应的提问工具块之后', () => {
  const items: ChatItem[] = [
    user('u1'),
    qa('msg-10', 'c2'),
    qa('msg-11', 'c1'),
    assistant('a1', [ask('c1'), text('甲'), tool('c9'), ask('c2'), text('乙')]),
  ];
  const [first, second] = attachHistoryQa(items);
  assert.equal(first.kind, 'user');
  assert.ok(second?.kind === 'assistant');
  assert.deepEqual(skeleton(second), [
    `${QUESTION_TOOL_NAME}@c1`,
    'qa:q-msg-11',
    'text:甲',
    'ReadFile@c9',
    `${QUESTION_TOOL_NAME}@c2`,
    'qa:q-msg-10',
    'text:乙',
  ]);
});

test('历史回放：旧数据没有 callId 时按出现顺序配对提问工具段', () => {
  const items: ChatItem[] = [user('u1'), qa('msg-10'), qa('msg-11'), assistant('a1', [ask('c1'), text('甲'), ask('c2')])];
  const merged = attachHistoryQa(items);
  assert.equal(merged.length, 2);
  const bubble = merged[1];
  assert.ok(bubble.kind === 'assistant');
  assert.deepEqual(skeleton(bubble), [`${QUESTION_TOOL_NAME}@c1`, 'qa:q-msg-10', 'text:甲', `${QUESTION_TOOL_NAME}@c2`, 'qa:q-msg-11']);
});

test('历史回放：callId 对不上的 qa 不占别的提问位置，原位保留为顶层卡片', () => {
  const items: ChatItem[] = [user('u1'), qa('msg-10', 'sub-inner'), assistant('a1', [ask('c1')])];
  const merged = attachHistoryQa(items);
  assert.deepEqual(
    merged.map((item) => item.id),
    ['u1', 'msg-10', 'a1'],
  );
  assert.equal(merged[1].kind, 'qa');
  const bubble = merged[2];
  assert.ok(bubble.kind === 'assistant');
  assert.deepEqual(skeleton(bubble), [`${QUESTION_TOOL_NAME}@c1`]);
});

test('历史回放：轮次没有落库助手消息（下一轮已开始）时 qa 留在用户消息之前', () => {
  const items: ChatItem[] = [user('u1'), qa('msg-10', 'c1'), user('u2'), assistant('a2', [ask('c2')])];
  const merged = attachHistoryQa(items);
  assert.deepEqual(
    merged.map((item) => item.id),
    ['u1', 'msg-10', 'u2', 'a2'],
  );
  assert.equal(merged[3].kind === 'assistant' && merged[3].blocks.some((block) => block.kind === 'qa'), false);
});

test('历史回放：子智能体提问按派发它的 TaskSubAgent 调用标识吸附，与实时口径一致', () => {
  const items: ChatItem[] = [
    user('u1'),
    qa('msg-10', 'sub-1'),
    assistant('a1', [tool('sub-1', 'TaskSubAgent'), text('甲'), ask('c1')]),
  ];
  const merged = attachHistoryQa(items);
  assert.equal(merged.length, 2);
  const bubble = merged[1];
  assert.ok(bubble.kind === 'assistant');
  assert.deepEqual(skeleton(bubble), ['TaskSubAgent@sub-1', 'qa:q-msg-10', 'text:甲', `${QUESTION_TOOL_NAME}@c1`]);
});

test('实时插入：锚点按调用标识匹配，子智能体提问吸附到 TaskSubAgent 派发段之后', () => {
  const blocks: AssistantBlock[] = [tool('sub-1', 'TaskSubAgent'), text('甲')];
  const card = { kind: 'qa' as const, callId: 'sub-1', time: 't', cancelled: false, questions: [] };
  assert.equal(insertQaBlock(blocks, card), true);
  assert.deepEqual(skeleton({ ...assistant('a', []), blocks }), ['TaskSubAgent@sub-1', 'qa:undefined', 'text:甲']);
});

test('历史回放：qa 与助手消息之间夹着分隔条时照常并入，分隔条顺序不变', () => {
  const divider: ChatItem = { kind: 'divider', id: 'msg-9', state: 'done' };
  const items: ChatItem[] = [user('u1'), qa('msg-10', 'c1'), divider, assistant('a1', [ask('c1')])];
  const merged = attachHistoryQa(items);
  assert.deepEqual(
    merged.map((item) => item.id),
    ['u1', 'msg-9', 'a1'],
  );
});

test('实时插入：吸附到提问工具块之后，同一调用不重复插入，没有 callId 不插入', () => {
  const blocks: AssistantBlock[] = [text('甲'), ask('c1', 'done'), text('乙')];
  const card = { kind: 'qa' as const, callId: 'c1', time: 't', cancelled: false, questions: [] };
  assert.equal(insertQaBlock(blocks, card), true);
  assert.deepEqual(skeleton({ ...assistant('a', []), blocks }), ['text:甲', `${QUESTION_TOOL_NAME}@c1`, 'qa:undefined', 'text:乙']);
  const copy = [...blocks];
  assert.equal(insertQaBlock(copy, card), true);
  assert.equal(copy.length, blocks.length);
  assert.equal(insertQaBlock(copy, { ...card, callId: undefined }), false);
  assert.equal(insertQaBlock(copy, { ...card, callId: 'missing' }), false);
});

test('同一锚点多次提问：实时按时间顺序接续，历史回放同锚点下按落库顺序排列', () => {
  const blocks: AssistantBlock[] = [ask('c1', 'done'), text('乙')];
  const first = { kind: 'qa' as const, callId: 'c1', time: 't1', cancelled: false, questions: [] };
  const second = { kind: 'qa' as const, callId: 'c1', time: 't2', cancelled: false, questions: [] };
  insertQaBlock(blocks, first);
  insertQaBlock(blocks, second);
  assert.deepEqual(
    blocks.map((block) => (block.kind === 'qa' ? `qa:${block.time}` : block.kind)),
    ['tool', 'qa:t1', 'qa:t2', 'text'],
  );

  const items: ChatItem[] = [user('u1'), qa('msg-10', 'c1'), qa('msg-11', 'c1'), assistant('a1', [ask('c1')])];
  const merged = attachHistoryQa(items);
  assert.equal(merged.length, 2);
  const bubble = merged[1];
  assert.ok(bubble.kind === 'assistant');
  assert.deepEqual(
    bubble.blocks.map((block) => (block.kind === 'qa' ? `qa:${block.questions[0]?.question}` : block.kind)),
    ['tool', 'qa:q-msg-10', 'qa:q-msg-11'],
  );
});

test('快照重建：断线前已吸附的留痕卡放回各自的提问工具块之后', () => {
  const previous: AssistantBlock[] = [ask('c1', 'done'), { kind: 'qa', callId: 'c1', time: 't', cancelled: false, questions: [] }, text('乙')];
  const rebuilt: AssistantBlock[] = [ask('c1', 'running'), text('乙')];
  const carried = carryQaBlocks(rebuilt, previous);
  assert.deepEqual(
    carried.map((block) => block.kind),
    ['tool', 'qa', 'text'],
  );
  assert.equal(rebuilt.length, 2);
  assert.equal(carryQaBlocks(rebuilt, [text('无留痕')]), rebuilt);
});

test('旧服务端提问帧不带 callId：归属到最近一次运行中的提问工具块', () => {
  assert.equal(findQuestionOwner([ask('c1', 'done'), ask('c2', 'running'), tool('c3')]), 'c2');
  assert.equal(findQuestionOwner([ask('c1', 'done'), tool('c3', QUESTION_TOOL_NAME, 'done')]), undefined);
  assert.equal(findQuestionOwner([]), undefined);
});

const subAsk = (activityCallId: string, answered: boolean): SubAgentActivityItem[] => [
  { kind: 'ToolCall', content: '', toolName: QUESTION_TOOL_NAME, activityCallId, at: 1 },
  ...(answered ? [{ kind: 'ToolResult' as const, content: '', activityCallId, at: 2 }] : []),
];

test('提问归属：主智能体提问按工具调用标识定锚，子智能体提问按内部调用标识找到派发它的 TaskSubAgent', () => {
  // 主智能体：帧里的 callId 就是时间线上运行中的提问工具块
  assert.equal(resolveQuestionOwner([ask('c1', 'running')], {}, 'c1'), 'c1');
  // 子智能体：内部调用标识不在主时间线上，但活动流里有未收尾的提问 → 归属到派发它的 TaskSubAgent
  assert.equal(resolveQuestionOwner([tool('sub-1', 'TaskSubAgent')], { 'sub-1': subAsk('inner-1', false) }, 'inner-1'), 'sub-1');
  // 内部调用标识与主时间线同号（撞号）：先看主时间线运行中的提问，未运行则按活动流归属，不能吸到别的工具上
  assert.equal(
    resolveQuestionOwner([tool('inner-1', 'ReadFile')], { 'sub-1': subAsk('inner-1', false) }, 'inner-1'),
    'sub-1',
  );
  // 帧带了 callId 但两边都对不上（时间线还没收到该工具段）：保留原标识，不猜活动流里其它子智能体
  assert.equal(
    resolveQuestionOwner([tool('c9', 'ReadFile')], { 'sub-1': subAsk('inner-1', false) }, 'c9'),
    'c9',
  );
  // 旧帧不带 callId：先退活动流里等在作答的子智能体，再退主时间线最近的运行中提问工具
  assert.equal(resolveQuestionOwner([ask('c1', 'running')], { 'sub-1': subAsk('inner-1', false) }, undefined), 'sub-1');
  assert.equal(resolveQuestionOwner([ask('c1', 'running')], { 'sub-1': subAsk('inner-1', true) }, undefined), 'c1');
  assert.equal(resolveQuestionOwner([], {}, undefined), undefined);
});

test('子智能体待作答归属：内部调用标识能区分并行子智能体，已收尾的不算', () => {
  const activities: Record<string, SubAgentActivityItem[]> = {
    'sub-1': subAsk('inner-1', false),
    'sub-2': subAsk('inner-2', false),
  };
  assert.equal(findPendingQuestionOwner(activities, 'inner-2'), 'sub-2');
  assert.equal(findPendingQuestionOwner(activities, 'inner-x'), null);
  assert.equal(findPendingQuestionOwner({ 'sub-1': subAsk('inner-1', true) }, 'inner-1'), null);
});

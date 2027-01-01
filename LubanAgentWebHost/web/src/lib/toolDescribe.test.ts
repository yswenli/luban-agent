import test from 'node:test';
import assert from 'node:assert/strict';

import { describeToolCall, parseToolArguments } from './toolDescribe.ts';

test('Read：路径只取末段文件名，动作键为查看文件', () => {
  const desc = describeToolCall('Read', JSON.stringify({ path: 'D:/WorkBench/luban/luban-agent/web/src/pages/Chat.tsx' }));
  assert.equal(desc.name, 'Read');
  assert.equal(desc.actionKey, 'chat.toolActionRead');
  assert.equal(desc.subject, 'Chat.tsx');
  assert.equal(desc.secondary, '');
});

test('Grep：主对象是搜索词，范围与 glob 进副对象', () => {
  const desc = describeToolCall(
    'GrepAsync',
    JSON.stringify({ pattern: '工具调用', rootPath: 'D:/repo/src', filePattern: '*.tsx' }),
  );
  assert.equal(desc.name, 'Grep');
  assert.equal(desc.actionKey, 'chat.toolActionSearch');
  assert.equal(desc.subject, '工具调用');
  assert.match(desc.secondary, /D:\/repo\/src/);
  assert.match(desc.secondary, /\*\.tsx/);
});

test('Grep 兼容 path/glob 字段名', () => {
  const desc = describeToolCall('Grep', JSON.stringify({ pattern: 'foo', path: 'src', glob: '*.cs' }));
  assert.equal(desc.subject, 'foo');
  assert.match(desc.secondary, /src/);
  assert.match(desc.secondary, /\*\.cs/);
});

test('Edit/Write：提取目标文件，删除走删除动作', () => {
  const edit = describeToolCall('Edit', JSON.stringify({ path: 'src/a.ts' }));
  assert.equal(edit.actionKey, 'chat.toolActionEdit');
  assert.equal(edit.subject, 'a.ts');

  const write = describeToolCall('WriteFile', JSON.stringify({ path: 'src/b.ts' }));
  assert.equal(write.actionKey, 'chat.toolActionWrite');
  assert.equal(write.subject, 'b.ts');

  const del = describeToolCall('DeleteFile', JSON.stringify({ path: 'src/c.ts' }));
  assert.equal(del.actionKey, 'chat.toolActionDelete');
  assert.equal(del.subject, 'c.ts');
});

test('Bash：命令原样作为主对象并压成单行', () => {
  const desc = describeToolCall('Bash', JSON.stringify({ command: 'dotnet build  \n  -c Release' }));
  assert.equal(desc.actionKey, 'chat.toolActionRun');
  assert.equal(desc.subject, 'dotnet build -c Release');
});

test('WebFetch 提取 url，LS 提取目录名', () => {
  const fetch = describeToolCall('WebFetch', JSON.stringify({ url: 'https://example.com/a' }));
  assert.equal(fetch.actionKey, 'chat.toolActionFetch');
  assert.equal(fetch.subject, 'https://example.com/a');

  const ls = describeToolCall('LS', JSON.stringify({ path: 'D:/repo/web/src' }));
  assert.equal(ls.actionKey, 'chat.toolActionList');
  assert.equal(ls.subject, 'src');
});

test('MCP：工具名转 server/tool，动作键为 MCP', () => {
  const desc = describeToolCall('mcp_yunxiao_list_pipelines', '{}');
  assert.equal(desc.actionKey, 'chat.toolActionMcp');
  assert.equal(desc.subject, 'yunxiao/list_pipelines');
});

test('Git：无参数时用归一化工具名当对象', () => {
  const desc = describeToolCall('GitCommitAsync', '{}');
  assert.equal(desc.actionKey, 'chat.toolActionGit');
  assert.equal(desc.subject, 'GitCommit');
});

test('未知工具：兜底调用工具并以工具名作为对象', () => {
  const desc = describeToolCall('mystery_tool', '{}');
  assert.equal(desc.actionKey, 'chat.toolActionOther');
  assert.equal(desc.subject, 'mystery_tool');
});

test('审查类工具按名字归到审查动作', () => {
  const desc = describeToolCall('SomeAuditTool', '{}');
  assert.equal(desc.actionKey, 'chat.toolActionReview');
});

test('子智能体压缩纯文本参数：JSON 解析失败时压成单行摘要', () => {
  const desc = describeToolCall('Read', 'path=src/a.ts  （压缩文本）');
  assert.equal(desc.actionKey, 'chat.toolActionRead');
  assert.equal(desc.subject, 'path=src/a.ts （压缩文本）');
});

test('BashOutput 不把 shellId JSON 当成摘要', () => {
  const desc = describeToolCall('BashOutput', JSON.stringify({ shellId: 'abc-123' }));
  assert.equal(desc.actionKey, 'chat.toolActionOutput');
  assert.equal(desc.subject, '');
});

test('空参数与非法 JSON 不抛异常', () => {
  assert.doesNotThrow(() => describeToolCall('Read', ''));
  assert.doesNotThrow(() => describeToolCall('Read', null));
  assert.doesNotThrow(() => describeToolCall('Read', '{broken'));
  assert.deepEqual(parseToolArguments('{broken'), {});
  assert.deepEqual(parseToolArguments(''), {});
});

test('超长对象被截断', () => {
  const longPath = `D:/${'a'.repeat(200)}.ts`;
  const desc = describeToolCall('Read', JSON.stringify({ path: longPath }));
  assert.ok(desc.subject.length <= 48);
  assert.ok(desc.subject.endsWith('…'));
});

test('超长对象保留未截断原文供悬停提示', () => {
  const longName = `${'a'.repeat(200)}.ts`;
  const desc = describeToolCall('Read', JSON.stringify({ path: `D:/${longName}` }));
  assert.ok(desc.subject.length <= 48);
  assert.ok(desc.subject.endsWith('…'));
  assert.equal(desc.subjectFull, longName);
});

test('压缩纯文本参数保留未截断原文（单行化）', () => {
  const text = `path=${'b'.repeat(120)}.ts   压缩文本`;
  const desc = describeToolCall('Read', text);
  assert.ok(desc.subject.length <= 80);
  assert.ok(desc.subject.endsWith('…'));
  assert.equal(desc.subjectFull, `path=${'b'.repeat(120)}.ts 压缩文本`);
});

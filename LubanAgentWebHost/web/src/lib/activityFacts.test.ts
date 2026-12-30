import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVITY_FACTS, classifyTool, normalizeToolName, summarizeActivityFacts } from './activityFacts.ts';

test('normalizeToolName 只剥尾部 Async', () => {
  assert.equal(normalizeToolName('GrepAsync'), 'Grep');
  assert.equal(normalizeToolName('Read'), 'Read');
  assert.equal(normalizeToolName('GetFileInfoAsync'), 'GetFileInfo');
});

test('classifyTool 覆盖文件、命令、浏览器与网页四类', () => {
  assert.equal(classifyTool('Read'), 'read');
  assert.equal(classifyTool('ReadSpreadsheetAsync'), 'read');
  assert.equal(classifyTool('Edit'), 'edit');
  assert.equal(classifyTool('BatchEdit'), 'edit');
  assert.equal(classifyTool('LS'), 'list');
  assert.equal(classifyTool('GetWorkspaceOverview'), 'list');
  assert.equal(classifyTool('GrepAsync'), 'search');
  assert.equal(classifyTool('Glob'), 'search');
  assert.equal(classifyTool('Bash'), 'run');
  assert.equal(classifyTool('RunPythonAsync'), 'run');
  assert.equal(classifyTool('BashOutput'), 'output');
  assert.equal(classifyTool('KillShell'), 'output');
  assert.equal(classifyTool('WebFetch'), 'fetch');
  assert.equal(classifyTool('NavigateAsync'), 'browser');
  assert.equal(classifyTool('ScreenshotAsync'), 'shot');
});

test('classifyTool 按前缀收 MCP 与 Git', () => {
  assert.equal(classifyTool('mcp_yunxiao_list_pipelines'), 'mcp');
  assert.equal(classifyTool('mcp_list_resources'), 'mcp');
  assert.equal(classifyTool('mcp_read_resource'), 'mcp');
  assert.equal(classifyTool('GitCommitAsync'), 'git');
  assert.equal(classifyTool('GitRead'), 'git');
  assert.equal(classifyTool('EnterWorktree'), 'git');
});

test('classifyTool 未登记工具落 other', () => {
  assert.equal(classifyTool('TodoWrite'), 'other');
  assert.equal(classifyTool('Skill'), 'other');
  assert.equal(classifyTool('MemorySave'), 'other');
  assert.equal(classifyTool('TaskSubAgent'), 'other');
  assert.equal(classifyTool('mystery_tool'), 'other');
});

test('同一个工具名只落一类，各类工具名互不重复', () => {
  const seen = new Map<string, string>();
  for (const fact of ACTIVITY_FACTS) {
    for (const tool of fact.tools) {
      const owner = seen.get(tool);
      assert.equal(owner, undefined, `${tool} 同时出现在 ${owner} 与 ${fact.key}`);
      seen.set(tool, fact.key);
      assert.equal(classifyTool(tool), fact.key, `${tool} 应归到 ${fact.key}`);
    }
  }
});

test('summarizeActivityFacts 按表内顺序输出且零计数不占位', () => {
  const counts = summarizeActivityFacts(['Bash', 'Read', 'Read', 'GrepAsync', 'mcp_x_y', 'TodoWrite']);
  assert.deepEqual(
    counts.map((item) => [item.fact.key, item.count]),
    [
      ['read', 2],
      ['search', 1],
      ['run', 1],
      ['mcp', 1],
      ['other', 1],
    ],
  );
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { toMcpSaveRequest, uniqueName } from './mcpMarket.ts';
import type { McpMarketItem } from './mcpMarket.ts';

const npmItem: McpMarketItem = {
  name: 'io.github.modelcontextprotocol/filesystem',
  displayName: 'Filesystem',
  description: 'Local filesystem',
  version: '1.2.0',
  registryType: 'npm',
  transport: 'stdio',
  command: 'npx',
  args: ['-y', '@modelcontextprotocol/server-filesystem'],
  url: '',
  headers: {},
  environment: [
    { name: 'ALLOWED_DIRS', isRequired: true, isSecret: false, description: 'Allowed dirs' },
  ],
  auth: 'env',
  repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
  websiteUrl: '',
};

const remoteItem: McpMarketItem = {
  name: 'ai.agentapigate/github',
  displayName: 'Github',
  description: 'GitHub over http',
  version: '1.3.0',
  registryType: 'remote',
  transport: 'http',
  command: '',
  args: [],
  url: 'https://mcp.agentapigate.ai/mcp',
  headers: { Authorization: '' },
  environment: [],
  auth: 'token',
  repositoryUrl: '',
  websiteUrl: 'https://agentapigate.ai',
};

test('toMcpSaveRequest 把 stdio 条目序列化成 args / environment 字符串', () => {
  const body = toMcpSaveRequest(npmItem, 'filesystem');

  assert.equal(body.id, 0);
  assert.equal(body.name, 'filesystem');
  assert.equal(body.visibility, 'private');
  assert.equal(body.enabled, true);
  assert.equal(body.extra.transport, 'stdio');
  assert.equal(body.extra.command, 'npx');
  assert.equal(body.extra.url, null);
  assert.deepEqual(JSON.parse(body.extra.args!), ['-y', '@modelcontextprotocol/server-filesystem']);
  assert.deepEqual(JSON.parse(body.extra.environment!), { ALLOWED_DIRS: '' });
  assert.deepEqual(JSON.parse(body.extra.headers!), {});
});

test('toMcpSaveRequest 远端条目带 url 与 headers 骨架', () => {
  const body = toMcpSaveRequest(remoteItem, 'github');

  assert.equal(body.extra.transport, 'http');
  assert.equal(body.extra.command, null);
  assert.equal(body.extra.url, 'https://mcp.agentapigate.ai/mcp');
  assert.deepEqual(JSON.parse(body.extra.headers!), { Authorization: '' });
  assert.deepEqual(JSON.parse(body.extra.environment!), {});
});

test('toMcpSaveRequest 把说明为空串时写成 null', () => {
  const body = toMcpSaveRequest({ ...npmItem, description: '' }, 'filesystem');

  assert.equal(body.description, null);
});

test('uniqueName 依次递增到不冲突', () => {
  assert.equal(uniqueName('filesystem', []), 'filesystem');
  assert.equal(uniqueName('filesystem', ['filesystem']), 'filesystem-2');
  assert.equal(uniqueName('filesystem', ['filesystem', 'filesystem-2']), 'filesystem-3');
  assert.equal(uniqueName('filesystem', ['Filesystem']), 'filesystem-2', '同名判定忽略大小写');
});

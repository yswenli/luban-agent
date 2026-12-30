import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMcpPaste } from './mcpPaste.ts';

test('识别 mcpServers JSON 并把字符串 args 归一成数组', () => {
  const r = parseMcpPaste(
    '{"mcpServers":{"gh":{"command":"npx","args":"-y @modelcontextprotocol/server-github","environment":{"TOKEN":""}}}}',
  );

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers.length, 1);
  assert.equal(r.servers[0].name, 'gh');
  assert.equal(r.servers[0].transport, 'stdio');
  assert.equal(r.servers[0].command, 'npx');
  assert.deepEqual(r.servers[0].args, ['-y', '@modelcontextprotocol/server-github']);
  assert.deepEqual(r.servers[0].env, { TOKEN: '' });
});

test('接受 env 与 environment 两种键名', () => {
  const r = parseMcpPaste(
    '{"mcpServers":{"a":{"command":"uvx","args":["x"],"env":{"K":"v"}},"b":{"command":"uvx","args":["y"],"environment":{"K2":"v2"}}}}',
  );

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(r.servers[0].env, { K: 'v' });
  assert.deepEqual(r.servers[1].env, { K2: 'v2' });
});

test('JSON 里带 url 的条目按远端解析，type 含 sse 时为 sse', () => {
  const r = parseMcpPaste(
    '{"mcpServers":{"gh":{"url":"https://api.example.com/mcp"},"ev":{"type":"sse","url":"https://api.example.com/sse"}}}',
  );

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers[0].transport, 'http');
  assert.equal(r.servers[0].url, 'https://api.example.com/mcp');
  assert.equal(r.servers[1].transport, 'sse');
});

test('远端的 headers 原样带过来（否则请求头里的 token 会丢）', () => {
  const r = parseMcpPaste(
    '{"mcpServers":{"gh":{"url":"https://api.example.com/mcp","headers":{"Authorization":"Bearer abc","X-Trace":"1"}}}}',
  );

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(r.servers[0].headers, { Authorization: 'Bearer abc', 'X-Trace': '1' });
});

test('识别 claude mcp add --transport http 命令', () => {
  const r = parseMcpPaste('claude mcp add --transport http github https://api.example.com/mcp');

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers[0].name, 'github');
  assert.equal(r.servers[0].transport, 'http');
  assert.equal(r.servers[0].url, 'https://api.example.com/mcp');
});

test('识别 claude mcp add 的 stdio 形态（命令与参数在 -- 之后）', () => {
  const r = parseMcpPaste('claude mcp add fs -- npx -y @modelcontextprotocol/server-filesystem');

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers[0].name, 'fs');
  assert.equal(r.servers[0].transport, 'stdio');
  assert.equal(r.servers[0].command, 'npx');
  assert.deepEqual(r.servers[0].args, ['-y', '@modelcontextprotocol/server-filesystem']);
});

test('识别 npx 命令行且保留 Windows 路径与引号内空格', () => {
  const r = parseMcpPaste('npx -y @playwright/mcp@latest --user-data-dir "D:\\Work Bench\\pw"');

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers[0].command, 'npx');
  assert.deepEqual(r.servers[0].args, ['-y', '@playwright/mcp@latest', '--user-data-dir', 'D:\\Work Bench\\pw']);
  assert.equal(r.servers[0].name, 'mcp');
});

test('识别单行 URL 为 http 传输', () => {
  const r = parseMcpPaste('https://mcp.recall.cards/mcp');

  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.servers[0].transport, 'http');
  assert.equal(r.servers[0].url, 'https://mcp.recall.cards/mcp');
  assert.ok(r.servers[0].name.length > 0);
});

test('无法识别时返回 ok:false 而不是抛异常', () => {
  assert.deepEqual(parseMcpPaste('hello world'), { ok: false });
  assert.deepEqual(parseMcpPaste('   '), { ok: false });
});

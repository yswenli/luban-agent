/**
 * 粘贴导入的解析器（纯函数，零依赖）。
 *
 * 只认四种形态，别的都返回 `ok:false` 让用户改走市场搜索：
 * 1. `mcpServers` / `servers` JSON（Claude Desktop / VS Code 配置片段）；
 * 2. `claude mcp add ...` 命令；
 * 3. `npx` / `uvx` / `docker` 开头的命令行；
 * 4. 单行 `http(s)://` 地址。
 *
 * 不解析 YAML，也不解析 smithery 的 `--config` 语法：那两种要么有歧义，要么需要联网取配置。
 */

/** 粘贴解析出的一条服务器。 */
export interface McpPasteServer {
  name: string;
  transport: 'stdio' | 'http' | 'sse';
  command: string;
  args: string[];
  url: string;
  env: Record<string, string>;
  headers: Record<string, string>;
}

/** 解析来源，供界面显示「已识别为 …」。 */
export type McpPasteSource = 'json' | 'claude' | 'command' | 'url';

/** 解析结果。 */
export type McpPasteResult =
  | { ok: true; source: McpPasteSource; servers: McpPasteServer[] }
  | { ok: false };

/**
 * 解析粘贴内容。
 *
 * @param raw 用户粘贴的原文。
 */
export function parseMcpPaste(raw: string): McpPasteResult {
  const text = (raw ?? '').trim();
  if (!text) return { ok: false };

  if (text.startsWith('{') || text.startsWith('[')) {
    const fromJson = parseJson(text);
    if (fromJson) return { ok: true, source: 'json', servers: fromJson };
  }

  const fromClaude = parseClaudeAdd(text);
  if (fromClaude) return { ok: true, source: 'claude', servers: [fromClaude] };

  const tokens = splitArgs(text);
  const command = tokens[0]?.toLowerCase() ?? '';
  if ((command === 'npx' || command === 'uvx' || command === 'docker') && tokens.length > 1) {
    return {
      ok: true,
      source: 'command',
      servers: [{
        name: nameFromTokens(tokens.slice(1), command),
        transport: 'stdio',
        command: tokens[0],
        args: tokens.slice(1),
        url: '',
        env: {},
        headers: {},
      }],
    };
  }

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 1 && /^https?:\/\//i.test(lines[0])) {
    return {
      ok: true,
      source: 'url',
      servers: [{
        name: nameFromUrl(lines[0]),
        transport: 'http',
        command: '',
        args: [],
        url: lines[0],
        env: {},
        headers: {},
      }],
    };
  }

  return { ok: false };
}

/**
 * 按「引号包裹的片段不切、反斜杠不转义」的规则切 argv。
 *
 * Windows 路径（`D:\Work Bench\foo`）与带空格的引号参数必须原样保留。
 *
 * @param input 命令行原文。
 */
export function splitArgs(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote = '';
  let touched = false;
  for (const char of input) {
    if (quote) {
      if (char === quote) quote = '';
      else current += char;
      continue;
    }
    if (char === '"' || char === '\'') {
      quote = char;
      touched = true;
      continue;
    }
    if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
      if (touched || current) {
        tokens.push(current);
        current = '';
        touched = false;
      }
      continue;
    }
    current += char;
  }
  if (touched || current) tokens.push(current);
  return tokens;
}

function parseJson(text: string): McpPasteServer[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

  const root = parsed as Record<string, unknown>;
  const container = pickContainer(root);
  if (!container) return null;

  const servers: McpPasteServer[] = [];
  for (const [name, value] of Object.entries(container)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    servers.push(normalizeServer(name, value as Record<string, unknown>));
  }
  return servers.length ? servers : null;
}

/** 依次找 `mcpServers` / `servers`；都没有时把根对象当成「名字 → 配置」的映射。 */
function pickContainer(root: Record<string, unknown>): Record<string, unknown> | null {
  for (const key of ['mcpServers', 'servers']) {
    const value = root[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  }
  const looksLikeServer = Object.values(root).some(
    (value) => value && typeof value === 'object' && !Array.isArray(value)
      && ('command' in (value as Record<string, unknown>) || 'url' in (value as Record<string, unknown>)),
  );
  return looksLikeServer ? root : null;
}

function normalizeServer(name: string, config: Record<string, unknown>): McpPasteServer {
  const url = typeof config.url === 'string' ? config.url : '';
  const type = typeof config.type === 'string' ? config.type.toLowerCase() : '';
  const env = toEnv(config.env ?? config.environment);
  const headers = toEnv(config.headers);
  return {
    name: name.trim() || 'mcp',
    transport: url ? (type.includes('sse') ? 'sse' : 'http') : 'stdio',
    command: typeof config.command === 'string' ? config.command : '',
    args: toStringArray(config.args),
    url,
    env,
    headers,
  };
}

/** args 写成字符串时按命令行切开，写成数组时逐项转字符串。 */
function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item) => item !== null && item !== undefined).map((item) => String(item));
  }
  if (typeof value === 'string') return splitArgs(value);
  return [];
}

/** headers 与 env 同形（键 → 字符串值），共用一套摊平规则。 */
function toEnv(value: unknown): Record<string, string> {
  const env: Record<string, string> = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return env;
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    env[key] = raw === null || raw === undefined ? '' : String(raw);
  }
  return env;
}

function parseClaudeAdd(text: string): McpPasteServer | null {
  const tokens = splitArgs(text.replace(/\s+/g, ' '));
  if (tokens.length < 5) return null;
  if (tokens[0] !== 'claude' || tokens[1] !== 'mcp' || tokens[2]?.toLowerCase() !== 'add') return null;

  let transport = '';
  const positionals: string[] = [];
  let rest: string[] | null = null;
  for (let index = 3; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === '--') {
      rest = tokens.slice(index + 1);
      break;
    }
    if (token.toLowerCase() === '--transport' || token.toLowerCase() === '-t') {
      transport = (tokens[index + 1] ?? '').toLowerCase();
      index += 1;
      continue;
    }
    if (token.startsWith('-')) continue;
    positionals.push(token);
  }

  const name = positionals[0];
  const target = positionals[1];
  if (!name) return null;

  if (rest && rest.length) {
    return {
      name,
      transport: 'stdio',
      command: rest[0],
      args: rest.slice(1),
      url: '',
      env: {},
      headers: {},
    };
  }

  if (!target) return null;
  if (/^https?:\/\//i.test(target)) {
    return {
      name,
      transport: transport === 'sse' ? 'sse' : 'http',
      command: '',
      args: [],
      url: target,
      env: {},
      headers: {},
    };
  }

  const commandTokens = target.split(/\s+/);
  return {
    name,
    transport: 'stdio',
    command: commandTokens[0],
    args: commandTokens.slice(1),
    url: '',
    env: {},
    headers: {},
  };
}

/** 从 `npx -y @scope/pkg@1.2.3` 里取 `pkg` 当名字。 */
function nameFromTokens(tokens: string[], command: string): string {
  const target = tokens.find((token) => token && !token.startsWith('-')) ?? tokens[0] ?? '';
  let base = target;
  const at = base.lastIndexOf('@');
  if (at > 0) base = base.slice(0, at);
  const slash = base.lastIndexOf('/');
  if (slash >= 0) base = base.slice(slash + 1);
  base = base.replace(/[^A-Za-z0-9._-]/g, '');
  if (base) return base;
  return command || 'mcp';
}

/** 从地址取主机名当名字。 */
function nameFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    const cleaned = host.replace(/[^A-Za-z0-9._-]/g, '-');
    return cleaned || 'mcp';
  } catch {
    return 'mcp';
  }
}

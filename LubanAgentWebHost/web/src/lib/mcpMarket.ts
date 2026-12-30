/**
 * MCP 市场的纯逻辑：条目类型、保存体构造、同名改名。
 *
 * 这里不 import 任何运行时依赖（`node --experimental-strip-types --test` 要能直接加载），
 * 出站请求放在 `mcpMarketApi.ts`。
 */

/** 市场条目里的一个环境变量（只用于提示要补哪些值）。 */
export interface McpEnvVar {
  name: string;
  isRequired: boolean;
  isSecret: boolean;
  description: string | null;
}

/** 鉴权口径：env 只需填环境变量；token 需填 headers；oauth 表示宿主暂不支持。 */
export type McpMarketAuth = 'none' | 'env' | 'token' | 'oauth';

/** 市场条目（对应后端 `/mcp/market/search` 的 items[]）。 */
export interface McpMarketItem {
  name: string;
  displayName: string;
  description: string;
  version: string;
  registryType: 'npm' | 'pypi' | 'oci' | 'remote' | string;
  transport: 'stdio' | 'http' | 'sse';
  command: string;
  args: string[];
  url: string;
  headers: Record<string, string>;
  environment: McpEnvVar[];
  auth: McpMarketAuth;
  repositoryUrl: string;
  websiteUrl: string;
}

/** 一页检索结果；nextCursor 为 null 表示没有下一页。 */
export interface McpMarketPage {
  items: McpMarketItem[];
  nextCursor: string | null;
}

/** 落库请求（结构与 `CapabilitySaveRequest` 一致，此处自持一份以保持本模块零依赖）。 */
export interface McpSaveRequest {
  id: number;
  name: string;
  description: string | null;
  visibility: 'private';
  enabled: boolean;
  ownerUserId: string | null;
  extra: Record<string, string | null>;
}

/**
 * 把市场条目摊成 `/capability/save?kind=mcp` 的请求体。
 *
 * 口径与手工表单一致：`args` / `headers` / `environment` 都是 JSON 字符串；
 * 环境变量值一律留空等用户补密钥，不给任何默认值。
 *
 * @param item 市场条目。
 * @param name 落库用的名字（可能与条目展示名不同，同名冲突时已改过名）。
 */
export function toMcpSaveRequest(item: McpMarketItem, name: string): McpSaveRequest {
  const environment = Object.fromEntries(item.environment.map((entry) => [entry.name, '']));
  return {
    id: 0,
    name,
    description: item.description ? item.description : null,
    visibility: 'private',
    enabled: true,
    ownerUserId: null,
    extra: {
      transport: item.transport,
      command: item.command ? item.command : null,
      url: item.url ? item.url : null,
      args: JSON.stringify(item.args ?? []),
      headers: JSON.stringify(item.headers ?? {}),
      environment: JSON.stringify(environment),
    },
  };
}

/**
 * 生成不与现有条目冲突的名字：`filesystem` → `filesystem-2` → `filesystem-3`。
 *
 * 按「保留两者」的既定口径，同名默认另存，覆盖是单独的破坏性选项。
 *
 * @param base 期望的名字。
 * @param taken 现有名字列表（忽略大小写）。
 */
export function uniqueName(base: string, taken: string[]): string {
  const used = new Set(taken.map((name) => name.toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  for (let index = 2; index < 1000; index += 1) {
    const candidate = `${base}-${index}`;
    if (!used.has(candidate.toLowerCase())) return candidate;
  }
  return `${base}-${Date.now()}`;
}

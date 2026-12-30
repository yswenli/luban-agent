import { get } from './api';
import type { McpMarketPage } from './mcpMarket';

/**
 * 检索官方 MCP Registry（服务端代理，浏览器不直连注册表）。
 *
 * @param params q 为空表示浏览全量列表；cursor 为上一页返回的游标。
 */
export async function searchMcpMarket(params: {
  q?: string;
  limit?: number;
  cursor?: string | null;
}): Promise<McpMarketPage> {
  const page = await get<McpMarketPage>('/mcp/market/search', {
    q: params.q?.trim() ?? '',
    limit: params.limit ?? 30,
    cursor: params.cursor ?? '',
  });
  return page ?? { items: [], nextCursor: null };
}

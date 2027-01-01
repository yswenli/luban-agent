// 市场搜索纯函数：技能侧要求关键词 trim 后至少 2 个字符，MCP 侧允许空关键词浏览全部
// 抽成 lib 纯函数便于用 node --test 直接做单元测试

/** 技能市场：非搜索中且 trim 后至少 2 个字符才能发起搜索 */
export function canRunSkillSearch(query: string, searching: boolean): boolean {
  return !searching && query.trim().length >= 2;
}

/** MCP 市场：非加载中即可发起搜索（允许空关键词浏览全部） */
export function canRunMcpSearch(loading: boolean): boolean {
  return !loading;
}

/** 当前输入与已提交搜索的关键词是否不一致（提示用户结果对应旧关键词） */
export function isSearchStale(draft: string, submitted: string): boolean {
  return draft.trim() !== submitted.trim();
}

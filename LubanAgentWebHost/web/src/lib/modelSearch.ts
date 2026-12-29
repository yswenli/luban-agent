/** 模型搜索：对话页模型菜单与 /profile/model 列表共用同一套匹配口径。 */

export function matchesModelQuery(modelId: string, query: string): boolean {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return true;
  return modelId.toLowerCase().includes(keyword);
}

export function filterModels<T extends { modelId: string }>(models: T[], query: string): T[] {
  return models.filter((model) => matchesModelQuery(model.modelId, query));
}

export function filterModelGroups<T extends { models: string[] }>(
  groups: T[],
  query: string,
): T[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return groups;
  const result: T[] = [];
  for (const group of groups) {
    const models = group.models.filter((model) => matchesModelQuery(model, keyword));
    if (models.length > 0) result.push({ ...group, models });
  }
  return result;
}

/**
 * 对话页模型菜单齿轮 → /profile/model 自动弹出「模型能力」的跨页请求。
 *
 * 页面跳转是 hash 路由，目标页重新挂载后读取并一次性消费；不放进 URL，避免刷新后重复弹窗。
 */
export interface ModelProfileRequest {
  providerId: string;
  modelId: string;
}

let pending: ModelProfileRequest | null = null;

export function requestModelProfile(providerId: string, modelId: string): void {
  if (!providerId || !modelId) return;
  pending = { providerId, modelId };
}

/** 只读窥视（供测试与调试）；正常消费用 `consumeModelProfileRequest`。 */
export function peekModelProfileRequest(): ModelProfileRequest | null {
  return pending;
}

/** 读取并清空待处理请求；无请求返回 null。 */
export function consumeModelProfileRequest(): ModelProfileRequest | null {
  const current = pending;
  pending = null;
  return current;
}

import { createSignal } from 'solid-js';

/**
 * 个人中心管理员当前选中的查看用户；null 表示未选择。
 *
 * 放在模块级 signal：切换页签、离开再进入个人中心都保留同一视角，
 * 账号概览、词元用量、Git 凭据与规则 / 技能 / MCP 页签共用它。
 */
const [viewUserId, setViewUserId] = createSignal<string | null>(null);

/** 读取当前选中的查看用户；null 表示未选择。 */
export function profileViewUserId(): string | null {
  return viewUserId();
}

/** 设置选中的查看用户；切换用户或退出管理态时调用。 */
export function setProfileViewUserId(userId: string | null): void {
  setViewUserId(userId);
}

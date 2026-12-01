import { post } from '../lib/api';

/**
 * 桌宠社交客户端。
 *
 * 只做「把请求打到后端」这一件事：成败判定与重试由调用方决定，
 * 邀请失败不在这里弹提示（浮层里的按钮自行吞掉异常）。
 */

/** 邀请一位在线宠物互访。 */
export async function inviteOnlinePet(toUserId: string): Promise<void> {
  await post<unknown>('/PetSocial/Invite', { toUserId });
}

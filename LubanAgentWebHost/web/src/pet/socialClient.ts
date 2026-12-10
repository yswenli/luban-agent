import { get, post } from '../lib/api';

/**
 * 桌宠社交客户端。
 *
 * 只做「把请求打到后端」这一件事：成败判定与重试由调用方决定，
 * 邀请失败不在这里弹提示（浮层里的按钮自行吞掉异常）。
 * 所有请求都关掉 401 的整页遮挡（`blockOnAuth: false`）：桌宠常驻任意页面，
 * 会话失效时静默失败即可，不该弹「令牌已过期」。
 */

/** 别人发给我、等待处理的邀请。 */
export interface PetSocialInvite {
  fromHandle: string;
  name: string;
  species: string;
  /** 邀请到期时刻（ISO UTC 字符串）；倒计时按绝对时刻算，刷新后仍能续上。 */
  expiresAt: string;
}

/**
 * 我发出的邀请当前状态。
 *
 * `waiting` 等待对方应答；`rejected` 对方拒绝；`expired` 服务端 TTL 到期自动作废
 * （对方一直没处理）。
 */
export interface PetSocialOutgoing {
  toHandle: string;
  state: 'waiting' | 'rejected' | 'expired';
}

/** 已成对的「一起玩」；对方离线时后端不再下发。 */
export interface PetSocialPlay {
  pairId: string;
  partnerHandle: string;
  name: string;
  species: string;
  role: 'inviter' | 'invitee';
  /** 另一方宠物品种 id；inviter 用它渲染对方的完整模型。 */
  breed: string;
  startedAt: string;
}

/** 一次社交轮询的结果。 */
export interface PetSocialPoll {
  invites: PetSocialInvite[];
  outgoing: PetSocialOutgoing[];
  plays: PetSocialPlay[];
}

/** 邀请一位在线宠物互访；`toHandle` 取自访友列表。 */
export async function inviteOnlinePet(toHandle: string): Promise<void> {
  await post<unknown>('/pet/social/invite', { toHandle }, { blockOnAuth: false });
}

/** 接受或拒绝收到的邀请；邀请已失效（发起人离线等）由后端返回 409。 */
export async function respondInvite(fromHandle: string, accept: boolean): Promise<void> {
  await post('/pet/social/respond', { fromHandle, accept }, { blockOnAuth: false });
}

/**
 * 结束当前的「一起玩」配对。
 *
 * 本端关掉「一起玩」条时调用：后端解散配对后对方也不再下发，不会一直挂着等你。
 */
export async function stopPlay(): Promise<void> {
  await post('/pet/social/stop', {}, { blockOnAuth: false });
}

/**
 * 拉一次社交状态。
 *
 * 关掉 401 的整页遮挡：桌宠常驻在任意页面，会话失效时不该弹「令牌已过期」，
 * 静默失败由调用方吞掉即可。
 */
export async function pollSocial(): Promise<PetSocialPoll> {
  return get<PetSocialPoll>('/pet/social/poll', undefined, { blockOnAuth: false });
}

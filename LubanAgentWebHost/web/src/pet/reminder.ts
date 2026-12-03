import type { MessageKey } from '../i18n';

/**
 * 桌宠互动提醒场景。
 *
 * 只负责「什么时候适合提示什么玩法」：场景清单、开关过滤、权重随机与避免连续重复。
 * 文案由调用方按 `REMINDER_TEXT_KEY` 取，位置与气泡渲染由 `DeskPet` 负责。
 */

/** 提醒场景标识；与 i18n 键一一对应。 */
export type ReminderId =
  | 'feed'
  | 'nameFeed'
  | 'pet'
  | 'tap'
  | 'bath'
  | 'invite'
  | 'dock'
  | 'settings'
  | 'sing'
  | 'dance'
  | 'command';

/** 决定哪些场景当前可用的开关集合。 */
export interface ReminderContext {
  /** 鼠标点击交互（单击/双击/右键菜单）。 */
  pointerInteract: boolean;
  /** 抚摸互动（长按 / 滚轮）。 */
  touchPet: boolean;
  /** 显示好友（邀请入口可用）。 */
  showFriends: boolean;
  /** 边缘停靠。 */
  edgeDock: boolean;
  /** 锁定位置：拖拽被禁用，不能提示贴边。 */
  lockPosition: boolean;
  /** 是否已取名（可提示「输入名字喂食」）。 */
  hasName: boolean;
}

/** 一个提醒场景。 */
export interface ReminderScene {
  id: ReminderId;
  /** 气泡里的图标。 */
  emoji: string;
  /** 相对权重；0 表示不使用。 */
  weight: number;
  /** 当前开关下是否可出现。 */
  available(ctx: ReminderContext): boolean;
}

/** 场景 → 文案键。 */
export const REMINDER_TEXT_KEY: Record<ReminderId, MessageKey> = {
  feed: 'settings.deskPet.reminder.feed',
  nameFeed: 'settings.deskPet.reminder.nameFeed',
  pet: 'settings.deskPet.reminder.pet',
  tap: 'settings.deskPet.reminder.tap',
  bath: 'settings.deskPet.reminder.bath',
  invite: 'settings.deskPet.reminder.invite',
  dock: 'settings.deskPet.reminder.dock',
  settings: 'settings.deskPet.reminder.settings',
  sing: 'settings.deskPet.reminder.sing',
  dance: 'settings.deskPet.reminder.dance',
  command: 'settings.deskPet.reminder.command',
};

/** 全部提醒场景；覆盖右键、抚摸、点击、聊天、邀请、贴边与设置。 */
export const REMINDER_SCENES: readonly ReminderScene[] = [
  // 右键菜单类提示依赖「鼠标点击交互」：关掉后菜单打不开，不能再提示右键
  { id: 'feed', emoji: '🍖', weight: 3, available: (ctx) => ctx.pointerInteract },
  { id: 'nameFeed', emoji: '🐾', weight: 2, available: (ctx) => ctx.hasName },
  { id: 'pet', emoji: '🤍', weight: 2, available: (ctx) => ctx.pointerInteract && ctx.touchPet },
  { id: 'tap', emoji: '👆', weight: 2, available: (ctx) => ctx.pointerInteract },
  { id: 'bath', emoji: '🛁', weight: 2, available: (ctx) => ctx.pointerInteract },
  { id: 'invite', emoji: '🐕', weight: 1.5, available: (ctx) => ctx.pointerInteract && ctx.showFriends },
  // 锁定位置时拖拽被禁用，贴边提示不成立
  { id: 'dock', emoji: '📌', weight: 1.5, available: (ctx) => ctx.edgeDock && !ctx.lockPosition },
  { id: 'settings', emoji: '⚙️', weight: 1, available: () => true },
  // 名字指令类提示：必须先取名，用户才能按「名字，动作」触发
  { id: 'sing', emoji: '🎤', weight: 2, available: (ctx) => ctx.hasName },
  { id: 'dance', emoji: '💃', weight: 2, available: (ctx) => ctx.hasName },
  { id: 'command', emoji: '🐾', weight: 1.5, available: (ctx) => ctx.hasName },
];

/**
 * 按权重取一个当前可用的场景。
 *
 * @param ctx 当前开关集合。
 * @param random 随机源；测试可注入。
 * @param lastId 上一条提醒；优先跳过，避免连续重复（没有其它可用场景时仍会返回它）。
 */
export function pickReminder(
  ctx: ReminderContext,
  random: () => number = Math.random,
  lastId: ReminderId | null = null,
): ReminderScene | null {
  const available = REMINDER_SCENES.filter((scene) => scene.weight > 0 && scene.available(ctx));
  if (available.length === 0) return null;
  const fresh = available.filter((scene) => scene.id !== lastId);
  const pool = fresh.length > 0 ? fresh : available;
  let rest = random() * pool.reduce((sum, scene) => sum + scene.weight, 0);
  for (const scene of pool) {
    rest -= scene.weight;
    if (rest <= 0) return scene;
  }
  return pool[pool.length - 1];
}

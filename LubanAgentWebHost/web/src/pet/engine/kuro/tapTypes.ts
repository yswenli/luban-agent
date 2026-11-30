// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md
// 原文件 petInteraction.ts 的点击类型：网页桌宠只保留点击判定所需的两个纯类型。
// 桌面端的事件对象、拖拽事件与目标接口在网页里没有消费方，已删除。

export type PetTapZone = 'nose' | 'tail' | 'head' | 'chin' | 'body';

export type PetInteractionEvent =
  | { kind: 'emotion'; emotion: string; source?: 'hotkey' | 'menu' | 'desktop'; durationMs?: number }
  | { kind: 'pet'; zone: 'head' | 'chin'; petX?: number }
  | { kind: 'tap'; zone: PetTapZone }
  | { kind: 'drag'; active: boolean; vx?: number; vy?: number }
  | { kind: 'callName' };
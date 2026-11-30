// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md
// 原文件 catEngine.ts 为 9779 行 2D Canvas 引擎；网页桌宠只用 3D，这里只保留 3D 引擎与外壳共享的两个纯类型。

/** 命中区域：由 3D 引擎的射线判定产出，供外壳决定点击反馈。 */
export type CatHitZone = 'nose' | 'chin' | 'tail' | 'head' | 'body' | null;

/** 贴边躲藏方向；none 表示未贴边。 */
export type PeekEdge = 'none' | 'left' | 'right';
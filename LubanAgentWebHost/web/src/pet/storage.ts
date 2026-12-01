import type { PetSpecies } from './species';

export type { PetSpecies } from './species';
export { SPECIES_SKIN } from './species';

/** 猫的品种；默认狸花猫（用户已定）。狗不使用该字段。 */
export type CatBreed = 'black' | 'white' | 'tabby' | 'golden' | 'calico';

/** 狗的品种；默认博美。只有「种类」为狗时生效。 */
export type DogBreed = 'pomeranian' | 'husky' | 'golden' | 'german' | 'tugou';

/** 待机轮播频率；三档对应不同动作间隔。 */
export type BehaviorRate = 'low' | 'normal' | 'high';

/** 反应强度：控制单击/双击的随机权重与动作时长倍率。 */
export type Temperament = 'gentle' | 'normal' | 'lively';

/** 待机时间轴的四个阶段阈值（分钟，自最后一次互动起累计）。 */
export interface IdleMinutes {
  /** 进入走动。 */
  wander: number;
  /** 进入无聊。 */
  bored: number;
  /** 进入发呆。 */
  daze: number;
  /** 进入睡觉；睡觉是终点，睡到用户交互为止。 */
  sleep: number;
}

/** 阶段时长可调范围（分钟）。 */
export const IDLE_MIN = 1;
export const IDLE_MAX = 120;
export const IDLE_STEP = 1;

/** 默认 3 / 8 / 12 / 20 分钟：走动 → 无聊 → 发呆 → 睡觉，睡觉排最后且不自动醒，因此实际最长。 */
export const DEFAULT_IDLE_MINUTES: IdleMinutes = {
  wander: 3,
  bored: 8,
  daze: 12,
  sleep: 20,
};

/** 桌宠持久化偏好。字段变化需自带默认值兜底（存量用户没有这个键）。 */
export interface DeskPetSettings {
  /** 是否显示桌宠；默认显示（用户已定）。 */
  visible: boolean;
  species: PetSpecies;
  /** 猫品种；默认狸花猫。 */
  catBreed: CatBreed;
  /** 狗品种；默认博美。 */
  dogBreed: DogBreed;
  /** 整体缩放 0.1~5，默认 1.0；只作用于画布尺寸，不写进引擎内部缩放。 */
  scale: number;
  sound: boolean;
  /** 主音量 0~1；0 等同于静音。 */
  volume: number;
  powerSave: boolean;
  /** 自动待机轮播总开关；关闭后只保持坐姿与眨眼。 */
  autoBehavior: boolean;
  /** 待机轮播频率。 */
  behaviorRate: BehaviorRate;
  /** 是否跟随 Agent 事件切换情绪与动作。 */
  syncAgentMood: boolean;
  /** 待机时间轴：发呆阈值（分钟）。 */
  idleDazeMinutes: number;
  /** 待机时间轴：无聊阈值（分钟）。 */
  idleBoredMinutes: number;
  /** 待机时间轴：走动阈值（分钟）。 */
  idleWanderMinutes: number;
  /** 待机时间轴：睡觉阈值（分钟）；睡觉为终态，睡到用户交互为止。 */
  idleSleepMinutes: number;
  /** 是否响应鼠标点击 / 双击。 */
  pointerInteract: boolean;
  /** 眼睛是否跟随鼠标。 */
  eyeTrack: boolean;
  /** 是否显示其他在线宠物。 */
  showFriends: boolean;
  /** 锁定位置：开启后不可拖动。 */
  lockPosition: boolean;
  /** 拖到边缘时是否进入躲藏态。 */
  edgeDock: boolean;
  /** 抚摸互动（长按 / 滚轮）；受 pointerInteract 约束。 */
  touchPet: boolean;
  /** 尾巴与恶作剧手势（连点计数、追尾）；受 pointerInteract 约束。 */
  tailPrank: boolean;
  /** 拖拽手感的附加表现（抖动、松手抖毛）；与 pointerInteract 独立。 */
  dragPhysics: boolean;
  /** 反应强度：温和 / 标准 / 活泼。 */
  temperament: Temperament;
  /** 是否显示落地阴影。 */
  showShadow: boolean;
  /** 渲染帧率上限。 */
  fpsCap: 30 | 60;
  /** 相对视口右下角的偏移，单位 px；停靠时记录贴边方向。 */
  x: number;
  y: number;
  edge: PetEdge;
  /** 是否已完成首次落位；为 false 时挂载后按右下角默认位置落位。 */
  placed: boolean;
}

export type PetEdge = 'none' | 'left' | 'right';

export const SCALE_MIN = 0.1;
export const SCALE_MAX = 5;
export const SCALE_STEP = 0.1;

const STORAGE_KEY = 'luban.web.deskPet';

/** 默认贴右边、离底 8px、离右 16px；与 `pet.css` 的初始定位保持一致。 */
export const DEFAULT_SETTINGS: DeskPetSettings = {
  visible: true,
  species: 'cat',
  catBreed: 'tabby',
  dogBreed: 'pomeranian',
  scale: 1,
  sound: true,
  volume: 1,
  powerSave: false,
  autoBehavior: true,
  behaviorRate: 'normal',
  syncAgentMood: true,
  idleDazeMinutes: DEFAULT_IDLE_MINUTES.daze,
  idleBoredMinutes: DEFAULT_IDLE_MINUTES.bored,
  idleWanderMinutes: DEFAULT_IDLE_MINUTES.wander,
  idleSleepMinutes: DEFAULT_IDLE_MINUTES.sleep,
  pointerInteract: true,
  eyeTrack: true,
  showFriends: true,
  lockPosition: false,
  edgeDock: true,
  touchPet: true,
  tailPrank: true,
  dragPhysics: true,
  temperament: 'normal',
  showShadow: true,
  fpsCap: 30,
  x: 16,
  y: 8,
  edge: 'none',
  placed: false,
};

function clampScale(value: unknown): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : DEFAULT_SETTINGS.scale;
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, num));
}

function readEdge(value: unknown): PetEdge {
  return value === 'left' || value === 'right' ? value : 'none';
}

function readOffset(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** 布尔字段：未存过就沿用默认值，只有显式 `true` / `false` 才覆盖。 */
function readBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function readVolume(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_SETTINGS.volume;
  // 兼容早期可能传入的 0~100 形式
  const normalized = value > 1 ? value / 100 : value;
  return Math.min(1, Math.max(0, normalized));
}

function readCatBreed(value: unknown): CatBreed {
  return value === 'black' ||
    value === 'white' ||
    value === 'tabby' ||
    value === 'golden' ||
    value === 'calico'
    ? value
    : DEFAULT_SETTINGS.catBreed;
}

function readDogBreed(value: unknown): DogBreed {
  return value === 'pomeranian' ||
    value === 'husky' ||
    value === 'golden' ||
    value === 'german' ||
    value === 'tugou'
    ? value
    : DEFAULT_SETTINGS.dogBreed;
}

function readBehaviorRate(value: unknown): BehaviorRate {
  return value === 'low' || value === 'high' ? value : 'normal';
}

function readTemperament(value: unknown): Temperament {
  return value === 'gentle' || value === 'lively' ? value : 'normal';
}

/** 单个阶段时长：取整并夹到可调范围，非法值退回默认。 */
function readMinutes(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(IDLE_MAX, Math.max(IDLE_MIN, Math.round(value)));
}

/**
 * 归一化四个阶段阈值：必须严格递增，否则后面的阶段永远不可达。
 *
 * 先按顺序向后推到至少 +1 分钟；若睡觉被顶到上限，再把前面的阶段往前收。
 */
export function normalizeIdleMinutes(input: Partial<IdleMinutes>): IdleMinutes {
  const wander = readMinutes(input.wander, DEFAULT_IDLE_MINUTES.wander);
  const bored = Math.max(readMinutes(input.bored, DEFAULT_IDLE_MINUTES.bored), wander + 1);
  const daze = Math.max(readMinutes(input.daze, DEFAULT_IDLE_MINUTES.daze), bored + 1);
  const sleep = Math.max(readMinutes(input.sleep, DEFAULT_IDLE_MINUTES.sleep), daze + 1);
  if (sleep <= IDLE_MAX) return { wander, bored, daze, sleep };
  // 睡觉被夹在上限：整体往前收，保证相邻至少差 1 分钟
  const fixedSleep = IDLE_MAX;
  const fixedDaze = Math.min(daze, fixedSleep - 1);
  const fixedBored = Math.min(bored, fixedDaze - 1);
  const fixedWander = Math.min(wander, fixedBored - 1);
  return {
    wander: Math.max(IDLE_MIN, fixedWander),
    bored: Math.max(IDLE_MIN, fixedBored),
    daze: Math.max(IDLE_MIN, fixedDaze),
    sleep: fixedSleep,
  };
}

/**
 * 读偏好：任何字段缺失或类型不符都退回默认值。
 *
 * 存量用户没有这个键，或旧版本只存了部分字段，因此逐字段校验而不是整体信任 JSON。
 */
export function loadSettings(): DeskPetSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<DeskPetSettings> | null;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
    const idle = normalizeIdleMinutes({
      daze: parsed.idleDazeMinutes,
      bored: parsed.idleBoredMinutes,
      wander: parsed.idleWanderMinutes,
      sleep: parsed.idleSleepMinutes,
    });
    return {
      visible: parsed.visible !== false,
      species: parsed.species === 'dog' ? 'dog' : 'cat',
      catBreed: readCatBreed(parsed.catBreed),
      dogBreed: readDogBreed(parsed.dogBreed),
      scale: clampScale(parsed.scale),
      // 音效默认开启：只有显式存了 false 才关闭
      sound: parsed.sound !== false,
      volume: readVolume(parsed.volume),
      powerSave: parsed.powerSave === true,
      // 行为与交互类开关默认开启，只有显式 false 才关闭
      autoBehavior: readBool(parsed.autoBehavior, DEFAULT_SETTINGS.autoBehavior),
      behaviorRate: readBehaviorRate(parsed.behaviorRate),
      syncAgentMood: readBool(parsed.syncAgentMood, DEFAULT_SETTINGS.syncAgentMood),
      idleDazeMinutes: idle.daze,
      idleBoredMinutes: idle.bored,
      idleWanderMinutes: idle.wander,
      idleSleepMinutes: idle.sleep,
      pointerInteract: readBool(parsed.pointerInteract, DEFAULT_SETTINGS.pointerInteract),
      eyeTrack: readBool(parsed.eyeTrack, DEFAULT_SETTINGS.eyeTrack),
      showFriends: readBool(parsed.showFriends, DEFAULT_SETTINGS.showFriends),
      lockPosition: readBool(parsed.lockPosition, DEFAULT_SETTINGS.lockPosition),
      edgeDock: readBool(parsed.edgeDock, DEFAULT_SETTINGS.edgeDock),
      touchPet: readBool(parsed.touchPet, DEFAULT_SETTINGS.touchPet),
      tailPrank: readBool(parsed.tailPrank, DEFAULT_SETTINGS.tailPrank),
      dragPhysics: readBool(parsed.dragPhysics, DEFAULT_SETTINGS.dragPhysics),
      temperament: readTemperament(parsed.temperament),
      showShadow: readBool(parsed.showShadow, DEFAULT_SETTINGS.showShadow),
      fpsCap: parsed.fpsCap === 60 ? 60 : 30,
      x: readOffset(parsed.x, DEFAULT_SETTINGS.x),
      y: readOffset(parsed.y, DEFAULT_SETTINGS.y),
      edge: readEdge(parsed.edge),
      placed: parsed.placed === true,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** 写偏好；隐私模式或配额满时静默失败，本次会话仍生效。 */
export function saveSettings(settings: DeskPetSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* 忽略：本次仍然生效，只是刷新后回到上次可用值 */
  }
}
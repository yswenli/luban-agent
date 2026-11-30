import type { PetSpecies } from './species';

export type { PetSpecies } from './species';
export { SPECIES_SKIN } from './species';

/** 桌宠持久化偏好。字段变化需自带默认值兜底（存量用户没有这个键）。 */
export interface DeskPetSettings {
  /** 是否显示桌宠；默认显示（用户已定）。 */
  visible: boolean;
  species: PetSpecies;
  /** 整体缩放 0.1~5，默认 1.0；只作用于画布尺寸，不写进引擎内部缩放。 */
  scale: number;
  sound: boolean;
  powerSave: boolean;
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
  scale: 1,
  sound: true,
  powerSave: false,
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
    return {
      visible: parsed.visible !== false,
      species: parsed.species === 'dog' ? 'dog' : 'cat',
      scale: clampScale(parsed.scale),
      // 音效默认开启：只有显式存了 false 才关闭
      sound: parsed.sound !== false,
      powerSave: parsed.powerSave === true,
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
// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md

import type { DogBreed } from '../../storage';

export interface CatSpot {
  part: 'head' | 'body' | 'leftArm' | 'rightArm';
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotation?: number;
  color: string;
  opacity?: number;
}

export type CatPattern = 'solid' | 'bicolor' | 'tuxedo' | 'tabby' | 'calico' | 'siamese';
export type CatFaceShape = 'round' | 'square' | 'wide' | 'fox' | 'oval';
export type CatEarShape = 'cat' | 'round' | 'tall' | 'small' | 'wide' | 'folded' | 'floppy' | 'erect';
export type CatPupilShape = 'oval' | 'round' | 'slit' | 'dot' | 'star';
export type CatNoseShape = 'cat' | 'round' | 'wide' | 'small' | 'none';
export type CatMouthShape = 'w' | 'smile' | 'flat' | 'open' | 'blep' | 'none';
export type CatEyebrowStyle = 'none' | 'soft' | 'thick' | 'angry' | 'worried';

export interface CatContourResolved {
  faceShape: CatFaceShape;
  headWidth: number;
  jawSquareness: number;
  earShape: CatEarShape;
  earScale: number;
  earSpacing: number;
  earTilt: number;
  eyeSquint: number;
  eyeScale: number;
  eyeAspect: number;
  eyeSpacing: number;
  eyeOffsetY: number;
  eyeTilt: number;
  pupilShape: CatPupilShape;
  pupilScale: number;
  noseShape: CatNoseShape;
  noseScale: number;
  noseOffsetY: number;
  mouthShape: CatMouthShape;
  mouthScale: number;
  mouthOffsetY: number;
  whiskerLength: number;
  eyebrowStyle: CatEyebrowStyle;
  blushAlways: boolean;
  blushScale: number;
  bodyChubbiness: number;
}

export interface CatSkinConfig {
  id: string;
  name: string;
  emoji?: string;
  builtin?: boolean;

  furColor: string;
  furSecondaryColor?: string;
  outlineColor?: string;
  legLineColor?: string;

  pattern?: CatPattern;
  maskColor?: string;
  foreheadBridgeColor?: string;
  flankColor?: string;
  bellyBibColor?: string;
  stripeColor?: string;
  calicoPatchColor?: string;

  earOuterColor?: string;
  earTipColor?: string;
  earInnerColor?: string;
  earTuftColor?: string;

  tailColor?: string;
  tailTipColor?: string;
  tailFluffy?: boolean;
  tailStripes?: boolean;

  eyeColorTop: string;
  eyeColorBottom?: string;
  pupilColor?: string;
  eyeCatchlight?: boolean;
  eyeRimColor?: string;
  squintColor?: string;
  squintGlowColor?: string;
  noseColor?: string;
  mouthColor?: string;
  blushColor?: string;
  whiskerColor?: string;

  armColor?: string;
  pawColor?: string;
  pawOutlineColor?: string;
  armCreaseColor?: string;

  accentColor?: string;
  accentSideColor?: string;

  // Optional contour & full facial sculpting overrides (v5.1.3+)
  faceShape?: CatFaceShape;
  headWidth?: number;
  jawSquareness?: number;
  earShape?: CatEarShape;
  earScale?: number;
  earSpacing?: number;
  earTilt?: number;
  eyeSquint?: number;
  eyeScale?: number;
  eyeAspect?: number;
  eyeSpacing?: number;
  eyeOffsetY?: number;
  eyeTilt?: number;
  pupilShape?: CatPupilShape;
  pupilScale?: number;
  rightEyeColorTop?: string;
  rightEyeColorBottom?: string;
  noseShape?: CatNoseShape;
  noseScale?: number;
  noseOffsetY?: number;
  mouthShape?: CatMouthShape;
  mouthScale?: number;
  mouthOffsetY?: number;
  whiskerLength?: number;
  eyebrowStyle?: CatEyebrowStyle;
  eyebrowColor?: string;
  blushAlways?: boolean;
  blushScale?: number;
  bodyChubbiness?: number;

  spots?: CatSpot[];

  /** 狗物种的结构参数；仅狗花色配置存在，用于跳过猫内置皮肤预设。 */
  dog?: DogTraits;
}

export interface ResolvedSkin {
  id: string;
  name: string;
  isDarkBase: boolean;
  furColor: string;
  furSecondaryColor: string;
  outlineColor: string | null;
  legLineColor: string;
  pattern: CatPattern;
  maskColor: string | null;
  foreheadBridgeColor: string | null;
  flankColor: string | null;
  bellyBibColor: string | null;
  stripeColor: string | null;
  calicoPatchColor: string | null;
  earOuterColor: string;
  earTipColor: string | null;
  earInnerColor: string | null;
  earTuftColor: string | null;
  tailColor: string;
  tailTipColor: string;
  tailFluffy: boolean;
  tailStripes: boolean;
  eyeColorTop: string;
  eyeColorBottom: string;
  rightEyeColorTop: string;
  rightEyeColorBottom: string;
  pupilColor: string;
  eyeCatchlight: boolean;
  eyeRimColor: string | null;
  squintColor: string;
  squintGlowColor: string | null;
  noseColor: string | null;
  mouthColor: string | null;
  blushColor: string | null;
  whiskerColor: string;
  eyebrowColor: string;
  armColor: string;
  pawColor: string;
  pawOutlineColor: string | null;
  armCreaseColor: string | null;
  accentColor: string;
  accentSideColor: string;
  contour: CatContourResolved;
  spots: CatSpot[];
  dog?: DogTraits;
}

function clampNum(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function resolveCatContour(raw?: Partial<CatSkinConfig> | null): CatContourResolved {
  const fsRaw = (raw?.faceShape || 'round').toLowerCase();
  const faceShape: CatFaceShape =
    fsRaw === 'square' || fsRaw === 'wide' || fsRaw === 'fox' || fsRaw === 'oval'
      ? fsRaw
      : 'round';

  const esRaw = (raw?.earShape || 'cat').toLowerCase();
  const earShape: CatEarShape =
    esRaw === 'round' ||
    esRaw === 'tall' ||
    esRaw === 'small' ||
    esRaw === 'wide' ||
    esRaw === 'folded' ||
    esRaw === 'floppy' ||
    esRaw === 'erect'
      ? esRaw
      : 'cat';

  const psRaw = (raw?.pupilShape || 'oval').toLowerCase();
  const pupilShape: CatPupilShape =
    psRaw === 'round' || psRaw === 'slit' || psRaw === 'dot' || psRaw === 'star'
      ? psRaw
      : 'oval';

  const nsRaw = (raw?.noseShape || 'cat').toLowerCase();
  const noseShape: CatNoseShape =
    nsRaw === 'round' || nsRaw === 'wide' || nsRaw === 'small' || nsRaw === 'none'
      ? nsRaw
      : 'cat';

  const msRaw = (raw?.mouthShape || 'w').toLowerCase();
  const mouthShape: CatMouthShape =
    msRaw === 'smile' || msRaw === 'flat' || msRaw === 'open' || msRaw === 'blep' || msRaw === 'none'
      ? msRaw
      : 'w';

  const ebRaw = (raw?.eyebrowStyle || 'none').toLowerCase();
  const eyebrowStyle: CatEyebrowStyle =
    ebRaw === 'soft' || ebRaw === 'thick' || ebRaw === 'angry' || ebRaw === 'worried'
      ? ebRaw
      : 'none';

  const numOr = (val: number | undefined, lo: number, hi: number, fallback: number): number =>
    typeof val === 'number' && Number.isFinite(val) ? clampNum(val, lo, hi) : fallback;

  const defaultHeadWidth =
    faceShape === 'square'
      ? 1.14
      : faceShape === 'wide'
        ? 1.12
        : faceShape === 'fox'
          ? 0.98
          : faceShape === 'oval'
            ? 0.93
            : 1.0;

  const defaultJawSquareness =
    faceShape === 'square' ? 0.88 : faceShape === 'wide' ? 0.36 : 0.0;

  return {
    faceShape,
    headWidth: numOr(raw?.headWidth, 0.78, 1.32, defaultHeadWidth),
    jawSquareness: numOr(raw?.jawSquareness, 0.0, 1.0, defaultJawSquareness),
    earShape,
    earScale: numOr(raw?.earScale, 0.55, 1.55, 1.0),
    earSpacing: numOr(raw?.earSpacing, 0.70, 1.35, 1.0),
    earTilt: numOr(raw?.earTilt, -0.45, 0.65, 0.0),
    eyeSquint: numOr(raw?.eyeSquint, 0.0, 0.75, 0.0),
    eyeScale: numOr(raw?.eyeScale, 0.55, 1.45, 1.0),
    eyeAspect: numOr(raw?.eyeAspect, 0.60, 1.40, 1.0),
    eyeSpacing: numOr(raw?.eyeSpacing, 0.72, 1.35, 1.0),
    eyeOffsetY: numOr(raw?.eyeOffsetY, -1.0, 1.0, 0.0),
    eyeTilt: numOr(raw?.eyeTilt, -0.50, 0.50, 0.0),
    pupilShape,
    pupilScale: numOr(raw?.pupilScale, 0.40, 1.45, 1.0),
    noseShape,
    noseScale: numOr(raw?.noseScale, 0.50, 1.80, 1.0),
    noseOffsetY: numOr(raw?.noseOffsetY, -1.0, 1.0, 0.0),
    mouthShape,
    mouthScale: numOr(raw?.mouthScale, 0.55, 1.70, 1.0),
    mouthOffsetY: numOr(raw?.mouthOffsetY, -1.0, 1.0, 0.0),
    whiskerLength: numOr(raw?.whiskerLength, 0.0, 1.60, 1.0),
    eyebrowStyle,
    blushAlways: Boolean(raw?.blushAlways),
    blushScale: numOr(raw?.blushScale, 0.50, 1.60, 1.0),
    bodyChubbiness: numOr(raw?.bodyChubbiness, 0.80, 1.25, 1.0),
  };
}

function parseHexLuminance(hex: string): number {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return 0.5;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function isLightColor(hex: string): boolean {
  return parseHexLuminance(hex) > 0.48;
}

export function resolveCustomSkin(raw: CatSkinConfig): ResolvedSkin {
  const fur = raw.furColor || '#f2a452';
  const darkBase = !isLightColor(fur);
  const pattern: CatPattern = raw.pattern || 'solid';
  const defaultOutline = darkBase ? null : '#524840';
  const outlineColor = raw.outlineColor !== undefined ? (raw.outlineColor || null) : defaultOutline;
  const pawColor = raw.pawColor || (pattern === 'tuxedo' ? '#faf9f5' : fur);
  const armColor = raw.armColor || fur;
  const pawIsLight = isLightColor(pawColor);

  return {
    id: raw.id,
    name: raw.name || raw.id,
    isDarkBase: darkBase,
    furColor: fur,
    furSecondaryColor: raw.furSecondaryColor || fur,
    outlineColor,
    legLineColor:
      raw.legLineColor || (darkBase ? 'rgba(214, 218, 224, 0.62)' : 'rgba(82, 72, 64, 0.62)'),
    pattern,
    maskColor: raw.maskColor || (pattern === 'siamese' ? '#4a382c' : pattern === 'bicolor' ? '#9e8e7f' : null),
    foreheadBridgeColor: raw.foreheadBridgeColor || null,
    flankColor: raw.flankColor || null,
    bellyBibColor:
      raw.bellyBibColor || (pattern === 'tuxedo' ? '#faf9f5' : null),
    stripeColor:
      raw.stripeColor || (pattern === 'tabby' ? '#9e5318' : null),
    calicoPatchColor:
      raw.calicoPatchColor || (pattern === 'calico' ? '#3a3533' : null),
    earOuterColor: raw.earOuterColor || raw.maskColor || fur,
    earTipColor: raw.earTipColor || null,
    earInnerColor: raw.earInnerColor || (darkBase ? null : '#efc4c8'),
    earTuftColor: raw.earTuftColor || null,
    tailColor: raw.tailColor || raw.earOuterColor || raw.maskColor || fur,
    tailTipColor: raw.tailTipColor || raw.earTipColor || raw.tailColor || fur,
    tailFluffy: Boolean(raw.tailFluffy),
    tailStripes: Boolean(raw.tailStripes || pattern === 'tabby'),
    eyeColorTop: raw.eyeColorTop || '#5a94d6',
    eyeColorBottom: raw.eyeColorBottom || raw.eyeColorTop || '#a3d2f2',
    rightEyeColorTop: raw.rightEyeColorTop || raw.eyeColorTop || '#5a94d6',
    rightEyeColorBottom:
      raw.rightEyeColorBottom ||
      raw.rightEyeColorTop ||
      raw.eyeColorBottom ||
      raw.eyeColorTop ||
      '#a3d2f2',
    pupilColor: raw.pupilColor || '#10141e',
    eyeCatchlight: raw.eyeCatchlight ?? !darkBase,
    eyeRimColor: raw.eyeRimColor || (darkBase ? null : 'rgba(42, 46, 58, 0.78)'),
    squintColor: raw.squintColor || (darkBase ? raw.eyeColorTop || '#d4f044' : '#2c2928'),
    squintGlowColor: raw.squintGlowColor || null,
    noseColor: raw.noseColor !== undefined ? (raw.noseColor || null) : (darkBase ? null : '#ee8e9e'),
    mouthColor: raw.mouthColor || (darkBase ? null : 'rgba(72, 68, 76, 0.78)'),
    blushColor: raw.blushColor || (darkBase ? null : '#f492a6'),
    whiskerColor:
      raw.whiskerColor || (darkBase ? 'rgba(210, 214, 220, 0.56)' : 'rgba(84, 76, 70, 0.56)'),
    eyebrowColor: raw.eyebrowColor || (darkBase ? '#e8e2d4' : outlineColor || '#4a3d35'),
    armColor,
    pawColor,
    pawOutlineColor:
      raw.pawOutlineColor !== undefined
        ? (raw.pawOutlineColor || null)
        : (pawIsLight ? outlineColor || '#524840' : null),
    armCreaseColor:
      raw.armCreaseColor !== undefined
        ? (raw.armCreaseColor || null)
        : (!pawIsLight ? 'rgba(216, 218, 222, 0.62)' : null),
    accentColor: raw.accentColor || '#d2f244',
    accentSideColor: raw.accentSideColor || '#8cb014',
    contour: resolveCatContour(raw),
    spots: Array.isArray(raw.spots) ? raw.spots : [],
    dog: raw.dog,
  };
}

export const DEFAULT_BUILTIN_CATS: CatSkinConfig[] = [
  {
    id: 'black',
    name: '小黑猫',
    emoji: '🐈‍⬛',
    builtin: true,
    furColor: '#141314',
    eyeColorTop: '#d4f044',
    accentColor: '#d2f244',
    accentSideColor: '#8cb014',
  },
  {
    id: 'ragdoll',
    name: '布偶猫',
    emoji: '🐱',
    builtin: true,
    furColor: '#fbf9f3',
    eyeColorTop: '#2c5594',
    accentColor: '#7ac7ff',
    accentSideColor: '#4690d8',
  },
];

/** 设置页可选的猫品种 id；与 `storage.ts` 的 `CatBreed` 字符串一一对应。 */
export type CatBreedId = 'black' | 'white' | 'tabby' | 'golden' | 'calico';

/**
 * 设置页的 5 种猫。
 *
 * `tabby` / `calico` 由 `furShader3d` 绘制条纹与斑块，`solid` 为纯色；
 * 具体配色只做「一眼能分辨品种」的区分，不追求血统鉴定级还原。
 */
export const CAT_BREEDS: Record<CatBreedId, CatSkinConfig> = {
  black: {
    id: 'black',
    name: '小黑猫',
    emoji: '🐈‍⬛',
    furColor: '#141314',
    // 黑猫：虹膜压到近黑，靠瞳色细微差异 + 高光读眼睛，而不是绿眼
    eyeColorTop: '#1a1a1a',
    eyeColorBottom: '#2b2b2b',
    pupilColor: '#000000',
    accentColor: '#d2f244',
    accentSideColor: '#8cb014',
  },
  white: {
    id: 'white',
    name: '白猫',
    emoji: '🐱',
    furColor: '#f6f3ea',
    furSecondaryColor: '#ffffff',
    earInnerColor: '#f3c9cc',
    eyeColorTop: '#4c8fd0',
    eyeColorBottom: '#a8d8f0',
    noseColor: '#e79aa2',
    mouthColor: '#b9777e',
    tailFluffy: true,
  },
  tabby: {
    id: 'tabby',
    name: '狸花猫',
    emoji: '🐈',
    furColor: '#9a8562',
    pattern: 'tabby',
    stripeColor: '#3b3228',
    bellyBibColor: '#eee2c9',
    maskColor: '#8a7452',
    // 狸花略瘦；瞳色加深黄
    bodyChubbiness: 0.97,
    eyeColorTop: '#d9a520',
    eyeColorBottom: '#f2c94c',
    noseColor: '#c98d86',
    tailStripes: true,
    tailFluffy: true,
  },
  golden: {
    id: 'golden',
    name: '金渐层',
    emoji: '🐱',
    furColor: '#e7c78d',
    furSecondaryColor: '#f7e7c6',
    pattern: 'tabby',
    // 金渐层圆胖、头略宽
    bodyChubbiness: 1.08,
    headWidth: 1.03,
    stripeColor: '#c9a35f',
    bellyBibColor: '#f8efdc',
    earTipColor: '#8a6a3a',
    tailTipColor: '#7a5c30',
    eyeColorTop: '#7ba843',
    eyeColorBottom: '#c8e08a',
    noseColor: '#c58f7c',
    tailStripes: true,
    tailFluffy: true,
  },
  calico: {
    id: 'calico',
    name: '三花猫',
    emoji: '🐱',
    furColor: '#f5f0e6',
    pattern: 'calico',
    calicoPatchColor: '#3a3533',
    maskColor: '#c8793f',
    bellyBibColor: '#fffaf0',
    eyeColorTop: '#c9a13b',
    eyeColorBottom: '#e8cf82',
    noseColor: '#e0a0a0',
    tailFluffy: true,
  },
};

/** 默认品种：狸花猫（用户已定）。 */
export const DEFAULT_CAT_BREED: CatBreedId = 'tabby';

/**
 * 狗的体型/毛型参数。
 *
 * 这些是猫皮肤参数表达不了的犬类结构差异（吻长、腿长、卷尾、颈毛），
 * 由引擎的犬模式读取；配色仍走 {@link CatSkinConfig} 的同一套材质。
 */
export interface DogTraits {
  /** `erect` 立耳（博美/二哈/德牧/田园犬）；`drop` 垂耳（金毛）。 */
  earStyle: 'erect' | 'drop';
  /** 耳片大小倍率。 */
  earScale: number;
  /** 尾巴形态：`curl` 上卷（博美/田园犬）、`plume` 羽状下垂（金毛/德牧/二哈）。 */
  tailStyle: 'curl' | 'plume';
  /** 尾巴蓬松度 0~1。 */
  tailFluff: number;
  /** 腿长倍率，1 = 基准。德牧偏高，博美偏矮。 */
  legLength: number;
  /** 躯干长度倍率，1 = 基准。 */
  bodyLength: number;
  /** 躯干粗细倍率，1 = 基准。 */
  bodyHeight: number;
  /** 尾巴长度倍率，1 = 基准；博美短尾。 */
  tailLength: number;
  /** 颈/胸蓬松度 0~1（博美浓密、田园犬稀疏）。 */
  mane: number;
  /** 吻部伸出长度倍率，1 = 基准。 */
  muzzle: number;
  /** 头部整体缩放倍率；不填使用引擎默认 0.9。 */
  headScale?: number;
  /** 是否常态吐舌。 */
  tongue: boolean;
  /** 眉点强度 0~1：狗面罩里眼睛上方两点浅色斑（二哈/德牧/田园犬有，博美/金毛没有）。 */
  browMask: number;
}

/** 设置页可选的狗花色 id；与 `storage.ts` 的 `DogBreed` 字符串一一对应。 */
export type DogBreedId = DogBreed;

/** 狗品种 = 猫皮肤的配色/图案字段 + 犬类结构参数。 */
export interface DogBreedConfig extends CatSkinConfig {
  dog: DogTraits;
}

/** 所有狗花色共用的博美基础体型；花色只改材质，不再切换耳型、尾型和躯干比例。 */
const POMERANIAN_DOG_TRAITS: DogTraits = {
  earStyle: 'erect',
  earScale: 0.78,
  tailStyle: 'plume',
  tailFluff: 1.05,
  legLength: 0.68,
  bodyLength: 0.88,
  bodyHeight: 0.88,
  tailLength: 0.96,
  mane: 1.0,
  muzzle: 1.04,
  headScale: 0.94,
  tongue: true,
  browMask: 0,
};

/** 8 款狗花色共用的面部与博美体型基线；花色只改变材质和少量局部颜色。 */
const DOG_BASE: Omit<DogBreedConfig, 'id' | 'name' | 'furColor' | 'eyeColorTop'> = {
  emoji: '🐶',
  faceShape: 'round',
  earShape: 'erect',
  earScale: 0.78,
  earSpacing: 0.96,
  earTilt: 0.14,
  pupilShape: 'round',
  pupilScale: 0.95,
  eyeScale: 1.02,
  eyeAspect: 1.0,
  eyeSpacing: 0.98,
  noseShape: 'round',
  noseScale: 1.0,
  noseOffsetY: -0.18,
  mouthShape: 'smile',
  mouthScale: 1.05,
  whiskerLength: 0.14,
  eyebrowStyle: 'none',
  tailFluffy: true,
  dog: POMERANIAN_DOG_TRAITS,
};

/**
 * 设置页的 8 款狗花色。
 *
 * 所有花色共用博美基础体型；旧品种 ID 由 storage / 后端统一归一化到 cream。
 */
export const DOG_BREEDS: Record<DogBreedId, DogBreedConfig> = {
  cream: {
    ...DOG_BASE,
    id: 'cream',
    name: '奶油黄',
    furColor: '#E7B05A',
    furSecondaryColor: '#F7D9A4',
    bellyBibColor: '#FBECCD',
    pawColor: '#F8EED8',
    earInnerColor: '#E5B9A4',
    earTipColor: '#D99A4E',
    noseColor: '#2A2320',
    mouthColor: '#8C5F46',
    eyeColorTop: '#7B4A1E',
    eyeColorBottom: '#E2B478',
    pupilColor: '#1D1412',
  },
  white: {
    ...DOG_BASE,
    id: 'white',
    name: '纯白',
    furColor: '#F4F1EA',
    furSecondaryColor: '#FFFFFF',
    bellyBibColor: '#FFFFFF',
    earInnerColor: '#F0C9C4',
    earTipColor: '#E2DDD4',
    noseColor: '#3A3430',
    mouthColor: '#8A6A60',
    eyeColorTop: '#5B4636',
    eyeColorBottom: '#B99A78',
    pupilColor: '#1B1512',
    outlineColor: '#D8D0C6',
  },
  black: {
    ...DOG_BASE,
    id: 'black',
    name: '纯黑',
    furColor: '#242322',
    furSecondaryColor: '#3A3734',
    bellyBibColor: '#2B2927',
    maskColor: '#2B2927',
    pawColor: '#2B2927',
    earOuterColor: '#1B1A19',
    earInnerColor: '#6B5550',
    earTipColor: '#171615',
    noseColor: '#11100F',
    mouthColor: '#5A4038',
    eyeColorTop: '#B97922',
    eyeColorBottom: '#F0C15A',
    pupilColor: '#120D08',
    eyeCatchlight: true,
  },
  black_white: {
    ...DOG_BASE,
    id: 'black_white',
    name: '黑白花',
    furColor: '#262524',
    furSecondaryColor: '#4A4642',
    bellyBibColor: '#F6F2EA',
    maskColor: '#F6F2EA',
    pawColor: '#F8F5EE',
    earOuterColor: '#201F1E',
    earInnerColor: '#C9A9A0',
    earTipColor: '#171615',
    tailColor: '#262524',
    tailTipColor: '#F8F5EE',
    noseColor: '#171412',
    mouthColor: '#7A5548',
    eyeColorTop: '#8A5A24',
    eyeColorBottom: '#D8A95F',
    pupilColor: '#14100D',
  },
  cream_white: {
    ...DOG_BASE,
    id: 'cream_white',
    name: '黄白花',
    furColor: '#E6B35F',
    furSecondaryColor: '#F8E3BD',
    bellyBibColor: '#FFF4DD',
    maskColor: '#FFF4DD',
    pawColor: '#FFF4DD',
    earInnerColor: '#E8BFA8',
    earTipColor: '#D99A4E',
    tailTipColor: '#FFF4DD',
    noseColor: '#2A2320',
    mouthColor: '#8C5F46',
    eyeColorTop: '#7B4A1E',
    eyeColorBottom: '#E2B478',
    pupilColor: '#1D1412',
  },
  brown_white: {
    ...DOG_BASE,
    id: 'brown_white',
    name: '棕白花',
    furColor: '#7A4A2E',
    furSecondaryColor: '#A8734A',
    bellyBibColor: '#F7EAD9',
    maskColor: '#F7EAD9',
    pawColor: '#F7EAD9',
    earOuterColor: '#633B25',
    earInnerColor: '#D2A18C',
    earTipColor: '#5A3521',
    tailColor: '#7A4A2E',
    tailTipColor: '#F3E4D2',
    noseColor: '#241A15',
    mouthColor: '#6E4638',
    eyeColorTop: '#6B421F',
    eyeColorBottom: '#C99A55',
    pupilColor: '#1A100B',
  },
  calico: {
    ...DOG_BASE,
    id: 'calico',
    name: '三花',
    pattern: 'calico',
    furColor: '#F6F0E6',
    furSecondaryColor: '#E7D8C6',
    bellyBibColor: '#FFF8EC',
    maskColor: '#3A3533',
    calicoPatchColor: '#C8793F',
    pawColor: '#FFF8EC',
    earOuterColor: '#3A3533',
    earInnerColor: '#E5B9A4',
    earTipColor: '#C8793F',
    tailColor: '#3A3533',
    tailTipColor: '#C8793F',
    noseColor: '#2A2320',
    mouthColor: '#8C5F46',
    eyeColorTop: '#7B4A1E',
    eyeColorBottom: '#E2B478',
    pupilColor: '#1D1412',
  },
  silver: {
    ...DOG_BASE,
    id: 'silver',
    name: '银灰',
    furColor: '#9B9A96',
    furSecondaryColor: '#C4C2BC',
    bellyBibColor: '#ECE9E2',
    maskColor: '#D8D6D0',
    pawColor: '#ECE9E2',
    earOuterColor: '#85847F',
    earInnerColor: '#D8B7AE',
    earTipColor: '#777671',
    tailColor: '#9B9A96',
    noseColor: '#2E2B29',
    mouthColor: '#76615A',
    eyeColorTop: '#6B5A45',
    eyeColorBottom: '#C9B18A',
    pupilColor: '#1B1714',
  },
};

/** 默认狗花色：奶油黄（所有狗均使用博美基础体型）。 */
export const DEFAULT_DOG_BREED: DogBreedId = 'cream';

// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md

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
  {
    id: 'dafeiyu',
    name: '大肥鱼',
    emoji: '🐳',
    builtin: true,
    furColor: '#2957a4',
    eyeColorTop: '#2563eb',
    accentColor: '#5cc8ff',
    accentSideColor: '#2563eb',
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
  /** 是否常态吐舌。 */
  tongue: boolean;
  /** 眉点强度 0~1：狗面罩里眼睛上方两点浅色斑（二哈/德牧/田园犬有，博美/金毛没有）。 */
  browMask: number;
}

/** 设置页可选的狗品种 id；与 `storage.ts` 的 `DogBreed` 字符串一一对应。 */
export type DogBreedId = 'pomeranian' | 'husky' | 'golden' | 'german' | 'tugou';

/** 狗品种 = 猫皮肤的配色/图案字段 + 犬类结构参数。 */
export interface DogBreedConfig extends CatSkinConfig {
  dog: DogTraits;
}

const ERECT_DOG: DogTraits = {
  earStyle: 'erect',
  earScale: 0.92,
  tailStyle: 'curl',
  tailFluff: 1,
  legLength: 0.92,
  bodyLength: 0.92,
  bodyHeight: 1.06,
  tailLength: 1.15,
  mane: 1,
  muzzle: 0.9,
  tongue: true,
  browMask: 0,
};

/**
 * 设置页的 5 种狗。
 *
 * 判断标准是「一眼认出品种」：毛色分布、耳型、尾型、体型四个维度至少变两样。
 */
export const DOG_BREEDS: Record<DogBreedId, DogBreedConfig> = {
  pomeranian: {
    id: 'pomeranian',
    name: '博美',
    emoji: '🐶',
    furColor: '#e8a752',
    furSecondaryColor: '#f6d49a',
    bellyBibColor: '#fbeccd',
    earInnerColor: '#e5b9a4',
    earTipColor: '#d99a4e',
    noseColor: '#2a2320',
    mouthColor: '#8c5f46',
    eyeColorTop: '#7b4a1e',
    eyeColorBottom: '#e2b478',
    pupilColor: '#1d1412',
    faceShape: 'round',
    earShape: 'erect',
    // 博美头宽而圆，耳朵太小会被颅骨整个吞掉、只剩一个圆疙瘩，
    // 必须放大到耳根能露出头顶轮廓之外才读得出「立耳」
    earScale: 0.84,
    earSpacing: 0.94,
    earTilt: 0.20,
    pupilShape: 'round',
    pupilScale: 0.95,
    eyeScale: 0.98,
    eyeAspect: 0.98,
    eyeSpacing: 0.98,
    noseShape: 'round',
    noseScale: 1.0,
    noseOffsetY: -0.18,
    mouthShape: 'smile',
    mouthScale: 1.05,
    whiskerLength: 0.14,
    eyebrowStyle: 'none',
    tailFluffy: true,
    dog: { ...ERECT_DOG, legLength: 0.82, bodyLength: 0.90, bodyHeight: 0.92, tailLength: 0.94, muzzle: 0.95 },
  },
  husky: {
    id: 'husky',
    name: '二哈',
    emoji: '🐕',
    furColor: '#3c4147',
    furSecondaryColor: '#eef2f6',
    bellyBibColor: '#f7fafc',
    maskColor: '#f2f5f8',
    earOuterColor: '#2b2f34',
    tailColor: '#3c4147',
    earInnerColor: '#c9b6b3',
    earTipColor: '#2b2f34',
    noseColor: '#1f1c1c',
    mouthColor: '#6f4a4a',
    eyeColorTop: '#5aa4d6',
    eyeColorBottom: '#a9d8ef',
    pupilColor: '#14171a',
    pattern: 'solid',
    faceShape: 'wide',
    earShape: 'erect',
    earScale: 0.78,
    earSpacing: 1.04,
    earTilt: 0.14,
    pupilShape: 'round',
    pupilScale: 1.1,
    eyeScale: 0.94,
    noseShape: 'wide',
    noseScale: 0.96,
    noseOffsetY: -0.16,
    mouthShape: 'smile',
    mouthScale: 1.06,
    whiskerLength: 0.12,
    eyebrowStyle: 'none',
    tailFluffy: true,
    dog: {
      ...ERECT_DOG,
      tailStyle: 'plume',
      legLength: 1.02,
      bodyLength: 1.02,
      bodyHeight: 1.0,
      mane: 0.55,
      muzzle: 1.05,
      tongue: false,
      browMask: 1,
    },
  },
  golden: {
    id: 'golden',
    name: '金毛',
    emoji: '🦮',
    furColor: '#e0a458',
    furSecondaryColor: '#f3cf95',
    bellyBibColor: '#f8e4bf',
    maskColor: '#eab97a',
    earInnerColor: '#dfb08c',
    earTipColor: '#c9903f',
    noseColor: '#2b2320',
    mouthColor: '#8a5c40',
    eyeColorTop: '#4d3419',
    eyeColorBottom: '#8f6534',
    pupilColor: '#1d1612',
    faceShape: 'oval',
    earShape: 'floppy',
    earScale: 0.82,
    earSpacing: 1.0,
    earTilt: 0.0,
    pupilShape: 'round',
    pupilScale: 1.05,
    eyeScale: 0.95,
    noseShape: 'round',
    noseScale: 0.94,
    noseOffsetY: -0.16,
    mouthShape: 'smile',
    mouthScale: 1.08,
    whiskerLength: 0.12,
    eyebrowStyle: 'none',
    tailFluffy: true,
    dog: {
      earStyle: 'drop',
      earScale: 0.82,
      tailStyle: 'plume',
      tailFluff: 1,
      legLength: 1.0,
      bodyLength: 1.12,
      bodyHeight: 1.04,
      tailLength: 1.15,
      mane: 0.7,
      muzzle: 1.15,
      tongue: false,
      browMask: 0.35,
    },
  },
  german: {
    id: 'german',
    name: '德牧',
    emoji: '🐕‍🦺',
    furColor: '#3a2f28',
    furSecondaryColor: '#c98a3e',
    bellyBibColor: '#d9a25d',
    maskColor: '#d19a4d',
    earOuterColor: '#3a2f28',
    tailColor: '#3a2f28',
    earInnerColor: '#c9a084',
    earTipColor: '#2a211b',
    noseColor: '#1c1815',
    mouthColor: '#7a5233',
    eyeColorTop: '#8a5f2a',
    eyeColorBottom: '#d2ad6f',
    pupilColor: '#161110',
    pattern: 'bicolor',
    faceShape: 'square',
    earShape: 'erect',
    earScale: 0.80,
    earSpacing: 1.0,
    earTilt: 0.08,
    pupilShape: 'round',
    pupilScale: 1.0,
    eyeScale: 0.92,
    noseShape: 'wide',
    noseScale: 1.0,
    noseOffsetY: -0.14,
    mouthShape: 'flat',
    mouthScale: 1.1,
    whiskerLength: 0.10,
    eyebrowStyle: 'thick',
    tailFluffy: true,
    dog: {
      earStyle: 'erect',
      earScale: 1.02,
      tailStyle: 'plume',
      tailFluff: 0.7,
      legLength: 1.16,
      bodyLength: 1.14,
      bodyHeight: 1.03,
      tailLength: 1.15,
      mane: 0.35,
      muzzle: 1.25,
      tongue: false,
      browMask: 0.7,
    },
  },
  tugou: {
    id: 'tugou',
    name: '中华田园犬',
    emoji: '🐕',
    furColor: '#d9a253',
    furSecondaryColor: '#f2e3c6',
    bellyBibColor: '#fbf0da',
    earInnerColor: '#dcae95',
    earTipColor: '#c08a3e',
    noseColor: '#2a2320',
    mouthColor: '#8a5c40',
    eyeColorTop: '#4a3520',
    eyeColorBottom: '#8a6636',
    pupilColor: '#1d1612',
    faceShape: 'oval',
    earShape: 'erect',
    earScale: 0.90,
    earSpacing: 1.0,
    earTilt: 0.18,
    pupilShape: 'round',
    pupilScale: 1.08,
    eyeScale: 0.96,
    noseShape: 'round',
    noseScale: 0.9,
    noseOffsetY: -0.16,
    mouthShape: 'smile',
    mouthScale: 1.0,
    whiskerLength: 0.12,
    // 田园犬的标志：眉上两点黄毛
    eyebrowStyle: 'thick',
    tailFluffy: true,
    dog: {
      earStyle: 'erect',
      earScale: 0.88,
      tailStyle: 'curl',
      tailFluff: 0.85,
      legLength: 1.0,
      bodyLength: 1.0,
      bodyHeight: 0.98,
      tailLength: 1.15,
      mane: 0.45,
      muzzle: 1.1,
      tongue: false,
      browMask: 0.9,
    },
  },
};

/** 默认狗品种：博美（用户已定）。 */
export const DEFAULT_DOG_BREED: DogBreedId = 'pomeranian';

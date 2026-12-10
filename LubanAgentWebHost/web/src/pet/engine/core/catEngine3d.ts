// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md
import * as THREE from 'three';
import {
  resolveCatContour,
  type CatContourResolved,
  type CatEarShape,
  type CatSkinConfig,
  type DogTraits,
} from './catSkins';
import type { CatHitZone, PeekEdge } from './peekTypes';
import type { PetInteractionEvent, PetTapZone } from './tapTypes';
import { catAudio, sampleTailYowlMouth } from './audio';
import { loopVoice, pickVoice, sfxName, type PetVoiceEmotion } from '../../voice';
import {
  FurShaderSystem,
  resolveFurPalette3D,
  type FurPalette3D,
  type RenderStyle3D,
} from './furShader3d';
import { Spring1D, Spring3D, approach, clamp, mix, smoothstep } from './math3d';
import { TaperTube3D, mergeStaticGeometries } from './tube3d';
import { createCan, createFoam, createPlate, createShower, createSponge, createTowel, createTub } from './stageProps';

export type CollarColorId = 'none' | 'red' | 'blue' | 'pink' | 'green';

const COLLAR_COLORS: Record<Exclude<CollarColorId, 'none'>, string> = {
  red: '#d9483b',
  blue: '#3d7cc9',
  pink: '#e57b98',
  green: '#4fa368',
};

const EYE_MAX_RX = 0.175;
const EYE_MAX_RY = 0.160;
const Z_SCALE = 0.82;
const BODY_H = 1.98;
const HEAD_CY = 1.56;
/** 狗头整体缩放：以 `HEAD_CY` 为轴同时缩侧影与 `headMount`（眼耳口鼻），避免脸与头型错位。 */
const DOG_HEAD_SCALE = 0.9;
/**
 * 头顶名牌的屏幕高度（CSS px）：固定不随宠物缩放档位变化。
 * 纹理内字体 44px、画布高 128px，按 34.9px 胶囊高度映射后屏幕字号为 12px；
 * 纹理像素仍是显示尺寸的 3.6 倍，缩小后文字清晰。
 */
const NAMEPLATE_HEIGHT_PX = 34.9;
/** 名牌底边与耳尖之间的固定间距（CSS px）。 */
const NAMEPLATE_GAP_PX = 8;
/**
 * 狗头前移量（Lathe 局部 z），由 `dogHeadFwd` 按高度渐变施加。
 *
 * 头壳与 `headMount` 复用猫的直立梨形头，锚点 z=0 落在躯干中段；狗的前腿枢轴在
 * z=+0.27、胸口在 z=+0.5*bodyLength，不前移会让头球整个缩在胸口之后，像长在背上。
 */
const DOG_HEAD_FWD = 0.42;
/**
 * 猫四足站姿头前移量（局部 z）：把头探到前腿/肩之前，露出脖子。
 * 只在站姿（stanceAmt）生效，坐姿为 0 头仍居中；由 `uCatHeadFwd` 与 `headMount` 同量施加。
 */
const CAT_HEAD_FWD = 0.50;
/** 狗尾整体长度倍率：只拉长 y/z，球半径不变，做到「变长不变粗」。 */
const DOG_TAIL_LENGTH = 1.15;
/** 全局吻长倍率：品种 `muzzle` 是相对基准，最终伸出量再统一放大一档，让犬吻更明显。 */
const DOG_MUZZLE_GLOBAL = 1.1;
/** 桌宠道具（鱼/碟/罐头/水碗/骨头/老鼠/皮球）统一放大倍率：原尺寸太小看不清。 */
const PROP_SCALE = 2.4;
/** 喂食道具摆在前爪之外的 z（2.4 倍鱼身较长，0.66 才能让鱼尾避开胸口）。 */
const FEED_PROP_Z = 0.66;
/** 骨头单独放远一点，给鱼/罐头让位。 */
const FEED_BONE_Z = 0.82;
/** 鱼停在碟面上的高度：盘沿顶 + 鱼身半高（都随 PROP_SCALE 缩放）。 */
const FISH_REST_Y = (0.032 + 0.115 * 0.62) * PROP_SCALE;
/** 犬坐姿侧坐偏转（弧度）：身体侧过去、头再反向转回面向用户，尾巴露在侧边。 */
const DOG_SIT_SIDE_YAW = 1.0;

interface PawTrack3D {
  side: -1 | 1;
  pos: THREE.Vector3;
  from: THREE.Vector3;
  last: THREE.Vector3;
  spring: Spring3D;
  keyId: string | null;
  t0: number;
  dur: number;
  down: boolean;
  lastActive: number;
  tuckWeight: number;
}



interface Fx3D {
  sprite: THREE.Sprite;
  kind:
    | 'bang'
    | 'dust'
    | 'z'
    | 'heart'
    | 'sparkle'
    | 'sneeze'
    | 'clash'
    | 'sweat'
    | 'bubble'
    | 'rainbowBubble'
    | 'waterDrop'
    | 'note';
  vel: THREE.Vector3;
  t0: number;
  dur: number;
  size: number;
  baseX: number;
}

interface IdleAct3D {
  kind:
    | 'tilt'
    | 'ear'
    | 'slowBlink'
    | 'look'
    | 'tail'
    | 'doze'
    | 'yawn'
    | 'stretch'
    | 'groom'
    | 'knead'
    | 'scratch'
    | 'sing'
    | 'dance';
  t0: number;
  dur: number;
  side: -1 | 1;
}

interface SimpleLimb3D {
  fill: TaperTube3D;
  caps: THREE.Mesh[];
  update(point: (t: number, out: THREE.Vector3) => void, radius: (t: number) => number): void;
}

/**
 * Limb end caps are plain spheres, so they carry no `along` attribute and the fur shader reads
 * them as along=0 (limb root). Bake the correct value per instance so tail/arm tips keep their
 * tip colour while still allowing clean per-instance GPU disposal.
 */
function createCapGeometry(along: number): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(1, 10, 8);
  const count = geo.attributes.position.count;
  geo.setAttribute('along', new THREE.BufferAttribute(new Float32Array(count).fill(along), 1));
  return geo;
}

function createCleanLimb(
  parent: THREE.Object3D,
  opts: {
    segments: number;
    radial: number;
    fill: THREE.Material;
    capGeoStart: THREE.BufferGeometry;
    capGeoEnd: THREE.BufferGeometry;
    order?: number;
    capStart?: boolean;
    capEnd?: boolean;
  },
): SimpleLimb3D {
  const order = opts.order ?? 0;
  const fill = new TaperTube3D(opts.segments, opts.radial, opts.fill, order);
  parent.add(fill.mesh);

  const caps: THREE.Mesh[] = [];
  const capTs: number[] = [];
  if (opts.capStart !== false) capTs.push(0);
  if (opts.capEnd !== false) capTs.push(1);
  for (let i = 0; i < capTs.length; i++) {
    const cap = new THREE.Mesh(capTs[i] >= 1 ? opts.capGeoEnd : opts.capGeoStart, opts.fill);
    cap.renderOrder = order;
    parent.add(cap);
    caps.push(cap);
  }
  const tmp = new THREE.Vector3();

  return {
    fill,
    caps,
    update(point, radius) {
      fill.update(point, radius);
      capTs.forEach((t, idx) => {
        point(t, tmp);
        const r = Math.max(0.002, radius(t));
        caps[idx].position.copy(tmp);
        caps[idx].scale.setScalar(r);
      });
    },
  };
}

function withTowardEye(mat: THREE.Material, lift: number): THREE.Material {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${lift.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`,
    );
  };
  return mat;
}

const spriteTexCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();

function disposeSpriteTexCache(): void {
  for (const entry of spriteTexCache.values()) {
    entry.tex.dispose();
  }
  spriteTexCache.clear();
}

/**
 * 释放单个名牌纹理。访客实例的名字按对方逐个变化，不能等本体 dispose 才整体清，
 * 否则一次会话里换过多少个对手就累积多少张纹理。
 */
function disposeNameplateTexture(name: string, scoped = false): void {
  const key = `name:${scoped ? 'guest:' : ''}${name}`;
  const entry = spriteTexCache.get(key);
  if (!entry) return;
  entry.tex.dispose();
  spriteTexCache.delete(key);
}

function getFxTexture(
  kind:
    | 'z'
    | 'anger'
    | 'bang'
    | 'dust'
    | 'heart'
    | 'sparkle'
    | 'sneeze'
    | 'sweat'
    | 'clash'
    | 'dizzyStar'
    | 'bubble'
    | 'rainbowBubble'
    | 'waterDrop'
    | 'note',
): THREE.CanvasTexture {
  const key = `fx:${kind}`;
  const hit = spriteTexCache.get(key);
  if (hit) return hit.tex;

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  if (kind === 'z') {
    g.font = '800 84px "Segoe UI", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 14;
    g.strokeStyle = '#15161c';
    g.strokeText('Z', 64, 68);
    g.fillStyle = '#f8f8f2';
    g.fillText('Z', 64, 68);
  } else if (kind === 'note') {
    g.font = '800 92px "Segoe UI", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 14;
    g.strokeStyle = '#15161c';
    g.strokeText('♪', 64, 66);
    g.fillStyle = '#ffd76a';
    g.fillText('♪', 64, 66);
  } else if (kind === 'anger') {
    g.lineCap = 'round';
    const drawArcs = () => {
      for (const [cx, cy, a0, a1] of [
        [24, 24, 0.1, 1.45],
        [104, 24, 1.7, 3.05],
        [104, 104, 3.25, 4.6],
        [24, 104, 4.82, 6.18],
      ]) {
        g.beginPath();
        g.arc(cx, cy, 31, a0, a1);
        g.stroke();
      }
    };
    g.strokeStyle = '#14151a';
    g.lineWidth = 28;
    drawArcs();
    g.stroke();
    g.strokeStyle = '#e5483d';
    g.lineWidth = 14;
    drawArcs();
    g.stroke();
  } else if (kind === 'bang') {
    g.beginPath();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const r = i % 2 ? 26 : 58;
      if (i === 0) g.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      else g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = '#fbfaf3';
    g.fill();
    g.strokeStyle = '#1d1d1b';
    g.lineWidth = 7;
    g.stroke();
  } else if (kind === 'heart') {
    g.beginPath();
    g.moveTo(64, 108);
    g.bezierCurveTo(6, 62, 16, 12, 64, 42);
    g.bezierCurveTo(112, 12, 122, 62, 64, 108);
    g.closePath();
    g.fillStyle = '#ffcb52';
    g.fill();
    g.strokeStyle = '#241f1c';
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.stroke();
  } else if (kind === 'sparkle') {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 54 : 15;
      if (i === 0) g.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      else g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = '#fff5b8';
    g.fill();
    g.strokeStyle = '#332e22';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.stroke();
  } else if (kind === 'sneeze') {
    g.beginPath();
    g.arc(64, 64, 38, 0, Math.PI * 2);
    g.fillStyle = '#e7f5ff';
    g.fill();
    g.strokeStyle = '#fbfaf3';
    g.lineWidth = 10;
    g.stroke();
  } else if (kind === 'sweat') {
    g.beginPath();
    g.moveTo(64, 14);
    g.bezierCurveTo(92, 54, 102, 76, 94, 96);
    g.bezierCurveTo(86, 114, 42, 114, 34, 96);
    g.bezierCurveTo(26, 76, 36, 54, 64, 14);
    g.closePath();
    g.fillStyle = '#58c8ff';
    g.fill();
    g.strokeStyle = '#182433';
    g.lineWidth = 10;
    g.lineJoin = 'round';
    g.stroke();
    g.beginPath();
    g.ellipse(52, 74, 8, 16, -0.22, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fill();
  } else if (kind === 'dizzyStar') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 52 : 23;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = '#ffe14d';
    g.fill();
    g.strokeStyle = '#251d14';
    g.lineWidth = 10;
    g.lineJoin = 'round';
    g.stroke();
    g.beginPath();
    g.arc(54, 52, 9, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.78)';
    g.fill();
  } else if (kind === 'clash') {
    g.beginPath();
    g.moveTo(74, 10);
    g.lineTo(36, 62);
    g.lineTo(62, 62);
    g.lineTo(48, 118);
    g.lineTo(94, 56);
    g.lineTo(68, 56);
    g.closePath();
    g.fillStyle = '#ffd63b';
    g.fill();
    g.strokeStyle = '#201812';
    g.lineWidth = 10;
    g.lineJoin = 'round';
    g.stroke();
  } else if (kind === 'bubble') {
    // 半透明泡泡：外环 + 内填充 + 左上高光
    g.beginPath();
    g.arc(64, 64, 42, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.18)';
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    g.lineWidth = 7;
    g.stroke();
    g.beginPath();
    g.arc(46, 44, 10, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.fill();
  } else if (kind === 'rainbowBubble') {
    // 七彩透明泡泡：七段彩虹外环 + 极淡内膜 + 两处高光，中心保持透明
    const ringRadius = 40;
    g.lineWidth = 7;
    for (let i = 0; i < 7; i++) {
      const a0 = -Math.PI / 2 + (i / 7) * Math.PI * 2;
      g.beginPath();
      g.arc(64, 64, ringRadius, a0, a0 + (Math.PI * 2) / 7 + 0.03);
      g.strokeStyle = `hsla(${(i * 360) / 7}, 95%, 70%, 0.90)`;
      g.stroke();
    }
    g.beginPath();
    g.arc(64, 64, ringRadius, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.arc(64, 64, ringRadius - 7, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.10)';
    g.fill();
    g.beginPath();
    g.ellipse(46, 43, 8, 14, -0.62, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.fill();
    g.beginPath();
    g.ellipse(83, 86, 5, 8, 0.5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.62)';
    g.fill();
  } else if (kind === 'waterDrop') {
    // 花洒水滴：淡蓝水滴 + 左侧高光，不描黑边，避免抢猫脸的视觉
    g.beginPath();
    g.moveTo(64, 18);
    g.bezierCurveTo(84, 52, 88, 72, 80, 88);
    g.bezierCurveTo(72, 106, 56, 106, 48, 88);
    g.bezierCurveTo(40, 72, 44, 52, 64, 18);
    g.closePath();
    g.fillStyle = 'rgba(150, 220, 255, 0.85)';
    g.fill();
    g.beginPath();
    g.ellipse(56, 72, 6, 12, -0.2, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.85)';
    g.fill();
  } else {
    g.beginPath();
    g.arc(64, 64, 44, 0, Math.PI * 2);
    g.fillStyle = '#f4f1e6';
    g.fill();
    g.strokeStyle = '#b9b4a4';
    g.lineWidth = 8;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  spriteTexCache.set(key, { tex, aspect: 1 });
  return tex;
}

let footprintTextureCache: THREE.Texture | null = null;

/** 小脚印纹理：肉垫 + 四趾，深色填充配浅色辉光，深/浅桌面都能辨认。 */
function getFootprintTexture(): THREE.Texture {
  if (footprintTextureCache) return footprintTextureCache;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  if (g) {
    g.clearRect(0, 0, 128, 128);
    g.shadowColor = 'rgba(255, 247, 237, 0.55)';
    g.shadowBlur = 8;
    g.fillStyle = 'rgba(88, 71, 61, 0.82)';
    // 主肉垫
    g.beginPath();
    g.ellipse(64, 82, 27, 21, 0, 0, Math.PI * 2);
    g.fill();
    // 四趾
    const toes: Array<[number, number, number, number, number]> = [
      [34, 52, 10, 13, -0.38],
      [53, 38, 10, 14, -0.15],
      [75, 38, 10, 14, 0.15],
      [94, 52, 10, 13, 0.38],
    ];
    for (const [x, y, rx, ry, rot] of toes) {
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fill();
    }
  }
  footprintTextureCache = new THREE.CanvasTexture(canvas);
  footprintTextureCache.colorSpace = THREE.SRGBColorSpace;
  return footprintTextureCache;
}

/**
 * 头顶名牌纹理：深色半透明胶囊底 + 白字黑描边，保证浅色/深色毛色上都清楚。
 *
 * 纹理按名字缓存；测量后按文字宽度定画布宽，避免长名字被压缩或截断。
 */
function getNameplateTexture(name: string, scoped = false): { tex: THREE.CanvasTexture; aspect: number } {
  const key = `name:${scoped ? 'guest:' : ''}${name}`;
  const hit = spriteTexCache.get(key);
  if (hit) return hit;

  const font = '700 44px "Segoe UI", system-ui, sans-serif';
  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = font;
  const textWidth = Math.ceil(measure.measureText(name).width);
  const padX = 22;
  const width = THREE.MathUtils.ceilPowerOfTwo(textWidth + padX * 2);
  const height = 128;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d')!;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 28;
  // 胶囊底比画布矮一圈：可见框更小，文字大小不变
  const capsuleH = 82;
  const top = (height - capsuleH) / 2;
  const bottom = top + capsuleH;
  const halfW = width / 2;
  // 浅灰半透明胶囊底：更轻、更透，白字黑描边仍保证可读
  g.fillStyle = 'rgba(96, 104, 122, 0.40)';
  g.beginPath();
  g.moveTo(cx - halfW + radius, top);
  g.arcTo(cx + halfW, top, cx + halfW, bottom, radius);
  g.arcTo(cx + halfW, bottom, cx - halfW, bottom, radius);
  g.arcTo(cx - halfW, bottom, cx - halfW, top, radius);
  g.arcTo(cx - halfW, top, cx + halfW, top, radius);
  g.closePath();
  g.fill();
  // 白字 + 深色描边，双层保证任何背景下都可读
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = 'rgba(0, 0, 0, 0.9)';
  g.strokeText(name, cx, cy + 2);
  g.fillStyle = '#ffffff';
  g.fillText(name, cx, cy + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const entry = { tex, aspect: width / height };
  spriteTexCache.set(key, entry);
  return entry;
}

function makeSoftShadowTex(): THREE.CanvasTexture {
  const key = 'shadow:cat';
  const hit = spriteTexCache.get(key);
  if (hit) return hit.tex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 28, 128, 128, 122);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.50)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  spriteTexCache.set(key, { tex, aspect: 1 });
  return tex;
}

function makeBlushTexture(): THREE.CanvasTexture {
  const key = 'blush:soft';
  const hit = spriteTexCache.get(key);
  if (hit) return hit.tex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.52)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  spriteTexCache.set(key, { tex, aspect: 1 });
  return tex;
}

/**
 * Analytical anti-aliased GLSL eye shader reproducing original KuroCat's signature eyes:
 * - Luminous lemon-chartreuse almond-oval with subtle cheeky outward tilt (±0.10 rad)
 * - Clean calm Black Cat stare (no distracting permanent dots), popping starlight catchlights in Curious mode
 * - Zero-seam slanted grumpy upper eyelid clip revealing real 3D shaded fur/mask underneath
 * - Strict inside-iris pupil clipping & real 3D depthTest occlusion when orbiting behind the cat
 */
function createEyeShaderMaterial(side: -1 | 1): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSide: { value: side },
      uScale: { value: new THREE.Vector2(0.156 / EYE_MAX_RX, 0.136 / EYE_MAX_RY) },
      uTilt: { value: side * -0.09 },
      uEyeTop: { value: new THREE.Color('#d7f346') },
      uEyeBottom: { value: new THREE.Color('#bde62c') },
      uPupilCol: { value: new THREE.Color('#0c0d0f') },
      uLashCol: { value: new THREE.Color('#0b0c10') },
      uPupilCenter: { value: new THREE.Vector2(0, 0) },
      uPupilRad: { value: new THREE.Vector2(0.43, 0.67) },
      uPupilShape: { value: 0 },
      uCross: { value: 0 },
      uRestSquint: { value: 0 },
      uCurious: { value: 0 },
      uDizzy: { value: 0 },
      uDizzyPhase: { value: 0 },
      uShineAmt: { value: 0 },
      uIs3D: { value: 1 },
      uLimbalAmt: { value: 0.28 },
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec2 vEye;
      void main() {
        vEye = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uSide;
      uniform vec2 uScale;
      uniform float uTilt;
      uniform vec3 uEyeTop;
      uniform vec3 uEyeBottom;
      uniform vec3 uPupilCol;
      uniform vec3 uLashCol;
      uniform vec2 uPupilCenter;
      uniform vec2 uPupilRad;
      uniform float uPupilShape;
      uniform float uCross;
      uniform float uRestSquint;
      uniform float uCurious;
      uniform float uDizzy;
      uniform float uDizzyPhase;
      uniform float uShineAmt;
      uniform float uIs3D;
      uniform float uLimbalAmt;
      varying vec2 vEye;

      void main() {
        // Apply KuroCat's subtle cheeky outward eye tilt
        float ct = cos(uTilt);
        float st = sin(uTilt);
        vec2 rotEye = vec2(vEye.x * ct - vEye.y * st, vEye.x * st + vEye.y * ct);
        vec2 p = rotEye / max(uScale, vec2(0.05));

        float r = length(p);
        float aa = max(fwidth(r), 0.016);
        float outerMask = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
        if (outerMask < 0.004) discard;

        // Zero-seam upper eyelid (grumpy angled brow + optional Tibetan-fox resting half-lidded squint)
        float lidAlpha = 1.0;
        float lashMask = 0.0;
        float lidShadow = 0.0;
        if (uCross > 0.01 || uRestSquint > 0.01) {
          float crossY = uCross > 0.01 ? (mix(1.18, 0.22, uCross) + uSide * p.x * 0.34 * uCross) : 2.0;
          float restY = uRestSquint > 0.01 ? mix(1.06, -0.08, uRestSquint) : 2.0;
          float lidY = min(crossY, restY);
          float lidAmt = max(uCross, uRestSquint);
          float lashH = 0.105 * smoothstep(0.05, 0.32, lidAmt);
          float lidDist = p.y - lidY;
          if (lidDist > lashH + aa) discard;
          lidAlpha = 1.0 - smoothstep(lashH - aa, lashH + aa, lidDist);
          lashMask = smoothstep(-aa, aa, lidDist);
          lidShadow = smoothstep(-0.24, 0.0, lidDist) * 0.22 * lidAmt;
        }

        // Luminous glass-cabochon iris gradient
        float ty = clamp(0.5 - p.y * 0.5, 0.0, 1.0);
        vec3 col = mix(uEyeTop, uEyeBottom, ty);
        if (uIs3D > 0.5) {
          col *= mix(1.0, 0.88, smoothstep(0.26, 0.94, p.y));
          float crescent = smoothstep(0.08, 0.85, -p.y) * (1.0 - smoothstep(0.68, 0.94, r));
          col = mix(col, min(col * 1.18 + vec3(0.04), vec3(1.0)), crescent * 0.36);
        }
        float limbal = smoothstep(0.84, 0.98, r);
        col = mix(col, col * 0.50 + vec3(0.01), limbal * uLimbalAmt);

        // Crisp analytical pupil strictly clipped inside iris boundary (oval / round / sharp cat slit / dot / star)
        vec2 pd = (p - uPupilCenter) / max(uPupilRad, vec2(0.05));
        float pr;
        if (uPupilShape > 1.5 && uPupilShape < 2.5) {
          // Sharp vertical feline slit
          float pinch = max(0.24, 1.0 - 0.66 * clamp(pd.y * pd.y, 0.0, 1.0));
          pr = length(vec2(pd.x / pinch, pd.y));
        } else {
          pr = length(pd);
        }
        float paa = max(fwidth(pr), 0.032);
        float pupilMask = (1.0 - smoothstep(1.0 - paa, 1.0 + paa, pr)) * (1.0 - smoothstep(0.90, 0.96, r));
        col = mix(col, uPupilCol, pupilMask);

        if (uPupilShape > 3.5) {
          // Sparkling 4-point star highlight inside pupil
          vec2 sp = abs(pd) * 1.18;
          float starR = pow(pow(sp.x, 0.52) + pow(sp.y, 0.52), 1.92);
          float starMask = (1.0 - smoothstep(0.68, 0.84, starR)) * pupilMask;
          col = mix(col, vec3(1.0), starMask * 0.92);
        }

        col *= (1.0 - lidShadow);

        // Specular catchlights (off on calm Black Cat for iconic KuroCat gaze; sparkles in Curious & light breeds!)
        if (uShineAmt > 0.02) {
          float sAmt = clamp(uShineAmt, 0.0, 1.35);
          vec2 d1 = p - (uPupilCenter * 0.42 + vec2(-0.28, 0.32));
          float r1 = 0.205 * sAmt;
          float h1 = 1.0 - smoothstep(r1 - 0.026, r1 + 0.020, length(d1));

          vec2 d2 = p - (uPupilCenter * 0.34 + vec2(0.29, -0.30));
          float r2 = 0.10 * sAmt;
          float h2 = 1.0 - smoothstep(r2 - 0.022, r2 + 0.018, length(d2));

          float h3 = 0.0;
          if (uCurious > 0.15) {
            vec2 d3 = p - (uPupilCenter * 0.30 + vec2(-0.36, -0.17));
            float r3 = 0.085 * uCurious;
            h3 = 1.0 - smoothstep(r3 - 0.020, r3 + 0.016, length(d3));
          }
          float hi = clamp(max(h1, max(h2, h3)), 0.0, 1.0) * (1.0 - smoothstep(0.90, 0.97, r));
          col = mix(col, vec3(1.0), hi * min(1.0, uShineAmt * 1.15));
        }

        // Hypnotic spinning Archimedean spiral eyes (蚊香眼 🌀) when shaken dizzy!
        if (uDizzy > 0.01) {
          float turns = 2.25;
          float ang = atan(p.y, p.x);
          float spiralCoord = r * turns + (uSide * ang - uDizzyPhase) / 6.2831853;
          float dArm = abs(fract(spiralCoord + 0.5) - 0.5);
          float fw = max(fwidth(r) * turns, 0.045);
          float armW = mix(0.24, 0.19, r);
          float armMask = 1.0 - smoothstep(armW - fw, armW + fw, dArm);
          float centerDot = 1.0 - smoothstep(0.06, 0.12, r);
          float spiralMask = max(armMask, centerDot) * (1.0 - smoothstep(0.84, 0.94, r));
          vec3 dizzyBg = min(mix(uEyeTop, uEyeBottom, ty) * 1.08 + vec3(0.03), vec3(1.0));
          dizzyBg = mix(dizzyBg, dizzyBg * 0.50 + vec3(0.01), limbal * uLimbalAmt);
          vec3 dizzyCol = mix(dizzyBg, uPupilCol, spiralMask);
          vec2 glintPos = vec2(cos(uDizzyPhase * 0.45 * uSide), sin(uDizzyPhase * 0.45 * uSide)) * 0.34;
          float glint = (1.0 - smoothstep(0.11, 0.17, length(p - glintPos))) * (1.0 - smoothstep(0.84, 0.94, r));
          dizzyCol = mix(dizzyCol, vec3(1.0), glint * 0.52);
          col = mix(col, dizzyCol, uDizzy);
        }

        col = mix(col, uLashCol, lashMask);

        float alpha = outerMask * lidAlpha;
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Lightweight studio-lit plastic / plush / brushed-metal shader for 3D gaming headphones.
 * Matches KuroCat's volumetric fur key light in `3d` mode and switches cleanly to flat cel colors in `3d-flat`.
 */
function createHeadsetMaterial(
  hexColor: string,
  specStrength = 0.22,
  rimStrength = 0.24,
  rimHex = '#8ea2c4',
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(hexColor) },
      uRim: { value: new THREE.Color(rimHex) },
      uSpec: { value: specStrength },
      uRimAmt: { value: rimStrength },
      uIs3D: { value: 1 },
    },
    vertexShader: `
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uBase;
      uniform vec3 uRim;
      uniform float uSpec;
      uniform float uRimAmt;
      uniform float uIs3D;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec3 col = uBase;
        if (uIs3D > 0.5) {
          vec3 N = normalize(vNormalV);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.35, 0.72, 0.60));
          float ndl = dot(N, L);
          float wrap = clamp(ndl * 0.52 + 0.58, 0.22, 1.15);
          col = uBase * mix(0.62, 1.18, wrap);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 26.0) * uSpec;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4) * uRimAmt;
          col += vec3(spec) + uRim * fres;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** 桌面坐标脚印：引擎把落脚点投影到视口，由外壳用固定浮层绘制。 */
export interface FootprintStamp {
  /** 视口 CSS 像素坐标（左上角原点）。 */
  x: number;
  y: number;
  /** 纹理高度方向（趾尖朝前）的屏幕旋转弧度。 */
  angle: number;
  width: number;
  height: number;
  textureUrl: string;
}

/**
 * Original KuroCat 3D Engine:
 * Sculpted directly from KuroCat's iconic continuous BODY_SLICES mochi-pear silhouette
 * (NO KeyCat white sticker rim, NO bobblehead neck seam, NO tall KeyCat ears, NO wired mouse).
 */
export class KuroCatEngine3D {
  public privacyMode = false;

  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly furSystem = new FurShaderSystem();

  private readonly catRoot = new THREE.Group();
  private readonly homePos = new THREE.Vector3(0.02, 0, -0.02);
  private readonly capGeoStart = createCapGeometry(0);
  private readonly capGeoEnd = createCapGeometry(1);
  private bodyGeo: THREE.LatheGeometry;
  private earGeo: THREE.BufferGeometry;
  private disposed = false;
  private readonly bodyMesh: THREE.Mesh;
  private outlineSamplePts: THREE.Vector3[];
  private currentContour: CatContourResolved = resolveCatContour(null);
  private lastContourKey = '';
  private tailFluffy = false;
  private earMountX = 0.295;
  private earMountY = 0.255;
  private earBaseTilt = 0.06;
  private earBaseScale = 1.0;
  private eyePatchRx = EYE_MAX_RX;
  private eyePatchRy = EYE_MAX_RY;
  private noseBaseY = -0.042;
  private mouthEnabled = true;
  private whiskerMesh!: THREE.Mesh;
  private eyebrowMesh!: THREE.Mesh;
  private noseMesh!: THREE.Mesh;
  private mouthTube!: TaperTube3D;
  private dogSideMouthL!: TaperTube3D;
  private dogSideMouthR!: TaperTube3D;
  private blepMesh!: THREE.Mesh;
  private readonly eyebrowMat = new THREE.MeshBasicMaterial({
    color: '#4a3d35',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private readonly blepMat = new THREE.MeshBasicMaterial({
    color: '#f489a0',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  private readonly yawnGroup = new THREE.Group();
  private readonly yowlGroup = new THREE.Group();
  private readonly lickTongueMesh!: THREE.Mesh;
  private readonly catShadow!: THREE.Mesh;
  private readonly hindPaws: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number }> = [];
  private readonly tailHitMeshes: THREE.Object3D[] = [];

  // Head mount tracks exact head pivot inside the continuous one-piece body mesh
  private readonly headMount = new THREE.Group();
  private readonly headsetGroup = new THREE.Group();
  private readonly headsetShaderMats: THREE.ShaderMaterial[] = [];
  private readonly headsetLedMat = new THREE.MeshBasicMaterial({ color: '#d4f53d' });
  private readonly headsetMicLedMat = new THREE.MeshBasicMaterial({ color: '#52f7d4' });
  private readonly sHeadset = new Spring1D(0, 5.4, 0.70);
  private headsetOn = false;
  private readonly collarGroup = new THREE.Group();
  private readonly collarMat: THREE.MeshBasicMaterial;
  private readonly bellGroup = new THREE.Group();
  private readonly collarY = 1.32;
  private readonly collarR: number;

  private readonly ears: Array<{ group: THREE.Group; mesh: THREE.Mesh; s: -1 | 1; tilt: number }> = [];
  private readonly eyes: Array<{
    s: -1 | 1;
    mesh: THREE.Mesh;
    mat: THREE.ShaderMaterial;
    closedArc: THREE.Mesh;
    closedArcTube: TaperTube3D;
    squintSlit: THREE.Mesh;
    squintSlitTube: TaperTube3D;
    happyArc: THREE.Mesh;
    happyArcTube: TaperTube3D;
    blush: THREE.Mesh;
  }> = [];
  private readonly faceGroup = new THREE.Group();

  // Shared materials updated on skin switch
  private readonly pawMat: THREE.ShaderMaterial;
  private readonly toeMat = new THREE.MeshBasicMaterial({ color: '#343640', depthTest: true });
  private readonly lidArcMat = new THREE.MeshBasicMaterial({
    color: '#d4f044',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private readonly squintMat = new THREE.MeshBasicMaterial({
    color: '#d4f044',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private readonly whiskerMat = new THREE.MeshBasicMaterial({
    color: '#d4d8e0',
    transparent: true,
    opacity: 0.62,
    depthTest: true,
    depthWrite: false,
  });
  private readonly noseMat = new THREE.MeshBasicMaterial({
    color: '#ee8e9e',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private readonly mouthMat = new THREE.MeshBasicMaterial({
    color: '#5c524c',
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private readonly blushMat = new THREE.MeshBasicMaterial({
    color: '#f4889e',
    map: makeBlushTexture(),
    transparent: true,
    opacity: 0,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  private readonly tuckLineMat = new THREE.MeshBasicMaterial({
    color: '#aeb4c0',
    transparent: true,
    opacity: 0.36,
    depthTest: true,
    depthWrite: false,
  });

  // Articulated sleek arms & graceful tail
  private readonly arms: Array<{
    s: -1 | 1;
    limb: SimpleLimb3D;
    paw: THREE.Mesh;
    tuckArc: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
    shoulder: THREE.Vector3;
    c1: THREE.Vector3;
    c2: THREE.Vector3;
    hand: THREE.Vector3;
  }> = [];
  private readonly tailLimb: SimpleLimb3D;
  private readonly tailCurve: THREE.CatmullRomCurve3;
  // Sleek graceful KuroCat tail curving smoothly out to the right & gently curling up at tip
  private readonly tailRestPts = [
    new THREE.Vector3(0.56, 0.24, -0.14),
    new THREE.Vector3(0.84, 0.16, -0.18),
    new THREE.Vector3(1.10, 0.24, -0.20),
    new THREE.Vector3(1.26, 0.42, -0.18),
    new THREE.Vector3(1.36, 0.56, -0.16),
    new THREE.Vector3(1.48, 0.62, -0.14),
  ];
  private readonly tailSleepPts = [
    new THREE.Vector3(0.56, 0.12, -0.14),
    new THREE.Vector3(0.96, 0.10, 0.02),
    new THREE.Vector3(1.14, 0.10, 0.30),
    new THREE.Vector3(1.04, 0.10, 0.58),
    new THREE.Vector3(0.82, 0.10, 0.72),
    new THREE.Vector3(0.56, 0.10, 0.76),
  ];
  private readonly tailThumpPts = [
    new THREE.Vector3(0.56, 0.24, -0.14),
    new THREE.Vector3(0.84, 0.12, -0.12),
    new THREE.Vector3(1.08, 0.06, -0.02),
    new THREE.Vector3(1.26, 0.05, 0.10),
    new THREE.Vector3(1.42, 0.05, 0.18),
    new THREE.Vector3(1.56, 0.06, 0.22),
  ];
  private readonly tailStretchPts = [
    new THREE.Vector3(0.54, 0.28, -0.16),
    new THREE.Vector3(0.76, 0.56, -0.24),
    new THREE.Vector3(0.92, 0.92, -0.28),
    new THREE.Vector3(0.98, 1.24, -0.26),
    new THREE.Vector3(0.90, 1.46, -0.20),
    new THREE.Vector3(0.76, 1.54, -0.14),
  ];
  private readonly tailScruffPts = [
    new THREE.Vector3(0.50, 0.14, -0.16),
    new THREE.Vector3(0.68, -0.06, -0.18),
    new THREE.Vector3(0.78, -0.26, -0.16),
    new THREE.Vector3(0.82, -0.44, -0.12),
    new THREE.Vector3(0.76, -0.56, -0.06),
    new THREE.Vector3(0.66, -0.62, 0.0),
  ];
  /**
   * 竖尾姿态：高兴 / 打招呼时尾巴在背后立起来。
   *
   * 与 `tailRestPts` 同一数组长度，按 `tailRaiseAmt` 插值；
   * 幅度小、位置靠背后，避免挡到身体或穿出头。
   */
  private readonly tailHappyPts = [
    new THREE.Vector3(0.52, 0.26, -0.16),
    new THREE.Vector3(0.66, 0.54, -0.22),
    new THREE.Vector3(0.74, 0.88, -0.26),
    new THREE.Vector3(0.74, 1.20, -0.28),
    new THREE.Vector3(0.66, 1.46, -0.26),
    new THREE.Vector3(0.54, 1.62, -0.22),
  ];
  private readonly tailRecoilPts = [
    new THREE.Vector3(0.52, 0.16, -0.12),
    new THREE.Vector3(0.68, 0.12, 0.04),
    new THREE.Vector3(0.72, 0.10, 0.22),
    new THREE.Vector3(0.62, 0.10, 0.36),
    new THREE.Vector3(0.46, 0.10, 0.42),
    new THREE.Vector3(0.32, 0.10, 0.42),
  ];

  private readonly angerSprite: THREE.Sprite;
  private readonly dizzyStars: THREE.Sprite[] = [];
  private readonly fxList: Fx3D[] = [];
  private readonly petMeshes: THREE.Object3D[] = [];
  private readonly raycaster = new THREE.Raycaster();
  /** 躯干命中分区用的复用包围盒，避免每次点击新建。 */
  private readonly torsoBox = new THREE.Box3();

  // 240Hz Springs
  private readonly sShift = new Spring1D(0, 1.85, 0.72);
  private readonly sHunch = new Spring1D(0, 1.75, 0.78);
  private readonly sSquash = new Spring1D(0, 2.3, 0.54);
  private readonly sYaw = new Spring1D(0, 2.8, 0.72);
  private readonly sPitch = new Spring1D(-0.04, 2.6, 0.70);
  private readonly sRoll = new Spring1D(0, 2.4, 0.62);
  private readonly sGazeX = new Spring1D(0, 9.2, 0.94);
  private readonly sGazeY = new Spring1D(0, 9.2, 0.94);
  private readonly sEars = new Spring1D(0, 5.2, 0.36);
  private readonly sCross = new Spring1D(0, 1.8, 0.88);
  private readonly sCurious = new Spring1D(0, 3.6, 0.74);
  private readonly sScruff = new Spring1D(0, 5.0, 0.72);
  private readonly sScruffSwing = new Spring1D(0, 2.9, 0.24);
  private readonly sTailRecoil = new Spring1D(0, 7.6, 0.42);
  private readonly sPeek = new Spring1D(0, 4.4, 0.72);
  private readonly sPeekHover = new Spring1D(0, 5.8, 0.74);

  // Turntable 360° orbit camera springs (0 = iconic KuroCat elevated front angle)
  private orbitAzimuthTarget = 0;
  private orbitElevTarget = 24.5;
  private readonly sOrbitAz = new Spring1D(0, 4.2, 0.86);
  private readonly sOrbitEl = new Spring1D(24.5, 4.2, 0.86);
  private readonly camAnchor = new THREE.Vector3(0.06, 0.82, 0.36);

  // State machine
  private currentSkin: CatSkinConfig | null = null;
  private currentPalette: FurPalette3D | null = null;
  private renderStyle: RenderStyle3D = '3d';
  private collarId: CollarColorId = 'none';
  private chromaKeyBg: string | null = null;
  private embedded = false;
  /**
   * 安静模式：访客完整实例使用。
   *
   * 一次性叫声与拟声音效全部跳过（访客是别人家的宠物，不该在主人屏幕上叫），
   * 每帧的持续声（呼噜/鼾声/喘气）也停掉，避免与本体引擎争用 catAudio 的单一循环声槽；
   * 该实例销毁时也不清全局 sprite 纹理缓存（本体可能仍在引用）。
   */
  private quiet = false;

  /** 一次性音效统一入口：访客实例（quiet）直接跳过。 */
  private sfx(play: () => void): void {
    if (!this.quiet) play();
  }
  private renderScale = 1.0;
  private bend = { x: 0, z: 0, squash: 0, bellySwell: 0 };
  private headRot = { pitch: -0.04, yaw: 0, roll: 0 };

  /**
   * 步态通道：走/跑。
   *
   * 必须做成本引擎内部状态，而不是由外部改 `catRoot.position`——`update()` 每帧都会重写
   * position/rotation 与 bend 四分量，外部写入会被立刻覆盖（覆盖点在 update 内
   * `catRoot.position.set(...)` 与 `this.bend.x = ...` 那一段）。
   *
   * `amt` 为 0 时所有相关项都乘 0，与原始坐姿逐帧等价。
   */
  private gait = { amt: 0, phase: 0, speed: 1 };
  /** 躺卧通道：0 = 坐姿，1 = 完全仰躺（露肚）。 */
  private proneAmt = 0;
  /**
   * 引擎自带的待机节奏（打盹、打呵欠、随机小动作、自动入睡）。
   *
   * 关闭后由行为层统一驱动待机时间轴，避免两套作息互相覆盖；
   * 各 `trigger*Demo` 与 `startIdleVignette` 仍可被显式调用。
   */
  private idlePacingEnabled = true;
  /** 横向行走朝向（-1 左 / 0 正对屏幕 / 1 右）的平滑值与目标值。 */
  private roamFacing = 0;
  private roamFacingTarget = 0;
  /** 退场调头：0 = 原朝向，1 = 背对镜头（整转 180°），由外壳在退场时置 1。 */
  private exitTurn = 0;
  private exitTurnTarget = 0;
  /** 猫的四足站姿躯干组；首次站起时惰性构建，坐回后隐藏。 */
  private catQuadGroup: THREE.Group | null = null;
  /** 站姿躯干的四条腿；随 `catQuadGroup` 一起重建。 */
  private catQuadLegs: Array<{
    pivot: THREE.Group;
    paw: THREE.Mesh;
    side: -1 | 1;
    front: boolean;
    baseY: number;
    /** 大腿长度，用于摆动时把落地的爪压回地面高度。 */
    thighLen: number;
    /** 上一帧的抬腿量，用于检测落脚瞬间。 */
    lastLift?: number;
  }> = [];
  /** 站姿躯干参与命中判定的网格；仅站姿可见时挂到 `petMeshes`。 */
  private readonly catQuadHits: THREE.Object3D[] = [];
  /** 站姿躯干里的长尾枢轴。 */
  private catQuadTailPivot: THREE.Group | null = null;
  /** 猫四足站姿的动态颈网格，每帧连接肩胸与 headMount 头底。 */
  private catNeckMesh: THREE.Mesh | null = null;
  /** 站姿权重 0~1：走/跑时抬起四足躯干，坐下时平滑收回坐姿梨形。 */
  private stanceAmt = 0;
  /** 走/跑脚印池：世界坐标地面贴片，落脚时写入，约 3 秒淡出。 */
  private footprintGroup: THREE.Group | null = null;
  private footprintPool: Array<{
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    age: number;
    life: number;
    active: boolean;
  }> = [];
  private footprintCursor = 0;
  private tmpFootprint = new THREE.Vector3();
  private tmpFootprintRight = new THREE.Vector3();
  private tmpFootprintForward = new THREE.Vector3();
  /** 外壳提供时走视口固定浮层，避免脚印贴片随宠物容器平移；否则退回画布内贴片。 */
  private readonly onFootprint?: (stamp: FootprintStamp) => void;
  private footprintTextureUrl: string | null = null;
  /** 站姿时头部与项圈的下沉量，由 `applyCatStance` 每帧写入。 */
  private stanceHeadDrop = 0;
  /** 物种：狗使用独立立体躯干，猫沿用整条 Lathe 侧影。 */
  private species: 'cat' | 'dog' = 'cat';
  /** 狗躯干组；首次切到狗时惰性构建。 */
  private dogBodyGroup: THREE.Group | null = null;
  /** 狗颈网格；每帧在肩与头底之间重新定位/定向，避免坐姿旋转后鼓成包。 */
  private dogNeckMesh: THREE.Mesh | null = null;
  /** 狗躯干参与命中判定的网格；仅狗物种时挂到 `petMeshes`。 */
  private readonly dogHitMeshes: THREE.Object3D[] = [];
  /** 眼睛是否跟随鼠标；关闭后视线回正。 */
  private eyesFollowCursor = true;
  /** 是否显示落地接触阴影。 */
  private shadowEnabled = true;
  /** 吻部几何（仅狗使用）；猫为 null。 */
  private muzzleMesh: THREE.Mesh | null = null;
  private muzzleAmt = 0;
  /** 狗模式下鼻/嘴/舌整体前移的距离；0 = 贴脸（猫）。由 `applyContourGeometry` 按品种刷新。 */
  private faceSnoutZ = 0;
  /** 狗的体型/毛型参数；由设置页选中的品种下发。 */
  private dogTraits: DogTraits = {
    earStyle: 'erect',
    earScale: 0.92,
    tailStyle: 'curl',
    tailFluff: 1,
    legLength: 0.92,
    bodyLength: 0.92,
    bodyHeight: 1.06,
    mane: 1,
    tailLength: DOG_TAIL_LENGTH,
    muzzle: 0.9 * DOG_MUZZLE_GLOBAL,
    headScale: DOG_HEAD_SCALE,
    tongue: true,
    browMask: 0,
  };
  /** 狗坐姿通道：0 = 四足站立，1 = 后腿坐下前腿撑地。 */
  private dogSitTarget = 0;
  private dogSitAmt = 0;
  /** 狗头随姿态的附加位移/俯仰；由犬类动作通道每帧计算。 */
  private dogHeadDrop = 0;
  private dogHeadPitch = 0;
  private dogWagPhase = 0;
  /** 狗四条腿的枢轴；随犬躯干一起重建。 */
  private dogLegs: Array<{
    pivot: THREE.Group;
    shin: THREE.Mesh;
    paw: THREE.Mesh;
    side: -1 | 1;
    front: boolean;
    baseY: number;
    /** 上一帧的 cos(phase)，用于检测落脚瞬间。 */
    lastCos?: number;
  }> = [];
  
  /** 狗尾枢轴（整条尾巴绕它摆动）。 */
  private dogTailPivot: THREE.Group | null = null;
  /** 狗尾抬升量（弧度）：羽状尾行走时离地，停步后落回；卷尾品种恒为 0。 */
  private dogTailLift = 0;
  /** 狗叫/摇尾/嗅地演示的结束时刻与包络。 */
  private dogBarkUntil = -100;
  private dogBarkAmt = 0;
  private dogBarkPhase = 0;
  private dogWagUntil = -100;
  private dogWagAmt = 0;
  private dogWagBoost = 0;
  /**
   * 开心窗口内的叫声调度（猫狗共用）。
   *
   * 以前开心时是持续循环的喘气/呼噜，一旦素材错绑或长时间未交互就会一直响；
   * 现在改成窗口内间歇叫几声（狗「汪汪」、猫「喵」），叫完即静，不再有持续声。
   */
  private happyCallUntil = -100;
  private nextHappyCallAt = 0;
  private happyCallsLeft = 0;
  private dogSniffUntil = -100;
  private dogSniffAmt = 0;
  /** 狗翻肚皮：持续目标 + 限时演示（点肚子）；侧躺角由 AMT 平滑。 */
  private dogBellyUpTarget = 0;
  private dogBellyUpAmt = 0;
  private dogBellyUpUntil = -100;
  /** 狗打滚（双击身体）：一次性 360° 翻转。 */
  private dogRollStart = -100;
  private dogRollDur = 1.6;
  /** 狗抖毛（落地/抚摸）：一次性左右甩身。 */
  private dogShakeStart = -100;
  private dogShakeDur = 0.9;
  /** 头不在犬躯干组里，翻转/偏航时必须同步头部位置与朝向。 */
  private dogHeadYaw = 0;
  private dogHeadRoll = 0;
  private dogHeadOffX = 0;
  private dogHeadOffY = 0;
  private dogHeadOffZ = 0;

  private paws: { L: PawTrack3D; R: PawTrack3D };

  private rafId: number | null = null;
  private idleTimer: number | null = null;
  private isIdlePacing = false;
  private lastFrameMs = 0;
  private nextActiveFrameMs = 0;
  private directRafMs: number | null = null;
  private refreshMs = 1000 / 60;
  private gameActive = false;
  private lastCamKey = '';
  private elapsed = 0;
  private lastInput = 0;
  private lastMouseNX = 0.5;
  private lastMouseNY = 0.5;
  private hasGlobalScreenCursor = false;
  private eyeGazeMode: 'screen' | 'window' = 'screen';
  private cursorOverCat = false;
  private lastCursorRelX = 0.5;
  private lastCursorRelY = 0.5;
  private cursorNdc = new THREE.Vector2(0, 0);
  private cursorActiveAt = -100;
  private pointerSamples: Array<{ t: number; dist: number }> = [];
  private lastSampleX: number | null = null;
  private lastSampleY: number | null = null;
  private lastSampleT = -100;

  private petting = false;
  private petUntil = -100;
  private petX = 0;
  private rub = 0;
  private petStrokePrevX: number | null = null;
  private petStrokePrevY: number | null = null;
  private petStrokeDirX = 0;
  private petStrokeDirY = 0;
  private petStrokeTravel = 0;
  private petStrokeCount = 0;
  private petStrokeLastT = -100;
  private squintAmt = 0;
  private asleep = false;
  private sleepAmt = 0;
  /** 睡姿：每次入睡随机一种，醒来复位为 `curl`。 */
  private sleepPose: 'curl' | 'side' | 'sprawl' = 'curl';
  /** 睡姿带来的整体侧倾；随 `sleepAmt` 进给，避免醒来时瞬间回正。 */
  private sleepRoll = 0;
  /** 入睡后鼾声/睡眠呼噜只播一小段：本次播放截止时刻，以及是否已为本段睡眠计时。 */
  private sleepVoiceUntil = -100;
  private sleepVoiceArmed = false;
  /** 竖尾通道：`tailRaiseAmt` 为插值权重，`tailRaiseUntil` 为自动落下的时刻。 */
  private tailRaiseAmt = 0;
  private tailRaiseUntil = -100;
  private wakeAt = -100;
  private nextBlink = 2.8;
  private nextZ = 0;
  private privacyClose = 0;

  private strokes: number[] = [];
  private excite = 0;
  private tailPhase = 0;
  private annoy = 0;
  private lastPoke = -100;
  private isCross = false;
  private crossSince = -100;
  private crossHuffDir: -1 | 1 = -1;
  private thumpPhase = 0;
  private thumpLift = 0;
  private thumpLash = 0;
  private lastSlam = -100;
  private curiousUntil = -100;
  private idleAct: IdleAct3D | null = null;
  private nextIdleAct = 4.5;
  /** 贴边态偶发耳抖的下一触发时刻；间隔区间由外壳按「反应强度」经 setEdgeFlickGap 下发。 */
  private edgeFlickAt = -100;
  private edgeFlickGapMin = 40;
  private edgeFlickGapMax = 90;
  /** 省电档标记；与贴边同时成立时贴边态完全静止（不跟瞳孔、不抖耳、不呼吸眨眼）。 */
  private powerSave = false;

  // Rich idle vignettes + interactive states (3D parity with 2D!)
  private dozeLidClose = 0;
  private dozeNod = 0;
  private dozeJoltFired = false;
  private yawnAmt = 0;
  /** 唱歌：张嘴包络（只作用于嘴部，不叠加打呵欠的躯干姿态）。 */
  private singAmt = 0;
  /** 跳舞：包络与节拍相位。 */
  private danceAmt = 0;
  private dancePhase = 0;
  /** 唱歌当前音符序号与跳舞节拍计数，用于避免逐帧重复触发。 */
  private singNoteIndex = 0;
  private danceBeat = -1;
  private stretchAmt = 0;
  private groomAmt = 0;
  private groomLickAmt = 0;
  private groomEarPressL = 0;
  private groomEarPressR = 0;
  private groomSparkleFired = false;
  private kneadAmt = 0;
  private kneadPhase = 0;
  /**
   * 抓痒通道：后腿抬起挠身侧。
   *
   * `scratchAmt` 为整体包络，`scratchAmtL/R` 为左右后腿各自的抬起量（同一时刻只抬一侧），
   * `scratchPhase` 为挠动相位，严格累加而非按绝对时间取值。
   */
  private scratchAmt = 0;
  private scratchAmtL = 0;
  private scratchAmtR = 0;
  private scratchPhase = 0;
  /**
   * 进食通道（吃鱼 / 喝水共用）。
   *
   * `feedAmt` 为整体包络，`feedLickAmt` 为舔食动作强度，`feedItem` 决定显示哪个道具。
   * 道具只在需要时惰性构建，猫不使用则零开销。
   */
  private feedAmt = 0;
  private feedLickAmt = 0;
  private feedLickPhase = 0;
  private feedPhase = 0;
  private feedUntil = -100;
  private feedItem: 'none' | 'fish' | 'water' | 'bone' | 'can' = 'none';
  private feedItemAmt = 0;
  private feedGroup: THREE.Group | null = null;
  private feedFishMesh: THREE.Mesh | null = null;
  private feedBowlMesh: THREE.Group | null = null;
  private feedBoneMesh: THREE.Group | null = null;
  private feedPlateMesh: THREE.Group | null = null;
  private feedCanMesh: THREE.Group | null = null;
  private feedCanLid: THREE.Mesh | null = null;
  private readonly feedCanLidBaseY = 0.144;
  /** 香味 sparkle 的节流状态。 */
  private feedSparkleAt = 0;
  private feedSparkleCount = 0;
  /** 开盖音效只触发一次。 */
  private feedLidSound = false;
  /** 洗澡通道：水盆/泡泡浴共用一套道具与包络。 */
  private bathGroup: THREE.Group | null = null;
  private bathTub: THREE.Group | null = null;
  private bathWater: THREE.Mesh | null = null;
  private bathRimFoam: THREE.Group | null = null;
  private bathFoam: THREE.Group | null = null;
  private bathSponge: THREE.Mesh | null = null;
  private bathTowel: THREE.Mesh | null = null;
  /** 花洒：与浴盆共用洗澡包络，但不随盆体 scale/position 动画，单独挂 catRoot。 */
  private bathShowerGroup: THREE.Group | null = null;
  private bathShowerJets: THREE.Mesh[] = [];
  private bathShowerDropAt = 0;
  private bathKind: 'basin' | 'bubble' = 'basin';
  /** 洗澡风格轮换：初值 'bubble' 使第一次调用落在水盆。 */
  private lastBathStyle: 'basin' | 'bubble' = 'bubble';
  private bathAmt = 0;
  private bathPhase = 0;
  private bathUntil = -100;
  private bathDropAt = 0;
  private bathDropCount = 0;
  private bathWaterSound = false;
  private bathTowelSound = false;
  private bathEndSound = false;
  private bathShakeFired = false;
  private bathSparkleFired = false;
  private bathPurrActive = false;
  /** 泡泡浴：眯眼强度、狗扑盆脉冲、七彩泡泡节流。 */
  private bathSquint = 0;
  private bathPounce = 0;
  private bathPounceFired = false;
  private bathBubbleAt = 0;
  private bathBubbleCount = 0;
  /** 喂食风格轮换：初值 'can' 使第一次调用落在鱼干。 */
  private lastFeedStyle: 'fish' | 'can' = 'can';
  /** 咀嚼通道：吃鱼/罐头时头部小幅上下、耳朵轻颤。 */
  private feedChewAmt = 0;
  /** 收尾特效只触发一次。 */
  private feedFinishedFx = false;
  /** 猫呼噜是否由本次喂食拉起，收尾时负责释放。 */
  private feedPurrActive = false;
  /** 只有右键菜单触发的喂食才播放收尾氛围，待机吃/喝/啃保持原样。 */
  private feedStageActive = false;
  /** 低功耗：外壳 setPowerSave 同步，演出时降级粒子与附加道具。 */
  private lowFx = false;
  /** 演出镜头通道：推拉（<0 拉近、>0 拉远）、仰角（度）、瞬时抖动。 */
  private camPush = 0;
  private camLift = 0;
  private camShake = 0;
  /**
   * 抓老鼠通道。
   *
   * 老鼠沿身前来回窜，猫跟随摆头并在接近峰值时用前爪拍击；`huntPounce` 驱动拍击力矩。
   */
  private huntAmt = 0;
  private huntPhase = 0;
  private huntPounce = 0;
  private huntUntil = -100;
  private huntStartAt = -100;
  private huntGroup: THREE.Group | null = null;
  private huntMouseMesh: THREE.Group | null = null;
  private huntBallMesh: THREE.Group | null = null;
  /** 当前抓猎道具：`mouse` 老鼠 / `ball` 皮球；两套网格互斥显示。 */
  private huntPropKind: 'mouse' | 'ball' = 'mouse';
  /**
   * 旅游通道：嘴上叼一只小行李箱（由外壳驱动视口底边绕行）。
   *
   * 引擎只负责行李箱道具与「叼着走」的头部姿态，位移交给外壳。
   */
  private travelAmt = 0;
  private travelTarget = 0;
  private travelGroup: THREE.Group | null = null;
  /** 头顶名牌：名字为空或贴边时隐藏。 */
  private ownNameplate: THREE.Sprite | null = null;
  private ownName = '';
  /** 名牌锚点：headMount 局部坐标下的耳尖高度（至少取头顶），随皮肤耳型刷新。 */
  private nameplateAnchorY = 0.42;
  private hadHeartyPet = false;
  private petEndedAt = -100;
  private yawnDoneThisIdle = false;
  private dozeDoneThisIdle = false;

  private isDragging = false;
  private scruffDemoUntil = -100;
  private scruffAmt = 0;
  private scruffSwing = 0;
  private scruffDragVelX = 0;
  private dizzyUntil = -100;
  private dizzyAmt = 0;
  private dizzyPhase = 0;
  private dizzyWobblePhase = 0;
  private dizzyStarPhase = 0;
  private lastDizzySfxAt = -100;
  private scruffShakeXDir: -1 | 0 | 1 = 0;
  private scruffShakeXOpp = 0;
  private scruffShakeXTimes: number[] = [];
  private scruffShakeYDir: -1 | 0 | 1 = 0;
  private scruffShakeYOpp = 0;
  private scruffShakeYTimes: number[] = [];
  private scruffShakeLastAt = -100;
  private boopStartAt = -100;
  private boopUntil = -100;
  private boopAmt = 0;
  private boopCrossEye = 0;
  private boopSneezeFired = false;
  private boopShake = 0;
  private chinUntil = -100;
  private chinAmt = 0;
  private nextHeartAt = 0;
  private tailRecoil = 0;
  private tailGlanceUntil = -100;
  private tailGlanceAmt = 0;
  private tailPokeTimes: number[] = [];
  private tailLastPokeCurve: THREE.CatmullRomCurve3 | null = null;
  private tailLastPokeAt = -100;
  private tailYowlStartAt = -100;
  private tailYowlAmt = 0;
  private tailYowlWidth = 1;

  // Screen-edge peek mode (cat hides desk & lower torso off-edge, peeking ONLY its head & gripping paws!)
  private peekEdge: PeekEdge = 'none';
  private peekPreviewEdge: PeekEdge = 'none';
  private peekVisualEdge: 'left' | 'right' = 'left';
  private peekAmt = 0;
  private peekHover = 0;
  private peekHoveredNow = false;

  private readonly tmpV1 = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly tmpV3 = new THREE.Vector3();
  private readonly tmpV4 = new THREE.Vector3();
  private readonly tmpNeckQuat = new THREE.Quaternion();
  private readonly tmpVec2 = new THREE.Vector2();
  private readonly tmpTailAttached = new THREE.Vector3();
  private readonly tmpTailLoose = new THREE.Vector3();
  private readonly tmpTailScratch = new THREE.Vector3();
  private readonly tmpTailPath = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];
  private readonly tmpPawLocal = new THREE.Vector3();
  private readonly tmpPawQuatBase = new THREE.Quaternion();
  private readonly tmpPawQuatPriv = new THREE.Quaternion();
  private readonly tmpPawEuler = new THREE.Euler();
  private readonly tmpArmOff = new THREE.Vector3();
  private readonly tmpFxPos = new THREE.Vector3();
  private readonly tmpMat4 = new THREE.Matrix4();
  private readonly tmpPeekC1 = new THREE.Vector3();
  private readonly tmpPeekC2 = new THREE.Vector3();
  private fpsCap = 0;
  /** 渲染像素比上限；省电模式下调到 1.0，降低填充率。 */
  private dprCap = 1.5;
  private sleepTrimSent = false;
  public onDeepSleep: (() => void) | null = null;
  public onInteractionSync: ((ev: PetInteractionEvent) => void) | null = null;

  private readonly viewportSize = new THREE.Vector2();
  /** 画布 CSS 高度/宽度：把世界尺寸换算成屏幕像素时使用（与渲染像素比无关）。 */
  private cssViewportH = 300;
  private cssViewportW = 300;
  private readonly handleContextRestored = (): void => {
    this.applyChromaKeyState();
    this.wakeRendering();
  };

  constructor(
    canvas: HTMLCanvasElement,
    options?: {
      embedded?: boolean;
      quiet?: boolean;
      onFootprint?: (stamp: FootprintStamp) => void;
    },
  ) {
    this.canvas = canvas;
    this.embedded = Boolean(options?.embedded);
    this.quiet = Boolean(options?.quiet);
    this.onFootprint = options?.onFootprint;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(this.dprCap, window.devicePixelRatio || 1));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(22, 1.35, 0.1, 100);
    this.pawMat = this.furSystem.createMaterial('PAW');

    // 1) Original KuroCat Continuous One-Piece Mochi-Pear Silhouette (exact BODY_SLICES proportions!)
    this.catRoot.position.copy(this.homePos);
    this.catRoot.scale.setScalar(0.90);
    // 仰躺时绕自身前后轴翻转 + 偏航 180°，用 YXZ 让偏航作用在翻转之后
    this.catRoot.rotation.order = 'YXZ';
    this.scene.add(this.catRoot);

    // Soft studio contact shadow underneath the plush sitting body
    this.catShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 1.75),
      new THREE.MeshBasicMaterial({
        map: makeSoftShadowTex(),
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      }),
    );
    this.catShadow.rotation.x = -Math.PI / 2;
    this.catShadow.position.set(0, 0.003, 0.02);
    this.catRoot.add(this.catShadow);

    // Exact measured KuroCat BODY_SLICES (forehead 49 -> cheeks 60 -> plush neck 52 -> chest 62 -> belly 70 -> thighs 73 -> base 46)
    const bodyCurve = new THREE.CatmullRomCurve3(
      [
        [0.0, 0.0],
        [0.46, 0.006],
        [0.60, 0.06],
        [0.74, 0.19],
        [0.80, 0.43], // widest soft thighs!
        [0.76, 0.67], // plump belly
        [0.68, 0.91], // mid chest
        [0.60, 1.12], // upper chest
        [0.57, 1.32], // gentle plush neck (NO skinny KeyCat neck!)
        [0.65, 1.50], // chubby cheeks widest
        [0.61, 1.69], // eye line
        [0.52, 1.87], // forehead
        [0.34, 1.948], // crown shoulder
        [0.0, BODY_H], // smooth rounded crown peak
      ].map(([r, y]) => new THREE.Vector3(r, y, 0)),
      false,
      'centripetal',
    );
    this.outlineSamplePts = bodyCurve.getSpacedPoints(360);
    const profile = bodyCurve
      .getSpacedPoints(48)
      .map((q) => new THREE.Vector2(Math.max(0, q.x), q.y));
    profile[0].x = 0;
    profile[profile.length - 1].x = 0;

    this.bodyGeo = new THREE.LatheGeometry(profile, 56);
    // Bake Z_SCALE directly into geometry so 3D head-tilt vertex rotation has ZERO ellipse distortion!
    const bPos = this.bodyGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      bPos.setZ(i, bPos.getZ(i) * Z_SCALE);
    }
    this.bodyGeo.computeVertexNormals();
    this.bodyGeo.setAttribute('rest', this.bodyGeo.attributes.position.clone());

    this.bodyMesh = new THREE.Mesh(this.bodyGeo, this.furSystem.createMaterial('CAT_BODY'));
    this.bodyMesh.frustumCulled = false;
    this.catRoot.add(this.bodyMesh);
    this.petMeshes.push(this.bodyMesh);

    // 2) Subtle Grounded Side Hind Paws tucked cleanly beside lower thighs (dangle softly when scruffed!)
    const pawGeo = this.makePlushPawGeo();
    for (const s of [-1, 1] as const) {
      const hp = new THREE.Mesh(pawGeo, this.pawMat);
      hp.scale.set(0.185, 0.11, 0.165);
      const bx = s * 0.56;
      const by = 0.065;
      const bz = 0.34;
      hp.position.set(bx, by, bz);
      hp.rotation.y = s * 0.24;
      this.catRoot.add(hp);
      this.hindPaws.push({ mesh: hp, baseX: bx, baseY: by, baseZ: bz });
    }

    // 3) Optional 3D Collar + Swinging Gold Bell (off by default to stay 100% pure original KuroCat!)
    this.collarR = this.radiusAtY(this.collarY);
    const COLLAR_LIFT = 0.055;
    this.collarMat = withTowardEye(
      new THREE.MeshBasicMaterial({ color: '#d9483b' }),
      COLLAR_LIFT,
    ) as THREE.MeshBasicMaterial;
    const bellMat = withTowardEye(new THREE.MeshBasicMaterial({ color: '#edb938' }), COLLAR_LIFT);
    const band = createCleanLimb(this.collarGroup, {
      segments: 38,
      radial: 8,
      fill: this.collarMat,
      capGeoStart: this.capGeoStart,
      capGeoEnd: this.capGeoEnd,
      order: 2,
    });
    band.update(
      (t, out) => {
        const a = mix(-1.35, 1.35, t);
        out.set(
          Math.sin(a) * (this.collarR + 0.012),
          0.012 * (1 - Math.cos(a)),
          Math.cos(a) * (this.collarR + 0.012) * Z_SCALE,
        );
      },
      (t) => 0.032 * (0.28 + 0.72 * smoothstep(0, 0.22, Math.min(t, 1 - t))),
    );
    {
      const RB = 0.068;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(RB, 20, 14), bellMat);
      const makeDecal = (color: string) =>
        withTowardEye(new THREE.MeshBasicMaterial({ color, depthTest: false }), COLLAR_LIFT + 0.01);
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.012), makeDecal('#1d1d1b'));
      slit.position.set(0, -0.020, Math.sqrt(RB * RB - 0.02 * 0.02) + 0.002);
      slit.rotation.x = -0.33;
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), makeDecal('#fff6d8'));
      glint.position.set(-0.020, 0.022, Math.sqrt(RB * RB - 0.02 * 0.02 - 0.022 * 0.022) + 0.002);
      glint.rotation.set(-0.35, -0.35, 0);
      const loop = new THREE.Mesh(
        new THREE.TorusGeometry(0.019, 0.006, 8, 16),
        withTowardEye(new THREE.MeshBasicMaterial({ color: '#1d1d1b' }), COLLAR_LIFT),
      );
      loop.position.y = RB + 0.009;
      const hang = new THREE.Group();
      hang.position.y = -(RB + 0.016);
      hang.add(ball, slit, glint, loop);
      this.bellGroup.add(hang);
      this.bellGroup.position.set(0, -0.012, (this.collarR + 0.044) * Z_SCALE);
    }
    this.collarGroup.add(this.bellGroup);
    this.collarGroup.visible = false;
    this.catRoot.add(this.collarGroup);

    // 4) Head Mount (tracks exact head center y=HEAD_CY inside continuous body mesh!)
    this.headMount.position.set(0, HEAD_CY, 0);
    this.catRoot.add(this.headMount);

    // 5) Compact Rounded KuroCat 3D Ears (snug, slightly upright triangular cat tips; dynamically reshaped per earShape!)
    this.earGeo = this.buildEarGeometry('cat');
    for (const s of [-1, 1] as const) {
      const g = new THREE.Group();
      g.position.set(s * 0.295, 0.255, -0.015);
      g.rotation.set(-0.06, 0, -s * 0.06);
      g.scale.set(1.0, 1.04, 1.0);
      const mesh = new THREE.Mesh(this.earGeo, this.furSystem.createMaterial('EAR', s));
      mesh.scale.set(1, 1, 0.56);
      g.add(mesh);
      this.headMount.add(g);
      this.ears.push({ group: g, mesh, s, tilt: 0.06 });
      this.petMeshes.push(mesh);
    }
    this.refreshNameplateAnchor();

    // 6) Curved Surface-Conforming KuroCat Eyes + Petting Lazy Slits + Closed Sleep Arcs + Soft Blush
    for (const s of [-1, 1] as const) {
      const lx = s * 0.232;
      const ly = 0.105; // headMount local -> world y = 1.665 (exact KuroCat eye line!)

      const eyeGeo = this.makeCurvedFacePatchGeo(lx, ly, EYE_MAX_RX, EYE_MAX_RY, 0.024, 20);
      const eyeMat = createEyeShaderMaterial(s);
      const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
      eyeMesh.renderOrder = 10;

      // Gentle U-shaped closed arc for sleep / password privacy / blink
      const closedArc = new TaperTube3D(18, 6, this.lidArcMat, 14);
      closedArc.update(
        (t, out) => {
          const x = lx + mix(-0.132, 0.132, t);
          const y = ly - 0.042 * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.012 + 0.005 * Math.sin(t * Math.PI),
      );
      closedArc.mesh.visible = false;

      // Original KuroCat sleek thin lazy-slanted horizontal squint slits when petting!
      const squintSlit = new TaperTube3D(18, 6, this.squintMat, 14);
      squintSlit.update(
        (t, out) => {
          const x = lx + mix(-0.132, 0.132, t);
          const y = ly - 0.012 * Math.sin(t * Math.PI) - s * (t - 0.5) * 0.016;
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.011 + 0.004 * Math.sin(t * Math.PI),
      );
      squintSlit.mesh.visible = false;

      // Cozy upturned happy curved arc (◠) for yawn, stretch & chin-scratch bliss!
      const happyArc = new TaperTube3D(18, 6, this.lidArcMat, 14);
      happyArc.update(
        (t, out) => {
          const x = lx + mix(-0.128, 0.128, t);
          const y = ly - 0.014 + 0.050 * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.012 + 0.005 * Math.sin(t * Math.PI),
      );
      happyArc.mesh.visible = false;

      const blushGeo = this.makeCurvedFacePatchGeo(lx + s * 0.06, ly - 0.155, 0.10, 0.056, 0.016, 8);
      const blush = new THREE.Mesh(blushGeo, this.blushMat);
      blush.renderOrder = 9;
      blush.visible = false;

      this.headMount.add(blush, eyeMesh, closedArc.mesh, squintSlit.mesh, happyArc.mesh);
      this.eyes.push({
        s,
        mesh: eyeMesh,
        mat: eyeMat,
        closedArc: closedArc.mesh,
        closedArcTube: closedArc,
        squintSlit: squintSlit.mesh,
        squintSlitTube: squintSlit,
        happyArc: happyArc.mesh,
        happyArcTube: happyArc,
        blush,
      });
    }

    // 7) Dainty Short KuroCat Cheek Whiskers + Optional Sculpted Eyebrows (1 static draw call each!)
    this.whiskerMesh = new THREE.Mesh(this.buildWhiskersGeometry(), this.whiskerMat);
    this.whiskerMesh.renderOrder = 12;
    this.eyebrowMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.eyebrowMat);
    this.eyebrowMesh.renderOrder = 13;
    this.eyebrowMesh.visible = false;
    this.headMount.add(this.whiskerMesh, this.eyebrowMesh);

    // 8) Delicate 3D Nose, Sculpted Mouth & Optional Blep Tongue
    {
      const NY = -0.042;
      this.noseMesh = new THREE.Mesh(this.buildNoseGeometry('cat', 1.0), this.noseMat);
      this.noseMesh.position.set(0, NY, this.surfaceZ(0, NY) + 0.024);
      this.noseMesh.renderOrder = 12;

      this.mouthTube = new TaperTube3D(24, 4, this.mouthMat, 12);
      this.dogSideMouthL = new TaperTube3D(16, 4, this.mouthMat, 12);
      this.dogSideMouthR = new TaperTube3D(16, 4, this.mouthMat, 12);
      this.dogSideMouthL.mesh.visible = false;
      this.dogSideMouthR.mesh.visible = false;
      this.updateMouthTube('w', 1.0, NY, 0.0);

      const blepShape = new THREE.Shape();
      blepShape.moveTo(-0.024, 0.0);
      blepShape.bezierCurveTo(-0.028, -0.052, 0.028, -0.052, 0.024, 0.0);
      blepShape.closePath();
      this.blepMesh = new THREE.Mesh(new THREE.ShapeGeometry(blepShape, 10), this.blepMat);
      this.blepMesh.position.set(0, NY - 0.036, this.surfaceZ(0, NY - 0.046) + 0.022);
      this.blepMesh.renderOrder = 11;
      this.blepMesh.visible = false;

      this.faceGroup.add(
        this.noseMesh,
        this.mouthTube.mesh,
        this.dogSideMouthL.mesh,
        this.dogSideMouthR.mesh,
        this.blepMesh,
      );
      this.headMount.add(this.faceGroup);

      // 8a) Expressive 3D Yawn Mouth (cat "ω" upper lip anchored strictly BELOW nose + soft rounded jaw & nested pink tongue!)
      const yawnY = -0.092;
      const yawnZ = Math.max(this.surfaceZ(0, yawnY), this.surfaceZ(0, yawnY - 0.06)) + 0.030;
      const yawnShape = new THREE.Shape();
      yawnShape.moveTo(0, -0.008);
      yawnShape.quadraticCurveTo(0.036, 0.005, 0.068, -0.014);
      yawnShape.bezierCurveTo(0.082, -0.048, 0.058, -0.104, 0, -0.104);
      yawnShape.bezierCurveTo(-0.058, -0.104, -0.082, -0.048, -0.068, -0.014);
      yawnShape.quadraticCurveTo(-0.036, 0.005, 0, -0.008);
      const yawnOuter = new THREE.Mesh(
        new THREE.ShapeGeometry(yawnShape, 18),
        new THREE.MeshBasicMaterial({
          color: '#6d2c3e',
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        }),
      );
      yawnOuter.renderOrder = 15;

      const tongueShape = new THREE.Shape();
      tongueShape.moveTo(-0.046, -0.064);
      tongueShape.quadraticCurveTo(0, -0.045, 0.046, -0.064);
      tongueShape.bezierCurveTo(0.042, -0.097, -0.042, -0.097, -0.046, -0.064);
      const yawnTongue = new THREE.Mesh(
        new THREE.ShapeGeometry(tongueShape, 14),
        new THREE.MeshBasicMaterial({
          color: '#ff9bb3',
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      );
      yawnTongue.position.set(0, 0, 0.004);
      yawnTongue.renderOrder = 16;
      this.yawnGroup.add(yawnOuter, yawnTongue);
      this.yawnGroup.position.set(0, yawnY, yawnZ);
      this.yawnGroup.rotation.x = 0.14;
      this.yawnGroup.visible = false;
      this.headMount.add(this.yawnGroup);

      // 8b) Expressive 3D Cat Yowl Mouth ("老吴~" angry meow — plush feline "ω" upper muzzle lip, tapered rounded lower jaw & nested pink tongue!)
      const yowlShape = new THREE.Shape();
      yowlShape.moveTo(0, -0.009);
      yowlShape.quadraticCurveTo(0.032, 0.004, 0.062, -0.014);
      yowlShape.bezierCurveTo(0.072, -0.044, 0.048, -0.094, 0, -0.094);
      yowlShape.bezierCurveTo(-0.048, -0.094, -0.072, -0.044, -0.062, -0.014);
      yowlShape.quadraticCurveTo(-0.032, 0.004, 0, -0.009);
      const yowlOuter = new THREE.Mesh(
        new THREE.ShapeGeometry(yowlShape, 18),
        new THREE.MeshBasicMaterial({
          color: '#632234',
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      );
      yowlOuter.renderOrder = 16;

      const yowlTongueShape = new THREE.Shape();
      yowlTongueShape.moveTo(-0.039, -0.056);
      yowlTongueShape.quadraticCurveTo(0, -0.040, 0.039, -0.056);
      yowlTongueShape.bezierCurveTo(0.035, -0.088, -0.035, -0.088, -0.039, -0.056);
      const yowlTongue = new THREE.Mesh(
        new THREE.ShapeGeometry(yowlTongueShape, 14),
        new THREE.MeshBasicMaterial({
          color: '#ff8fa8',
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -5,
          polygonOffsetUnits: -5,
        }),
      );
      yowlTongue.position.set(0, 0, 0.004);
      yowlTongue.renderOrder = 17;
      this.yowlGroup.add(yowlOuter, yowlTongue);
      this.yowlGroup.position.set(0, yawnY, yawnZ + 0.001);
      this.yowlGroup.rotation.x = 0.14;
      this.yowlGroup.visible = false;
      this.headMount.add(this.yowlGroup);

      this.lickTongueMesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.040, 16),
        new THREE.MeshBasicMaterial({
          color: '#ff9bb3',
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      );
      this.lickTongueMesh.scale.set(0.88, 1.08, 1);
      this.lickTongueMesh.position.set(0, -0.112, this.surfaceZ(0, -0.112) + 0.032);
      this.lickTongueMesh.renderOrder = 16;
      this.lickTongueMesh.visible = false;
      this.headMount.add(this.lickTongueMesh);
    }

    // 8b) Sculpted 3D Gaming Headset (auto-equipped on PC game detection or manual toggle!)
    this.buildGamingHeadset();

    // 9) Graceful Tapered 3D KuroCat Tail (ZERO white border!)
    this.tailCurve = new THREE.CatmullRomCurve3(
      this.tailRestPts.map((q) => q.clone()),
      false,
      'catmullrom',
      0.5,
    );
    this.tailLimb = createCleanLimb(this.scene, {
      segments: 22,
      radial: 10,
      fill: this.furSystem.createMaterial('TAIL'),
      capGeoStart: this.capGeoStart,
      capGeoEnd: this.capGeoEnd,
      capStart: false,
    });
    this.tailHitMeshes.push(this.tailLimb.fill.mesh, ...this.tailLimb.caps);

    // 10) Sleek Unified KuroCat Arms + Soft Sculpted Plush Paws (tuck neatly onto front belly when idle!)
    const singleToeGeo = new THREE.PlaneGeometry(0.024, 0.28);
    singleToeGeo.rotateX(-Math.PI / 2);
    const mergedToesGeo = mergeStaticGeometries([
      { geo: singleToeGeo, matrix: new THREE.Matrix4().makeTranslation(-0.28, 0.68, 0.70) },
      { geo: singleToeGeo, matrix: new THREE.Matrix4().makeTranslation(0.28, 0.68, 0.70) },
    ]);
    singleToeGeo.dispose();

    for (const s of [-1, 1] as const) {
      const limb = createCleanLimb(this.scene, {
        segments: 16,
        radial: 10,
        fill: this.furSystem.createMaterial('ARM', s),
        capGeoStart: this.capGeoStart,
        capGeoEnd: this.capGeoEnd,
        order: 18,
      });
      const paw = new THREE.Mesh(pawGeo, this.pawMat);
      paw.renderOrder = 20;
      const toes = new THREE.Mesh(mergedToesGeo, this.toeMat);
      toes.renderOrder = 21;
      paw.add(toes);

      const tuckArc = new THREE.Mesh();
      tuckArc.visible = false;
      this.scene.add(paw);
      this.arms.push({
        s,
        limb,
        paw,
        tuckArc,
        // Cozy mid-lower plush flank shoulder (matches approved 2D 0.65/±43 proportions — shorter, cuter arms!)
        shoulderLocal: new THREE.Vector3(s * 0.54, 0.78, 0.22),
        shoulder: new THREE.Vector3(),
        c1: new THREE.Vector3(),
        c2: new THREE.Vector3(),
        hand: new THREE.Vector3(),
      });
    }

    const mkTrack = (side: -1 | 1): PawTrack3D => {
      const pos = new THREE.Vector3(side * 0.28, 0.34, 0.62);
      return {
        side,
        pos,
        from: pos.clone(),
        last: pos.clone(),
        spring: new Spring3D(pos, 3.6, 0.78),
        keyId: null,
        t0: -100,
        dur: 0.08,
        down: false,
        lastActive: -100,
        tuckWeight: 1,
      };
    };
    this.paws = { L: mkTrack(-1), R: mkTrack(1) };

    // 11) Comic anger mark 💢 sprite & orbiting golden dizzy stars ⭐ halo
    this.angerSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: getFxTexture('anger'), depthTest: false, transparent: true }),
    );
    this.angerSprite.renderOrder = 45;
    this.angerSprite.visible = false;
    this.scene.add(this.angerSprite);

    for (let i = 0; i < 3; i++) {
      const star = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: getFxTexture('dizzyStar'), depthTest: false, transparent: true }),
      );
      star.renderOrder = 46;
      star.visible = false;
      this.scene.add(star);
      this.dizzyStars.push(star);
    }

    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
    this.applyChromaKeyState();
    this.resize();
  }

  /**
   * Builds sculpted over-ear gaming headphones on `headMount`:
   * - Arched padded headband curves cleanly behind the cat's ears (zero ear clipping!)
   * - Plush memory-foam cushions hug the chubby cheeks with brushed-titanium yokes
   * - Luminous KuroCat-lime / cyan-RGB breathing LED rings + curved boom microphone
   */
  private buildGamingHeadset(): void {
    const shellMat = createHeadsetMaterial('#242934', 0.28, 0.28, '#8da4c9');
    const padMat = createHeadsetMaterial('#384050', 0.12, 0.16, '#7f8da6');
    const metalMat = createHeadsetMaterial('#a2afc4', 0.58, 0.34, '#e6f0ff');
    const boomMat = createHeadsetMaterial('#202530', 0.20, 0.20, '#7889a6');
    this.headsetShaderMats.push(shellMat, padMat, metalMat, boomMat);

    // Collect static headset meshes by material and merge into 6 single draw calls (was 23 draw calls / 10.2k tris!)
    const shellParts: Array<{ geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }> = [];
    const padParts: Array<{ geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }> = [];
    const metalParts: Array<{ geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }> = [];
    const ledParts: Array<{ geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }> = [];
    const disposeLater: THREE.BufferGeometry[] = [];

    const makeLocalMat = (
      pos: [number, number, number],
      rot: [number, number, number],
      scl: [number, number, number],
    ) => {
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
      m.compose(new THREE.Vector3(...pos), q, new THREE.Vector3(...scl));
      return m;
    };

    // 1) Main outer headband arch curving smoothly behind the upright cat ears!
    const archCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.675, 0.09, -0.015),
        new THREE.Vector3(-0.635, 0.33, -0.068),
        new THREE.Vector3(-0.36, 0.495, -0.106),
        new THREE.Vector3(0.0, 0.535, -0.114),
        new THREE.Vector3(0.36, 0.495, -0.106),
        new THREE.Vector3(0.635, 0.33, -0.068),
        new THREE.Vector3(0.675, 0.09, -0.015),
      ],
      false,
      'centripetal',
    );
    const bandGeo = new THREE.TubeGeometry(archCurve, 28, 0.046, 10, false);
    const bPos = bandGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      const z = bPos.getZ(i);
      const y = bPos.getY(i);
      const crownW = smoothstep(0.18, 0.52, y);
      bPos.setZ(i, z - crownW * 0.012);
    }
    bandGeo.computeVertexNormals();
    shellParts.push({ geo: bandGeo });
    disposeLater.push(bandGeo);

    // Soft plush inner headband cushion under the crown
    const padPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = mix(0.24, 0.76, i / 12);
      const p = archCurve.getPoint(u);
      padPts.push(new THREE.Vector3(p.x * 0.96, p.y - 0.036, p.z + 0.012));
    }
    const innerPadGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(padPts, false, 'centripetal'),
      16,
      0.032,
      8,
      false,
    );
    padParts.push({ geo: innerPadGeo });
    disposeLater.push(innerPadGeo);

    // Brushed-titanium headband slider arms
    for (const s of [-1, 1] as const) {
      const sliderPts = [
        archCurve.getPoint(s < 0 ? 0.02 : 0.98),
        archCurve.getPoint(s < 0 ? 0.09 : 0.91),
        archCurve.getPoint(s < 0 ? 0.16 : 0.84),
      ];
      const sliderGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(sliderPts),
        8,
        0.052,
        8,
        false,
      );
      metalParts.push({ geo: sliderGeo });
      disposeLater.push(sliderGeo);
    }

    // 2) Sculpted Over-Ear Plush Earcups (Left -1 & Right +1)
    const cushionGeo = new THREE.TorusGeometry(0.145, 0.058, 12, 20);
    cushionGeo.rotateY(Math.PI / 2);

    const shellGeo = new THREE.SphereGeometry(0.185, 16, 12);
    const rimGeo = new THREE.TorusGeometry(0.155, 0.022, 10, 20);
    rimGeo.rotateY(Math.PI / 2);

    const ledRingGeo = new THREE.TorusGeometry(0.112, 0.015, 8, 22);
    ledRingGeo.rotateY(Math.PI / 2);

    const centerCapGeo = new THREE.CylinderGeometry(0.068, 0.078, 0.032, 14);
    centerCapGeo.rotateZ(Math.PI / 2);

    const dotGeo = new THREE.SphereGeometry(0.024, 10, 8);
    const yokeGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.09, 10);
    disposeLater.push(cushionGeo, shellGeo, rimGeo, ledRingGeo, centerCapGeo, dotGeo, yokeGeo);

    for (const s of [-1, 1] as const) {
      const cupMat = makeLocalMat([s * 0.652, 0.045, 0.012], [0, s * 0.08, -s * 0.10], [1, 1, 1]);
      const pushCup = (
        arr: Array<{ geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }>,
        geo: THREE.BufferGeometry,
        pos: [number, number, number],
        rot: [number, number, number],
        scl: [number, number, number],
      ) => {
        arr.push({ geo, matrix: cupMat.clone().multiply(makeLocalMat(pos, rot, scl)) });
      };

      pushCup(padParts, cushionGeo, [0, 0, 0], [0, 0, 0], [0.95, 1.18, 0.94]);
      pushCup(shellParts, shellGeo, [s * 0.048, 0, 0], [0, 0, 0], [0.56, 1.12, 0.90]);
      pushCup(metalParts, rimGeo, [s * 0.068, 0, 0], [0, 0, 0], [0.85, 1.12, 0.91]);
      pushCup(metalParts, centerCapGeo, [s * 0.132, 0, 0], [0, 0, 0], [1.0, 1.08, 0.92]);
      pushCup(ledParts, ledRingGeo, [s * 0.138, 0, 0], [0, 0, 0], [1.0, 1.10, 0.92]);
      pushCup(ledParts, dotGeo, [s * 0.150, 0, 0], [0, 0, 0], [0.45, 1.0, 1.0]);
      pushCup(metalParts, yokeGeo, [s * 0.032, 0.195, -0.025], [0, 0, s * 0.16], [1, 1, 1]);
    }

    // 3) Sleek Curved Gaming Boom Microphone extending from the left earcup (-X)
    const micCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.64, -0.065, 0.075),
      new THREE.Vector3(-0.585, -0.148, 0.31),
      new THREE.Vector3(-0.415, -0.168, 0.495),
      new THREE.Vector3(-0.235, -0.132, 0.562),
    ]);
    const micArm = new THREE.Mesh(new THREE.TubeGeometry(micCurve, 16, 0.017, 8, false), boomMat);
    this.headsetGroup.add(micArm);

    const micJointGeo = new THREE.SphereGeometry(0.032, 10, 8);
    metalParts.push({
      geo: micJointGeo,
      matrix: makeLocalMat([-0.645, -0.062, 0.072], [0, 0, 0], [1, 1, 1]),
    });
    disposeLater.push(micJointGeo);

    const micTipGeo = new THREE.SphereGeometry(0.044, 12, 10);
    padParts.push({
      geo: micTipGeo,
      matrix: makeLocalMat([-0.222, -0.128, 0.568], [0, -0.35, 0.22], [1.32, 0.88, 0.88]),
    });
    disposeLater.push(micTipGeo);

    this.headsetGroup.add(
      new THREE.Mesh(mergeStaticGeometries(shellParts), shellMat),
      new THREE.Mesh(mergeStaticGeometries(padParts), padMat),
      new THREE.Mesh(mergeStaticGeometries(metalParts), metalMat),
      new THREE.Mesh(mergeStaticGeometries(ledParts), this.headsetLedMat),
    );
    for (const g of disposeLater) g.dispose();

    const micLed = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), this.headsetMicLedMat);
    micLed.position.set(-0.172, -0.118, 0.588);
    this.headsetGroup.add(micLed);

    this.headsetGroup.visible = false;
    this.headMount.add(this.headsetGroup);
  }

  private makePlushPawGeo(): THREE.SphereGeometry {
    const g = new THREE.SphereGeometry(1, 18, 12);
    const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i);
      const y = q.getY(i);
      const z = q.getZ(i);
      q.setXYZ(i, x * (1 + 0.10 * z), y < 0 ? y * 0.48 : y, z);
    }
    g.computeVertexNormals();
    return g;
  }

  /** Exact piecewise-linear radius of our continuous KuroCat Lathe profile at body-local height y ∈ [0, BODY_H]. */
  private radiusAtY(y: number): number {
    const cy = clamp(y, 0, BODY_H);
    const pts = this.outlineSamplePts;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if ((cy >= a.y && cy <= b.y) || (cy <= a.y && cy >= b.y)) {
        const span = b.y - a.y;
        const t = Math.abs(span) > 1e-6 ? clamp((cy - a.y) / span, 0, 1) : 0;
        return mix(a.x, b.x, t);
      }
    }
    return pts[pts.length - 1].x;
  }

  private buildNoseGeometry(shape: CatContourResolved['noseShape'], scale: number): THREE.BufferGeometry {
    const sc = Math.max(0.45, Math.min(1.9, scale));
    const s = new THREE.Shape();
    if (shape === 'round') {
      s.absellipse(0, 0, 0.042 * sc, 0.032 * sc, 0, Math.PI * 2, false, 0);
    } else if (shape === 'wide') {
      s.moveTo(-0.060 * sc, 0.014 * sc);
      s.quadraticCurveTo(0, 0.028 * sc, 0.060 * sc, 0.014 * sc);
      s.quadraticCurveTo(0.054 * sc, -0.022 * sc, 0, -0.030 * sc);
      s.quadraticCurveTo(-0.054 * sc, -0.022 * sc, -0.060 * sc, 0.014 * sc);
    } else if (shape === 'small') {
      s.absellipse(0, 0, 0.025 * sc, 0.019 * sc, 0, Math.PI * 2, false, 0);
    } else {
      s.moveTo(-0.040 * sc, 0.011 * sc);
      s.quadraticCurveTo(0, 0.023 * sc, 0.040 * sc, 0.011 * sc);
      s.quadraticCurveTo(0.044 * sc, 0.003 * sc, 0.011 * sc, -0.022 * sc);
      s.quadraticCurveTo(0, -0.028 * sc, -0.011 * sc, -0.022 * sc);
      s.quadraticCurveTo(-0.044 * sc, 0.003 * sc, -0.040 * sc, 0.011 * sc);
    }
    return new THREE.ShapeGeometry(s, 10);
  }

  /**
   * 是否显示吐舌。
   *
   * 猫靠 `mouthShape==='blep'`；狗由品种的 `tongue` 决定（博美常态吐舌），
   * 与嘴形解耦，方便同时保留微笑嘴线。
   */
  private get showRestTongue(): boolean {
    return (
      this.mouthEnabled &&
      (this.currentContour.mouthShape === 'blep' ||
        (this.species === 'dog' && this.dogTraits.tongue))
    );
  }

  private updateMouthTube(
    shape: CatContourResolved['mouthShape'],
    scale: number,
    noseY: number,
    offsetY: number,
  ): void {
    const sc = Math.max(0.5, Math.min(1.8, scale));
    const baseY = noseY - 0.032 - offsetY * 0.048;
    const halfW = 0.064 * sc;
    const thick = 0.0050 * Math.max(0.8, Math.sqrt(sc));
    if (shape === 'smile') {
      this.mouthTube.update(
        (t, out) => {
          const x = mix(-halfW * 1.05, halfW * 1.05, t);
          const y = baseY + 0.006 - 0.034 * sc * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.024 + this.faceSnoutZ + (this.species === 'dog' ? 0.018 : 0));
        },
        () => thick,
      );
    } else if (shape === 'flat') {
      this.mouthTube.update(
        (t, out) => {
          const x = mix(-halfW * 0.95, halfW * 0.95, t);
          const y = baseY - 0.008 + 0.004 * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.024 + this.faceSnoutZ + (this.species === 'dog' ? 0.018 : 0));
        },
        () => thick,
      );
    } else if (shape === 'open') {
      const rx = 0.030 * sc;
      const ry = 0.034 * sc;
      const cy = baseY - 0.018 * sc;
      this.mouthTube.update(
        (t, out) => {
          const a = t * Math.PI * 2;
          const x = Math.cos(a) * rx;
          const y = cy + Math.sin(a) * ry;
          out.set(x, y, this.surfaceZ(x, y) + 0.024 + this.faceSnoutZ + (this.species === 'dog' ? 0.018 : 0));
        },
        () => thick * 1.05,
      );
    } else {
      this.mouthTube.update(
        (t, out) => {
          const x = mix(-halfW, halfW, t);
          const y = baseY - 0.020 * sc * Math.sin((Math.abs(x) / Math.max(0.01, halfW)) * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.024 + this.faceSnoutZ + (this.species === 'dog' ? 0.018 : 0));
        },
        () => thick,
      );
    }
    this.updateDogSideMouth();
  }

  /**
   * 狗侧视嘴线：正面嘴线在行走侧转时会被压成一条边，
   * 因此在吻部左右侧各补一条贴椭球表面的短嘴线，仅在头部明显侧转时显示。
   */
  private updateDogSideMouth(): void {
    const visible = this.species === 'dog' && this.mouthEnabled;
    for (const side of [-1, 1] as const) {
      const tube = side < 0 ? this.dogSideMouthL : this.dogSideMouthR;
      tube.mesh.visible = visible;
      if (!visible) continue;

      const rx = 0.106;
      const ry = 0.09;
      const rz = 0.092;
      const cy = -0.062;
      const centerZ = this.surfaceZ(0, cy) + 0.024 + this.faceSnoutZ - rz;
      tube.update(
        (t, out) => {
          // 从鼻尖侧下方向后嘴角延伸；比正面嘴线更贴狗吻侧表面，侧身时不会被压成竖边。
          const zRel = mix(0.082, -0.026, t);
          const y = cy - 0.004 - 0.034 * t + 0.003 * Math.sin(t * Math.PI);
          const yNorm = (y - cy) / ry;
          const zNorm = zRel / rz;
          const xNorm = Math.sqrt(Math.max(0.12, 1 - yNorm * yNorm - zNorm * zNorm));
          out.set(side * (rx * xNorm + 0.009), y, centerZ + zRel);
        },
        () => 0.011,
      );
    }
  }

  private updateDogSideMouthVisibility(): void {
    const mouthOpen = Math.max(this.yawnAmt, this.tailYowlAmt, this.singAmt);
    if (this.species !== 'dog' || !this.mouthEnabled || mouthOpen > 0.09) {
      this.dogSideMouthL.mesh.visible = false;
      this.dogSideMouthR.mesh.visible = false;
      return;
    }
    // catRoot 偏航与 headMount 反向偏航相加，近似头部相对相机的世界偏航。
    // 阈值提高到约 45°：正面/侧坐时仍用正面嘴线，只有行走侧身才切到侧嘴线。
    const headWorldYaw = this.catRoot.rotation.y + this.headMount.rotation.y;
    const show = Math.abs(Math.sin(headWorldYaw)) > 0.70;
    this.dogSideMouthL.mesh.visible = show;
    this.dogSideMouthR.mesh.visible = show;
    if (show) {
      // 正面嘴线和吐舌贴片在纯侧面会被压成鼻尖竖线/悬垂粉线，侧身时隐藏。
      this.mouthTube.mesh.visible = false;
      this.blepMesh.visible = false;
    }
  }

  private buildEyebrowsGeometry(contour: CatContourResolved): THREE.BufferGeometry {
    if (contour.eyebrowStyle === 'none') return new THREE.BufferGeometry();
    const geos: Array<{ geo: THREE.BufferGeometry }> = [];
    const eScale = contour.eyeScale;
    const eAspect = contour.eyeAspect;
    const lyEye = 0.105 - contour.eyeOffsetY * 0.085;
    const browY = lyEye + 0.136 * eScale * eAspect + 0.056;
    const span = 0.095 * Math.max(0.75, eScale);
    for (const s of [-1, 1] as const) {
      const lx = s * 0.232 * contour.eyeSpacing;
      const tube = new TaperTube3D(12, 5, this.eyebrowMat, 13);
      if (contour.eyebrowStyle === 'thick') {
        // Shiba / Husky adorable oval dot brow
        tube.update(
          (t, out) => {
            const x = lx + s * mix(-0.040, 0.026, t) * eScale;
            const y = browY + 0.010 * Math.sin(t * Math.PI) + s * (t - 0.5) * 0.012;
            out.set(x, y, this.surfaceZ(x, y) + 0.028);
          },
          (t) => (0.014 + 0.015 * Math.sin(t * Math.PI)) * Math.max(0.75, eScale),
        );
      } else if (contour.eyebrowStyle === 'angry') {
        tube.update(
          (t, out) => {
            const x = lx + s * mix(-span, span, t);
            const y = browY + mix(-0.028, 0.032, t);
            out.set(x, y, this.surfaceZ(x, y) + 0.028);
          },
          (t) => 0.011 + 0.005 * Math.sin(t * Math.PI),
        );
      } else if (contour.eyebrowStyle === 'worried') {
        tube.update(
          (t, out) => {
            const x = lx + s * mix(-span, span, t);
            const y = browY + mix(0.028, -0.028, t) + 0.008 * Math.sin(t * Math.PI);
            out.set(x, y, this.surfaceZ(x, y) + 0.028);
          },
          (t) => 0.009 + 0.004 * Math.sin(t * Math.PI),
        );
      } else {
        tube.update(
          (t, out) => {
            const x = lx + s * mix(-span, span, t);
            const y = browY - 0.008 + 0.028 * Math.sin(t * Math.PI);
            out.set(x, y, this.surfaceZ(x, y) + 0.028);
          },
          (t) => 0.008 + 0.003 * Math.sin(t * Math.PI),
        );
      }
      geos.push({ geo: tube.mesh.geometry });
    }
    const merged = mergeStaticGeometries(geos);
    for (const item of geos) item.geo.dispose();
    return merged;
  }

  private buildEarGeometry(shape: CatEarShape): THREE.BufferGeometry {
    let earPts: Array<[number, number]>;
    switch (shape) {
      case 'round':
        // Semicircular tiger / panda / bear rounded ear
        earPts = [
          [0.16, -0.04],
          [0.21, 0.02],
          [0.22, 0.09],
          [0.20, 0.16],
          [0.155, 0.215],
          [0.09, 0.252],
          [0.032, 0.268],
          [0.0, 0.272],
        ];
        break;
      case 'tall':
        // Tall pointed fox / bunny / corgi ear
        earPts = [
          [0.19, -0.05],
          [0.18, 0.06],
          [0.155, 0.18],
          [0.12, 0.30],
          [0.072, 0.40],
          [0.032, 0.455],
          [0.010, 0.472],
          [0.0, 0.478],
        ];
        break;
      case 'small':
        // Compact perky Tibetan fox / sea otter ear
        earPts = [
          [0.18, -0.04],
          [0.165, 0.03],
          [0.14, 0.10],
          [0.105, 0.165],
          [0.062, 0.215],
          [0.026, 0.242],
          [0.0, 0.250],
        ];
        break;
      case 'wide':
        // Broad flared fennec / caracal ear
        earPts = [
          [0.28, -0.05],
          [0.26, 0.04],
          [0.22, 0.14],
          [0.165, 0.24],
          [0.098, 0.32],
          [0.040, 0.365],
          [0.012, 0.380],
          [0.0, 0.386],
        ];
        break;
      case 'erect':
        // 博美立耳：宽底、短而圆钝的三角耳；参考图耳尖略圆，避免像猫耳一样尖长。
        earPts = [
          [0.330, -0.07],
          [0.342, 0.035],
          [0.330, 0.14],
          [0.300, 0.245],
          [0.252, 0.335],
          [0.190, 0.405],
          [0.120, 0.452],
          [0.055, 0.478],
          [0.0, 0.488],
        ];
        break;
      case 'folded':
        // Scottish Fold compact ear that bends smoothly forward & down at the tip
        earPts = [
          [0.21, -0.04],
          [0.20, 0.03],
          [0.18, 0.11],
          [0.145, 0.19],
          [0.098, 0.25],
          [0.045, 0.285],
          [0.0, 0.295],
        ];
        break;
      case 'floppy':
        // Plush hanging puppy / lop-bunny ear flap (soft fold crown draping generously alongside cheek!)
        earPts = [
          [0.08, 0.08],
          [0.145, 0.02],
          [0.185, -0.08],
          [0.210, -0.22],
          [0.205, -0.36],
          [0.160, -0.47],
          [0.085, -0.53],
          [0.0, -0.55],
        ];
        break;
      default:
        earPts = [
          [0.23, -0.05],
          [0.21, 0.03],
          [0.18, 0.12],
          [0.135, 0.21],
          [0.082, 0.28],
          [0.036, 0.322],
          [0.012, 0.336],
          [0.0, 0.340],
        ];
        break;
    }
    const earSplinePts = [
      new THREE.Vector2(0, earPts[0][1]),
      ...earPts.map(([r, y]) => new THREE.Vector2(r, y)),
    ];
    const geo = new THREE.LatheGeometry(new THREE.SplineCurve(earSplinePts).getSpacedPoints(20), 26);
    if (shape === 'folded') {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const foldU = smoothstep(0.06, 0.29, y);
        const ny = y - foldU * foldU * 0.14;
        const nz = z + foldU * 0.22;
        pos.setXYZ(i, x, ny, nz);
      }
      geo.computeVertexNormals();
    } else if (shape === 'floppy') {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const droopU = smoothstep(0.06, -0.54, y);
        pos.setXYZ(i, x, y, z * 0.82 + droopU * 0.13);
      }
      geo.computeVertexNormals();
    }
    geo.setAttribute('rest', geo.attributes.position.clone());
    return geo;
  }

  private buildWhiskersGeometry(): THREE.BufferGeometry {
    const hw = this.currentContour.headWidth;
    const wLen = this.currentContour.whiskerLength;
    if (wLen <= 0.01) return new THREE.BufferGeometry();
    const xBase = 0.38 * mix(1.0, hw, 0.55);
    const whiskerGeos: Array<{ geo: THREE.BufferGeometry }> = [];
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 3; i++) {
        const tube = new TaperTube3D(8, 4, this.whiskerMat, 12);
        const y0 = -0.085 - i * 0.048;
        const x0 = s * xBase;
        const z0 = this.surfaceZ(x0, y0) + 0.012;
        const a = new THREE.Vector3(x0, y0, z0);
        const c = new THREE.Vector3(s * (xBase + 0.10 * wLen), y0 - (0.008 + i * 0.006) * wLen, z0 - 0.03 * wLen);
        const b = new THREE.Vector3(s * (xBase + 0.20 * wLen), y0 - (0.022 + i * 0.016) * wLen, z0 - 0.09 * wLen);
        tube.update(
          (t, out) => {
            const u = 1 - t;
            out.set(
              u * u * a.x + 2 * u * t * c.x + t * t * b.x,
              u * u * a.y + 2 * u * t * c.y + t * t * b.y,
              u * u * a.z + 2 * u * t * c.z + t * t * b.z,
            );
          },
          (t) => 0.0042 * (1 - 0.35 * t),
        );
        whiskerGeos.push({ geo: tube.mesh.geometry });
      }
    }
    const merged = mergeStaticGeometries(whiskerGeos);
    for (const w of whiskerGeos) w.geo.dispose();
    return merged;
  }

  private applyContourGeometry(skin: CatSkinConfig): void {
    // 适配层传进来的是 resolveCustomSkin 的产物（带 contour 与派生色）。直接复用其 contour，
    // 否则二次 resolve 会丢掉 earShape / whiskerLength 等原始字段，静默退回默认猫形。
    const contour =
      (skin as CatSkinConfig & { contour?: CatContourResolved }).contour ?? resolveCatContour(skin);
    this.currentContour = contour;
    this.tailFluffy = Boolean(skin.tailFluffy);
    // 狗头整体缩小 10%：headMount 与下面的 Lathe 头段用同一个轴（HEAD_CY），
    // 眼睛/鼻子/耳朵/胡须与头型一起缩，不会出现面部贴片浮离或陷进去。
    this.headMount.scale.setScalar(this.species === 'dog' ? this.dogHeadScale : 1);

    const key = [
      contour.faceShape,
      contour.headWidth.toFixed(3),
      contour.jawSquareness.toFixed(3),
      contour.earShape,
      contour.earScale.toFixed(3),
      contour.earSpacing.toFixed(3),
      contour.earTilt.toFixed(3),
      contour.eyeScale.toFixed(3),
      contour.eyeAspect.toFixed(3),
      contour.eyeSpacing.toFixed(3),
      contour.eyeOffsetY.toFixed(3),
      contour.noseShape,
      contour.noseScale.toFixed(3),
      contour.noseOffsetY.toFixed(3),
      contour.mouthShape,
      contour.mouthScale.toFixed(3),
      contour.mouthOffsetY.toFixed(3),
      contour.whiskerLength.toFixed(3),
      contour.eyebrowStyle,
      contour.blushScale.toFixed(3),
      contour.bodyChubbiness.toFixed(3),
      this.species,
    ].join('|');
    if (key === this.lastContourKey) return;
    this.lastContourKey = key;

    // 狗：鼻/嘴/舌整体前移，由吻部椭球填出短吻；猫为 0，保持贴脸
    this.faceSnoutZ = this.species === 'dog' ? 0.24 * this.dogTraits.muzzle : 0;
    const snoutZ = this.faceSnoutZ;
    this.setMuzzle(this.species === 'dog' ? 1 : 0);

    const hw = contour.headWidth;
    const jawSq = contour.jawSquareness;
    const chubby = contour.bodyChubbiness;
    const isFox = contour.faceShape === 'fox';
    const isWide = contour.faceShape === 'wide';
    const isOval = contour.faceShape === 'oval';

    const ctrlPts: Array<[number, number]> = [
      [0.0, 0.0],
      [0.46 * mix(1, chubby, 0.65), 0.006],
      [0.60 * chubby, 0.06],
      [0.74 * chubby, 0.19],
      [0.80 * chubby, 0.43],
      [0.76 * chubby, 0.67],
      [0.68 * chubby, 0.91],
      [0.60 * mix(chubby, hw, 0.25), 1.12],
      [0.57 * mix(chubby, hw, 0.55) * (1 + jawSq * 0.06 - (isFox ? 0.08 : 0)), 1.32],
      [0.65 * hw * (isFox ? 0.90 : isWide ? 1.04 : 1.0) * (1 + jawSq * 0.05), 1.50],
      [0.61 * hw * (1 + jawSq * 0.08) * (isOval ? 0.96 : 1.0), 1.69],
      [0.52 * hw * (1 + jawSq * 0.18) * (isOval ? 0.95 : 1.0), 1.87],
      [0.34 * hw * (1 + jawSq * 0.38), 1.948 - jawSq * 0.018 + (isOval ? 0.025 : 0)],
      [0.0, BODY_H - jawSq * 0.022 + (isOval ? 0.04 : 0)],
    ];

    const bodyCurve = new THREE.CatmullRomCurve3(
      // 狗：下半段收成藏在犬身内的细支架，只保留 y≥1.32 的头脸侧影不变
      (this.species === 'dog'
        ? ctrlPts.map(([r, y]) => {
            if (y >= 1.32) {
              // 头段以 HEAD_CY 为轴缩 0.9，与 headMount 缩放轴一致
              return [r * this.dogHeadScale, HEAD_CY + (y - HEAD_CY) * this.dogHeadScale] as [number, number];
            }
            const k = smoothstep(0.86, 1.32, y);
            return [r * k, y] as [number, number];
          })
        : ctrlPts
      ).map(([r, y]) => new THREE.Vector3(r, y, 0)),
      false,
      'centripetal',
    );
    this.outlineSamplePts = bodyCurve.getSpacedPoints(360);
    const profile = bodyCurve
      .getSpacedPoints(48)
      .map((q) => new THREE.Vector2(Math.max(0, q.x), q.y));
    profile[0].x = 0;
    profile[profile.length - 1].x = 0;

    const nextBodyGeo = new THREE.LatheGeometry(profile, 56);
    const bPos = nextBodyGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      let x = bPos.getX(i);
      const y = bPos.getY(i);
      let z = bPos.getZ(i);
      if (jawSq > 0.02) {
        const headMask = smoothstep(1.24, 1.46, y) * (1 - smoothstep(1.90, 1.97, y));
        const sq = jawSq * headMask;
        if (sq > 0.005) {
          const r = Math.hypot(x, z);
          if (r > 1e-5) {
            const cx = Math.abs(x / r);
            const cz = Math.abs(z / r);
            const n = mix(2.0, 4.4, sq);
            const k = 1 / Math.pow(Math.pow(cx, n) + Math.pow(cz, n), 1 / n);
            x *= mix(1.0, k, 0.85);
            z *= mix(1.0, k, 0.72);
          }
        }
      }
      bPos.setXYZ(i, x, y, z * Z_SCALE + this.dogHeadFwd(y));
    }
    nextBodyGeo.computeVertexNormals();
    nextBodyGeo.setAttribute('rest', nextBodyGeo.attributes.position.clone());
    const oldBodyGeo = this.bodyGeo;
    this.bodyGeo = nextBodyGeo;
    this.bodyMesh.geometry = nextBodyGeo;
    oldBodyGeo.dispose();

    // Update 3D ear geometry & mount offsets so ears sit cleanly on flat/wide/square crowns or fold/droop naturally
    const nextEarGeo = this.buildEarGeometry(contour.earShape);
    const oldEarGeo = this.earGeo;
    this.earGeo = nextEarGeo;
    this.earMountX =
      (contour.earShape === 'floppy'
        ? 0.50 * hw + jawSq * 0.05
        : 0.295 * mix(1.0, hw, 0.78) +
          jawSq * 0.075 +
          (contour.earShape === 'round'
            ? 0.05
            : contour.earShape === 'folded'
              ? 0.06
              : 0)) *
      contour.earSpacing;
    this.earMountY =
      (contour.earShape === 'floppy'
        ? 0.10 + jawSq * 0.04
        : 0.255 +
          jawSq * 0.105 +
          (contour.earShape === 'round'
            ? 0.068
            : contour.earShape === 'small'
              ? 0.065
              : contour.earShape === 'folded'
                ? 0.025
                : 0)) +
      (isOval ? 0.028 : 0);
    this.earBaseTilt =
      (contour.earShape === 'wide'
        ? 0.24
        : contour.earShape === 'round'
          ? 0.30
          : contour.earShape === 'small'
            ? 0.14
            : contour.earShape === 'folded'
              ? 0.44
              : contour.earShape === 'floppy'
                ? -0.24
                : contour.earShape === 'erect'
                  ? 0.12
                  : 0.06) + contour.earTilt;
    this.earBaseScale = contour.earScale;
    // 犬耳是「一片」耳朵，不是圆锥：压扁前后向，正视才有耳片的形状
    const earZFlat = this.species === 'dog' ? (contour.earShape === 'floppy' ? 0.55 : 0.66) : 1;
    if (this.species === 'dog' && contour.earShape === 'floppy') {
      // 金毛/拉布拉多的垂耳要「挂」在脸颊两侧，且明显长过耳根，
      // 否则只是贴在太阳穴上的两块圆片
      this.earMountY -= 0.05;
      this.earBaseScale *= 1.15;
    }
    for (const e of this.ears) {
      e.mesh.geometry = nextEarGeo;
      e.tilt = this.earBaseTilt;
      e.group.scale.set(this.earBaseScale, this.earBaseScale * 1.04, this.earBaseScale * earZFlat);
    }
    oldEarGeo.dispose();
    this.refreshNameplateAnchor();

    // Re-conform curved eyes, blush, closed arcs, squint slits, nose, mouth, blep, eyebrows & whiskers onto the new face surface
    const eScale = contour.eyeScale;
    const eAspect = contour.eyeAspect;
    this.eyePatchRx = EYE_MAX_RX * Math.max(1.0, eScale * 1.05);
    this.eyePatchRy = EYE_MAX_RY * Math.max(1.0, eScale * eAspect * 1.05);
    const lyEye = 0.105 - contour.eyeOffsetY * 0.085;
    const bScale = contour.blushScale;

    for (const e of this.eyes) {
      const lx = e.s * 0.232 * contour.eyeSpacing;
      const ly = lyEye;
      // 猫是外眼角上挑的杏仁眼；狗压平到接近正圆，去掉猫式吊眼
      e.mat.uniforms.uTilt.value = e.s * (this.species === 'dog' ? -0.02 : -0.09);
      const oldEye = e.mesh.geometry;
      e.mesh.geometry = this.makeCurvedFacePatchGeo(lx, ly, this.eyePatchRx, this.eyePatchRy, 0.024, 20);
      oldEye.dispose();

      const oldBlush = e.blush.geometry;
      e.blush.geometry = this.makeCurvedFacePatchGeo(
        lx + e.s * (0.06 * hw),
        ly - 0.155,
        0.10 * bScale,
        0.056 * bScale,
        0.016,
        8,
      );
      oldBlush.dispose();

      const arcHalf = 0.132 * eScale;
      e.closedArcTube.update(
        (t, out) => {
          const x = lx + mix(-arcHalf, arcHalf, t);
          const y = ly - 0.042 * eScale * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.012 + 0.005 * Math.sin(t * Math.PI),
      );

      e.squintSlitTube.update(
        (t, out) => {
          const x = lx + mix(-arcHalf, arcHalf, t);
          const y = ly - 0.012 * eScale * Math.sin(t * Math.PI) - e.s * (t - 0.5) * 0.016 * eScale;
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.011 + 0.004 * Math.sin(t * Math.PI),
      );

      const happyHalf = 0.128 * eScale;
      e.happyArcTube.update(
        (t, out) => {
          const x = lx + mix(-happyHalf, happyHalf, t);
          const y = ly - 0.014 + 0.050 * eScale * Math.sin(t * Math.PI);
          out.set(x, y, this.surfaceZ(x, y) + 0.028);
        },
        (t) => 0.012 + 0.005 * Math.sin(t * Math.PI),
      );
    }

    const NY = -0.042 - contour.noseOffsetY * 0.055;
    this.noseBaseY = NY;
    const oldNoseGeo = this.noseMesh.geometry;
    this.noseMesh.geometry = this.buildNoseGeometry(contour.noseShape, contour.noseScale);
    oldNoseGeo.dispose();
    this.noseMesh.position.set(0, NY, this.surfaceZ(0, NY) + 0.024 + snoutZ);
    // 狗的鼻头要明显大于猫：放大并略微压扁，配短吻才有狗脸的比例
    const dogNose = this.species === 'dog' ? 1.45 : 1;
    this.noseMesh.scale.set(dogNose, dogNose * 0.94, 1);

    const mouthAnchorY = -0.092 - contour.mouthOffsetY * 0.048;
    const yawnZ =
      Math.max(this.surfaceZ(0, mouthAnchorY), this.surfaceZ(0, mouthAnchorY - 0.06)) + 0.030 + snoutZ;
    this.yawnGroup.position.set(0, mouthAnchorY, yawnZ);
    this.yowlGroup.position.set(0, mouthAnchorY, yawnZ + 0.001);
    this.lickTongueMesh.position.set(0, -0.112, this.surfaceZ(0, -0.112) + 0.032 + snoutZ);
    this.updateMouthTube(contour.mouthShape, contour.mouthScale, NY, contour.mouthOffsetY);

    const blepY = NY - 0.034 - contour.mouthOffsetY * 0.048;
    // 狗吐舌：舌头挂在吻部前端正下方；猫沿用原来的贴脸位置
    const dogTongue = this.species === 'dog' && this.dogTraits.tongue ? Math.max(0.6, this.dogTraits.muzzle) : 0;
    if (dogTongue > 0) {
      const muzzleTipZ = this.surfaceZ(0, -0.062) + 0.024 + snoutZ;
      this.blepMesh.position.set(0, -0.062 - 0.082 * 0.62, muzzleTipZ - 0.012);
      this.blepMesh.scale.set(
        contour.mouthScale * (1 + dogTongue * 1.0),
        contour.mouthScale * (1 + dogTongue * 0.9),
        1,
      );
      this.blepMesh.rotation.x = -0.28;
    } else {
      this.blepMesh.position.set(0, blepY, this.surfaceZ(0, blepY - 0.02) + 0.022 + snoutZ);
      this.blepMesh.scale.setScalar(contour.mouthScale);
      this.blepMesh.rotation.x = 0;
    }

    const oldWhiskers = this.whiskerMesh.geometry;
    this.whiskerMesh.geometry = this.buildWhiskersGeometry();
    oldWhiskers.dispose();
    this.whiskerMesh.visible = contour.whiskerLength > 0.01 && this.species !== 'dog';

    const oldBrows = this.eyebrowMesh.geometry;
    this.eyebrowMesh.geometry = this.buildEyebrowsGeometry(contour);
    oldBrows.dispose();
    this.eyebrowMesh.visible = contour.eyebrowStyle !== 'none';
  }

  /**
   * 狗头前移量（Lathe 局部 z），按顶点高度渐变：躯干段为 0，颈部往上到满值。
   *
   * 犬躯干沿 Z 轴拉得比猫的 Lathe 长（前腿枢轴 z=+0.27、胸口 z=+0.5*bodyLength），
   * 头壳留在 z=0 会整个缩在胸口之后。Lathe 是绕 Y 轴的旋转体，没法单独平移头段，
   * 只能把上半段按高度整体前移，相当于给脖子加一点前伸；装着五官的 `headMount`
   * 必须同步前移同样的量，否则脸会从头上浮出去。
   */
  /** 当前狗品种的头部缩放；允许哈士奇/德牧等头身比例偏大的品种单独收头。 */
  private get dogHeadScale(): number {
    return this.species === 'dog' ? this.dogTraits.headScale ?? DOG_HEAD_SCALE : 1;
  }

  private dogHeadFwd(y: number): number {
    if (this.species !== 'dog') return 0;
    return DOG_HEAD_FWD * smoothstep(1.02, 1.42, y);
  }

  /** Mathematically exact Z depth on the front face of our Lathe/squircle body at headMount-local (x, y). */
  private surfaceZ(x: number, y: number): number {
    const ly = HEAD_CY + y;
    // 狗头以 HEAD_CY 为轴缩了 DOG_HEAD_SCALE：Lathe 半径随之缩小，但面部贴片的
    // 局部 x/y 仍是未缩的，且贴片本身也在 headMount 下被缩同样的倍率。
    // 因此这里必须用「未缩」的半径求局部 z；否则算出的 z 偏小，眼睛/鼻子会陷进头里。
    let R = Math.max(0.05, this.radiusAtY(ly));
    if (this.species === 'dog' && ly >= 1.32) R /= this.dogHeadScale;
    const ux = clamp(x / R, -0.985, 0.985);
    const jawSq = this.currentContour.jawSquareness;
    if (jawSq > 0.02) {
      const headMask = smoothstep(1.24, 1.46, ly) * (1 - smoothstep(1.90, 1.97, ly));
      const sq = jawSq * headMask;
      if (sq > 0.005) {
        const n = mix(2.0, 4.4, sq);
        const uz = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(ux), n)), 1 / n);
        return R * Z_SCALE * uz;
      }
    }
    return R * Z_SCALE * Math.sqrt(Math.max(0, 1 - ux * ux));
  }

  private makeCurvedFacePatchGeo(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    zOffset: number,
    segs = 16,
  ): THREE.PlaneGeometry {
    const geo = new THREE.PlaneGeometry(2, 2, segs, segs);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i);
      const v = pos.getY(i);
      const x = cx + u * rx;
      const y = cy + v * ry;
      pos.setXYZ(i, x, y, this.surfaceZ(x, y) + zOffset);
    }
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }

  private spineWeight(y: number): number {
    return smoothstep(0.14, 1.75, y) ** 1.45;
  }

  private sinkWeight(y: number): number {
    return smoothstep(0.18, BODY_H, y);
  }

  private attachLocal(local: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const w = this.spineWeight(local.y);
    const swell =
      1 +
      this.bend.bellySwell * smoothstep(1.30, 0.65, local.y) * smoothstep(0.0, 0.25, local.y);
    return out
      .set(
        local.x * swell + this.bend.x * w,
        local.y * (1 - this.bend.squash * this.sinkWeight(local.y)),
        local.z * swell + this.bend.z * w,
      )
      .applyMatrix4(this.catRoot.matrixWorld);
  }

  /**
   * Pushes spine bend + rigid head rotation to the GPU CAT_BODY vertex shader (zero CPU loop,
   * zero computeVertexNormals, zero per-frame PCIe vertex upload!).
   */
  private deformCatBody(): void {
    // 头前移量按站姿固定：头壳与 headMount 五官必须同量前移，否则脸会从头上浮出去
    const catHeadFwd = this.stanceAmt * CAT_HEAD_FWD;
    this.furSystem.setBodyDeform(
      this.bend.x,
      this.bend.z,
      this.bend.squash,
      this.bend.bellySwell,
      this.headRot.pitch,
      this.headRot.yaw,
      this.headRot.roll,
      this.species === 'cat' ? this.stanceAmt : 0,
      this.stanceHeadDrop,
      this.species === 'cat' ? catHeadFwd : 0,
      this.species === 'cat' ? catHeadFwd : DOG_HEAD_FWD,
      this.species === 'dog' ? 1 : 0,
    );
  }

  private placeHeadAndCollar(): void {
    const wHead = this.spineWeight(HEAD_CY);
    const sHead = this.sinkWeight(HEAD_CY);
    const isDog = this.species === 'dog';
    // 猫站姿：头少量下沉坐到四足颈上，并前移到肩前露出脖子；坐姿两者均为 0。
    // 下沉/前移必须与着色器 uStanceDrop / uCatHeadFwd 同量，头壳与五官才不裂开。
    const stanceDrop = this.stanceHeadDrop;
    // 前移量与着色器 uCatHeadFwd / uHeadPivotZ 同量
    const catFwd = this.species === 'cat' ? this.stanceAmt * CAT_HEAD_FWD : 0;
    this.headMount.position.set(
      this.bend.x * wHead + this.dogHeadOffX,
      HEAD_CY * (1 - this.bend.squash * sHead) +
        (isDog ? this.dogHeadDrop + this.dogHeadOffY : 0) -
        stanceDrop,
      this.bend.z * wHead + this.dogHeadFwd(HEAD_CY) + this.dogHeadOffZ + catFwd,
    );
    this.headMount.rotation.set(
      this.headRot.pitch,
      this.headRot.yaw + this.dogHeadYaw,
      this.headRot.roll + this.dogHeadRoll,
      'YXZ',
    );

    if (!this.collarGroup.visible) return;
    const y =
      this.collarY - 0.18 * clamp(this.headRot.pitch + 0.06, 0, 0.45) - stanceDrop * 0.55;
    const s = this.radiusAtY(y) / Math.max(0.05, this.collarR);
    this.collarGroup.scale.set(s, 1, s);
    const w = this.spineWeight(y);
    const dw = (this.spineWeight(y + 0.01) - this.spineWeight(y - 0.01)) / 0.02;
    this.collarGroup.position.set(
      this.bend.x * w,
      y * (1 - this.bend.squash * this.sinkWeight(y)),
      this.bend.z * w + this.dogHeadFwd(y) + catFwd * smoothstep(1.14, 1.44, y),
    );
    const tx = clamp(Math.atan(this.bend.z * dw) * 0.45, -0.16, 0.16);
    const tz = clamp(-Math.atan(this.bend.x * dw) * 0.45, -0.16, 0.16);
    this.collarGroup.rotation.set(tx, 0, tz);
    this.bellGroup.rotation.set(-tx, 0, -tz);
  }

  // ---- Public API ----

  public resize(): void {
    const parent = this.canvas.parentElement;
    const w = Math.max(1, parent ? parent.clientWidth : this.canvas.clientWidth || 640);
    const h = Math.max(1, parent ? parent.clientHeight : this.canvas.clientHeight || 420);
    const targetDpr = Math.min(this.dprCap, window.devicePixelRatio || 1);
    const dprChanged = Math.abs(this.renderer.getPixelRatio() - targetDpr) > 1e-3;
    if (dprChanged) this.renderer.setPixelRatio(targetDpr);
    this.renderer.getSize(this.viewportSize);
    if (dprChanged || w !== this.viewportSize.x || h !== this.viewportSize.y) {
      this.renderer.setSize(w, h, false);
    }
    this.cssViewportH = h;
    this.cssViewportW = w;
    if (this.camera.view?.enabled) this.camera.clearViewOffset();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.lastCamKey = '';
  }

  public renderSnapshot(): void {
    if (!this.disposed && !this.isContextLost()) this.renderer.render(this.scene, this.camera);
  }

  public start(): void {
    if (this.disposed || this.rafId !== null || this.idleTimer !== null) return;
    this.lastFrameMs = performance.now();
    this.nextActiveFrameMs = 0;
    this.directRafMs = null;
    this.isIdlePacing = false;
    this.rafId = requestAnimationFrame(this.renderFrame);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    this.isIdlePacing = false;
    this.nextActiveFrameMs = 0;
    this.directRafMs = null;
  }

  public setGameActive(active: boolean): void {
    const next = Boolean(active);
    if (this.gameActive === next) return;
    this.gameActive = next;
    if (!next && !this.disposed && this.idleTimer !== null && !this.isIdlePacing) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
      this.nextActiveFrameMs = 0;
      this.rafId = requestAnimationFrame(this.renderFrame);
    }
  }

  public setFpsCap(cap: number): void {
    this.fpsCap = cap === 30 ? 30 : cap === 60 ? 60 : 0;
  }

  /// 渲染像素比上限：省电模式传 1.0，恢复传 1.5。
  public setDprCap(cap: number): void {
    const next = Math.min(1.5, Math.max(0.5, cap));
    if (Math.abs(next - this.dprCap) < 1e-4) return;
    this.dprCap = next;
    this.resize();
  }

  public setEyeGazeMode(mode: 'screen' | 'window'): void {
    this.eyeGazeMode = mode === 'window' ? 'window' : 'screen';
  }

  public isContextLost(): boolean {
    if (this.disposed) return true;
    try {
      return this.renderer.getContext().isContextLost();
    } catch {
      return true;
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.stop();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material;
      // 安静实例（访客）不 dispose 贴图：Sprite 的 map 来自全局 spriteTexCache，
      // 本体可能仍在用；贴图统一由本体实例的 disposeSpriteTexCache() 释放。
      if (Array.isArray(mat)) {
        for (const m of mat) {
          if (!this.quiet) {
            const anyMat = m as unknown as { map?: THREE.Texture | null };
            anyMat.map?.dispose();
          }
          m.dispose();
        }
      } else if (mat) {
        if (!this.quiet) {
          const anyMat = mat as unknown as { map?: THREE.Texture | null };
          anyMat.map?.dispose();
        }
        mat.dispose();
      }
    });
    this.capGeoStart.dispose();
    this.capGeoEnd.dispose();
    if (this.quiet) {
      // 访客名字纹理走独立 key，逐张释放，不累积；共享特效纹理与本体名牌不动
      if (this.ownName) disposeNameplateTexture(this.ownName, true);
    } else {
      // 只有本体实例能清全局纹理缓存：访客可能仍在引用同一批 Sprite 纹理
      disposeSpriteTexCache();
    }
    this.renderer.dispose();
    try {
      this.renderer.forceContextLoss();
    } catch {
      // Ignore if context already lost
    }
  }

  private readonly renderFrame = (nowMs: number): void => {
    if (this.disposed) return;
    const frameId = this.rafId;

    // Continuously track native display VSync interval across direct rAF pairs so dragging
    // from a 60 Hz monitor onto a 90/120/144/240 Hz display updates pacing immediately (PR #141).
    if (this.directRafMs !== null && nowMs > this.directRafMs) {
      const gap = nowMs - this.directRafMs;
      if (gap >= 2.5 && gap <= 25) {
        this.refreshMs = Math.min(1000 / 60, gap);
      }
    }
    this.directRafMs = nowMs;

    // Phase-locked pure VSync rAF cadence gating while active (30 FPS eco or 60 FPS cap):
    // skips WebGL draw calls on surplus high-Hz VSync edges without Windows unfocused setTimeout 15.6ms jitter!
    const eco30 = this.gameActive || this.fpsCap === 30;
    if (!this.isIdlePacing && this.nextActiveFrameMs > 0) {
      const margin = Math.min(2.2, this.refreshMs * 0.35);
      if (nowMs + margin < this.nextActiveFrameMs) {
        this.rafId = requestAnimationFrame(this.renderFrame);
        return;
      }
    }

    const workStart = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.rafId !== frameId) return;

    const headsetSettling =
      Math.abs(this.sHeadset.v) > 0.02 ||
      Math.abs(this.sHeadset.x - (this.headsetOn ? 1 : 0)) > 0.01;

    // Sleep particles continue drawing at the idle rate.
    const busy =
      this.elapsed - this.lastInput < 3.0 ||
      this.elapsed - this.cursorActiveAt < 2.4 ||
      this.isCross ||
      this.petting ||
      this.idleAct !== null ||
      this.scruffAmt > 0.02 ||
      this.dizzyAmt > 0.02 ||
      (this.peekAmt > 0.01 && this.peekAmt < 0.99) ||
      Math.abs(this.sPeek.v) > 0.02 ||
      Math.abs(this.sPeekHover.v) > 0.02 ||
      this.boopAmt > 0.02 ||
      this.chinAmt > 0.02 ||
      this.tailGlanceAmt > 0.02 ||
      this.tailYowlAmt > 0.02 ||
      this.tailRecoil > 0.02 ||
      this.elapsed < this.curiousUntil ||
      
      this.fxList.some((fx) => fx.kind !== 'z') ||
      (this.sleepAmt > 0.02 && this.sleepAmt < 0.98) ||
      (this.privacyClose > 0.01 && this.privacyClose < 0.99) ||
      
      headsetSettling ||
      Math.abs(this.sOrbitAz.v) > 0.05 ||
      Math.abs(this.sOrbitEl.v) > 0.05;

    // Trigger one-time OS working-set trim once deeply asleep to keep idle RAM minimal
    if (this.sleepAmt > 0.96) {
      if (!this.sleepTrimSent) {
        this.sleepTrimSent = true;
        this.onDeepSleep?.();
      }
    } else if (this.sleepAmt < 0.2) {
      this.sleepTrimSent = false;
    }

    // Smart adaptive frame pacing:
    // - While active/busy: phase-locked pure VSync rAF (immediately respects 60/30 FPS cap across
    //   60/90/120/144/240 Hz live monitor switches with zero Windows unfocused setTimeout jitter!)
    // - Idle awake: ~18 FPS (55ms); Deep sleep: ~12 FPS (85ms) via low-power timer
    if (busy) {
      if (this.gameActive) {
        // Heavy GPU / CAD / game foreground: release VSync rAF between frames so Chromium's
        // compositor & Windows DWM/MPO/VRR stay idle instead of waking at 120-240 Hz over DirectX viewports.
        this.nextActiveFrameMs = 0;
        this.directRafMs = null;
        const workMs = performance.now() - workStart;
        const sleepMs = Math.max(8, Math.round(42 - workMs - this.refreshMs * 0.35));
        this.rafId = null;
        this.isIdlePacing = false;
        this.idleTimer = window.setTimeout(() => {
          this.idleTimer = null;
          if (this.disposed) return;
          this.rafId = requestAnimationFrame(this.renderFrame);
        }, sleepMs);
        return;
      }
      const interval = 1000 / (eco30 ? 30 : 60);
      const prev = this.nextActiveFrameMs;
      this.nextActiveFrameMs =
        prev > 0 && nowMs - prev < interval ? prev + interval : nowMs + interval;
      this.isIdlePacing = false;
      this.rafId = requestAnimationFrame(this.renderFrame);
      return;
    }

    this.nextActiveFrameMs = 0;
    this.directRafMs = null;
    const workMs = performance.now() - workStart;
    const targetMs = this.sleepAmt > 0.95
      ? (this.gameActive ? 110 : 85)
      : (this.gameActive ? 75 : 55);
    const sleepMs = Math.max(4, Math.round(targetMs - workMs - this.refreshMs * 0.35));

    this.rafId = null;
    this.isIdlePacing = true;
    this.idleTimer = window.setTimeout(() => {
      this.idleTimer = null;
      this.isIdlePacing = false;
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(this.renderFrame);
    }, sleepMs);
  };

  public setCatSkin(skin: CatSkinConfig): void {
    this.currentSkin = skin;
    this.applyContourGeometry(skin);
    const p = resolveFurPalette3D(skin, this.renderStyle);
    this.currentPalette = p;
    this.furSystem.applyPalette(p, skin.spots || []);

    this.toeMat.color.set(p.toe);
    this.whiskerMat.color.set(p.whisker);
    this.whiskerMat.opacity = p.whiskerOpacity;
    this.blushMat.color.set(p.blush || '#f4889e');
    this.lidArcMat.color.set(p.lid);
    this.squintMat.color.set(p.squintLine);
    this.tuckLineMat.color.set(p.isDarkFur ? '#b2b8c4' : '#7b6e64');
    this.tuckLineMat.opacity = p.isDarkFur ? 0.36 : 0.24;

    const showNose = Boolean(p.nose) && this.currentContour.noseShape !== 'none';
    this.mouthEnabled = Boolean(p.mouth) && this.currentContour.mouthShape !== 'none';
    this.faceGroup.visible = showNose || this.mouthEnabled;
    this.noseMesh.visible = showNose;
    this.mouthTube.mesh.visible = this.mouthEnabled;
    this.blepMesh.visible = this.showRestTongue;
    if (p.nose) this.noseMat.color.set(p.nose);
    if (p.mouth) this.mouthMat.color.set(p.mouth);
    this.eyebrowMat.color.set(p.eyebrow || p.lid);

    const pupilShapeCode =
      this.currentContour.pupilShape === 'round'
        ? 1
        : this.currentContour.pupilShape === 'slit'
          ? 2
          : this.currentContour.pupilShape === 'dot'
            ? 3
            : this.currentContour.pupilShape === 'star'
              ? 4
              : 0;

    const lashCol = p.isDarkFur ? '#0b0c10' : p.lid;
    for (const e of this.eyes) {
      const topCol = e.s === 1 && p.rightEyeTop ? p.rightEyeTop : p.eyeTop;
      const botCol = e.s === 1 && p.rightEyeBottom ? p.rightEyeBottom : p.eyeBottom;
      (e.mat.uniforms.uEyeTop.value as THREE.Color).set(topCol);
      (e.mat.uniforms.uEyeBottom.value as THREE.Color).set(botCol);
      (e.mat.uniforms.uPupilCol.value as THREE.Color).set(p.pupil);
      (e.mat.uniforms.uLashCol.value as THREE.Color).set(lashCol);
      e.mat.uniforms.uRestSquint.value = this.currentContour.eyeSquint;
      e.mat.uniforms.uPupilShape.value = pupilShapeCode;
      e.mat.uniforms.uIs3D.value = this.renderStyle === '3d' ? 1.0 : 0.0;
      e.mat.uniforms.uLimbalAmt.value = p.isDarkFur ? 0.22 : 0.56;
    }
    this.wakeRendering();
  }

  public setRenderStyle(style: RenderStyle3D): void {
    if (this.renderStyle === style) return;
    this.renderStyle = style;
    const is3d = style === '3d' ? 1 : 0;
    for (const m of this.headsetShaderMats) {
      m.uniforms.uIs3D.value = is3d;
    }
    
    if (this.currentSkin) {
      this.setCatSkin(this.currentSkin);
    }
  }

  public setCollar(id: CollarColorId): void {
    this.collarId = id;
    if (id === 'none') {
      this.collarGroup.visible = false;
    } else {
      this.collarGroup.visible = true;
      this.collarMat.color.set(COLLAR_COLORS[id]);
      this.placeHeadAndCollar();
    }
  }

  public setHeadphones(active: boolean): void {
    const next = Boolean(active);
    if (next !== this.headsetOn) {
      this.headsetOn = next;
      if (next) {
        this.sHeadset.kick(1.8);
      }
      this.wakeRendering();
    }
  }

  public setChromaKeyBg(hex: string | null): void {
    const normalized = typeof hex === 'string' && hex.trim() ? hex.trim() : null;
    this.chromaKeyBg = normalized;
    this.applyChromaKeyState();
    this.wakeRendering();
  }

  private applyChromaKeyState(): void {
    if (this.disposed) return;
    if (this.chromaKeyBg) {
      this.renderer.setClearColor(new THREE.Color(this.chromaKeyBg), 1);
      this.catShadow.visible = false;
    } else {
      this.renderer.setClearColor(0x000000, 0);
      this.catShadow.visible = this.shadowEnabled && clamp(this.peekAmt, 0, 1) < 0.35;
    }
  }

  public setRenderScale(scale: number): void {
    const next = clamp(scale, 0.2, 2.0);
    if (Math.abs(next - this.renderScale) > 1e-4) {
      this.renderScale = next;
      this.wakeRendering();
    }
  }

  public onPrivacyTyping(): void {
    if (this.privacyMode) {
      this.sSquash.kick(0.22);
      this.wakeRendering();
    }
  }

  public getSleepStatus(): { asleep: boolean; sleepAmt: number; idleSec: number; sleepAfterSec: number } {
    return {
      asleep: this.asleep,
      sleepAmt: this.sleepAmt,
      idleSec: Math.max(0, this.elapsed - this.lastInput),
      sleepAfterSec: this.embedded ? 20 : 28,
    };
  }

  public setPrivacyMode(active: boolean): void {
    this.privacyMode = active;
    if (active) {
      this.paws.L.down = false;
      this.paws.R.down = false;
      this.isCross = false;
      this.curiousUntil = -100;
      this.dizzyUntil = -100;
      this.dizzyAmt = 0;
      this.tailYowlStartAt = -100;
      this.tailYowlAmt = 0;
      this.tailYowlWidth = 1;
      this.resetScruffShakeDetector();
    }
    this.wakeRendering();
  }

  public addOrbitDelta(dAzDeg: number, dElDeg: number): void {
    this.orbitAzimuthTarget = clamp(this.orbitAzimuthTarget + dAzDeg, -165, 165);
    this.orbitElevTarget = clamp(this.orbitElevTarget + dElDeg, 6, 58);
    this.wakeRendering();
  }

  public resetOrbit(): void {
    this.orbitAzimuthTarget = 0;
    this.orbitElevTarget = 24.5;
    this.wakeRendering();
  }

  public triggerCuriousDemo(durSec = 3.6): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.curiousUntil = this.elapsed + durSec;
    this.sCurious.kick(2.4);
    this.sEars.kick(2.2);
  }

  public triggerCrossDemo(withHiss = true): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.curiousUntil = -100;
    this.idleAct = null;
    this.boopUntil = -100;
    this.boopAmt = 0;
    this.boopCrossEye = 0;
    this.dizzyUntil = -100;
    this.dizzyAmt = 0;
    this.petting = false;
    this.petUntil = -100;
    this.chinUntil = -100;
    this.chinAmt = 0;
    this.squintAmt = 0;
    this.dozeLidClose = 0;
    this.annoy = 1.0;
    this.lastPoke = this.elapsed;
    this.isCross = true;
    this.crossSince = this.elapsed;
    this.crossHuffDir = this.cursorNdc.x >= 0 ? -1 : 1;
    this.thumpPhase = 0;
    this.sCross.kick(2.6);
    this.sEars.kick(-1.8);
    // 生气锁臂时猫会哈气；尾戳发火已经放了长嚎，由调用方关闭这一层
    if (withHiss && this.species !== 'dog') this.sfx(() => catAudio.playHiss());
    this.wakeRendering();
  }

  public triggerSleepDemo(): void {
    this.isCross = false;
    this.annoy = 0;
    this.curiousUntil = -100;
    this.idleAct = null;
    this.asleep = true;
    this.lastInput = this.elapsed - 90;
    this.nextZ = this.elapsed + 0.45;
    // 每次入睡随机一种睡姿，睡到用户交互为止
    const poses = ['curl', 'side', 'sprawl'] as const;
    this.sleepPose = poses[Math.floor(Math.random() * poses.length)] ?? 'curl';
    // 鼾声/睡眠呼噜由渲染循环按 sleepAmt 起停（见更新里的发声通道分流）
    this.wakeRendering();
  }

  /** 指定睡姿（验证台/调试用）；下一次自然入睡仍随机。 */
  public setSleepPose(pose: 'curl' | 'side' | 'sprawl'): void {
    this.sleepPose = pose === 'side' || pose === 'sprawl' ? pose : 'curl';
    this.wakeRendering();
  }

  /**
   * 外壳指令用：播一声情绪叫声。
   *
   * 走 `this.sfx`，访客实例（quiet）静音；隐私模式不发声。
   * 录音缺失时狗回落到合成吠叫，猫保持静音。
   */
  public playMoodVoice(emotion: PetVoiceEmotion, gain = 0.4): void {
    if (this.privacyMode) return;
    const voice = pickVoice(this.species, emotion);
    if (!voice) return;
    this.sfx(() => catAudio.playVoice(voice, {
      gain,
      rate: 0.97 + Math.random() * 0.06,
      onFallback: this.species === 'dog' ? () => catAudio.playBark() : undefined,
    }));
  }

  /**
   * 开一个「开心会叫」的窗口：窗口内每隔一两秒补叫一声，最多叫 `maxCalls` 声。
   *
   * 狗摇尾、猫被摸头 / 打招呼都走这里，取代原先的持续喘气与持续呼噜。
   */
  private armHappyCalls(durSec: number, maxCalls: number): void {
    this.happyCallUntil = Math.max(this.happyCallUntil, this.elapsed + durSec);
    this.happyCallsLeft = Math.max(this.happyCallsLeft, maxCalls);
    // 起手那声已经由各自的演示播过，这里把补叫推迟半拍，避免两声粘在一起
    if (this.nextHappyCallAt < this.elapsed) {
      this.nextHappyCallAt = this.elapsed + 0.7 + Math.random() * 0.4;
    }
  }

  /** 每帧推进：窗口到了就叫一声，叫满或窗口结束即静。 */
  private tickHappyCalls(t: number): void {
    if (this.happyCallsLeft <= 0 || t >= this.happyCallUntil) return;
    // 睡着、隐私模式下不补叫（petted 呼噜也不该在睡觉时叠叫）
    if (this.sleepAmt > 0.45 || this.privacyMode) return;
    if (t < this.nextHappyCallAt) return;
    this.happyCallsLeft -= 1;
    this.nextHappyCallAt = t + 1.3 + Math.random() * 0.8;
    this.playMoodVoice('happy', 0.34);
  }

  public triggerHappyDemo(durSec = 2.6): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.curiousUntil = -100;
    this.petting = true;
    this.petUntil = Math.max(this.petUntil, this.elapsed + durSec);
    this.sSquash.kick(0.32);
    if (this.species !== 'dog') {
      this.sfx(() => catAudio.playVoice(pickVoice('cat', 'happy') ?? 'cat-happy-mew', {
        gain: 0.4,
        rate: 0.96 + Math.random() * 0.1,
      }));
      // 摸头开心：起手一声「喵」，窗口内再补一声
      this.armHappyCalls(durSec, 1);
    } else {
      // 狗没有呼噜：摸头用短吠回应，窗口内再补一两声「汪汪」，不再叠持续喘气
      this.dogBarkUntil = Math.max(this.dogBarkUntil, this.elapsed + 0.55);
      this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + durSec);
      this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
        gain: 0.25,
        rate: 1.04 + Math.random() * 0.05,
      }));
      this.armHappyCalls(durSec, 2);
    }
    this.wakeRendering();
  }

  public triggerWakeDemo(): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.curiousUntil = -100;
    this.idleAct = null;
    this.boopUntil = -100;
    this.boopAmt = 0;
    this.boopCrossEye = 0;
    this.dizzyUntil = -100;
    this.dizzyAmt = 0;
    this.petting = false;
    this.petUntil = -100;
    this.chinUntil = -100;
    this.chinAmt = 0;
    this.squintAmt = 0;
    this.singAmt = 0;
    this.danceAmt = 0;
    this.singNoteIndex = 0;
    this.danceBeat = -1;
    this.dozeLidClose = 0;
    this.tailYowlStartAt = -100;
    this.tailYowlAmt = 0;
    this.tailYowlWidth = 1;
    // 醒来复位睡姿，下一次入睡重新随机
    this.sleepPose = 'curl';
    // 回到默认坐姿也算「结束当前演示」：道具与爪子/头部通道一并收起
    this.endPropDemos();
    this.wakeRendering();
  }

  /**
   * 立刻收起道具演示（老鼠 / 皮球 / 骨棒 / 鱼 / 水碗），跳过剩余时长与淡出。
   *
   * 道具通道（`huntAmt` / `feedAmt`）是持续量，单靠姿态复位不会停：不显式清零时
   * 已经回到坐姿仍会继续拍球/啃骨。用于「切到别的动作」与唤醒这类整体复位场景。
   */
  public endPropDemos(): void {
    this.huntUntil = -100;
    this.huntAmt = 0;
    this.huntPounce = 0;
    if (this.huntGroup) this.huntGroup.visible = false;
    this.feedUntil = -100;
    this.feedItem = 'none';
    this.feedAmt = 0;
    this.feedLickAmt = 0;
    this.feedItemAmt = 0;
    if (this.feedGroup) this.feedGroup.visible = false;
  }

  /**
   * 立即摘掉当前待机小动作（含唱歌/跳舞）。
   *
   * 走/跑/躺/旅游不经过 `triggerWakeDemo`，只切步态通道会让舔毛、抓痒、唱歌的
   * 包络继续播放，出现「边走边唱」的叠加姿态。这里只取消动作本身，已有幅度
   * 沿各自的平滑通道回落，不硬切。
   */
  public cancelIdleAct(): void {
    this.idleAct = null;
    this.singNoteIndex = 0;
    this.danceBeat = -1;
  }

  private startIdleVignette(kind: IdleAct3D['kind'], durSec: number, side: -1 | 1 = Math.random() < 0.5 ? -1 : 1): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.curiousUntil = -100;
    this.boopUntil = -100;
    this.chinUntil = -100;
    this.dozeJoltFired = false;
    this.groomSparkleFired = false;
    this.kneadPhase = 0;
    this.idleAct = { kind, t0: this.elapsed, dur: durSec, side };
    this.nextIdleAct = this.elapsed + durSec + 3.6 + Math.random() * 4.0;
    if (kind === 'yawn') this.sfx(() => catAudio.playYawn(this.species));
    this.wakeRendering();
  }

  public triggerDozeDemo(): void {
    this.startIdleVignette('doze', 3.5);
  }

  public triggerYawnDemo(): void {
    this.startIdleVignette('yawn', 2.5);
  }

  public triggerStretchDemo(): void {
    this.startIdleVignette('stretch', 2.7);
  }

  public triggerGroomDemo(): void {
    this.startIdleVignette('groom', 3.4);
  }

  public triggerKneadDemo(): void {
    this.startIdleVignette('knead', 4.0);
  }

  /** 唱歌：张嘴随节拍开合、头顶飘音符，并播变调喵/汪；访客实例由 sfx 静音。 */
  public triggerSingDemo(durSec = 5.2): void {
    if (this.privacyMode) return;
    this.singNoteIndex = 0;
    this.startIdleVignette('sing', durSec);
  }

  /** 跳舞：四拍循环的左右摆身 + 弹跳 + 摇头 + sparkle，起手叫一声。 */
  public triggerDanceDemo(durSec = 5.6): void {
    if (this.privacyMode) return;
    this.dancePhase = 0;
    this.danceBeat = -1;
    this.playMoodVoice('happy', 0.3);
    this.startIdleVignette('dance', durSec);
  }

  /** 狗坐姿：后腿坐下、前腿撑地（0 = 四足站立）。 */
  public setDogSit(amt: number): void {
    this.dogSitTarget = clamp(amt, 0, 1);
    this.wakeRendering();
  }

  /** 犬吠：抬头、张口、尾巴快摆，并播放一声低吼/短吠。 */
  public triggerBarkDemo(durSec = 1.4): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.dogSitTarget = 0;
    this.dogBarkUntil = Math.max(this.dogBarkUntil, this.elapsed + durSec);
    this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + durSec);
    this.sfx(() => catAudio.playVoice(pickVoice('dog', 'angry') ?? 'dog-angry-growl', {
      gain: 0.6,
      rate: 0.95 + Math.random() * 0.1,
      onFallback: () => catAudio.playBark(),
    }));
    this.wakeRendering();
  }

  /** 摇尾：原地站着飞快摇尾巴；高兴时先叫一声，窗口内再补叫几声（不再持续喘气）。 */
  public triggerWagDemo(durSec = 2.6): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.dogSitTarget = 0;
    this.dogBarkUntil = Math.max(this.dogBarkUntil, this.elapsed + 0.55);
    this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + durSec);
    this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
      gain: 0.5,
      onFallback: () => catAudio.playBark(),
    }));
    this.armHappyCalls(durSec, 2);
    this.wakeRendering();
  }

  /** 竖尾：高兴 / 打招呼时在背后把尾巴立起来，`durSec` 秒后自然放下。狗走摇尾通道，不用这个。 */
  public triggerTailRaise(durSec = 2.8): void {
    if (this.species === 'dog') return;
    this.tailRaiseUntil = Math.max(this.tailRaiseUntil, this.elapsed + durSec);
    this.wakeRendering();
  }

  /**
   * 入场落座后的招呼。
   *
   * 与 `triggerHappyDemo` / `triggerWagDemo` 的区别：狗保留坐姿（不把 `dogSitTarget`
   * 归零），猫额外竖起尾巴，正好对上「猫喵叫 + 竖尾、狗汪汪叫 + 摇尾」的要求。
   */
  public triggerGreetDemo(durSec = 2.6): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    if (this.species === 'dog') {
      // 坐姿不动，只开叫与摇尾两个窗口
      this.dogBarkUntil = Math.max(this.dogBarkUntil, this.elapsed + 0.9);
      this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + durSec);
      this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
        gain: 0.45,
        onFallback: () => catAudio.playBark(),
      }));
      this.armHappyCalls(durSec, 2);
    } else {
      // 猫只叫一声：不进入摸头/眯眼体态、也不竖尾，落座后保持普通睁眼坐姿
      this.sfx(() => catAudio.playVoice(pickVoice('cat', 'happy') ?? 'cat-happy-mew', {
        gain: 0.4,
        rate: 0.96 + Math.random() * 0.1,
      }));
      this.armHappyCalls(durSec, 1);
    }
    this.wakeRendering();
  }

  /** 退场招呼：只按物种播一声（猫喵 / 狗旺），不改姿态；退场走去时叫一声。 */
  public exitGreet(): void {
    if (this.species === 'dog') {
      this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
        gain: 0.42,
        onFallback: () => catAudio.playBark(),
      }));
    } else {
      this.sfx(() => catAudio.playVoice(pickVoice('cat', 'happy') ?? 'cat-happy-mew', {
        gain: 0.38,
        rate: 0.98 + Math.random() * 0.06,
      }));
    }
  }

  /** 嗅地：低头沿地面嗅闻，鼻尖小幅抽动。 */
  public triggerSniffDemo(durSec = 2.8): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.dogSitTarget = 0;
    this.dogSniffUntil = Math.max(this.dogSniffUntil, this.elapsed + durSec);
    // 单击下巴发声：dog/ 目录随机一条犬吠（与摇尾/翻肚同口径）
    this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
      gain: 0.5,
      onFallback: () => catAudio.playBark(),
    }));
    this.wakeRendering();
  }

  /** 翻肚皮：侧躺露腹并摇尾；`amt` 为持续通道（0 = 四足站立）。 */
  public setDogBellyUp(amt: number): void {
    this.dogBellyUpTarget = this.species === 'dog' ? clamp(amt, 0, 1) : 0;
    this.wakeRendering();
  }

  /** 翻肚皮演示：限时侧躺，到点自己站起来（点肚子）。 */
  public triggerBellyUp(durSec = 2.2): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.dogSitTarget = 0;
    this.dogBellyUpUntil = Math.max(this.dogBellyUpUntil, this.elapsed + durSec);
    this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + durSec);
    // 单击肚子发声：dog/ 目录随机一条犬吠
    this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
      gain: 0.5,
      onFallback: () => catAudio.playBark(),
    }));
    this.wakeRendering();
  }

  /** 打滚：就地翻一圈再站起（双击身体）。 */
  public triggerRoll(durSec = 1.6): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.dogSitTarget = 0;
    this.dogBellyUpUntil = -100;
    this.dogRollDur = Math.max(0.5, durSec);
    this.dogRollStart = this.elapsed;
    this.dogWagUntil = Math.max(this.dogWagUntil, this.elapsed + this.dogRollDur + 0.8);
    this.wakeRendering();
  }

  /** 抖毛：从头到尾甩一遍水（松手落地 / 被抚摸）。 */
  public triggerShake(durSec = 0.9): void {
    if (this.species !== 'dog') return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.dogSitTarget = 0;
    this.dogShakeDur = Math.max(0.3, durSec);
    this.dogShakeStart = this.elapsed;
    this.wakeRendering();
  }

  /**
   * 洗澡：水盆擦洗 / 泡泡浴。
   *
   * 道具在 `ensureBathProps` 里惰性构建；这里只负责选风格、摆姿势与计时。
   * 猫保持坐姿进盆（前爪搭沿由 updatePaw 的洗澡分支处理），不能走 prone 仰躺通道。
   * 不传 `style` 时按上一次轮换，首次为水盆。
   */
  public triggerBathDemo(style?: 'basin' | 'bubble', durSec?: number): void {
    if (this.privacyMode) return;

    const kind = style ?? this.nextBathStyle();
    const duration = durSec ?? (kind === 'bubble' ? 6.5 : 6.0);

    // 进澡盆先抗议一声：猫生气吼、狗委屈呜，和后面的泼水/毛巾声区分开
    this.playMoodVoice(this.species === 'dog' ? 'scared' : 'angry', 0.25);
    this.resetStageProps();
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.dogSitTarget = 0;

    this.bathKind = kind;
    this.ensureBathProps(kind);
    if (this.species === 'dog') this.setDogSit(0.35);
    // 猫保持坐姿进盆：prone 是「仰躺露肚」通道（偏航 π + 后仰），会把四肢拧成不对称姿态
    else this.setProne(0);
    if (this.species !== 'dog') {
      this.sfx(() => catAudio.setPurrIntensity(0.6, 'normal'));
      this.bathPurrActive = true;
    }

    this.bathPhase = this.elapsed;
    this.bathUntil = this.elapsed + duration;
    this.bathAmt = 0;
    this.bathDropAt = 0;
    this.bathDropCount = 0;
    this.bathShowerDropAt = 0;
    this.bathWaterSound = false;
    this.bathTowelSound = false;
    this.bathEndSound = false;
    this.bathShakeFired = false;
    this.bathSparkleFired = false;
    this.bathSquint = 0;
    this.bathPounce = 0;
    this.bathPounceFired = false;
    this.bathBubbleAt = 0;
    this.bathBubbleCount = 0;
    if (this.bathGroup) {
      this.bathGroup.visible = true;
      this.bathGroup.position.y = -0.15;
      this.bathGroup.scale.setScalar(0.2);
    }
    if (this.bathShowerGroup) {
      this.bathShowerGroup.visible = false;
      this.bathShowerGroup.position.y = 0.20;
    }
    this.nextIdleAct = this.elapsed + duration + 4;
    this.wakeRendering();
  }

  /** 取下一种洗澡风格：水盆 ↔ 泡泡浴。 */
  private nextBathStyle(): 'basin' | 'bubble' {
    this.lastBathStyle = this.lastBathStyle === 'basin' ? 'bubble' : 'basin';
    return this.lastBathStyle;
  }

  /** 惰性构建洗澡道具；两种风格共用浴盆，泡沫按风格二选一。 */
  private ensureBathProps(kind: 'basin' | 'bubble'): void {
    if (!this.bathGroup) {
      this.bathGroup = new THREE.Group();
      this.bathGroup.visible = false;
      this.catRoot.add(this.bathGroup);
    }
    if (!this.bathTub) {
      const { group, water } = createTub({
        front: new THREE.MeshBasicMaterial({ color: '#dceae8', side: THREE.DoubleSide }),
        back: new THREE.MeshBasicMaterial({ color: '#c4d9d6', side: THREE.DoubleSide }),
        bottom: new THREE.MeshBasicMaterial({ color: '#f5faf8', side: THREE.DoubleSide }),
        rim: new THREE.MeshBasicMaterial({ color: '#a8c5c2', side: THREE.DoubleSide }),
      });
      group.position.set(0, 0, 0.08);
      this.bathTub = group;
      this.bathWater = water;
      this.bathGroup.add(group);
    }
    if (!this.bathSponge) {
      this.bathSponge = createSponge(
        new THREE.MeshBasicMaterial({ color: '#f2d38a' }),
        new THREE.MeshBasicMaterial({ color: '#8fbf7a' }),
      );
      this.bathSponge.visible = false;
      this.bathGroup.add(this.bathSponge);
    }
    if (!this.bathTowel) {
      this.bathTowel = createTowel(
        new THREE.MeshBasicMaterial({ color: '#dbe7f2' }),
        new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      );
      this.bathTowel.visible = false;
      this.bathGroup.add(this.bathTowel);
    }
    if (!this.bathRimFoam) {
      this.bathRimFoam = createFoam({
        lowFx: this.lowFx,
        ringRadius: 0.86,
        ballRadius: 0.15,
        count: 4,
      });
      this.bathGroup.add(this.bathRimFoam);
    }
    if (!this.bathFoam) {
      this.bathFoam = createFoam({
        lowFx: this.lowFx,
        ringRadius: 0.90,
        ballRadius: 0.18,
        count: 8,
      });
      this.bathGroup.add(this.bathFoam);
    }
    this.bathRimFoam.visible = kind === 'basin';
    this.bathFoam.visible = kind === 'bubble';
    if (this.bathWater) this.bathWater.visible = kind === 'basin';
    this.ensureBathShower();
  }

  /** 惰性构建花洒：猫狗共用，挂在 catRoot 上但不随浴盆的升起动画缩放。 */
  private ensureBathShower(): void {
    if (this.bathShowerGroup) return;
    const { group, jets } = createShower({
      metal: new THREE.MeshBasicMaterial({ color: '#c9d5db' }),
      pipe: new THREE.MeshBasicMaterial({ color: '#9fb1bb' }),
      water: new THREE.MeshBasicMaterial({
        color: '#9fdcff',
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    });
    group.visible = false;
    this.bathShowerGroup = group;
    this.bathShowerJets = jets;
    this.catRoot.add(group);
  }

  /** 洗澡舞台复位：复位姿势、隐藏道具、停掉呼噜。 */
  private resetBathStage(): void {
    if (this.bathGroup) this.bathGroup.visible = false;
    if (this.bathShowerGroup) this.bathShowerGroup.visible = false;
    this.bathUntil = -100;
    this.bathAmt = 0;
    this.bathPhase = 0;
    this.bathDropAt = 0;
    this.bathDropCount = 0;
    this.bathShowerDropAt = 0;
    this.bathShakeFired = false;
    this.bathSparkleFired = false;
    this.bathSquint = 0;
    this.bathPounce = 0;
    this.bathPounceFired = false;
    this.bathBubbleAt = 0;
    this.bathBubbleCount = 0;
    this.bathWaterSound = false;
    this.bathTowelSound = false;
    this.bathEndSound = false;
    if (this.bathSponge) this.bathSponge.visible = false;
    if (this.bathTowel) this.bathTowel.visible = false;
    if (this.bathPurrActive) {
      this.sfx(() => catAudio.setPurrIntensity(0));
      this.bathPurrActive = false;
    }
    this.setProne(0);
    this.setDogSit(0);
  }

  /** 洗澡演出：盆升起 → 落水/海绵 → 甩水 → 毛巾 → 蓬松。 */
  private updateBathStage(dt: number, t: number): void {
    if (this.bathUntil < 0) return;

    const total = this.bathUntil - this.bathPhase;
    const since = t - this.bathPhase;
    const u = total > 0.001 ? clamp(since / total, 0, 1) : 1;

    if (u >= 1) {
      if (!this.bathEndSound) {
        this.bathEndSound = true;
        this.sfx(() => catAudio.playYawn(this.species === 'dog' ? 'dog' : 'cat'));
      }
      if (this.bathPurrActive) {
        this.sfx(() => catAudio.setPurrIntensity(0));
        this.bathPurrActive = false;
      }
      if (this.bathGroup) this.bathGroup.visible = false;
      if (this.bathShowerGroup) this.bathShowerGroup.visible = false;
      if (this.bathSponge) this.bathSponge.visible = false;
      if (this.bathTowel) this.bathTowel.visible = false;
      this.bathUntil = -100;
      this.bathAmt = 0;
      this.bathSquint = 0;
      this.bathPounce = 0;
      this.camPush = 0;
      this.camLift = 0;
      this.camShake = 0;
      this.setProne(0);
      this.setDogSit(0);
      return;
    }

    const riseTarget = u >= 0.10 ? 1 : smoothstep(0, 0.10, u);
    this.bathAmt += (riseTarget - this.bathAmt) * approach(8, dt);
    if (this.bathGroup) {
      this.bathGroup.scale.setScalar(0.2 + 0.8 * this.bathAmt);
      this.bathGroup.position.y = -0.15 * (1 - this.bathAmt);
    }
    // 花洒：从上方落入，水柱持续流动并偶尔滴水
    if (this.bathShowerGroup) {
      const showerIn = smoothstep(0, 0.10, u);
      this.bathShowerGroup.visible = showerIn > 0.02;
      this.bathShowerGroup.position.y = (1 - showerIn) * 0.20;
      for (let i = 0; i < this.bathShowerJets.length; i++) {
        const jet = this.bathShowerJets[i];
        const phase = i * 1.37;
        jet.scale.y = 0.34 + 0.04 * Math.sin(t * 13 + phase);
        jet.rotation.z = Math.sin(t * 9 + phase) * 0.012;
      }
      const waterMat = this.bathShowerJets[0]?.material;
      if (waterMat instanceof THREE.MeshBasicMaterial) {
        waterMat.opacity = 0.42 + 0.08 * Math.sin(t * 7.3);
      }
      if (u >= 0.10 && t >= this.bathShowerDropAt) {
        this.bathShowerDropAt = t + (this.lowFx ? 0.7 : 0.26);
        this.catRoot.updateMatrixWorld(false);
        const pos = new THREE.Vector3(
          (Math.random() < 0.5 ? -1 : 1) * (0.10 + Math.random() * 0.08),
          2.33,
          0.14 + Math.random() * 0.08,
        ).applyMatrix4(this.catRoot.matrixWorld);
        this.spawnFx(
          'waterDrop',
          pos,
          new THREE.Vector3((Math.random() - 0.5) * 0.08, -0.85, 0.02),
          0.04,
          0.5,
        );
      }
    }

    if (this.bathKind === 'bubble') {
      const squintTarget = u >= 0.20 && u < 0.90 ? 0.6 : 0;
      this.bathSquint += (squintTarget - this.bathSquint) * approach(6, dt);
      if (this.species === 'dog' && u >= 0.18 && !this.bathPounceFired) {
        this.bathPounceFired = true;
        this.bathPounce = 1;
        if (!this.lowFx) this.camShake = 0.006;
      }
      this.bathPounce = Math.max(0, this.bathPounce - dt * 3.5);
      const liftTarget = u >= 0.10 && u < 0.90 ? 6 : 0;
      this.camLift += (liftTarget - this.camLift) * approach(6, dt);
    } else {
      this.bathSquint = 0;
      this.bathPounce = 0;
    }

    // 七彩泡泡：两种洗澡风格都从水面持续升起，末段放大破裂
    if (
      u >= 0.15 &&
      u < 0.92 &&
      t >= this.bathBubbleAt &&
      this.bathBubbleCount < (this.lowFx ? 10 : 30)
    ) {
      this.bathBubbleAt = t + (this.lowFx ? 0.42 : 0.18);
      this.bathBubbleCount++;
      this.catRoot.updateMatrixWorld(false);
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.90 + Math.random() * 0.20;
      const pos = new THREE.Vector3(
        Math.cos(angle) * radius,
        0.26 + Math.random() * 0.30,
        Math.sin(angle) * radius,
      ).applyMatrix4(this.catRoot.matrixWorld);
      this.spawnFx(
        'rainbowBubble',
        pos,
        new THREE.Vector3(0, 0.32 + Math.random() * 0.20, 0),
        0.16 + Math.random() * 0.14,
        1.6 + Math.random() * 0.8,
      );
    }

    if (this.bathKind === 'basin' && u >= 0.22 && u < 0.55) {
      if (!this.bathWaterSound) {
        this.bathWaterSound = true;
        this.sfx(() => catAudio.playSoftLand(0.5, this.species));
      }
      if (!this.lowFx && this.bathSponge) {
        const sub = (u - 0.22) / 0.33;
        const pass = (sub * 2) % 1;
        this.bathSponge.visible = true;
        this.bathSponge.position.set(0, 1.02, 0.30 - 0.60 * pass);
        this.bathSponge.rotation.z = Math.sin(pass * Math.PI) * 0.35;
      }
      if (this.bathDropCount < (this.lowFx ? 2 : 999) && t >= this.bathDropAt) {
        this.bathDropAt = t + 0.16;
        this.bathDropCount++;
        this.catRoot.updateMatrixWorld(false);
        const side = Math.random() < 0.5 ? -1 : 1;
        const pos = new THREE.Vector3(
          side * (0.12 + Math.random() * 0.24),
          1.25 + Math.random() * 0.20,
          -0.05 + Math.random() * 0.30,
        ).applyMatrix4(this.catRoot.matrixWorld);
        this.spawnFx('sweat', pos, new THREE.Vector3(side * 0.05, -0.45, 0.03), 0.12, 0.55);
      }
    } else if (this.bathSponge) {
      this.bathSponge.visible = false;
    }

    if (u >= 0.55 && u < 0.70 && !this.bathShakeFired) {
      this.bathShakeFired = true;
      if (this.species === 'dog') this.triggerShake(0.7);
      else {
        this.sSquash.kick(0.9);
        this.sYaw.kick(1.1);
      }
      if (!this.lowFx) this.camShake = 0.01;
    }
    if (this.camShake > 0) this.camShake = Math.max(0, this.camShake - dt * 0.06);

    if (this.bathKind === 'basin' && u >= 0.70 && u < 0.88 && !this.lowFx) {
      if (!this.bathTowelSound) {
        this.bathTowelSound = true;
        this.sfx(() => catAudio.playTailFlick(false, undefined, 0.4, this.species));
      }
      if (this.bathTowel) {
        const sub = (u - 0.70) / 0.18;
        const pass = (sub * 2) % 1;
        this.bathTowel.visible = true;
        this.bathTowel.position.set(0, 1.05, 0.32 - 0.64 * pass);
      }
    } else if (this.bathTowel) {
      this.bathTowel.visible = false;
    }

    if (u >= 0.88 && !this.bathSparkleFired && !this.lowFx) {
      this.bathSparkleFired = true;
      this.catRoot.updateMatrixWorld(false);
      for (let i = 0; i < 3; i++) {
        const pos = new THREE.Vector3(-0.3 + i * 0.3, 0.9, 0.2).applyMatrix4(this.catRoot.matrixWorld);
        this.spawnFx('sparkle', pos, new THREE.Vector3(0, 0.2, 0), 0.16, 0.7);
      }
    }

    const camTarget = u < 0.10 ? 0.06 : (u >= 0.22 && u < 0.55 ? -0.06 : 0);
    this.camPush += (camTarget - this.camPush) * approach(6, dt);
  }

  /** 抓痒：后腿抬起挠身侧，停一下再挠第二下。 */
  public triggerScratchDemo(): void {
    this.startIdleVignette('scratch', 3.8);
  }
  /** 吃鱼：放下一条鱼，低头舔食，吃完抬头回味。 */
  public triggerEatFishDemo(durSec = 5.2): void {
    this.startFeed('fish', durSec);
  }

  /** 喝水：放下水碗，低头舔水。 */
  public triggerDrinkDemo(durSec = 4.4): void {
    this.startFeed('water', durSec);
  }

  /** 啃骨头：放下一根骨棒，低头小口咀嚼。 */
  public triggerChewDemo(durSec = 4.6): void {
    this.startFeed('bone', durSec);
  }

  /** 抓老鼠：老鼠身前来回窜，猫追着摆头并前爪扑击。 */
  public triggerHuntDemo(durSec = 6.0): void {
    this.startHunt('mouse', durSec);
  }

  /** 抓球：双色皮球在身前弹跳滚动，猫追着拍击；起手叫一声。 */
  public triggerBallDemo(durSec = 5.4): void {
    if (this.privacyMode) return;
    this.playMoodVoice('happy', 0.3);
    this.startHunt('ball', durSec);
  }

  private startHunt(kind: 'mouse' | 'ball', durSec: number): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.huntPropKind = kind;
    this.ensureHuntProp();
    this.huntUntil = this.elapsed + durSec;
    this.huntStartAt = this.elapsed;
    this.huntPounce = 0;
    this.nextIdleAct = this.elapsed + durSec + 3.4 + Math.random() * 3.0;
    this.wakeRendering();
  }

  /**
   * 旅游：嘴上叼着小行李箱走动。
   *
   * @param amt 0 = 不带箱；1 = 完全叼着。视口位移由外壳负责，引擎只做道具与步态。
   */
  public setTravel(amt: number): void {
    this.travelTarget = clamp(amt, 0, 1);
    if (this.travelTarget > 0.001) this.ensureTravelProp();
  }

  /** 设置自己宠物头顶的名字；空串隐藏名牌。 */
  public setOwnName(name: string): void {
    const next = (name ?? '').trim();
    if (next === this.ownName) return;
    // 访客换对手：旧名字纹理用独立 key，先释放再换，避免逐个名字累积
    if (this.quiet && this.ownName) disposeNameplateTexture(this.ownName, true);
    this.ownName = next;
    if (!next) {
      if (this.ownNameplate) this.ownNameplate.visible = false;
      return;
    }
    if (!this.ownNameplate) {
      this.ownNameplate = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
      this.ownNameplate.renderOrder = 45;
      this.scene.add(this.ownNameplate);
    }
    this.applyNameplate(this.ownNameplate, next);
  }

  /** 换名牌纹理：按文字宽度定 sprite 宽高比，高度由每帧固定像素换算决定。 */
  private applyNameplate(sprite: THREE.Sprite, name: string): void {
    // 访客实例用独立 key：换对手时旧纹理可单独释放，不与本体同名名牌冲突
    const { tex, aspect } = getNameplateTexture(name, this.quiet);
    const mat = sprite.material as THREE.SpriteMaterial;
    mat.map = tex;
    mat.needsUpdate = true;
    sprite.userData.nameAspect = aspect;
    sprite.scale.set(0.20 * aspect, 0.20, 1);
    sprite.visible = true;
  }

  /** 按当前耳型刷新名牌锚点：耳尖与头顶取高者，避免圆耳/垂耳时名牌陷进脑袋。 */
  private refreshNameplateAnchor(): void {
    this.earGeo.computeBoundingBox();
    const tip = (this.earGeo.boundingBox?.max.y ?? 0) * this.earBaseScale * 1.04 + this.earMountY;
    this.nameplateAnchorY = Math.max(0.42, tip);
  }

  /**
   * 名牌世界尺寸换算：固定 CSS 像素大小，不随宠物缩放档位变化。
   *
   * 宠物大小只放大画布像素密度，因此按相机深度反推「1px 对应多少世界单位」，
   * 名牌在世界里的尺寸随缩放档位反向补偿；省电模式拉远镜头也自动适配。
   */
  private nameplateWorldPerPx(anchor: THREE.Vector3): number {
    const dir = this.camera.getWorldDirection(this.tmpV2);
    const depth = Math.max(0.25, this.tmpV1.copy(anchor).sub(this.camera.position).dot(dir));
    const tanHalf = Math.tan((this.camera.fov * Math.PI) / 360);
    return (2 * depth * tanHalf) / Math.max(1, this.cssViewportH);
  }

  /** 把名牌放到锚点正上方：底边留固定像素间距，尺寸固定；贴窗口边缘时整体挪回画布内。 */
  private placeNameplate(sprite: THREE.Sprite, anchor: THREE.Vector3): void {
    const worldPerPx = this.nameplateWorldPerPx(anchor);
    const aspect = typeof sprite.userData.nameAspect === 'number' ? sprite.userData.nameAspect : 1;
    const heightPx = NAMEPLATE_HEIGHT_PX;
    const widthPx = heightPx * aspect;
    const height = heightPx * worldPerPx;
    sprite.scale.set(height * aspect, height, 1);
    this.camera.updateMatrixWorld();
    const up = this.tmpV3.setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    sprite.position
      .copy(anchor)
      .addScaledVector(up, (NAMEPLATE_GAP_PX + heightPx / 2) * worldPerPx);

    // 贴边/贴顶时把名牌整体挪回画布内，避免名字被窗口裁掉；尺寸仍保持固定像素
    const ndc = this.tmpV4.copy(sprite.position).project(this.camera);
    const px = ((ndc.x + 1) * 0.5) * this.cssViewportW;
    const py = ((1 - ndc.y) * 0.5) * this.cssViewportH;
    const margin = 2;
    let dx = 0;
    let dy = 0;
    if (px - widthPx / 2 < margin) dx = margin - (px - widthPx / 2);
    else if (px + widthPx / 2 > this.cssViewportW - margin) {
      dx = this.cssViewportW - margin - (px + widthPx / 2);
    }
    if (py - heightPx / 2 < margin) dy = margin - (py - heightPx / 2);
    else if (py + heightPx / 2 > this.cssViewportH - margin) {
      dy = this.cssViewportH - margin - (py + heightPx / 2);
    }
    if (dx !== 0 || dy !== 0) {
      const right = this.tmpV1.setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
      sprite.position.addScaledVector(right, dx * worldPerPx).addScaledVector(up, -dy * worldPerPx);
    }
  }

  /** 惰性构建行李箱：圆角箱体 + 提手 + 两条束带，叼在嘴前下方。 */
  private ensureTravelProp(): void {
    if (this.travelGroup) return;
    const group = new THREE.Group();
    const shellMat = new THREE.MeshBasicMaterial({ color: '#c4683f' });
    const strapMat = new THREE.MeshBasicMaterial({ color: '#5a3722' });
    const boxGeo = new THREE.BoxGeometry(0.150, 0.185, 0.075);
    const box = new THREE.Mesh(boxGeo, shellMat);
    const handleGeo = new THREE.TorusGeometry(0.030, 0.0085, 8, 14, Math.PI);
    const handle = new THREE.Mesh(handleGeo, strapMat);
    handle.position.set(0, 0.096, 0);
    const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.151, 0.022, 0.077), strapMat);
    strap1.position.set(0, 0.032, 0);
    const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.151, 0.022, 0.077), strapMat);
    strap2.position.set(0, -0.032, 0);
    // 小轮子，让行李箱在地面方向上更像一件行李
    const wheelGeo = new THREE.SphereGeometry(0.017, 10, 8);
    const wheelL = new THREE.Mesh(wheelGeo, strapMat);
    wheelL.position.set(-0.058, -0.100, 0.020);
    const wheelR = new THREE.Mesh(wheelGeo, strapMat);
    wheelR.position.set(0.058, -0.100, 0.020);
    group.add(box, handle, strap1, strap2, wheelL, wheelR);
    // 挂到头部，跟着嘴走
    group.position.set(0, -0.235, this.surfaceZ(0, -0.2) + 0.055);
    group.rotation.x = 0.18;
    group.visible = false;
    this.headMount.add(group);
    this.travelGroup = group;
  }

  /** 惰性构建抓猎道具容器；老鼠与皮球两套网格互斥显示，挂在 catRoot 上沿身前窜动。 */
  private ensureHuntProp(): void {
    if (this.huntGroup) return;
    // 容器只负责位置/缩放；具体道具作为子网格，切换道具不用重建容器
    const group = new THREE.Group();
    group.visible = false;
    this.catRoot.add(group);
    this.huntGroup = group;

    // 老鼠：灰蓝身体 + 粉耳粉尾 + 黑眼，独立于桌宠毛色
    const mouse = new THREE.Group();
    const bodyMat = new THREE.MeshBasicMaterial({ color: '#9aa3ab' });
    const pinkMat = new THREE.MeshBasicMaterial({ color: '#e8b4b8' });
    const bodyGeo = new THREE.SphereGeometry(1, 16, 12);
    bodyGeo.scale(1.55, 0.86, 0.92);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.scale.setScalar(0.055);
    const earGeo = new THREE.SphereGeometry(1, 10, 8);
    earGeo.scale(0.86, 1.0, 0.42);
    const earL = new THREE.Mesh(earGeo, pinkMat);
    earL.position.set(-0.018, 0.052, 0.008);
    earL.scale.setScalar(0.030);
    const earR = new THREE.Mesh(earGeo, pinkMat);
    earR.position.set(0.018, 0.052, 0.008);
    earR.scale.setScalar(0.030);
    const tailGeo = new THREE.CylinderGeometry(0.0045, 0.0022, 0.115, 8);
    tailGeo.rotateZ(Math.PI / 2);
    const tail = new THREE.Mesh(tailGeo, pinkMat);
    tail.position.set(-0.100, 0.012, 0.0);
    tail.rotation.y = 0.34;
    const eyeGeo = new THREE.SphereGeometry(0.006, 8, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#2a2a2a' });
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0.042, 0.012, 0.045);
    mouse.add(body, earL, earR, tail, eye);
    mouse.scale.setScalar(PROP_SCALE);
    group.add(mouse);
    this.huntMouseMesh = mouse;

    // 皮球：双色球体 + 两条白色接缝
    const ball = this.buildBallProp();
    ball.scale.setScalar(PROP_SCALE);
    group.add(ball);
    this.huntBallMesh = ball;
  }

  /**
   * 双色皮球：没有场景灯光，按顶点法线烘一层假高光，避免纯色球体看起来像一张圆片。
   * 颜色按绕 Y 轴的角度交替分块，正面能看到两种颜色。
   */
  private buildBallProp(): THREE.Group {
    const ball = new THREE.Group();
    const geo = new THREE.SphereGeometry(0.082, 24, 18);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const colorA = new THREE.Color('#e5533d');
    const colorB = new THREE.Color('#f3e7cf');
    const lightDir = new THREE.Vector3(0.32, 0.58, 0.75).normalize();
    const normal = new THREE.Vector3();
    const tint = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      normal.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
      const base = Math.sin(Math.atan2(normal.x, normal.z) * 2 + Math.PI / 2) > 0 ? colorA : colorB;
      const shade = 0.55 + 0.45 * Math.max(0, normal.dot(lightDir));
      tint.copy(base).multiplyScalar(shade);
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const sphere = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
    // 只留一道斜接缝：两道环正交时正面看着像「+」，球感反而变差
    const bandMat = new THREE.MeshBasicMaterial({ color: '#f7f1e3' });
    const bandGeo = new THREE.TorusGeometry(0.0825, 0.011, 8, 28);
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.rotation.set(Math.PI / 2, 0, 0.42);
    ball.add(sphere, band);
    return ball;
  }

  /** 菜单入口：喂食，鱼干/罐头交替；狗改用骨头代替鱼。 */
  public triggerFeedDemo(style?: 'fish' | 'can'): void {
    if (this.privacyMode) return;
    const target = style ?? this.nextFeedStyle();
    this.resetStageProps();
    this.feedStageActive = true;
    this.startFeed(target, target === 'can' ? 5.0 : 4.5);
  }

  /** 取下一种喂食风格：鱼干 ↔ 罐头。 */
  private nextFeedStyle(): 'fish' | 'can' {
    this.lastFeedStyle = this.lastFeedStyle === 'fish' ? 'can' : 'fish';
    return this.lastFeedStyle;
  }

  /** 低功耗开关：粒子与附加道具降级，不影响主动作。 */
  public setLowFx(on: boolean): void {
    this.lowFx = on;
    this.wakeRendering();
  }

  /** 清掉上一场演出，避免连续点击叠加。 */
  private resetStageProps(): void {
    this.feedItem = 'none';
    this.feedUntil = -100;
    this.feedAmt = 0;
    this.feedLickAmt = 0;
    this.feedItemAmt = 0;
    this.feedStageActive = false;
    if (this.feedGroup) this.feedGroup.visible = false;
    this.huntUntil = -100;
    this.huntAmt = 0;
    this.huntPounce = 0;
    if (this.huntGroup) this.huntGroup.visible = false;
    this.camPush = 0;
    this.camLift = 0;
    this.camShake = 0;
    if (this.feedPurrActive) {
      this.sfx(() => catAudio.setPurrIntensity(0));
      this.feedPurrActive = false;
    }
    this.resetBathStage();
  }

  private startFeed(item: 'fish' | 'water' | 'bone' | 'can', durSec: number): void {
    if (this.privacyMode) return;
    // 狗不吃鱼：所有走鱼道具的喂食（菜单/吃鱼动作）统一换成骨头
    if (this.species === 'dog' && item === 'fish') item = 'bone';
    // 开吃先叫一声：猫轻喵、狗短吠；录音缺失时狗回落合成吠叫
    this.playMoodVoice('happy', 0.25);
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.feedItem = item;
    this.ensureFeedProp(item);
    // 三套道具互斥：同一时刻只显示当前 item 对应的网格
    if (this.feedFishMesh) this.feedFishMesh.visible = item === 'fish';
    if (this.feedBowlMesh) this.feedBowlMesh.visible = item === 'water';
    if (this.feedBoneMesh) this.feedBoneMesh.visible = item === 'bone';
    if (this.feedPlateMesh) this.feedPlateMesh.visible = item === 'fish';
    if (this.feedFishMesh) this.feedFishMesh.position.y = FISH_REST_Y;
    if (this.feedCanMesh) this.feedCanMesh.visible = item === 'can';
    if (this.feedCanLid) {
      this.feedCanLid.visible = true;
      this.feedCanLid.position.y = this.feedCanLidBaseY;
      this.feedCanLid.rotation.y = 0;
      (this.feedCanLid.material as THREE.MeshBasicMaterial).opacity = 1;
    }
    this.feedSparkleAt = 0;
    this.feedSparkleCount = 0;
    this.feedLidSound = false;
    this.feedChewAmt = 0;
    this.feedFinishedFx = false;
    if (this.feedStageActive && this.species !== 'dog') {
      this.sfx(() => catAudio.setPurrIntensity(0.5, 'normal'));
      this.feedPurrActive = true;
    }
    this.feedUntil = this.elapsed + durSec;
    this.feedPhase = this.elapsed;
    this.nextIdleAct = this.elapsed + durSec + 3.6 + Math.random() * 3.0;
    this.wakeRendering();
  }

  /** 喂食收尾：释放呼噜、舔爪/摇尾、嘴边 sparkle。 */
  private onFeedFinished(): void {
    if (this.feedPurrActive) {
      this.sfx(() => catAudio.setPurrIntensity(0));
      this.feedPurrActive = false;
    }
    // 只有右键菜单的喂食才播放收尾氛围；待机吃/喝/啃保持原样
    if (!this.feedStageActive) return;
    if (this.species === 'dog') {
      this.sfx(() => catAudio.playSoftLand(0.45, this.species));
      this.triggerWagDemo(1.2);
    } else {
      this.triggerGroomDemo();
    }
    if (this.lowFx) return;

    // 狗吃罐头抬头带出的碎屑
    if (this.feedItem === 'can' && this.species === 'dog') {
      this.catRoot.updateMatrixWorld(false);
      for (let i = 0; i < 2; i++) {
        const pos = new THREE.Vector3(0.16 - i * 0.12, 0.18 * PROP_SCALE, FEED_PROP_Z - 0.10).applyMatrix4(this.catRoot.matrixWorld);
        this.spawnFx('dust', pos, new THREE.Vector3(i === 0 ? 0.06 : -0.06, 0.12, 0), 0.18, 0.8);
      }
    }

    this.headMount.updateMatrixWorld(false);
    for (let i = 0; i < 2; i++) {
      const pos = new THREE.Vector3(0.06 + i * 0.02, 0.02, 0.24).applyMatrix4(this.headMount.matrixWorld);
      this.spawnFx('sparkle', pos, new THREE.Vector3(0.04, 0.18, 0.02), 0.16, 0.7);
    }
  }

  /** 罐头开盖：盖子按绝对基准抬起、旋转、淡出；开盖音效只放一次。 */
  private updateCanLid(u: number): void {
    const lid = this.feedCanLid;
    if (!lid) return;

    const open = smoothstep(0.12, 0.20, u);
    if (open > 0.01 && !this.feedLidSound) {
      this.feedLidSound = true;
      // 罐头开盖：播 {species}-can-pop 录音，失败回落到 boop 喷嚏合成体。
      // 与猫脸 boop（cat-boop-sneeze）共用合成体的旧行为在此拆开。
      const popName = sfxName(this.species, 'can-pop');
      if (popName) {
        this.sfx(() => catAudio.playVoice(popName, {
          gain: 0.5,
          onFallback: () => catAudio.playBoopSneezeSynth(0.5),
        }));
      } else {
        this.sfx(() => catAudio.playBoopSneezeSynth(0.5));
      }
    }
    lid.visible = open < 1;
    lid.position.y = this.feedCanLidBaseY + 0.25 * open;
    lid.rotation.y = Math.PI * open;
    (lid.material as THREE.MeshBasicMaterial).opacity = 1 - open;
  }

  /** 罐头香味：每 0.7s 从罐口升一颗 sparkle，最多 3 颗。 */
  private spawnCanSparkle(t: number, u: number): void {
    if (this.lowFx || this.feedSparkleCount >= 3) return;
    if (u <= 0.22 || u >= 0.82) return;
    if (this.feedSparkleAt === 0) this.feedSparkleAt = t;
    if (t < this.feedSparkleAt) return;

    this.feedSparkleAt = t + 0.7;
    this.feedSparkleCount++;
    this.catRoot.updateMatrixWorld(false);
    const pos = new THREE.Vector3(0.02, 0.16 * PROP_SCALE, FEED_PROP_Z).applyMatrix4(this.catRoot.matrixWorld);
    this.spawnFx('sparkle', pos, new THREE.Vector3(0, 0.25, 0), 0.14, 1.2);
  }

  /** 惰性构建进食道具；鱼是扁平梭形体 + 尾鳍，水碗是环壁 + 碗底 + 水面，骨头是两端膨大的骨棒。 */
  private ensureFeedProp(item: 'fish' | 'water' | 'bone' | 'can'): void {
    if (!this.feedGroup) {
      this.feedGroup = new THREE.Group();
      this.feedGroup.visible = false;
      this.catRoot.add(this.feedGroup);
    }
    if (item === 'fish' && !this.feedFishMesh) {
      const g = new THREE.SphereGeometry(1, 18, 12);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        // 前后拉长成梭形，上下压扁，让侧影像一条鱼
        pos.setXYZ(i, x * 2.05, y * 0.62, z * (x > 0 ? 0.72 : 0.52));
      }
      g.computeVertexNormals();
      const body = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#c9cdd2' }));
      body.scale.setScalar(0.115);
      // 尾鳍：一片扁平三角，接在尾端；尖端朝鱼身、宽端朝后，避免大块三角形
      const finGeo = new THREE.ConeGeometry(1, 1, 3);
      finGeo.scale(0.045, 0.10, 0.016);
      const fin = new THREE.Mesh(finGeo, new THREE.MeshBasicMaterial({ color: '#bfc5cb' }));
      fin.position.set(-0.28, 0, 0);
      fin.rotation.z = -Math.PI / 2;
      // 鱼眼：让鱼头有辨识方向
      const fishEye = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 6),
        new THREE.MeshBasicMaterial({ color: '#4a4f55' }),
      );
      fishEye.position.set(0.90, 0.22, 0.58);
      body.add(fishEye);
      const fish = new THREE.Mesh();
      fish.add(body as unknown as THREE.Mesh);
      fish.add(fin);
      fish.position.set(0.02, FISH_REST_Y, FEED_PROP_Z);
      fish.scale.setScalar(PROP_SCALE);
      fish.rotation.y = 0.22;
      this.feedFishMesh = fish;
      this.feedGroup.add(fish);
    }
    if (item === 'fish' && !this.feedPlateMesh) {
      // 碟子与鱼同套：托在鱼下方，随 feedItem 一起显隐
      const plate = createPlate(
        new THREE.MeshBasicMaterial({ color: '#f4efe4' }),
        new THREE.MeshBasicMaterial({ color: '#c9d6d3' }),
      );
      plate.position.set(0.02, 0, FEED_PROP_Z);
      plate.scale.setScalar(PROP_SCALE);
      this.feedPlateMesh = plate;
      this.feedGroup.add(plate);
    }
    if (item === 'can' && !this.feedCanMesh) {
      const { group, lid } = createCan(new THREE.MeshBasicMaterial({ color: '#b9bcc2' }));
      group.position.set(0.02, 0, FEED_PROP_Z);
      group.scale.setScalar(PROP_SCALE);
      this.feedCanMesh = group;
      this.feedCanLid = lid;
      this.feedGroup.add(group);
    }
    if (item === 'water' && !this.feedBowlMesh) {
      const bowl = new THREE.Group();
      const wallGeo = new THREE.CylinderGeometry(0.150, 0.116, 0.085, 22, 1, true);
      const wallMat = new THREE.MeshBasicMaterial({ color: '#dce6e0', side: THREE.DoubleSide });
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.y = 0.0425;
      const bottomGeo = new THREE.CircleGeometry(0.116, 22);
      bottomGeo.rotateX(-Math.PI / 2);
      const bottom = new THREE.Mesh(bottomGeo, wallMat);
      // 水面：略带高光的圆盘，略微内缩避免与碗壁 Z-fighting
      const waterGeo = new THREE.CircleGeometry(0.132, 22);
      waterGeo.rotateX(-Math.PI / 2);
      const waterMat = new THREE.MeshBasicMaterial({ color: '#8fd0e8', transparent: true, opacity: 0.86 });
      const waterMesh = new THREE.Mesh(waterGeo, waterMat);
      waterMesh.position.y = 0.068;
      bowl.add(wall, bottom, waterMesh);
      bowl.position.set(0.02, 0.006, FEED_PROP_Z);
      bowl.scale.setScalar(PROP_SCALE);
      this.feedBowlMesh = bowl;
      this.feedGroup.add(bowl);
    }
    if (item === 'bone' && !this.feedBoneMesh) {
      const bone = new THREE.Group();
      const boneMat = new THREE.MeshBasicMaterial({ color: '#efe6d0' });
      const knobMat = new THREE.MeshBasicMaterial({ color: '#ddd2b8' });
      const shaftGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.205, 12);
      shaftGeo.rotateZ(Math.PI / 2);
      const shaft = new THREE.Mesh(shaftGeo, boneMat);
      bone.add(shaft);
      // 两端各两个小球：侧视呈「8」字，读得出骨棒
      const knobGeo = new THREE.SphereGeometry(0.040, 12, 10);
      for (const sx of [-1, 1]) {
        for (const oy of [-1, 1]) {
          const knob = new THREE.Mesh(knobGeo, knobMat);
          knob.position.set(sx * 0.102, oy * 0.026, 0);
          bone.add(knob);
        }
      }
      // 放身前而不是脚边：坐姿前爪的 z 已到 0.5 左右，贴着放会被爪子挡住大半
      bone.position.set(0.02, 0.075 * PROP_SCALE, FEED_BONE_Z);
      bone.scale.setScalar(PROP_SCALE);
      bone.rotation.y = 0.22;
      bone.rotation.z = 0.10;
      this.feedBoneMesh = bone;
      this.feedGroup.add(bone);
    }
  }

  /**
   * 步态（走/跑）。
   *
   * @param amt   0 = 站定；1 = 正常步幅。
   * @param speed 相位推进速度（周/秒）；走动约 1.6，奔跑约 3.2。
   *
   * 只驱动引擎内部姿态（四爪交替 + 身体起伏 + 尾巴摆动），不含视口位移——
   * 视口位移由外壳移动 canvas 容器完成。
   */
  public setGait(amt: number, speed = 1.6): void {
    this.gait.amt = clamp(amt, 0, 1);
    this.gait.speed = clamp(speed, 0, 6);
    // 迈步即清醒：睡眠与步态互斥。任何步态入口（漫游/旅游/入场/逃跑）只要还在
    // 睡眠态就先唤醒，杜绝「闭眼耷拉头 + 四腿走 + 打鼾」的睡姿滑行。猫狗共用。
    if (this.gait.amt > 0.02 && this.asleep) this.wake('gentle');
    // 停下脚步就转回正面，朝向由平滑通道自然过渡，不硬切
    if (this.gait.amt <= 0.001) this.roamFacingTarget = 0;
  }

  /**
   * 接管待机节奏。
   *
   * @param on false = 引擎不再自己打盹/打呵欠/随机挑小动作/自动入睡，
   *           待机时间轴交给行为层；显式 `trigger*Demo` 不受影响。
   */
  public setIdlePacingEnabled(on: boolean): void {
    this.idlePacingEnabled = Boolean(on);
    if (on) return;
    // 关掉时清掉正在播的自动小动作，并退出引擎自发的睡眠（睡眠改由行为层决定）
    this.idleAct = null;
    this.asleep = false;
    this.dozeDoneThisIdle = false;
    this.yawnDoneThisIdle = false;
  }

  /**
   * 横向行走朝向。
   *
   * @param dir -1 = 朝左，0 = 正对屏幕，1 = 朝右。引擎把平滑后的偏航叠加到
   *            `catRoot.rotation.y`（YXZ 下偏航最后作用），头与身子一起转向行进方向。
   */
  public setRoamFacing(dir: number): void {
    this.roamFacingTarget = clamp(dir, -1, 1);
  }

  /**
   * 退场调头：让宠物背对镜头走开，而不是正脸后退。
   *
   * @param amt 0 = 保持原朝向，1 = 整转 180°。外壳在退场开始时置 1，
   *            引擎按同一缓动通道平滑过渡，避免硬切。
   */
  public setExitTurn(amt: number): void {
    this.exitTurnTarget = clamp(amt, 0, 1);
  }

  /** 仰躺：0 = 坐姿，1 = 完全仰躺（露肚；躯干偏航 180° 并后仰）。 */
  public setProne(amt: number): void {
    this.proneAmt = clamp(amt, 0, 1);
  }

  /**
   * 吻部（狗）。
   *
   * @param amt 0 = 隐藏；1 = 完全伸出。几何首次调用时构建，猫不调用则不产生开销。
   */
  public setMuzzle(amt: number): void {
    this.muzzleAmt = clamp(amt, 0, 1);
    if (this.muzzleAmt > 0.001) this.ensureMuzzleMesh();
    if (this.muzzleMesh) this.muzzleMesh.visible = this.muzzleAmt > 0.001;
  }

  /** 惰性构建吻部几何：挂在 headMount 上，跟随头部姿态。 */
  private ensureMuzzleMesh(): void {
    if (this.muzzleMesh) return;
    // 狗：一个从脸面伸出的短吻椭球，前端正好托住前移后的鼻子/嘴/舌
    const snout = this.faceSnoutZ;
    const rx = 0.142;
    const ry = 0.118;
    const rz = 0.160;
    const cy = -0.082;
    const geo = new THREE.SphereGeometry(1, 20, 14);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // 后半压扁并埋进脸里，避免在腮边鼓出一个球
      const z = pos.getZ(i);
      if (z < 0) pos.setZ(i, z * 0.55);
    }
    geo.computeVertexNormals();
    const mat = this.furSystem.createMaterial('PAW');
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 10;
    mesh.position.set(0, cy, this.surfaceZ(0, cy) + 0.024 + snout - rz);
    mesh.scale.set(rx, ry, rz);
    this.muzzleMesh = mesh;
    this.headMount.add(mesh);
  }

  /**
   * 切换物种。
   *
   * 狗不重做整条 Lathe 曲线，而是把躯干下半段收成藏在独立立体躯干里的「颈部残段」，
   * 再由 {@link ensureDogBody} 构建立体胸腔/腹部/颈/尾。头脸仍复用同一套 Lathe 与
   * 面部贴片，因此换物种不会破坏眼睛/鼻子/胡须的贴合（`surfaceZ` 只依赖上半段半径）。
   */
  public setSpecies(species: 'cat' | 'dog'): void {
    // 同步到音频层：物理 / 拟声音效按物种取各自录音（猫默认一致，狗在此切换）。
    // 放在早退判断之前，保证初始化时一定下发一次。
    // 访客实例不切全局音色，避免影响本体的呼噜合成
    if (!this.quiet) catAudio.setSpecies(species);
    if (this.species === species) return;
    this.species = species;
    // 犬面罩/眉点由着色器按物种切换；切回猫必须归零，否则猫脸上会留两块白斑
    this.furSystem.uniforms.uDogMask.value = species === 'dog' ? 1 : 0;
    this.furSystem.uniforms.uDogBrow.value = species === 'dog' ? this.dogTraits.browMask : 0;
    // 换物种时清掉犬类持续通道，避免切回狗时带着上一次的坐姿/动作
    this.dogSitTarget = 0;
    this.dogSitAmt = 0;
    this.dogBarkUntil = -100;
    this.dogWagUntil = -100;
    this.dogSniffUntil = -100;
    this.dogBellyUpTarget = 0;
    this.dogBellyUpAmt = 0;
    this.dogBellyUpUntil = -100;
    this.dogRollStart = -100;
    this.dogShakeStart = -100;
    this.dogHeadYaw = 0;
    this.dogHeadRoll = 0;
    this.dogHeadOffX = 0;
    this.dogHeadOffY = 0;
    this.dogHeadOffZ = 0;
    if (!this.dogBodyGroup) this.buildDogBody();
    if (this.dogBodyGroup) this.dogBodyGroup.visible = species === 'dog';
    // 命中网格随物种切换：不可见的狗躯干不能参与射线判定，否则会挡住猫的点击
    const dogHits = this.dogHitMeshes;
    for (const mesh of dogHits) {
      const at = this.petMeshes.indexOf(mesh);
      if (species === 'dog') {
        if (at < 0) this.petMeshes.push(mesh);
      } else if (at >= 0) {
        this.petMeshes.splice(at, 1);
      }
    }
    // 物种决定下半段侧影，必须让 contour 缓存失效后重建
    this.lastContourKey = '';
    if (this.currentSkin) this.applyContourGeometry(this.currentSkin);
    this.wakeRendering();
  }

  /** 眼睛是否跟随鼠标；关闭时视线平滑回正。 */
  public setEyesFollowCursor(on: boolean): void {
    this.eyesFollowCursor = Boolean(on);
    if (!this.eyesFollowCursor) {
      this.cursorNdc.set(0, 0);
      this.cursorActiveAt = -100;
    }
    this.wakeRendering();
  }

  /** 省电档标记；与贴边同时成立时贴边态完全静止（不跟瞳孔、不抖耳、不呼吸眨眼）。 */
  public setPowerSave(on: boolean): void {
    this.powerSave = Boolean(on);
    this.wakeRendering();
  }

  /** 贴边态偶发耳抖的间隔区间（秒），由外壳按「反应强度」下发。 */
  public setEdgeFlickGap(minSec: number, maxSec: number): void {
    const lo = Math.max(0.5, Number(minSec) || 40);
    const hi = Math.max(lo, Number(maxSec) || 90);
    this.edgeFlickGapMin = lo;
    this.edgeFlickGapMax = hi;
    this.edgeFlickAt = this.elapsed + lo + Math.random() * (hi - lo);
    this.wakeRendering();
  }

  /** 是否显示落地接触阴影。 */
  public setShadowEnabled(on: boolean): void {
    this.shadowEnabled = Boolean(on);
    this.catShadow.visible = this.shadowEnabled && this.chromaKeyBg === null && this.peekAmt < 0.35;
    this.wakeRendering();
  }

  /**
   * 狗躯干：水平犬身 + 蓬松颈/胸毛 + 四条真腿 + 尾。
   *
   * 复用 `furShader3d` 已内置的 `QUADRUPED` 通道（按 `quadPart` 混合腿/爪/尾的毛色），
   * 因此和猫共用同一套调色板与图案 uniforms；几何本身是沿 Z 轴的水平椭球组合 + 四足，
   * 不再是猫的旋转梨形。
   *
   * 头部仍由 Lathe 上半段提供（`headMount` 固定在 `HEAD_CY`），所以犬身必须停在
   * y≤1.36 且胸前 z≤0.44，避免挡住嘴/鼻贴片。
   */
  /**
   * 猫的四足站姿躯干。
   *
   * 坐姿的整条 Lathe 侧影是「梨形」，前倾再多也变不出四脚站立；这里复刻犬身的做法：
   * 另建一条沿 Z 轴的水平躯干 + 四条真腿 + 长尾，行走时接管外观，同时让 Lathe 的
   * y<1.32 段收细（见 `furShader3d` 的 `uCatStance`），只留头脸继续由 Lathe 提供。
   *
   * 与犬身的差别全部是猫的比例：躯干更短更圆、腿更短、尾更长且上翘。
   */
  /**
   * 沿 Catmull-Rom 曲线生成连续变径尾管。
   * 旧实现用一串球拼尾巴，侧面看会出现串珠/竹节阴影；TubeGeometry 再按曲线半径收放顶点，
   * 既能保持尾根粗、尾尖细，也不会有球体接缝。
   */
  private makeTaperedTailGeometry(
    curve: THREE.CatmullRomCurve3,
    radii: number[],
    tubularSegments = 30,
    radialSegments = 12,
  ): THREE.BufferGeometry {
    const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const tubeUv = geo.attributes.uv as THREE.BufferAttribute;
    const center = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const u = clamp(tubeUv.getX(i), 0, 1);
      const f = u * (radii.length - 1);
      const idx = Math.min(radii.length - 2, Math.floor(f));
      const radius = mix(radii[idx], radii[idx + 1], f - idx);
      curve.getPointAt(u, center);
      pos.setXYZ(
        i,
        center.x + (pos.getX(i) - center.x) * radius,
        center.y + (pos.getY(i) - center.y) * radius,
        center.z + (pos.getZ(i) - center.z) * radius,
      );
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    // TubeGeometry 两端是开口；尾巴根/尖补球冠，避免侧面看到空心切口。
    const startCenter = curve.getPointAt(0);
    const endCenter = curve.getPointAt(1);
    const startCap = new THREE.SphereGeometry(1, 14, 10);
    const endCap = new THREE.SphereGeometry(1, 14, 10);
    const startMatrix = new THREE.Matrix4().compose(
      startCenter,
      new THREE.Quaternion(),
      new THREE.Vector3(radii[0], radii[0], radii[0]),
    );
    const endMatrix = new THREE.Matrix4().compose(
      endCenter,
      new THREE.Quaternion(),
      new THREE.Vector3(radii[radii.length - 1], radii[radii.length - 1], radii[radii.length - 1]),
    );
    const merged = mergeStaticGeometries([
      { geo },
      { geo: startCap, matrix: startMatrix },
      { geo: endCap, matrix: endMatrix },
    ]);

    // mergeStaticGeometries 只保留 position/normal；尾巴着色需要 UV 里的沿长度参数。
    const tubeCount = geo.attributes.position.count;
    const startCount = startCap.attributes.position.count;
    const uvArray = new Float32Array(merged.attributes.position.count * 2);
    uvArray.set(tubeUv.array as Float32Array, 0);
    for (let i = 0; i < startCount; i++) uvArray[(tubeCount + i) * 2] = 0;
    for (let i = 0; i < endCap.attributes.position.count; i++) {
      uvArray[(tubeCount + startCount + i) * 2] = 1;
    }
    merged.setAttribute('uv', new THREE.BufferAttribute(uvArray, 2));
    return merged;
  }

  private buildCatQuadBody(): void {
    // 躯干拉长、背线拉直：短圆「面包身」会显得没身子；腰腹包络抬平，头前移后才像真猫。
    const L = 0.92 * (4 / 3); // 躯干前后半长：走/跑时在 0.92 基础上再加长 1/3
    const H = 0.96; // 躯干粗细基准
    const group = new THREE.Group();
    group.name = 'catQuadBody';
    const mat = this.furSystem.createMaterial('QUADRUPED');

    const addPart = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      pos: [number, number, number],
      quad: number[] = [0, 0, 0, 0],
      scale?: [number, number, number],
    ): THREE.Mesh => {
      const count = geo.attributes.position.count;
      geo.setAttribute('rest', geo.attributes.position.clone());
      const along = new Float32Array(count);
      const quadPart = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        along[i] = 0;
        quadPart[i * 4] = quad[0] ?? 0;
        quadPart[i * 4 + 1] = quad[1] ?? 0;
        quadPart[i * 4 + 2] = quad[2] ?? 0;
        quadPart[i * 4 + 3] = quad[3] ?? 0;
      }
      geo.setAttribute('along', new THREE.BufferAttribute(along, 1));
      geo.setAttribute('quadPart', new THREE.BufferAttribute(quadPart, 4));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      mesh.frustumCulled = false;
      parent.add(mesh);
      this.catQuadHits.push(mesh);
      return mesh;
    };

    // 1) 躯干：球体做包络变形，得到一条两端收圆、背线平直的猫身
    // 弹性拉长只作用在这条躯干上（mesh.scale.z），腿/颈/尾只做枢轴 z 跟随
    const torsoGeo = new THREE.SphereGeometry(1, 40, 26);
    {
      const pos = torsoGeo.attributes.position;
      const frontZ = 0.52 * L;
      const backZ = 1.00 * L;
      for (let i = 0; i < pos.count; i++) {
        const nx = pos.getX(i);
        const ny = pos.getY(i);
        const nz = pos.getZ(i);
        // u: 0 = 臀端，1 = 胸前
        const u = (nz + 1) * 0.5;
        const chest = Math.exp(-(((u - 0.78) / 0.30) ** 2));
        const hip = Math.exp(-(((u - 0.16) / 0.28) ** 2));
        // 腰腹抬平（中段不塌），整体略收薄：腿的比例才显长，腹下留出离地间隙
        const waist = 0.88;
        const prof = Math.max(waist, 0.78 + 0.22 * Math.max(chest, hip * 0.98));
        const cz = nz < 0 ? nz * backZ : nz * frontZ;
        pos.setX(i, nx * prof * 0.52 * H);
        pos.setY(i, ny * prof * 0.41 * H + 0.98 * H);
        pos.setZ(i, cz);
      }
      pos.needsUpdate = true;
      torsoGeo.computeVertexNormals();
    }
    addPart(group, torsoGeo, [0, 0, 0]);

    // 2) 颈：收窄成「脖子」，接住前移抬高的 Lathe 头。比头与躯干都窄，
    // 头→颈→躯干才有收窄；头已抬到背线之上，颈球填在头底与肩之间的缝里。
    const neck = new THREE.SphereGeometry(1, 20, 14);
    this.catNeckMesh = addPart(group, neck, [0, 1.34, 0.40], [0, 0, 0, 1], [0.18, 0.28, 0.30]);

    // 3) 四条腿：枢轴在肩/胯，绕 X 摆动。前腿前移到肩下、后腿靠近臀端，
    // 四条腿的横向间距拉开，侧视才看得见腹下空隙与更长的腿。
    const legR = 0.15;
    const addLeg = (side: -1 | 1, front: boolean) => {
      const baseY = 0.90 * H;
      const pivot = new THREE.Group();
      const baseZ = front ? 0.30 : -0.82 * L;
      pivot.position.set(side * (front ? 0.235 : 0.255), baseY, baseZ);
      group.add(pivot);
      // 爪底始终压在地面 y≈0：大腿长 = 肩高 - 爪心高度 - 爪半高
      const thighLen = baseY - 0.07;
      const limb = new THREE.CylinderGeometry(legR * 1.10, legR * 0.70, thighLen, 12);
      limb.translate(0, -thighLen / 2, 0);
      addPart(pivot, limb, [0, 0, 0], [1, 0, 0, 0]);
      // 大腿根部加一颗球，接住躯干曲面，避免柱体与躯干之间出现横切面
      const thigh = new THREE.SphereGeometry(1, 14, 10);
      addPart(pivot, thigh, [0, -0.05, 0.01], [1, 0, 0, 0], [legR * 1.05, 0.16, legR * 1.10]);
      const pawGeo = new THREE.SphereGeometry(1, 14, 10);
      const paw = addPart(pivot, pawGeo, [0, -thighLen + 0.031, 0.03], [0, 1, 0, 0], [
        legR * 1.08,
        0.10,
        legR * 1.18,
      ]);
      this.catQuadLegs.push({ pivot, paw, side, front, baseY, thighLen });
    };
    for (const side of [-1, 1] as const) {
      addLeg(side, true);
      addLeg(side, false);
    }

    // 4) 尾巴：从臀端向后伸出并缓慢上扫，末端微翘（走/跑时尾巴离地）
    const tailPivot = new THREE.Group();
    const tailBaseZ = -0.98 * L;
    tailPivot.position.set(0, 0.90 * H, tailBaseZ);
    group.add(tailPivot);
    const tailPts: Array<[number, number, number, number]> = [
      [0, 0.01, -0.02, 0.093],
      [0, 0.05, -0.19, 0.088],
      [0, 0.10, -0.36, 0.081],
      [0, 0.17, -0.51, 0.073],
      [0, 0.28, -0.61, 0.063],
      [0, 0.42, -0.63, 0.052],
    ];
    const curve = new THREE.CatmullRomCurve3(tailPts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const radii = tailPts.map((q) => q[3]);
    const tailGeo = this.makeTaperedTailGeometry(curve, radii, 30, 12);
    const tailMesh = addPart(tailPivot, tailGeo, [0, 0, 0], [0, 0, 1, 0]);
    const tailUv = tailGeo.attributes.uv as THREE.BufferAttribute;
    const tailQuad = tailGeo.attributes.quadPart as THREE.BufferAttribute;
    const tailAlong = tailGeo.attributes.along as THREE.BufferAttribute;
    for (let vi = 0; vi < tailGeo.attributes.position.count; vi++) {
      const u = clamp(tailUv.getX(vi), 0, 1);
      tailQuad.setW(vi, u);
      tailAlong.setX(vi, u);
    }
    tailQuad.needsUpdate = true;
    tailAlong.needsUpdate = true;
    tailMesh.renderOrder = 1;
    this.catQuadTailPivot = tailPivot;

    group.visible = false;
    this.catRoot.add(group);
    this.catQuadGroup = group;
  }

  private buildDogBody(): void {
    const t = this.dogTraits;
    const L = t.bodyLength;
    const H = t.bodyHeight;
    const group = new THREE.Group();
    group.name = 'dogBody';
    const mat = this.furSystem.createMaterial('QUADRUPED');

    const addPart = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      pos: [number, number, number],
      quad: number[] = [0, 0, 0, 0],
      scale?: [number, number, number],
    ): THREE.Mesh => {
      const count = geo.attributes.position.count;
      geo.setAttribute('rest', geo.attributes.position.clone());
      const along = new Float32Array(count);
      const quadPart = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        along[i] = 0;
        quadPart[i * 4] = quad[0] ?? 0;
        quadPart[i * 4 + 1] = quad[1] ?? 0;
        quadPart[i * 4 + 2] = quad[2] ?? 0;
        quadPart[i * 4 + 3] = quad[3] ?? 0;
      }
      geo.setAttribute('along', new THREE.BufferAttribute(along, 1));
      geo.setAttribute('quadPart', new THREE.BufferAttribute(quadPart, 4));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      mesh.frustumCulled = false;
      parent.add(mesh);
      this.dogHitMeshes.push(mesh);
      return mesh;
    };

    // 1) 躯干：一条沿 Z 轴的平滑犬身
    // 用单个球体做「包络变形」而不是拼几个球：拼球会在接缝处留下台阶，
    // 侧影看着像一串珠子。球体本身两端自然收圆，再把半径按胸/腰/臀的
    // 目标轮廓乘一个包络函数，就能得到一条连续的犬身。
    const torsoGeo = new THREE.SphereGeometry(1, 44, 28);
    {
      const pos = torsoGeo.attributes.position;
      const frontZ = 0.50 * L;
      const backZ = 1.02 * L;
      for (let i = 0; i < pos.count; i++) {
        const nx = pos.getX(i);
        const ny = pos.getY(i);
        const nz = pos.getZ(i);
        // t: 0 = 臀尾端，1 = 胸前
        const t = (nz + 1) * 0.5;
        const chestBulge = Math.exp(-(((t - 0.80) / 0.30) ** 2));
        const hipBulge = Math.exp(-(((t - 0.14) / 0.26) ** 2));
        const waist = 0.84;
        const prof = Math.max(waist, 0.78 + 0.22 * Math.max(chestBulge, hipBulge * 0.92));
        const cz = nz < 0 ? nz * backZ : nz * frontZ;
        pos.setX(i, nx * prof * 0.45 * H);
        pos.setY(i, ny * prof * 0.37 * H + 0.97 * H);
        pos.setZ(i, cz);
      }
      pos.needsUpdate = true;
      torsoGeo.computeVertexNormals();
    }
    addPart(group, torsoGeo, [0, 0, 0]);

    // 2) 颈：接住 Lathe 头部。头已按 DOG_HEAD_FWD 前移并抬到背线之上，
    // 颈收窄、前伸成「脖子」，填在头底与肩之间的缝里；比头与躯干都窄才有收窄。
    const neck = new THREE.SphereGeometry(1, 22, 16);
    // quadPart.x=1 让颈网格退出躯干胸毛/条纹权重；颈是动态连接体，不能套用躯干局部坐标的围兜。
    this.dogNeckMesh = addPart(group, neck, [0, 1.40, 0.36], [1, 0, 0, 0], [0.16, 0.24, 0.36]);
    // 胸前蓬松毛领：参考图幼犬胸颈连接处更厚，用一个埋入躯干的扁球补足轮廓，避免细颈像圆柱。
    const chest = new THREE.SphereGeometry(1, 24, 18);
    addPart(group, chest, [0, 0.98, 0.33], [1, 0, 0, 0], [0.25, 0.27, 0.22]);

    // 3) 颈/胸蓬毛的「毛领」不再用椭球拼接：
    // 扁椭球埋在躯干里只会从胸前的浅色围兜中间顶出一小块毛色（像一枚扣子），
    // 蓬松感交给躯干包络本身 + 着色器的胸前围兜，轮廓保持连续。

    // 5) 四条腿：枢轴在肩/胯，绕 X 摆动；paw 跟在腿末端
    const legR = 0.155 / Math.sqrt(t.legLength);
    const addLeg = (side: -1 | 1, front: boolean) => {
      const baseY = 0.95 * H;
      const pivot = new THREE.Group();
      // 前后腿都落在躯干最粗处下方（胸/臀的包络中心），腿根才不会悬在收窄的腰上
      pivot.position.set(side * (front ? 0.225 : 0.245), baseY, front ? 0.27 : -0.72 * L);
      group.add(pivot);
      // 腿长由品种倍率决定；躯干在 applyDogPose 里按同一倍率下沉，保证爪子始终落地
      const thighLen = baseY * 0.97 * t.legLength;
      const limb = new THREE.CylinderGeometry(legR * 1.18, legR * 0.70, thighLen, 12);
      limb.translate(0, -thighLen / 2, 0);
      const shinMesh = addPart(pivot, limb, [0, 0, 0], [1, 0, 0, 0]);
      // 大腿上段加粗，做出犬类后腿的肌肉感（贴着躯干，不露出球形关节）
      const thigh = new THREE.SphereGeometry(1, 16, 12);
      addPart(pivot, thigh, [0, -0.06, 0.01], [1, 0, 0, 0], [legR * 1.16, 0.18, legR * 1.22]);
      // 爪：略微前伸的圆球，比腿粗一圈；太扁会像拖鞋
      const pawGeo = new THREE.SphereGeometry(1, 16, 12);
      const pawMesh = addPart(pivot, pawGeo, [0, -thighLen + 0.055, 0.052], [0, 1, 0, 0], [
        legR * 1.46,
        0.172,
        legR * 1.70,
      ]);
      this.dogLegs.push({ pivot, shin: shinMesh, paw: pawMesh, side, front, baseY });
    };
    for (const side of [-1, 1] as const) {
      addLeg(side, true);
      addLeg(side, false);
    }

    // 6) 尾巴：绕枢轴摆动；上卷（博美/田园犬）或羽状下垂（金毛/德牧/二哈）
    const tailPivot = new THREE.Group();
    const tailZ = -1.0 * L;
    tailPivot.position.set(0, 1.0 * H, tailZ);
    group.add(tailPivot);
    const curlPts: Array<[number, number, number, number]> = [
      [0, 0.02, -0.02, 0.092],
      [0, 0.13, -0.12, 0.108],
      [0, 0.28, -0.18, 0.120],
      [0, 0.43, -0.16, 0.112],
      [0, 0.53, -0.06, 0.094],
      [0, 0.55, 0.06, 0.072],
      [0, 0.50, 0.14, 0.055],
    ];
    const plumePts: Array<[number, number, number, number]> = [
      [0, 0.00, -0.02, 0.100],
      [0, -0.01, -0.16, 0.112],
      [0, -0.03, -0.32, 0.108],
      [0, 0.00, -0.48, 0.096],
      [0, 0.06, -0.62, 0.080],
      [0, 0.14, -0.70, 0.060],
      [0, 0.20, -0.68, 0.043],
    ];
    // 长度按品种倍率缩放；半径不变，做到「变长不变粗」
    const tailLen = t.tailLength > 0 ? t.tailLength : DOG_TAIL_LENGTH;
    const pts = (t.tailStyle === 'curl' ? curlPts : plumePts).map(
      ([x, y, z, radius]) =>
        [x, y * tailLen, z * tailLen, radius] as [number, number, number, number],
    );
    // 沿 Catmull-Rom 曲线均匀撒球，球间距远小于半径，避免看出「串珠」接缝
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const radii = pts.map((p) => p[3] * (0.9 + 0.32 * t.tailFluff));
    const tailGeo = this.makeTaperedTailGeometry(
      curve,
      radii,
      t.tailStyle === 'curl' ? 34 : 30,
      14,
    );
    const tailMesh = addPart(tailPivot, tailGeo, [0, 0, 0], [0, 0, 1, 0]);
    const tailUv = tailGeo.attributes.uv as THREE.BufferAttribute;
    const tailQuad = tailGeo.attributes.quadPart as THREE.BufferAttribute;
    const tailAlong = tailGeo.attributes.along as THREE.BufferAttribute;
    for (let vi = 0; vi < tailGeo.attributes.position.count; vi++) {
      const u = clamp(tailUv.getX(vi), 0, 1);
      tailQuad.setW(vi, u);
      tailAlong.setX(vi, u);
    }
    tailQuad.needsUpdate = true;
    tailAlong.needsUpdate = true;
    tailMesh.renderOrder = 1;
    this.dogTailPivot = tailPivot;

    group.visible = false;
    this.catRoot.add(group);
    this.dogBodyGroup = group;
  }

  /** 重建狗躯干（品种/体型参数变化时调用）。 */
  private rebuildDogBody(): void {
    if (this.dogBodyGroup) {
      for (const m of this.dogHitMeshes) {
        const at = this.petMeshes.indexOf(m);
        if (at >= 0) this.petMeshes.splice(at, 1);
      }
      this.dogHitMeshes.length = 0;
      this.dogBodyGroup.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) mesh.geometry.dispose();
      });
      this.catRoot.remove(this.dogBodyGroup);
      this.dogBodyGroup = null;
      this.dogNeckMesh = null;
      this.dogLegs = [];
      this.dogTailPivot = null;
    }
    this.buildDogBody();
    const group = this.dogBodyGroup as THREE.Group | null;
    if (group) group.visible = this.species === 'dog';
    if (this.species === 'dog') {
      for (const m of this.dogHitMeshes) {
        if (this.petMeshes.indexOf(m) < 0) this.petMeshes.push(m);
      }
    }
  }

  /**
   * 下发狗的体型/毛型参数。
   *
   * 品种切换会重建犬身（腿长/体长/颈毛/尾型都几何化），并重建吻部与耳朵。
   */
  public setDogTraits(traits: DogTraits): void {
    // 品种只写相对基准的吻长，全局倍率在这里统一放大，后续新增品种自动生效
    this.dogTraits = { ...traits, muzzle: traits.muzzle * DOG_MUZZLE_GLOBAL };
    this.furSystem.uniforms.uDogBrow.value = this.species === 'dog' ? traits.browMask : 0;
    if (this.species === 'dog' || this.dogBodyGroup) this.rebuildDogBody();
    // 先按新参数重建侧影与面部贴片（刷新 faceSnoutZ 与头部半径），再重建吻部
    this.lastContourKey = '';
    if (this.currentSkin) this.applyContourGeometry(this.currentSkin);
    if (this.muzzleMesh) {
      this.muzzleMesh.geometry.dispose();
      this.muzzleMesh.removeFromParent();
      this.muzzleMesh = null;
    }
    if (this.muzzleAmt > 0.001) this.ensureMuzzleMesh();
    this.wakeRendering();
  }

  public setPeekEdge(edge: PeekEdge): void {
    const next: PeekEdge = edge === 'left' || edge === 'right' ? edge : 'none';
    const hadPreview = this.peekPreviewEdge !== 'none';
    this.peekPreviewEdge = 'none';
    if (next !== this.peekEdge) {
      this.peekEdge = next;
      if (next !== 'none') {
        this.peekVisualEdge = next;
        this.isCross = false;
        this.annoy = 0;
        this.idleAct = null;
        this.asleep = false;
        // 刚躲进去先安静一段时间，第一次耳抖延后一整个间隔
        this.edgeFlickAt =
          this.elapsed +
          this.edgeFlickGapMin +
          Math.random() * (this.edgeFlickGapMax - this.edgeFlickGapMin);
        this.sPeek.kick(1.4);
      } else {
        this.sSquash.kick(0.95);
        this.sfx(() => catAudio.playSoftLand(1, this.species));
      }
      this.wakeRendering();
    } else if (hadPreview) {
      this.wakeRendering();
    }
  }

  /** Live drag preview: cat preemptively tucks desk & peeks its head while dragged into a screen edge (Option 2, no neon bar!). */
  public setPeekPreview(edge: PeekEdge): void {
    const next: PeekEdge = edge === 'left' || edge === 'right' ? edge : 'none';
    if (next !== this.peekPreviewEdge) {
      this.peekPreviewEdge = next;
      if (next !== 'none') {
        this.peekVisualEdge = next;
        this.sEars.kick(1.6);
      }
      this.wakeRendering();
    }
  }

  public getPeekEdge(): PeekEdge {
    return this.peekEdge;
  }

  public triggerScruffDemo(durSec = 2.6): void {
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.scruffDemoUntil = this.elapsed + durSec;
    this.sScruff.kick(2.6);
    this.sScruffSwing.kick(4.2);
    if (this.species === 'dog') {
      this.sfx(() => catAudio.playVoice('dog-scared-whine', { gain: 0.45 }));
    } else {
      this.sfx(() => catAudio.playVoice('cat-scared-mew', {
        gain: 0.45,
        rate: 0.95 + Math.random() * 0.1,
      }));
    }
    this.wakeRendering();
  }

  public setDragging(dragging: boolean, velX = 0): void {
    const wasActive = this.isDragging || this.elapsed < this.scruffDemoUntil;
    this.isDragging = Boolean(dragging);
    if (dragging) {
      this.scruffDemoUntil = -100;
      this.wake('gentle');
      this.wakeAt = -100;
      this.isCross = false;
      this.annoy = 0;
      this.idleAct = null;
      this.curiousUntil = -100;
      this.tailYowlStartAt = -100;
      this.tailYowlAmt = 0;
      this.tailYowlWidth = 1;
      this.scruffDragVelX = clamp(velX, -2.8, 2.8);
      if (!wasActive) {
        this.resetScruffShakeDetector();
        this.sScruff.kick(2.4);
        this.sScruffSwing.kick((Math.random() < 0.5 ? -1 : 1) * 1.9);
      }
      this.wakeRendering();
    } else {
      this.scruffDemoUntil = -100;
      this.scruffDragVelX = 0;
      this.resetScruffShakeDetector();
      if (wasActive && this.scruffAmt > 0.22) {
        this.onScruffLand();
      }
      this.wakeRendering();
    }
  }

  public updateDragVelocity(velX: number, velY = 0): void {
    if (!this.isDragging) return;
    const clampedX = clamp(velX, -2.8, 2.8);
    const clampedY = clamp(velY, -2.8, 2.8);
    this.scruffDragVelX = this.scruffDragVelX * 0.40 + clampedX * 0.60;
    this.sScruffSwing.kick(-clampedX * 2.1);
    if (!this.privacyMode) {
      this.recordScruffShake(clampedX, clampedY, this.elapsed);
    }
    this.wakeRendering();
  }

  private resetScruffShakeDetector(): void {
    this.scruffShakeXDir = 0;
    this.scruffShakeXOpp = 0;
    this.scruffShakeXTimes = [];
    this.scruffShakeYDir = 0;
    this.scruffShakeYOpp = 0;
    this.scruffShakeYTimes = [];
    this.scruffShakeLastAt = -100;
  }

  private recordScruffShake(velX: number, velY: number, now: number): void {
    if (now - this.scruffShakeLastAt > 0.70) {
      this.scruffShakeXDir = 0;
      this.scruffShakeXOpp = 0;
      this.scruffShakeYDir = 0;
      this.scruffShakeYOpp = 0;
    }
    this.scruffShakeLastAt = now;

    const checkAxis = (
      vel: number,
      dir: -1 | 0 | 1,
      opp: number,
      times: number[],
    ): { dir: -1 | 0 | 1; opp: number; times: number[]; triggered: boolean } => {
      const mag = Math.abs(vel);
      if (mag < 0.08) return { dir, opp, times, triggered: false };
      const sign: -1 | 1 = vel > 0 ? 1 : -1;
      if (dir === 0) {
        const nextOpp = opp + mag;
        if (nextOpp >= 0.80) return { dir: sign, opp: 0, times, triggered: false };
        return { dir: 0, opp: nextOpp, times, triggered: false };
      }
      if (sign === dir) {
        return { dir, opp: Math.max(0, opp - mag * 0.5), times, triggered: false };
      }
      const nextOpp = opp + mag;
      if (nextOpp >= 1.15) {
        const lastTs = times.length > 0 ? times[times.length - 1] : -100;
        const recent = times.filter((ts) => now - ts <= 2.4);
        if (now - lastTs >= 0.09) {
          recent.push(now);
        }
        const triggered = recent.length >= 3;
        return {
          dir: sign,
          opp: 0,
          times: triggered ? recent.slice(-2) : recent,
          triggered,
        };
      }
      return { dir, opp: nextOpp, times, triggered: false };
    };

    const rx = checkAxis(velX, this.scruffShakeXDir, this.scruffShakeXOpp, this.scruffShakeXTimes);
    this.scruffShakeXDir = rx.dir;
    this.scruffShakeXOpp = rx.opp;
    this.scruffShakeXTimes = rx.times;

    const ry = checkAxis(velY, this.scruffShakeYDir, this.scruffShakeYOpp, this.scruffShakeYTimes);
    this.scruffShakeYDir = ry.dir;
    this.scruffShakeYOpp = ry.opp;
    this.scruffShakeYTimes = ry.times;

    if (rx.triggered || ry.triggered) {
      this.triggerDizzyDemo(3.8);
      this.onInteractionSync?.({ kind: 'emotion', emotion: 'dizzy', source: 'desktop' });
    }
  }

  public triggerDizzyDemo(durSec = 3.8): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.boopUntil = -100;
    this.boopAmt = 0;
    this.boopCrossEye = 0;
    this.petting = false;
    this.petUntil = -100;
    this.chinUntil = -100;
    this.chinAmt = 0;
    this.squintAmt = 0;
    this.dozeLidClose = 0;
    this.yawnAmt = 0;
    this.tailYowlStartAt = -100;
    this.tailYowlAmt = 0;
    this.tailYowlWidth = 1;
    this.stretchAmt = 0;
    this.groomAmt = 0;
    this.kneadAmt = 0;
    this.resetPetRub();
    this.dizzyUntil = Math.max(this.dizzyUntil, this.elapsed + durSec);
    this.sRoll.kick((Math.random() < 0.5 ? -1 : 1) * 1.45);
    this.sEars.kick(-1.5);
    if (this.elapsed - this.lastDizzySfxAt > 2.4) {
      this.lastDizzySfxAt = this.elapsed;
      this.sfx(() => catAudio.playDizzy(this.species));
    }
    this.wakeRendering();
  }

  private onScruffLand(): void {
    if (this.elapsed < this.dizzyUntil) {
      this.dizzyUntil = Math.max(this.dizzyUntil, this.elapsed + 2.8);
    }
    this.sSquash.kick(1.45);
    this.sfx(() => catAudio.playSoftLand(1, this.species));
    for (const side of [-1, 1] as const) {
      this.spawnFx(
        'dust',
        new THREE.Vector3(this.homePos.x + side * 0.52, 0.10, this.homePos.z + 0.22),
        new THREE.Vector3(side * 0.48, 0.26, 0.14),
        0.15,
        0.42,
      );
    }
  }

  public triggerBoopDemo(): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    // Immediately clear petting / chin-scratch / squint / dizzy so cross-eyed boop NEVER gets hidden!
    this.petting = false;
    this.petUntil = -100;
    this.chinUntil = -100;
    this.chinAmt = 0;
    this.squintAmt = 0;
    this.dozeLidClose = 0;
    this.dizzyUntil = -100;
    this.dizzyAmt = 0;
    this.yawnAmt = 0;
    this.tailYowlStartAt = -100;
    this.tailYowlAmt = 0;
    this.tailYowlWidth = 1;
    this.stretchAmt = 0;
    this.groomAmt = 0;
    this.kneadAmt = 0;
    this.resetPetRub();
    this.boopStartAt = this.elapsed;
    this.boopUntil = this.elapsed + 1.65;
    this.boopSneezeFired = false;
    this.sSquash.kick(-0.55);
    this.sPitch.kick(-1.1);
    this.sRoll.kick((Math.random() < 0.5 ? -1 : 1) * 1.2);
    this.sEars.kick(1.8);
    // 狗的鼻头 boop 发犬吠（dog/ 目录随机一条）；猫保留合成小猫喷嚏
    if (this.species === 'dog') {
      this.sfx(() => catAudio.playVoice(pickVoice('dog', 'happy') ?? 'dog-happy-bark1', {
        gain: 0.5,
        onFallback: () => catAudio.playBark(),
      }));
    } else {
      this.sfx(() => catAudio.playBoopSneeze());
    }
    this.wakeRendering();
  }

  public triggerChinScratchDemo(durSec = 2.8): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.chinUntil = Math.max(this.chinUntil, this.elapsed + durSec);
    this.nextHeartAt = Math.min(this.nextHeartAt, this.elapsed + 0.08);
    this.wakeRendering();
  }

  public triggerTailPokeDemo(): void {
    if (this.privacyMode) return;
    this.wake('gentle');
    this.wakeAt = -100;
    this.idleAct = null;
    this.curiousUntil = -100;
    this.tailPokeTimes = this.tailPokeTimes.filter((s) => this.elapsed - s < 6.0);
    if (this.tailPokeTimes.length === 0 || this.tailRecoil < 0.25) {
      this.tailLastPokeCurve = new THREE.CatmullRomCurve3(this.tailCurve.points.map((p) => p.clone()));
    }
    this.tailLastPokeAt = this.elapsed;
    this.tailPokeTimes.push(this.elapsed);
    this.sTailRecoil.kick(5.0);
    this.tailGlanceUntil = this.elapsed + 1.55;
    this.sSquash.kick(-0.35);
    this.sYaw.kick(1.2);
    const tip = this.tailCurve.points[this.tailCurve.points.length - 1];
    this.spawnFx(
      'sparkle',
      new THREE.Vector3(tip.x, tip.y + 0.14, tip.z + 0.05),
      new THREE.Vector3(0.14, 0.34, 0.04),
      0.22,
      0.44,
    );
    if (this.tailPokeTimes.length >= 3) {
      this.tailPokeTimes = [];
      this.tailYowlStartAt = this.elapsed;
      this.sPitch.kick(-0.65);
      if (this.species === 'dog') {
        // 狗不播猫的「老吴~」：动作走犬吠演示，低吼由 triggerBarkDemo 自己发出
        this.triggerBarkDemo(1.6);
      } else {
        this.sfx(() => catAudio.playTailFlick(true, () => {
          this.tailYowlStartAt = this.elapsed;
          this.wakeRendering();
        }));
        this.triggerCrossDemo(false);
      }
    } else if (this.species === 'dog') {
      // 狗被戳尾巴：轻呜一声
      this.sfx(() => catAudio.playVoice('dog-scared-whine', { gain: 0.35, rate: 1.15 }));
    } else {
      this.sfx(() => catAudio.playTailFlick(false, undefined, 1, this.species));
    }
    this.wakeRendering();
  }

  private hitTestTailCurveInClientSpace(
    curve: THREE.CatmullRomCurve3,
    clientX: number,
    clientY: number,
    rect: DOMRect,
    thresholdPx: number,
    tipThresholdPx = thresholdPx,
  ): boolean {
    if (this.peekAmt >= 0.50) return false;
    this.camera.updateMatrixWorld(false);
    const samples = 10;
    let prevX = 0;
    let prevY = 0;
    let minDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      curve.getPoint(u, this.tmpV1);
      this.tmpV1.project(this.camera);
      const sx = rect.left + (this.tmpV1.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-this.tmpV1.y * 0.5 + 0.5) * rect.height;
      const ptDist = Math.hypot(clientX - sx, clientY - sy);
      if (i === samples && ptDist <= tipThresholdPx) return true;
      if (ptDist < minDist) minDist = ptDist;
      if (i > 0) {
        const dx = sx - prevX;
        const dy = sy - prevY;
        const lenSq = dx * dx + dy * dy;
        const projT = lenSq > 1e-4 ? clamp(((clientX - prevX) * dx + (clientY - prevY) * dy) / lenSq, 0, 1) : 0;
        const segDist = Math.hypot(clientX - (prevX + dx * projT), clientY - (prevY + dy * projT));
        if (segDist < minDist) minDist = segDist;
      }
      prevX = sx;
      prevY = sy;
    }
    return minDist <= thresholdPx;
  }

  public hitTestCatZoneAtClientPoint(clientX: number, clientY: number): CatHitZone {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);

    if (
      this.hitTestTailCurveInClientSpace(this.tailCurve, clientX, clientY, rect, 36, 42) ||
      (this.tailLastPokeCurve &&
        this.elapsed - this.tailLastPokeAt < 3.0 &&
        this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve, clientX, clientY, rect, 42, 46)) ||
      (this.peekAmt < 0.50 && this.raycaster.intersectObjects(this.tailHitMeshes, false).length > 0)
    ) {
      return 'tail';
    }

    const bodyHits = this.raycaster.intersectObjects(this.petMeshes, false);
    if (bodyHits.length === 0) return null;

    // 狗尾：狗尾网格也在 petMeshes 里，若最近命中点属于 dogTailPivot，归 'tail'，
    // 否则会被误判成 body/head（坐姿尾巴盘在身侧时尤其明显）。
    if (this.species === 'dog' && this.dogTailPivot) {
      let node: THREE.Object3D | null = bodyHits[0].object;
      while (node) {
        if (node === this.dogTailPivot) return 'tail';
        node = node.parent;
      }
    }

    this.headMount.updateMatrixWorld(true);
    const localPt = bodyHits[0].point.clone();
    this.headMount.worldToLocal(localPt);
    if (Math.abs(localPt.x) < 0.36 && localPt.y > -0.26 && localPt.y < 0.26 && localPt.z > 0.02) {
      return 'nose';
    }
    if (Math.abs(localPt.x) < 0.38 && localPt.y <= -0.20 && localPt.y > -0.54 && localPt.z > 0.04) {
      return 'chin';
    }
    if (localPt.y >= -0.05) {
      return 'head';
    }
    return 'body';
  }

  /**
   * 命中分区 + 躯干上下半区分。
   *
   * 只有 `body` 才需要再分：狗肚子与猫背脊是两套反应，靠命中点与躯干包围盒中线
   * 的世界 y 比较得出。用包围盒而不是写死高度，坐姿 / 伏卧 / 侧躺时自动跟随。
   * 头部与尾巴直接归 `upper`，调用方按区忽略。
   */
  public hitTestRegionAtClientPoint(
    clientX: number,
    clientY: number,
  ): { zone: CatHitZone; region: 'upper' | 'lower' } {
    const zone = this.hitTestCatZoneAtClientPoint(clientX, clientY);
    if (zone !== 'body') return { zone, region: 'upper' };
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return { zone, region: 'upper' };
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hits = this.raycaster.intersectObjects(this.petMeshes, false);
    const torso: THREE.Object3D =
      this.species === 'dog' && this.dogBodyGroup ? this.dogBodyGroup : this.bodyMesh;
    this.torsoBox.setFromObject(torso);
    const midY = (this.torsoBox.min.y + this.torsoBox.max.y) / 2;
    const hitY = hits.length > 0 ? hits[0].point.y : midY;
    return { zone, region: hitY < midY ? 'lower' : 'upper' };
  }

  public onCatTapAtClientPoint(clientX: number, clientY: number): CatHitZone {
    const zone = this.hitTestCatZoneAtClientPoint(clientX, clientY);
    if (!zone || this.privacyMode) return zone;
    this.applyRemoteTap(zone);
    return zone;
  }

  public applyRemoteTap(zone: PetTapZone): void {
    if (!zone || this.privacyMode) return;
    if (zone === 'tail') {
      this.triggerTailPokeDemo();
    } else if (zone === 'nose' || zone === 'head' || zone === 'chin') {
      // Hover-rub handles petting/chin-scratch; direct click on face/head immediately triggers cross-eyed boop!
      this.triggerBoopDemo();
    } else if (zone === 'body') {
      this.wake('gentle');
      this.sSquash.kick(0.55);
      this.wakeRendering();
    }
  }

  public applyRemotePet(zone: 'head' | 'chin', petX = 0): void {
    if (this.privacyMode) return;
    if (zone === 'chin') {
      this.chinUntil = Math.max(this.chinUntil, this.elapsed + 0.62);
      this.nextHeartAt = Math.min(this.nextHeartAt, this.elapsed + 0.14);
    } else {
      this.petting = true;
      this.petUntil = Math.max(this.petUntil, this.elapsed + 0.55);
      this.petX = clamp(petX, -1, 1);
      this.hadHeartyPet = true;
    }
    this.wake('gentle');
    this.wakeAt = -100;
    this.isCross = false;
    this.annoy = 0;
    this.wakeRendering();
  }

  public getHitZoneScreenMarkers(): Array<{ zone: CatHitZone; x: number; y: number }> {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return [];
    const proj = (world: THREE.Vector3) => {
      const p = world.clone().project(this.camera);
      return {
        x: (p.x * 0.5 + 0.5) * rect.width,
        y: (-p.y * 0.5 + 0.5) * rect.height,
      };
    };
    this.headMount.updateMatrixWorld(true);
    const noseW = new THREE.Vector3(0, -0.03, 0.50).applyMatrix4(this.headMount.matrixWorld);
    const chinW = new THREE.Vector3(0, -0.34, 0.44).applyMatrix4(this.headMount.matrixWorld);
    const headW = new THREE.Vector3(0, 0.28, 0.36).applyMatrix4(this.headMount.matrixWorld);
    const tailW = this.tailCurve.points[Math.min(4, this.tailCurve.points.length - 1)].clone();
    return [
      { zone: 'head', ...proj(headW) },
      { zone: 'nose', ...proj(noseW) },
      { zone: 'chin', ...proj(chinW) },
      { zone: 'tail', ...proj(tailW) },
    ];
  }

  public onGlobalMouseMove(nx: number, ny: number): void {
    if (!this.embedded) {
      this.hasGlobalScreenCursor = true;
    }
    const moveDelta = Math.hypot(nx - this.lastMouseNX, ny - this.lastMouseNY);
    // Ignore 0px synthetic repeats & tiny optical-sensor desk vibration so sleep countdown never falsely resets!
    const jitterThreshold = this.asleep || this.sleepAmt > 0.35 ? 0.006 : 0.0028;
    if (moveDelta < jitterThreshold) {
      return;
    }

    this.lastMouseNX = nx;
    this.lastMouseNY = ny;
    this.cursorActiveAt = this.elapsed;

    this.wake('abrupt');
    const gap = this.elapsed - this.lastSampleT;
    if (this.lastSampleX !== null && this.lastSampleY !== null && gap > 0 && gap <= 0.14) {
      const dist = Math.hypot(nx - this.lastSampleX, ny - this.lastSampleY);
      if (dist > 0.0015 && dist < 0.45) {
        this.pointerSamples.push({ t: this.elapsed, dist });
      }
    }
    this.lastSampleX = nx;
    this.lastSampleY = ny;
    this.lastSampleT = this.elapsed;
  }

  private resetPetRub(): void {
    this.petStrokePrevX = null;
    this.petStrokePrevY = null;
    this.petStrokeDirX = 0;
    this.petStrokeDirY = 0;
    this.petStrokeTravel = 0;
    this.petStrokeCount = 0;
  }

  /**
   * Requires intentional back-and-forth rub (or sustained stroke) before squinting eyes for petting,
   * so moving the mouse onto the face to click the nose for cross-eyes NEVER conflicts with petting!
   */
  private advancePetRub(x: number, y: number, minStroke: number, maxStep: number): boolean {
    if (this.elapsed - this.petStrokeLastT > 0.45) {
      this.resetPetRub();
    }
    this.petStrokeLastT = this.elapsed;
    if (this.petStrokePrevX === null || this.petStrokePrevY === null) {
      this.petStrokePrevX = x;
      this.petStrokePrevY = y;
      return false;
    }
    const dx = x - this.petStrokePrevX;
    const dy = y - this.petStrokePrevY;
    const dist = Math.hypot(dx, dy);
    this.petStrokePrevX = x;
    this.petStrokePrevY = y;
    if (dist < minStroke * 0.08 || dist > maxStep) return this.petStrokeCount >= 1;

    const ux = dx / dist;
    const uy = dy / dist;
    if (this.petStrokeDirX === 0 && this.petStrokeDirY === 0) {
      this.petStrokeDirX = ux;
      this.petStrokeDirY = uy;
      this.petStrokeTravel = dist;
    } else {
      const dot = ux * this.petStrokeDirX + uy * this.petStrokeDirY;
      if (dot > 0.25) {
        this.petStrokeTravel += dist;
        if (this.petStrokeTravel >= minStroke * 5.2) {
          this.petStrokeCount += 1;
          this.petStrokeTravel = minStroke;
        }
      } else {
        if (this.petStrokeTravel >= minStroke) {
          this.petStrokeCount += 1;
          this.petStrokeDirX = ux;
          this.petStrokeDirY = uy;
          this.petStrokeTravel = dist;
        } else {
          this.petStrokeDirX = ux;
          this.petStrokeDirY = uy;
          this.petStrokeTravel = dist;
        }
      }
    }
    return this.petStrokeCount >= 1;
  }

  public onWindowCursor(relX: number, relY: number, overCat: boolean): void {
    // 贴边躲藏：不做悬停反应（抬头张望 / 蹭头抚摸），也不做头部转向。
    // 但光标坐标照常归一化，供贴边态特有的瞳孔跟随使用；省电档下完全静止，不跟踪。
    if (this.peekEdge !== 'none') {
      const edgeDelta = Math.hypot(relX - this.lastCursorRelX, relY - this.lastCursorRelY);
      this.lastCursorRelX = relX;
      this.lastCursorRelY = relY;
      this.cursorOverCat = false;
      this.peekHoveredNow = false;
      if (!this.powerSave && edgeDelta > 0.0015) {
        // relX/relY 是相对 canvas 的比例，而贴边时 canvas 只是屏幕边缘的一条窄带；
        // 若直接归一化，屏幕其余区域的光标会全部饱和到 ±1.6，瞳孔顶死在同一方向。
        // 这里换算成整块视口的比例，瞳孔才随光标在屏幕上的真实位置转动。
        const rect = this.canvas.getBoundingClientRect();
        const vpX = (rect.left + relX * rect.width) / Math.max(1, window.innerWidth);
        const vpY = (rect.top + relY * rect.height) / Math.max(1, window.innerHeight);
        this.cursorNdc.set(clamp(vpX * 2 - 1, -1.6, 1.6), clamp(1 - vpY * 2, -1.4, 1.4));
        this.cursorActiveAt = this.elapsed;
        this.wakeRendering();
      }
      return;
    }
    const delta = Math.hypot(relX - this.lastCursorRelX, relY - this.lastCursorRelY);
    this.lastCursorRelX = relX;
    this.lastCursorRelY = relY;
    this.cursorOverCat = overCat;
    const nextPeekHover = this.peekEdge !== 'none' && overCat;
    if (nextPeekHover !== this.peekHoveredNow) {
      this.peekHoveredNow = nextPeekHover;
      this.wakeRendering();
    }
    if (delta > 0.0015) {
      this.cursorNdc.set(clamp(relX * 2 - 1, -1.6, 1.6), clamp(1 - relY * 2, -1.4, 1.4));
      this.cursorActiveAt = this.elapsed;
      this.wakeRendering();
    }
    if (
      overCat &&
      !this.privacyMode &&
      this.elapsed >= this.boopUntil &&
      delta > 0.004
    ) {
      if (this.advancePetRub(relX, relY, 0.032, 0.28)) {
        // Lower face / upper chest rub triggers warm chin scratch; upper head rub triggers classic head petting!
        const isChinZone = relY >= 0.44 && relY <= 0.62 && relX >= 0.36 && relX <= 0.64;
        if (isChinZone) {
          this.chinUntil = Math.max(this.chinUntil, this.elapsed + 0.52);
          this.nextHeartAt = Math.min(this.nextHeartAt, this.elapsed + 0.14);
          this.onInteractionSync?.({ kind: 'pet', zone: 'chin' });
        } else {
          this.petting = true;
          this.petUntil = this.elapsed + 0.36;
          this.petX = clamp(this.cursorNdc.x * 2.0, -1, 1);
          this.hadHeartyPet = true;
          this.onInteractionSync?.({ kind: 'pet', zone: 'head', petX: this.petX });
        }
        this.wake('gentle');
        this.wakeAt = -100;
        this.isCross = false;
        this.annoy = 0;
      }
    } else if (!overCat) {
      this.resetPetRub();
    }
  }

  public onPointerMove(
    clientX: number,
    clientY: number,
    insideCanvas: boolean,
    allowPetting: boolean,
  ): boolean {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return false;

    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    this.cursorNdc.set(nx * 2 - 1, -(ny * 2 - 1));
    this.cursorActiveAt = this.elapsed;
    this.wakeRendering();

    const sx = clientX / 1440;
    const sy = clientY / 1440;
    const gap = this.elapsed - this.lastSampleT;
    if (this.lastSampleX !== null && this.lastSampleY !== null && gap > 0 && gap <= 0.14) {
      const dist = Math.hypot(sx - this.lastSampleX, sy - this.lastSampleY);
      if (dist > 0.0015 && dist < 0.45) {
        this.pointerSamples.push({ t: this.elapsed, dist });
      }
    }
    this.lastSampleX = sx;
    this.lastSampleY = sy;
    this.lastSampleT = this.elapsed;

    if (insideCanvas) {
      this.paws.L.lastActive = this.elapsed;
    }

    let overInteractive = false;
    let hitPettableHead = false;
    this.peekHoveredNow = false;
    if (
      insideCanvas &&
      allowPetting &&
      !this.isDragging
    ) {
      if (this.hitTestTailCurveInClientSpace(this.tailCurve, clientX, clientY, rect, 28, 32)) {
        overInteractive = true;
      }

      this.raycaster.setFromCamera(this.cursorNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.petMeshes, false);
      if (hits.length > 0 && (this.peekAmt > 0.35 || hits[0].point.y >= 0.92)) {
        this.headMount.updateMatrixWorld(true);
        const localPt = hits[0].point.clone();
        this.headMount.worldToLocal(localPt);
        if (this.peekAmt > 0.35) {
          this.peekHoveredNow = true;
        }
        const inChin = Math.abs(localPt.x) < 0.36 && localPt.y <= -0.16 && localPt.y > -0.52 && localPt.z > 0.04;
        if (inChin) {
          overInteractive = true;
          hitPettableHead = true;
          if (this.elapsed >= this.boopUntil && this.advancePetRub(clientX, clientY, 12, 90)) {
            this.chinUntil = Math.max(this.chinUntil, this.elapsed + 0.45);
            this.nextHeartAt = Math.min(this.nextHeartAt, this.elapsed + 0.14);
            this.wake('gentle');
            this.wakeAt = -100;
            this.isCross = false;
            this.annoy = 0;
            this.onInteractionSync?.({ kind: 'pet', zone: 'chin' });
          }
        } else if (this.peekAmt > 0.35 || hits[0].point.y >= 1.15) {
          overInteractive = true;
          hitPettableHead = true;
          if (this.elapsed >= this.boopUntil && this.advancePetRub(clientX, clientY, 12, 90)) {
            this.petting = true;
            this.petUntil = this.elapsed + 0.36;
            this.petX = clamp(this.cursorNdc.x * 2.5, -1, 1);
            this.hadHeartyPet = true;
            this.wake('gentle');
            this.wakeAt = -100;
            this.isCross = false;
            this.annoy = 0;
            this.onInteractionSync?.({ kind: 'pet', zone: 'head', petX: this.petX });
          }
        }
      }
    }
    if (!hitPettableHead) {
      this.resetPetRub();
    }
    return overInteractive;
  }

  public getStateSummary(): {
    mood: string;
    activeIdle: string | null;
    peekEdge: PeekEdge;
    orbitAz: number;
    orbitEl: number;
    collar: CollarColorId;
    style: RenderStyle3D;
    sleepPose: 'curl' | 'side' | 'sprawl';
  } {
    const previewActive = this.peekPreviewEdge !== 'none';
    const scruffActive = !previewActive && (this.isDragging || this.elapsed < this.scruffDemoUntil || this.scruffAmt > 0.35);
    const mood = this.privacyMode
      ? '隐私防偷窥 🙈'
      : previewActive
        ? this.peekVisualEdge === 'left'
          ? '松手贴左边偷看 👀'
          : '松手贴右边偷看 👀'
        : this.dizzyAmt > 0.15
          ? '被晃晕啦 😵‍💫'
          : scruffActive
            ? '被拎起后颈皮 🫳'
          : this.peekAmt > 0.45
          ? this.peekVisualEdge === 'left'
            ? '左侧贴边偷看 👀'
            : '右侧贴边偷看 👀'
          : this.boopAmt > 0.15
            ? '戳鼻头斗鸡眼 🤧'
            : this.isCross
              ? '生气飞机耳 💢'
              : this.tailGlanceAmt > 0.25
                ? '被戳尾巴警惕 ⚡'
                : this.chinAmt > 0.25
                  ? '挠下巴超享受 💛'
                  : this.sleepAmt > 0.5
                    ? '打瞌睡 Zzz'
                    : this.idleAct?.kind === 'doze'
                      ? '点头钓鱼犯困 😵‍💫'
                      : this.idleAct?.kind === 'yawn'
                        ? '打哈欠 🥱'
                        : this.idleAct?.kind === 'stretch'
                          ? '伸大懒腰 🐱'
                          : this.idleAct?.kind === 'groom'
                            ? '舔爪洗脸 🐾'
                            : this.idleAct?.kind === 'knead'
                              ? '键盘踩奶 🍞'
                              : this.idleAct?.kind === 'scratch'
                                ? '后腿抓痒 🐾'
                              : this.elapsed < this.curiousUntil
                                ? '好奇大圆瞳 ✨'
                                : this.petting
                                  ? '被摸头呼噜中 💛'
                                    : '平静待机 3D 🐾';
    return {
      mood,
      activeIdle: this.idleAct?.kind ?? null,
      peekEdge: this.peekEdge,
      orbitAz: Math.round(this.orbitAzimuthTarget),
      orbitEl: Math.round(this.orbitElevTarget),
      collar: this.collarId,
      style: this.renderStyle,
      sleepPose: this.sleepPose,
    };
  }

  // ---- Internal helpers ----

  private wakeRendering(): void {
    // Only interrupt idle/sleep timers so active 60 FPS / 30 FPS pacing is never defeated by high-Hz mouse storms!
    if (this.idleTimer === null || !this.isIdlePacing) return;
    window.clearTimeout(this.idleTimer);
    this.idleTimer = null;
    this.isIdlePacing = false;
    this.rafId = requestAnimationFrame(this.renderFrame);
  }

  private wake(mode: 'gentle' | 'abrupt' = 'gentle'): void {
    const t = this.elapsed;
    const wasAsleep = this.asleep;
    const recentlyWoken = wasAsleep || this.sleepAmt >= 0.45 || t - this.wakeAt < 1.2;
    this.lastInput = t;
    this.scruffDemoUntil = -100;
    this.yawnDoneThisIdle = false;
    this.dozeDoneThisIdle = false;
    this.wakeRendering();
    if (wasAsleep) {
      this.asleep = false;
      this.wakeAt = t;
      this.sSquash.kick(-1.1);
      // 醒来复位睡姿，下一次入睡重新随机
      this.sleepPose = 'curl';
    }
    if (mode === 'abrupt' && recentlyWoken && !this.privacyMode && !this.petting && !this.isCross) {
      // Grumpy wake-up ("起床气"): ~3.2s airplane ears + 3-beat tail desk-thump when rudely jolted from sleep!
      this.isCross = true;
      this.crossSince = t;
      this.crossHuffDir = this.cursorNdc.x >= 0 ? -1 : 1;
      this.thumpPhase = 0;
      this.curiousUntil = -100;
      this.idleAct = null;
      this.annoy = Math.max(this.annoy, 0.44);
      this.lastPoke = t - 1.2;
      this.wakeAt = -100;
    }
  }

  private pokeAnnoy(amount: number): void {
    this.annoy = Math.min(1, this.annoy + amount);
    this.lastPoke = this.elapsed;
  }

  private spawnFx(
    kind:
      | 'bang'
      | 'dust'
      | 'z'
      | 'heart'
      | 'sparkle'
      | 'sneeze'
      | 'clash'
      | 'sweat'
      | 'bubble'
      | 'rainbowBubble'
      | 'waterDrop'
      | 'note',
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    size: number,
    dur: number,
  ): void {
    const mat = new THREE.SpriteMaterial({
      map: getFxTexture(kind),
      transparent: true,
      // 七彩泡泡与花洒水滴参与深度测试：飘到猫身后时被猫和浴盆正常遮挡
      depthTest: kind !== 'rainbowBubble' && kind !== 'waterDrop',
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.set(size, size, 1);
    sprite.renderOrder = 44;
    this.scene.add(sprite);
    this.fxList.push({ sprite, kind, vel, t0: this.elapsed, dur, size, baseX: pos.x });
  }

  private spawnSlamFx(): void {
    this.lastSlam = this.elapsed;
    this.sSquash.kick(0.32);
    const impact = this.tailCurve.points[this.tailCurve.points.length - 1];
    this.spawnFx('bang', new THREE.Vector3(impact.x, impact.y + 0.08, impact.z + 0.04), new THREE.Vector3(0, 0.08, 0), 0.34, 0.22);
    for (const side of [-1, 1] as const) {
      this.spawnFx(
        'dust',
        new THREE.Vector3(impact.x + side * 0.07, impact.y + 0.05, impact.z + 0.06),
        new THREE.Vector3(side * 0.45, 0.36, 0.16),
        0.13,
        0.38,
      );
    }
  }

  /**
   * Solves the exact world-space X coordinate that projects to `targetNdcX` (-1 = left canvas
   * border, +1 = right canvas border) at any given `(worldY, worldZ)` under the live perspective
   * camera (accounts automatically for FOV, aspect, 24.5° elevation, renderScale, 65%/108% & orbit).
   */
  private frustumEdgeX(targetNdcX: number, worldY: number, worldZ: number): number {
    this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    const e = this.tmpMat4.elements;
    const denom = e[0] - targetNdcX * e[3];
    if (Math.abs(denom) < 1e-6) return this.camAnchor.x;
    const num =
      (targetNdcX * e[7] - e[4]) * worldY +
      (targetNdcX * e[11] - e[8]) * worldZ +
      (targetNdcX * e[15] - e[12]);
    return num / denom;
  }

  private update(dt: number): void {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1) Camera smooth 360° turntable framing (gently faces straight front during Edge-Peek so paws stay flush!)
    const az = (this.sOrbitAz.step(this.orbitAzimuthTarget, dt) * Math.PI) / 180;
    const el = (this.sOrbitEl.step(this.orbitElevTarget, dt) * Math.PI) / 180;
    const effAz = az * (1 - clamp(this.peekAmt, 0, 1));
    // 演出镜头：camLift 抬升仰角、camPush 缩放取景距离（<0 拉近）；抖动在拟合后叠加。
    const effEl = el + (this.camLift * Math.PI) / 180;
    // 狗羽状尾行走抬起后向后伸出原取景范围，尾尖会被裁掉：按抬升量平滑拉远相机容纳整条尾。
    // 卷尾品种 / 停步时 dogTailLift=0，取景不变；猫走/跑的长尾按站姿量留出余量。
    const tailRoom =
      this.species === 'dog'
        ? 0.34 * clamp(this.dogTailLift / 1.35, 0, 1)
        : 0.20 * this.stanceAmt;
    const camKey = `${effAz.toFixed(4)}|${effEl.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}|${tailRoom.toFixed(3)}|${this.camPush.toFixed(3)}|${this.camShake.toFixed(4)}`;
    if (camKey !== this.lastCamKey) {
      this.lastCamKey = camKey;
      const baseDist = 8.1;
      const reqHalfW = 1.56 + tailRoom;
      const tanHalfFov = Math.tan((this.camera.fov * Math.PI) / 360);
      const aspectFitDist = reqHalfW / (tanHalfFov * Math.max(0.55, this.camera.aspect));
      const dist = Math.max(baseDist, aspectFitDist) / Math.max(0.25, this.renderScale) * (1 + this.camPush);
      this.camera.position.set(
        this.camAnchor.x + Math.sin(effAz) * Math.cos(effEl) * dist,
        this.camAnchor.y + Math.sin(effEl) * dist,
        this.camAnchor.z + Math.cos(effAz) * Math.cos(effEl) * dist,
      );
      if (this.camShake > 0) {
        this.camera.position.x += Math.sin(this.elapsed * 61) * this.camShake;
        this.camera.position.y += Math.cos(this.elapsed * 47) * this.camShake;
      }
      this.camera.lookAt(this.camAnchor);
      if (this.camera.view?.enabled) this.camera.clearViewOffset();
    }

    // 2) Emotional state machine (including doze, yawn, stretch, groom, knead + scruff, boop, chin scratch, tail poke!)
    this.strokes = this.strokes.filter((s) => t - s < 1.0);
    const cps = this.strokes.length;
    this.excite += (Math.min(1, cps / 7.5) - this.excite) * approach(7.5, dt);

    const previewWanted = !this.privacyMode && this.peekPreviewEdge !== 'none';
    const scruffWanted = !this.privacyMode && !previewWanted && (this.isDragging || t < this.scruffDemoUntil);
    const peekWanted = !this.privacyMode && (previewWanted || (this.peekEdge !== 'none' && !scruffWanted));
    const peekGoal = previewWanted ? 0.90 : peekWanted ? 1.0 : 0.0;
    this.peekAmt = clamp(this.sPeek.step(peekGoal, dt), 0, 1.06);
    const peek = clamp(this.peekAmt, 0, 1);
    const peekHoverWanted = (peekWanted && (this.peekHoveredNow || this.petting || t < this.chinUntil)) || previewWanted ? 1 : 0;
    this.peekHover = clamp(this.sPeekHover.step(peekHoverWanted, dt), 0, 1);
    if (!this.isDragging && this.scruffDemoUntil > 0 && t >= this.scruffDemoUntil) {
      this.scruffDemoUntil = -100;
      if (this.scruffAmt > 0.25) {
        this.onScruffLand();
      }
    }
    this.scruffAmt = clamp(this.sScruff.step(scruffWanted ? 1 : 0, dt), 0, 1.12);
    const scruff = clamp(this.scruffAmt, 0, 1);
    const targetScruffSwing = scruffWanted
      ? clamp(-this.scruffDragVelX * 1.05 + Math.sin(t * 3.9) * (t < this.scruffDemoUntil ? 1.05 : 0.44), -2.0, 2.0)
      : 0;
    this.scruffSwing = clamp(this.sScruffSwing.step(targetScruffSwing, dt), -2.2, 2.2);
    this.scruffDragVelX *= Math.exp(-5.5 * dt);

    // Scruff-shake dizzy state (spinning spiral eyes + drunken sway + orbiting golden stars + recovery head-shake!)
    const dizzyActive = !this.privacyMode && t < this.dizzyUntil;
    this.dizzyAmt += ((dizzyActive ? 1 : 0) - this.dizzyAmt) * approach(dizzyActive ? 14 : 5.5, dt);
    if (this.dizzyAmt < 0.004 && !dizzyActive) this.dizzyAmt = 0;
    const dizzy = clamp(this.dizzyAmt, 0, 1);
    if (dizzy > 0.004) {
      this.dizzyPhase = (this.dizzyPhase + dt * (7.2 + dizzy * 3.6 + Math.abs(this.scruffSwing) * 2.1)) % (Math.PI * 2);
      this.dizzyWobblePhase = (this.dizzyWobblePhase + dt * 4.4) % (Math.PI * 2);
      this.dizzyStarPhase = (this.dizzyStarPhase + dt * 3.4) % (Math.PI * 2);
    }

    // Nose Boop cross-eyed recoil + tiny sneeze burst
    const boopActive = !this.privacyMode && !scruffWanted && t < this.boopUntil;
    const boopElapsed = boopActive ? t - this.boopStartAt : -1;
    this.boopAmt += ((boopActive ? 1 : 0) - this.boopAmt) * approach(boopActive ? 18 : 8, dt);
    if (this.boopAmt < 0.004 && !boopActive) this.boopAmt = 0;
    this.boopCrossEye =
      boopActive && boopElapsed >= 0 && boopElapsed < 1.62
        ? Math.sin(Math.min(1, boopElapsed / 0.08) * (Math.PI * 0.5)) * (1 - Math.max(0, (boopElapsed - 1.18) / 0.44))
        : 0;
    if (boopActive && boopElapsed >= 0.42 && !this.boopSneezeFired) {
      this.boopSneezeFired = true;
      this.sSquash.kick(0.85);
      this.sPitch.kick(1.2);
      this.headMount.updateMatrixWorld(false);
      for (const s of [-1, 0, 1] as const) {
        const spPos = this.tmpFxPos.set(s * 0.08, -0.05, 0.56).applyMatrix4(this.headMount.matrixWorld).clone();
        this.spawnFx(
          'sneeze',
          spPos,
          new THREE.Vector3(s * 0.45, -0.10 + Math.random() * 0.12, 0.42),
          0.16 - Math.abs(s) * 0.03,
          0.38,
        );
      }
    }
    this.boopShake =
      boopActive && boopElapsed >= 0.42 && boopElapsed < 0.84
        ? Math.sin((boopElapsed - 0.42) * 44) * 0.20 * (1 - (boopElapsed - 0.42) / 0.42)
        : 0;

    // Chin scratch bliss + rising warm hearts
    const chinActive = !this.privacyMode && !this.isCross && !scruffWanted && !boopActive && t < this.chinUntil;
    this.chinAmt += ((chinActive ? 1 : 0) - this.chinAmt) * approach(10, dt);
    if (this.chinAmt < 0.004 && !chinActive) this.chinAmt = 0;
    if (chinActive && this.chinAmt > 0.42 && t >= this.nextHeartAt) {
      this.nextHeartAt = t + 0.44 + Math.random() * 0.24;
      this.headMount.updateMatrixWorld(false);
      const side = Math.random() < 0.5 ? -1 : 1;
      const hPos = this.tmpFxPos
        .set(side * (0.42 + Math.random() * 0.14), 0.06 + Math.random() * 0.12, 0.26)
        .applyMatrix4(this.headMount.matrixWorld)
        .clone();
      this.spawnFx('heart', hPos, new THREE.Vector3(side * 0.08, 0.44, 0.02), 0.22, 1.45);
    }

    // Tail poke recoil + suspicious side glance + synced "老吴~" angry yowl mouth envelope
    this.tailRecoil = clamp(this.sTailRecoil.step(0, dt), 0, 1.2);
    const tailGlanceNow = !this.privacyMode && !this.isCross && !scruffWanted && t < this.tailGlanceUntil;
    this.tailGlanceAmt += ((tailGlanceNow ? 1 : 0) - this.tailGlanceAmt) * approach(12, dt);
    if (this.tailGlanceAmt < 0.004 && !tailGlanceNow) this.tailGlanceAmt = 0;
    const tailYowlSample =
      !this.privacyMode && !scruffWanted && !boopActive && !dizzyActive
        ? sampleTailYowlMouth(t - this.tailYowlStartAt)
        : { open: 0, width: 1 };
    this.tailYowlAmt += (tailYowlSample.open - this.tailYowlAmt) * approach(38, dt);
    if (this.tailYowlAmt < 0.004 && tailYowlSample.open <= 0) this.tailYowlAmt = 0;
    this.tailYowlWidth += (tailYowlSample.width - this.tailYowlWidth) * approach(28, dt);

    const sleepAfterSec = this.embedded ? 20 : 28;
    const idleSec = t - this.lastInput;
    const blockingSleep =
      scruffWanted ||
      dizzyActive ||
      peekWanted ||
      boopActive ||
      chinActive ||
      this.petting ||
      // 正在迈步时不能判入睡，否则会出现「边走边睡」
      this.gait.amt > 0.001 ||
      (this.idleAct !== null && ['doze', 'yawn', 'stretch', 'groom', 'knead', 'sing', 'dance'].includes(this.idleAct.kind));
    // 待机节奏交给行为层时，引擎不再按自己的秒数入睡
    if (
      this.idlePacingEnabled &&
      !this.asleep &&
      !this.privacyMode &&
      !blockingSleep &&
      idleSec > sleepAfterSec
    ) {
      this.asleep = true;
      this.isCross = false;
      this.idleAct = null;
      this.nextZ = t + 0.9;
    }
    const wantSleep = this.asleep && !this.privacyMode && !scruffWanted && !dizzyActive ? 1 : 0;
    this.sleepAmt += (wantSleep - this.sleepAmt) * approach(wantSleep ? 1.5 : 6.5, dt);
    if (this.sleepAmt < 0.002 && !wantSleep) this.sleepAmt = 0;

    // 竖尾：高兴窗口内立起，睡着/被拎/生气时立即让位给其他尾巴通道
    const raiseWanted =
      t < this.tailRaiseUntil && !this.privacyMode && !scruffWanted && !this.isCross && this.sleepAmt < 0.5 ? 1 : 0;
    this.tailRaiseAmt += (raiseWanted - this.tailRaiseAmt) * approach(raiseWanted ? 9 : 4, dt);
    if (this.tailRaiseAmt < 0.004 && raiseWanted === 0) this.tailRaiseAmt = 0;

    this.privacyClose += ((this.privacyMode ? 1 : 0) - this.privacyClose) * approach(14, dt);

    if (this.petting && t > this.petUntil) {
      this.petting = false;
      if (this.hadHeartyPet) {
        this.petEndedAt = t;
      }
    }
    const petActive = this.petting && !this.privacyMode && !this.isCross && !scruffWanted && !boopActive && !dizzyActive;

    // Curious trigger from swift cursor sweep
    this.pointerSamples = this.pointerSamples.filter((s) => t - s.t <= 0.22);
    const pointerSpeed = this.pointerSamples.reduce((a, s) => a + s.dist, 0) / 0.22;
    const canCurious =
      !this.asleep && !this.privacyMode && !this.isCross && !scruffWanted && !boopActive && !dizzyActive && !chinActive;
    if (canCurious && this.pointerSamples.length >= 4 && pointerSpeed > 0.92) {
      this.curiousUntil = Math.max(this.curiousUntil, t + 2.2);
    }
    const curiousNow =
      !this.asleep &&
      !this.privacyMode &&
      !this.isCross &&
      !scruffWanted &&
      !boopActive &&
      !dizzyActive &&
      t < this.curiousUntil;
    const curious = clamp(this.sCurious.step(curiousNow ? 1 : 0, dt), 0, 1);

    // Grumpy annoyance state
    if (!this.privacyMode && !this.asleep && !scruffWanted) {
      if (cps > 8.5) {
        this.pokeAnnoy((cps - 8.5) * 0.055 * dt);
      }
      if (t - this.lastPoke > 2.2) {
        this.annoy = Math.max(0, this.annoy - 0.15 * dt);
      }
      if (!this.isCross && this.annoy >= 0.62) {
        this.isCross = true;
        this.crossSince = t;
        this.crossHuffDir = this.cursorNdc.x >= 0 ? -1 : 1;
        this.thumpPhase = 0;
        this.curiousUntil = -100;
        this.idleAct = null;
      } else if (this.isCross && this.annoy < 0.26 && t - this.crossSince > 3.2) {
        this.isCross = false;
      }
    } else {
      this.isCross = false;
      this.annoy = Math.max(0, this.annoy - 0.35 * dt);
    }
    const cross = clamp(this.sCross.step(this.isCross ? 1 : 0, dt), 0, 1);

    // Calm idle fidgets & feline life vignettes (doze, yawn, stretch, groom, knead!)
    if (this.idleAct && t > this.idleAct.t0 + this.idleAct.dur) this.idleAct = null;
    // 贴边态专有微动作：只偶尔抖一下靠屏幕外的那只耳朵，其余大动作继续保持静默。
    // 贴左边时局部 +x 经 -1.28rad 反旋后指向屏幕右下，故外侧耳取 side=-1。
    if (this.peekEdge !== 'none' && !this.powerSave && !this.idleAct && t >= this.edgeFlickAt) {
      this.idleAct = {
        kind: 'ear',
        t0: t,
        dur: 0.46,
        side: this.peekVisualEdge === 'left' ? -1 : 1,
      };
      this.edgeFlickAt =
        t + this.edgeFlickGapMin + Math.random() * (this.edgeFlickGapMax - this.edgeFlickGapMin);
    }
    if (
      !this.idleAct &&
      !this.asleep &&
      !this.privacyMode &&
      !scruffWanted &&
      !peekWanted &&
      !boopActive &&
      !dizzyActive &&
      !chinActive &&
      !petActive &&
      !this.isCross &&
      !curiousNow
    ) {
      if (this.hadHeartyPet && t - this.petEndedAt > 1.2 && t - this.petEndedAt < 6.0) {
        // 摸够之后的踩奶是对互动的回应，不随待机节奏开关一起关掉
        this.hadHeartyPet = false;
        this.kneadPhase = 0;
        this.idleAct = { kind: 'knead', t0: t, dur: 3.8, side: 1 };
        this.nextIdleAct = t + 5.6;
      } else if (this.idlePacingEnabled) {
        const hour = new Date().getHours();
        const isLateNight = hour >= 23 || hour < 5;
        const dozeStartSec = this.embedded ? 13.5 : isLateNight ? 16.0 : 20.5;
        const yawnStartSec = this.embedded ? 10.0 : isLateNight ? 11.5 : 14.5;

        if (!this.dozeDoneThisIdle && idleSec > dozeStartSec && idleSec < sleepAfterSec - 1.5) {
          this.dozeDoneThisIdle = true;
          this.dozeJoltFired = false;
          this.idleAct = { kind: 'doze', t0: t, dur: 3.5, side: Math.random() < 0.5 ? -1 : 1 };
          this.nextIdleAct = t + 4.8;
        } else if (!this.yawnDoneThisIdle && idleSec > yawnStartSec && idleSec < dozeStartSec) {
          this.yawnDoneThisIdle = true;
          this.idleAct = { kind: 'yawn', t0: t, dur: 2.5, side: Math.random() < 0.5 ? -1 : 1 };
          this.nextIdleAct = t + 4.2;
        } else if (t >= this.nextIdleAct && idleSec > 2.6) {
          const pool: IdleAct3D['kind'][] =
            idleSec > 7.5
              ? ['tilt', 'ear', 'slowBlink', 'look', 'tail', 'groom', 'groom', 'stretch', 'knead', 'yawn']
              : ['tilt', 'tilt', 'ear', 'slowBlink', 'look', 'tail'];
          const kind = pool[Math.floor(Math.random() * pool.length)];
          const durMap: Record<IdleAct3D['kind'], number> = {
            tilt: 1.9,
            ear: 0.46,
            slowBlink: 1.45,
            look: 2.1,
            tail: 1.1,
            doze: 3.5,
            yawn: 2.5,
            stretch: 2.7,
            groom: 3.4,
            knead: 3.8,
            scratch: 3.8,
            sing: 5.2,
            dance: 5.6,
          };
          this.dozeJoltFired = false;
          this.groomSparkleFired = false;
          this.kneadPhase = 0;
          this.idleAct = { kind, t0: t, dur: durMap[kind], side: Math.random() < 0.5 ? -1 : 1 };
          this.nextIdleAct = t + durMap[kind] + 3.2 + Math.random() * 4.2;
          if (kind === 'yawn') this.sfx(() => catAudio.playYawn(this.species));
        }
      }
    }
    const act = this.idleAct;
    const actU = act ? clamp((t - act.t0) / act.dur, 0, 1) : 0;
    const actEnv = act ? smoothstep(0, 0.25, actU) * (1 - smoothstep(0.7, 1, actU)) : 0;

    // Vignette continuous envelopes
    let targetDozeLid = 0;
    let targetDozeNod = 0;
    let targetYawn = 0;
    let targetStretch = 0;
    let targetGroom = 0;
    let targetGroomLick = 0;
    let targetEarPressL = 0;
    let targetEarPressR = 0;
    let targetKnead = 0;
    let targetScratch = 0;
    let targetScratchL = 0;
    let targetScratchR = 0;
    let targetSing = 0;
    let targetDance = 0;
    let groomPitch = 0;
    let groomRoll = 0;
    let dozeRoll = 0;

    if (act && act.kind === 'doze') {
      if (actU < 0.54) {
        const p = actU / 0.54;
        const dipWave = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) * 0.45 : smoothstep(0.38, 1.0, p);
        targetDozeLid = Math.min(0.86, 0.25 + dipWave * 0.65);
        targetDozeNod = dipWave;
        dozeRoll = act.side * 0.14 * dipWave;
      } else {
        if (!this.dozeJoltFired) {
          this.dozeJoltFired = true;
          this.sSquash.kick(-0.62);
          this.sPitch.kick(-1.55);
          this.sEars.kick(2.4);
        }
        const post = (actU - 0.54) / 0.46;
        targetDozeLid = post > 0.72 ? Math.sin(((post - 0.72) / 0.28) * Math.PI) * 0.75 : 0;
        targetDozeNod = -0.18 * (1 - smoothstep(0, 0.35, post));
        dozeRoll = -act.side * 0.12 * Math.sin(Math.min(1, post / 0.55) * Math.PI);
      }
    } else if (act && act.kind === 'yawn') {
      targetYawn = smoothstep(0.06, 0.34, actU) * (1 - smoothstep(0.68, 0.94, actU));
      if (actU > 0.82 && actU < 0.96) {
        dozeRoll = Math.sin((actU - 0.82) * 58) * 0.09 * (1 - (actU - 0.82) / 0.14);
      }
    } else if (act && act.kind === 'stretch') {
      targetStretch = smoothstep(0.06, 0.28, actU) * (1 - smoothstep(0.74, 0.96, actU));
    } else if (act && act.kind === 'groom') {
      targetGroom = smoothstep(0.0, 0.14, actU) * (1 - smoothstep(0.86, 1.0, actU));
      if (actU >= 0.12 && actU < 0.44) {
        const lp = ((actU - 0.12) / 0.32) * 2;
        const beat = Math.sin((lp % 1) * Math.PI);
        targetGroomLick = beat;
        groomPitch = 0.16 * beat;
        groomRoll = act.side * 0.14;
      } else if (actU >= 0.44 && actU < 0.84) {
        const wp = ((actU - 0.44) / 0.40) * 2;
        const frac = wp % 1;
        const earContact = Math.sin(smoothstep(0.18, 0.78, frac) * Math.PI);
        if (act.side < 0) targetEarPressL = earContact;
        else targetEarPressR = earContact;
        groomRoll = act.side * (-0.12 + Math.sin(frac * Math.PI) * 0.18);
      } else if (actU >= 0.84 && !this.groomSparkleFired) {
        this.groomSparkleFired = true;
        this.headMount.updateMatrixWorld(false);
        for (const k of [0, 1]) {
          const sPos = this.tmpFxPos
            .set(act.side * (0.44 + k * 0.14), 0.16 - k * 0.16, 0.32)
            .applyMatrix4(this.headMount.matrixWorld)
            .clone();
          this.spawnFx('sparkle', sPos, new THREE.Vector3(act.side * 0.12, 0.26, 0.04), 0.22 - k * 0.04, 0.65);
        }
      }
    } else if (act && act.kind === 'knead') {
      targetKnead = smoothstep(0.0, 0.14, actU) * (1 - smoothstep(0.84, 1.0, actU));
      this.kneadPhase += dt * 4.4;
    } else if (act && act.kind === 'scratch') {
      // 整体包络：抬起 -> 挠 -> 放下 -> 换另一侧再挠一次
      targetScratch = smoothstep(0.0, 0.12, actU) * (1 - smoothstep(0.86, 1.0, actU));
      if (targetScratch > 0.001) this.scratchPhase += dt * 11.5;
      // 单侧抬起包络：前段挠一侧，后段换另一侧
      if (actU >= 0.08 && actU < 0.55) {
        const env = Math.sin(Math.min(1, (actU - 0.08) / 0.47) * Math.PI);
        if (act.side < 0) targetScratchL = env;
        else targetScratchR = env;
      } else if (actU >= 0.55 && actU < 0.92) {
        const env = Math.sin(Math.min(1, (actU - 0.55) / 0.37) * Math.PI);
        if (act.side < 0) targetScratchR = env;
        else targetScratchL = env;
      }
    } else if (act && act.kind === 'sing') {
      // 张嘴随节拍开合；每次过阈值生成一个音符并按变调音高唱一声
      const pulse = 0.5 + 0.5 * Math.sin((t - act.t0) * 8.0);
      targetSing = actEnv * (0.28 + 0.62 * pulse);
      const noteTimes = [0.08, 0.28, 0.48, 0.68, 0.86];
      if (this.singNoteIndex < noteTimes.length && actU >= noteTimes[this.singNoteIndex]) {
        this.singNoteIndex += 1;
        this.headMount.updateMatrixWorld(false);
        const side = this.singNoteIndex % 2 === 0 ? -1 : 1;
        const notePos = this.tmpFxPos
          .set(side * 0.30, 1.12 + Math.random() * 0.12, 0.16)
          .applyMatrix4(this.headMount.matrixWorld)
          .clone();
        this.spawnFx('note', notePos, new THREE.Vector3(side * 0.05, 0.30, 0), 0.18, 1.5);
        const rate = 0.86 + this.singNoteIndex * 0.055;
        const voice = pickVoice(this.species, 'happy') ?? (this.species === 'dog' ? 'dog-happy-bark1' : 'cat-happy-mew');
        this.sfx(() =>
          catAudio.playVoice(voice, {
            gain: 0.26,
            rate,
            onFallback: this.species === 'dog' ? () => catAudio.playBark() : undefined,
          }),
        );
      }
    } else if (act && act.kind === 'dance') {
      // 四拍循环：左右摆身 + 弹跳，每拍在身体外侧冒一颗 sparkle
      targetDance = actEnv;
      this.dancePhase += dt * 5.2;
      const beat = Math.floor(this.dancePhase / Math.PI);
      if (beat !== this.danceBeat) {
        this.danceBeat = beat;
        const side = beat % 2 === 0 ? -1 : 1;
        this.spawnFx(
          'sparkle',
          new THREE.Vector3(this.homePos.x + side * 0.55, this.homePos.y + 0.95, this.homePos.z + 0.30),
          new THREE.Vector3(side * 0.12, 0.30, 0.02),
          0.16 + Math.random() * 0.06,
          0.8,
        );
      }
    }

    // 泡泡浴眯眼：并入打盹眼皮通道，不直接调 triggerDozeDemo（会与待机打盹互相覆盖）
    targetDozeLid = Math.max(targetDozeLid, this.bathSquint * 0.6);
    this.dozeLidClose += (targetDozeLid - this.dozeLidClose) * approach(12, dt);
    this.dozeNod += (targetDozeNod - this.dozeNod) * approach(9, dt);
    this.yawnAmt += (targetYawn - this.yawnAmt) * approach(12, dt);
    this.stretchAmt += (targetStretch - this.stretchAmt) * approach(8, dt);
    this.groomAmt += (targetGroom - this.groomAmt) * approach(12, dt);
    this.groomLickAmt += (targetGroomLick - this.groomLickAmt) * approach(18, dt);
    this.groomEarPressL += (targetEarPressL - this.groomEarPressL) * approach(16, dt);
    this.groomEarPressR += (targetEarPressR - this.groomEarPressR) * approach(16, dt);
    this.kneadAmt += (targetKnead - this.kneadAmt) * approach(9, dt);
    this.scratchAmt += (targetScratch - this.scratchAmt) * approach(10, dt);
    this.singAmt += (targetSing - this.singAmt) * approach(16, dt);
    this.danceAmt += (targetDance - this.danceAmt) * approach(10, dt);
    this.scratchAmtL += (targetScratchL - this.scratchAmtL) * approach(14, dt);
    this.scratchAmtR += (targetScratchR - this.scratchAmtR) * approach(14, dt);

    // 进食/饮水：feedAmt 整体包络，feedLickAmt 舔食强度，末段抬头回味
    let targetFeed = 0;
    let targetFeedLick = 0;
    let targetFeedChew = 0;
    let targetCamPush = 0;
    let targetCamLift = 0;
    if (this.feedItem !== 'none') {
      const fd = this.feedUntil - this.feedPhase;
      const since = t - this.feedPhase;
      if (since <= fd + 1.6) {
        const u = fd > 0.001 ? clamp(since / fd, 0, 1) : 1;
        // 前 12% 低头靠近，后 14% 抬头；中间保持俯身舔食
        targetFeed = smoothstep(0.0, 0.12, u) * (1 - smoothstep(0.86, 1.0, u));
        if (u > 0.14 && u < 0.84) {
          targetFeedLick = 1;
        }
        if (u >= 0.35 && u <= 0.75) {
          targetFeedChew = 1;
        }
        if (this.feedItem === 'fish') {
          targetCamPush = -0.08 * smoothstep(0, 0.12, u) * (1 - smoothstep(0.86, 1, u));
          if (this.feedFishMesh) {
            // 叼起：鱼随头抬 0.15 再落回碟面（不做挂头骨骼）
            const lift = smoothstep(0.12, 0.18, u) * (1 - smoothstep(0.26, 0.36, u));
            this.feedFishMesh.position.y = FISH_REST_Y + lift * 0.15 * PROP_SCALE;
          }
        }
        if (this.feedItem === 'can') {
          targetCamLift = 5 * smoothstep(0.12, 0.20, u) * (1 - smoothstep(0.86, 1, u));
          this.updateCanLid(u);
          this.spawnCanSparkle(t, u);
        }
        this.camPush += (targetCamPush - this.camPush) * approach(8, dt);
        this.camLift += (targetCamLift - this.camLift) * approach(8, dt);
        if (since > fd) {
          // 超出时长：淡出收起道具
          targetFeed = Math.max(0, 1 - (since - fd) / 1.6);
          targetFeedLick = 0;
          targetFeedChew = 0;
          if (!this.feedFinishedFx) {
            this.feedFinishedFx = true;
            this.onFeedFinished();
          }
        }
      } else {
        // 淡出窗口已过：收起道具。收尾原先写在上面的分支里，
        // 但进入条件 t < feedUntil + 1.6 与这里的 since > fd + 1.6 互斥，永远进不来，
        // 鱼/罐头/骨头/水碗会一直留在面前。
        this.feedItem = 'none';
        this.camPush = 0;
        this.camLift = 0;
        if (this.feedGroup) this.feedGroup.visible = false;
      }
    }
    this.feedAmt += (targetFeed - this.feedAmt) * approach(7, dt);
    this.feedLickAmt += (targetFeedLick - this.feedLickAmt) * approach(9, dt);
    this.feedChewAmt += (targetFeedChew - this.feedChewAmt) * approach(9, dt);
    this.feedItemAmt += ((this.feedItem !== 'none' ? 1 : 0) - this.feedItemAmt) * approach(8, dt);
    if (this.feedGroup) {
      this.feedGroup.visible = this.feedItemAmt > 0.004;
      this.feedGroup.scale.setScalar(Math.max(0.001, this.feedItemAmt));
    }
    if (this.feedAmt > 0.001) this.feedLickPhase = (this.feedLickPhase + dt * (this.feedItem === 'bone' ? 5.2 : 9.0) * this.feedAmt) % (Math.PI * 2);

    // 洗澡演出（与喂食互斥：开始任一时都已 resetStageProps）
    this.updateBathStage(dt, t);

    // 抓老鼠：老鼠沿身前窜动，猫追着摆头并在接近峰值时扑击
    let targetHunt = 0;
    if (this.huntUntil > -100) {
      const since = t - this.huntStartAt;
      const total = this.huntUntil - this.huntStartAt;
      if (since <= total) {
        targetHunt = smoothstep(0.0, 0.10, since / Math.max(0.001, total)) * (1 - smoothstep(0.88, 1.0, since / Math.max(0.001, total)));
      } else {
        targetHunt = Math.max(0, 1 - (since - total) / 1.0);
        if (since > total + 1.0) {
          this.huntUntil = -100;
          if (this.huntGroup) this.huntGroup.visible = false;
        }
      }
      if (targetHunt > 0.001) this.huntPhase += dt * 2.4;
      // 每半个周期在老鼠到达一侧时触发一次扑击脉冲
      const cyc = this.huntPhase % Math.PI;
      this.huntPounce = Math.max(0, Math.sin(cyc) ** 6);
    } else {
      this.huntPounce = 0;
    }
    this.huntAmt += (targetHunt - this.huntAmt) * approach(8, dt);
    this.travelAmt += (this.travelTarget - this.travelAmt) * approach(8, dt);

    if (this.travelGroup) {
      this.travelGroup.visible = this.travelAmt > 0.004;
      this.travelGroup.scale.setScalar(Math.max(0.001, this.travelAmt));
    }
    if (this.huntGroup && this.huntMouseMesh) {
      // 道具要落在前爪之外：坐姿前爪一直伸到 z≈0.8，贴地放会被整只挡住
      const isBall = this.huntPropKind === 'ball';
      const mz = isBall ? 1.0 : 0.92;
      const mx = Math.sin(this.huntPhase) * (isBall ? 0.34 : 0.40);
      // 道具放大后，落地高度必须按实际半径/半高计算，否则会陷进地板
      const my = isBall
        ? 0.082 * PROP_SCALE + Math.abs(Math.cos(this.huntPhase)) * 0.155
        : 0.055 * 0.86 * PROP_SCALE + Math.abs(Math.cos(this.huntPhase)) * 0.045;
      this.huntGroup.visible = this.huntAmt > 0.004;
      this.huntGroup.position.set(mx, my, mz);
      this.huntGroup.scale.setScalar(Math.max(0.001, this.huntAmt));
      this.huntMouseMesh.visible = this.huntPropKind === 'mouse';
      if (this.huntMouseMesh.visible) {
        this.huntMouseMesh.rotation.y = Math.cos(this.huntPhase) > 0 ? 0.5 : -0.5;
      }
      if (this.huntBallMesh) {
        this.huntBallMesh.visible = this.huntPropKind === 'ball';
        if (this.huntBallMesh.visible) {
          // 球自转与老鼠朝向分开算：绕 X 滚动 + 轻微偏转，避免看起来在「抖」
          const spin = this.huntPhase * 1.7;
          this.huntBallMesh.rotation.x = spin;
          this.huntBallMesh.rotation.z = spin * 0.35;
        }
      }
    }

    const anyCozySquint =
      (petActive || this.chinAmt > 0.25 || this.kneadAmt > 0.30) &&
      !this.privacyMode &&
      !this.isCross &&
      !scruffWanted &&
      !boopActive;
    this.squintAmt += ((anyCozySquint ? 1 : 0) - this.squintAmt) * approach(boopActive ? 32 : 12, dt);

    // 3) Contact shadow follows the Edge-Peek slide
    this.catShadow.visible = this.shadowEnabled && this.chromaKeyBg === null && peek < 0.35;

    // 4) Spine lean, hunch, squash & breathing on continuous one-piece body (+ scruff lift & pendulum!)
    const peekCalm = 1 - peek;
    // 步态与躺卧通道：amt 为 0 时下面所有项均为 0，与原始坐姿逐帧等价
    const GAIT_W = this.gait.amt * peekCalm;
    if (GAIT_W > 0.001) this.gait.phase += dt * this.gait.speed * Math.PI * 2;
    const gaitPhase = this.gait.phase;
    const prone = this.proneAmt * peekCalm;
    // 犬类姿态/动作通道（猫时为全零，写入量均为 0）
    this.applyDogPose(dt, gaitPhase, GAIT_W, prone);
    this.applyCatStance(dt, gaitPhase, GAIT_W, prone);
    let targetShift = 0;
    if (scruff > 0.08) targetShift = -this.scruffSwing * 0.19 * scruff;
    else if (peekWanted) targetShift = 0;
    else if (this.kneadAmt > 0.05) {
      targetShift = Math.sin(this.kneadPhase) * 0.06 * this.kneadAmt;
    }

    const targetHunch = scruff > 0.1
      ? -0.04 * scruff
      : peekWanted
        ? 0
        : curious * 0.07 + this.stretchAmt * 0.16 + this.kneadAmt * 0.06 + (petActive ? -0.05 : 0);
    // 睡姿：三项都在既有 sleepAmt 姿态上叠加，权重全部乘 sleepAmt * peekCalm，
    // 让位给贴边偷看（peek）与被拎（scruff）通道。
    // 狗的独立四足躯干由 applyDogPose 负责伏卧/侧躺；这里只压猫的一体式头身壳，
    // 否则狗睡着时会同时被猫式 squash 和犬式身体下沉拉扯。
    const sleepSquash =
      this.species === 'dog'
        ? 0
        : this.sleepPose === 'side'
          ? 0.26
          : this.sleepPose === 'sprawl'
            ? 0.30
            : 0.20;
    const sleepBelly =
      this.species === 'dog'
        ? 0
        : this.sleepPose === 'side'
          ? 0.15
          : this.sleepPose === 'sprawl'
            ? 0.20
            : 0.095;
    const targetSquash =
      (this.sleepAmt * sleepSquash +
        (petActive ? 0.06 : 0) +
        this.dozeNod * 0.07 -
        curious * 0.04 -
        this.yawnAmt * 0.06 -
        this.stretchAmt * 0.12 -
        scruff * 0.07) *
        peekCalm +
      (petActive ? 0.025 * peek : 0) +
      Math.sin(t * 2.0) * 0.014 * (this.powerSave && this.peekEdge !== 'none' ? 0 : 1);

    // Suppress lateral spine-lean (e.g. mousing -0.24) during sideways ±1.28 rad Edge-Peek so it NEVER
    // rotates into an asymmetric ±29px vertical head shift that strands one paw and buries the other!
    this.bend.x = this.sShift.step(targetShift * peekCalm, dt) * peekCalm;
    this.bend.z = this.sHunch.step(targetHunch * peekCalm, dt) * peekCalm;
    this.bend.squash = this.sSquash.step(targetSquash, dt);
    this.bend.bellySwell =
      (this.sleepAmt * sleepBelly - scruff * 0.16 - this.stretchAmt * 0.05) * peekCalm;

    // 步态：躯干左右摇摆 + 上下起伏（四爪相位见 updatePaw）
    if (GAIT_W > 0.001) {
      this.bend.x += Math.sin(gaitPhase) * 0.050 * GAIT_W;
      this.bend.squash += Math.sin(gaitPhase * 2) * 0.030 * GAIT_W;
    }
    // 跳舞：原地左右摆身 + 弹跳（不依赖容器位移）
    if (this.danceAmt > 0.001) {
      this.bend.x += Math.sin(this.dancePhase) * 0.11 * this.danceAmt;
      this.bend.squash += (0.02 + 0.05 * Math.abs(Math.sin(this.dancePhase * 2))) * this.danceAmt;
    }
    // 躺卧：压低躯干、腹部外扩，配合下方根节点旋转
    if (prone > 0.001) {
      this.bend.squash += prone * 0.22;
      this.bend.bellySwell += prone * 0.10;
    }

    // Lift gently within top frustum headroom & true scruff-pivoted pendulum-swing when scruffed, OR dock head-only flush against screen edge when peeking!
    // 睡姿侧倾：侧躺偏一侧、摊平略回正，醒来随 sleepAmt 一起消退
    const sleepRollTarget =
      this.species === 'dog'
        ? 0
        : (this.sleepPose === 'side' ? 0.28 : this.sleepPose === 'sprawl' ? -0.10 : 0) *
          this.sleepAmt *
          peekCalm;
    this.sleepRoll += (sleepRollTarget - this.sleepRoll) * approach(6, dt);
    if (Math.abs(this.sleepRoll) < 0.001) this.sleepRoll = 0;

    const baseRotZ = clamp(scruff * this.scruffSwing * 0.21, -0.38, 0.38) + this.sleepRoll;
    const baseRootX = this.homePos.x + Math.sin(baseRotZ) * 1.32;
    const baseRootY =
      this.homePos.y + scruff * 0.08 + (1 - Math.cos(baseRotZ)) * 0.55 + Math.abs(this.sleepRoll) * 0.22;
    const baseRootZ = this.homePos.z;

    const peekEdgeSign = this.peekVisualEdge === 'left' ? -1 : 1;
    const peekInwardDir = -peekEdgeSign;
    const peekHeadY = this.camAnchor.y + 0.08;
    const peekZPlane = this.homePos.z + 0.35;

    if (peek > 0.004) {
      this.camera.updateMatrixWorld(false);
      // Use true scaled head height (`HEAD_CY * catRoot.scale.y`) and exact perspective frustum edge X at `(peekHeadY, peekZPlane)`!
      const hWorld = HEAD_CY * this.catRoot.scale.y;
      const extraPop = this.peekHover * 0.12;
      const headBorderX = this.frustumEdgeX(peekEdgeSign, peekHeadY, peekZPlane);
      const goalRotZ = peekEdgeSign * 1.28;
      const wantHeadX = headBorderX + peekInwardDir * (0.34 + extraPop);

      const goalRootX = wantHeadX + Math.sin(goalRotZ) * hWorld;
      const goalRootY = peekHeadY - Math.cos(goalRotZ) * hWorld;
      this.catRoot.position.set(
        mix(baseRootX, goalRootX, peek),
        mix(baseRootY, goalRootY, peek),
        mix(baseRootZ, peekZPlane, peek),
      );
      this.catRoot.rotation.z = mix(baseRotZ, goalRotZ, peek);
      this.catRoot.updateMatrixWorld(true);
    } else {
      this.catRoot.position.set(baseRootX, baseRootY, baseRootZ);
      this.catRoot.rotation.z = baseRotZ;
    }

    // 步态/躺卧对根节点的额外姿态。rotation.x / rotation.y 无其它写入点，故无条件赋值（通道关闭时归零）。
    // 猫：走/跑整体前倾约 43°，同时抬高根节点，让前后爪落到地面高度；仰躺翻到背部。
    // 狗：犬身本来就是水平的，根节点只留轻微起伏，姿态全部交给犬身与四条腿。
    const dogMode = this.species === 'dog';
    // 横向行走朝向：平滑偏航 ±90°，让头与身子转向行进方向。
    // rotation.order 为 YXZ，偏航最后作用，不会打乱躺卧的翻滚与鼻尖朝向。
    this.roamFacing += (this.roamFacingTarget - this.roamFacing) * approach(9, dt);
    if (this.roamFacingTarget === 0 && Math.abs(this.roamFacing) < 0.001) this.roamFacing = 0;
    // 横向行走必须整体侧身 ±90°：外壳的位移恒沿水平 X，身体只转 3/4（旧版曾用 38°）
    // 会让朝向与行进方向差出 50° 以上，四腿沿身体轴前后摆，看起来是在横向滑走。
    const yawScale = Math.PI / 2;
    const gaitYaw = this.roamFacing * yawScale * peekCalm;
    // 退场：整转 180° 背对镜头走开。走姿收起的过渡期（stanceAmt 未到 1）也只是短短几步，
    // 用比步态朝向更快的进给让「调头」先完成，避免看起来在倒退。
    this.exitTurn += (this.exitTurnTarget - this.exitTurn) * approach(12, dt);
    if (this.exitTurnTarget === 0 && this.exitTurn < 0.001) this.exitTurn = 0;
    const exitYaw = this.exitTurn * Math.PI;
    // 猫站起后由四足躯干承担姿态：根节点只留轻微起伏，不再整体前倾
    const catStance = this.species === 'cat' ? this.stanceAmt : 0;
    const catLean = GAIT_W * 0.75 * (1 - catStance);
    this.catRoot.rotation.x = dogMode
      ? prone * -0.06
      : prone * -1.42 + catLean + Math.sin(gaitPhase * 2) * 0.020 * GAIT_W;
    this.catRoot.rotation.y =
      (dogMode ? 0 : prone * Math.PI) + gaitYaw + exitYaw + (dogMode ? this.dogSitAmt * DOG_SIT_SIDE_YAW : 0);
    if (GAIT_W > 0.001 || prone > 0.001) {
      this.catRoot.rotation.z += Math.sin(gaitPhase) * 0.030 * GAIT_W * (dogMode ? 0.4 : 1);
      if (!dogMode) {
        this.catRoot.position.y += GAIT_W * 0.28 * (1 - catStance) + prone * 0.52;
        this.catRoot.position.z += GAIT_W * 0.05 * (1 - catStance) - prone * 0.42;
      }
      this.catRoot.updateMatrixWorld(true);
    }
    const scruffSwingClamped = clamp(this.scruffSwing, -1.6, 1.6);
    for (let hi = 0; hi < this.hindPaws.length; hi++) {
      const hp = this.hindPaws[hi];
      // 后爪与前爪反相（对角步态），躺卧时向后伸并外展
      const legPhase = gaitPhase + (hi === 0 ? Math.PI : 0);
      const lift = Math.max(0, Math.sin(legPhase)) * GAIT_W;
      const swing = Math.cos(legPhase) * GAIT_W;
      hp.mesh.visible = peek < 0.30 && !dogMode && catStance < 0.35;
      hp.mesh.position.set(
        hp.baseX * (1 - scruff * 0.28 + prone * 0.30) + scruff * scruffSwingClamped * 0.04 + swing * 0.085,
        hp.baseY - scruff * 0.10 + Math.abs(scruffSwingClamped) * scruff * 0.015 + lift * 0.075,
        hp.baseZ + scruff * 0.05 - prone * 0.28 + swing * 0.055,
      );
      // 抓痒：后腿抬起并向身侧内收，配合挠动小幅抖动。hi===0 对应 s=-1（左侧）
      const scratchW = hi === 0 ? this.scratchAmtL : this.scratchAmtR;
      if (scratchW > 0.001) {
        const wob = Math.sin(this.scratchPhase) * 0.045 * scratchW;
        const inward = -Math.sign(hp.baseX) * 0.26 * scratchW;
        hp.mesh.position.x += inward + wob;
        hp.mesh.position.y += 0.30 * scratchW;
        hp.mesh.position.z += 0.10 * scratchW;
        hp.mesh.position.y += wob * 0.5;
      }
      hp.mesh.rotation.x = scruff * 0.45 + lift * 0.55 - scratchW * 1.15;
      hp.mesh.rotation.z = scruff * scruffSwingClamped * 0.14 + scratchW * 0.35 * -Math.sign(hp.baseX);
    }

    // 5) Head pose & silky eye tracking (screen-center basis on desktop prevents corner eye-rolling!)
    const localGx = Math.tanh(this.cursorNdc.x * 1.45);
    const localGy = Math.tanh(this.cursorNdc.y * 1.35);
    let gx = localGx;
    let gy = localGy;
    if (this.eyeGazeMode === 'screen' && this.hasGlobalScreenCursor && !this.embedded) {
      const screenDx = clamp((this.lastMouseNX - 0.5) * 2, -1, 1);
      // 3D gaze +Y is UP, whereas lastMouseNY is Y-down (0 = top edge, 1 = bottom edge)
      const screenDyUp = clamp((0.5 - this.lastMouseNY) * 2, -1, 1);
      const screenGx = Math.tanh(screenDx * 1.15);
      // Keep upward gaze gentle so working near the top of the screen never looks like rolling eyes back
      const screenGy = Math.tanh(screenDyUp * (screenDyUp > 0 ? 0.82 : 1.05));
      const localDist = Math.hypot(this.lastCursorRelX - 0.5, this.lastCursorRelY - 0.42);
      const localBlend = this.cursorOverCat ? 1 : 1 - smoothstep(0.38, 0.82, localDist);
      gx = mix(screenGx, localGx, localBlend);
      gy = mix(screenGy, localGy, localBlend);
    }
    const lookCursor = t - this.cursorActiveAt < 2.5;

    let targetYaw = 0;
    let targetPitch = -0.03;
    let targetRoll = 0;
    let targetGazeX = 0;
    let targetGazeY = 0;

    if (this.privacyMode) {
      // Gentle shy head tilt while covering both eyes with plush paws!
      targetPitch = 0.09;
      targetRoll = 0.05;
    } else if (this.asleep) {
      if (this.species === 'dog') {
        // 狗的伏卧/侧躺由 applyDogPose 统一计算头俯仰、侧滚和下沉，避免两套睡姿叠加。
        targetPitch = 0;
        targetRoll = 0;
        targetYaw = 0;
      } else if (this.sleepPose === 'side') {
        // 睡姿决定头部：卷睡侧偏、侧躺偏头、摊平贴地
        targetPitch = 0.14;
        targetRoll = 0.20;
      } else if (this.sleepPose === 'sprawl') {
        targetPitch = 0.24;
        targetRoll = -0.06;
      } else {
        targetPitch = 0.16;
        targetRoll = 0.08;
        targetYaw = -0.10;
      }
    } else if (scruff > 0.15) {
      targetPitch = -0.08;
      targetRoll = -this.scruffSwing * 0.10 * scruff;
      targetGazeX = clamp(this.scruffSwing * 0.45, -0.75, 0.75);
      targetGazeY = 0.15;
    } else if (this.chinAmt > 0.2) {
      this.rub += dt * 3.6;
      targetPitch = -0.22 * this.chinAmt;
      targetRoll = Math.sin(this.rub) * 0.11 * this.chinAmt;
    } else if (petActive) {
      this.rub += dt * 4.5;
      targetYaw = this.petX * 0.16;
      targetPitch = -0.10;
      targetRoll = Math.sin(this.rub) * 0.14;
    } else if (this.peekEdge !== 'none' && this.eyesFollowCursor && !this.powerSave) {
      // 贴边态专属：头维持探头姿态不动，只让瞳孔跟随屏幕光标。
      // 这里刻意不参考 lookCursor：光标停下后瞳孔就停在最后方向，不主动回正。
      // 整只猫已绕 Z 轴转过 ±1.28rad，须把屏幕方向反旋回头部局部，否则「向右看」会变成「向上看」。
      const peekTheta = this.peekVisualEdge === 'left' ? -1.28 : 1.28;
      const cosT = Math.cos(peekTheta);
      const sinT = Math.sin(peekTheta);
      // 朝屏幕外的分量压到 0.3：贴着边缘时它只能往屏幕里看，不会把瞳孔顶到眼眶外
      const screenX =
        this.peekVisualEdge === 'left' ? (gx < 0 ? gx * 0.3 : gx) : gx > 0 ? gx * 0.3 : gx;
      let localEyeX = screenX * cosT + gy * sinT;
      let localEyeY = -screenX * sinT + gy * cosT;
      const eyeMag = Math.hypot(localEyeX, localEyeY);
      if (eyeMag > 0.5) {
        localEyeX = (localEyeX / eyeMag) * 0.5;
        localEyeY = (localEyeY / eyeMag) * 0.5;
      }
      targetGazeX = localEyeX;
      targetGazeY = localEyeY;
    } else if (this.eyesFollowCursor && lookCursor && curiousNow) {
      targetYaw = gx * (0.20 + curious * 0.14);
      targetPitch = -0.04 - gy * 0.14;
      targetRoll = gx * (0.05 + curious * 0.13);
      targetGazeX = gx;
      targetGazeY = gy;
    }

    if (act) {
      if (act.kind === 'tilt') targetRoll += act.side * 0.19 * actEnv;
      if (act.kind === 'look') {
        targetYaw += act.side * 0.22 * actEnv;
        targetGazeX = mix(targetGazeX, act.side * 0.85, actEnv);
      }
      if (act.kind === 'doze') {
        targetPitch += this.dozeNod * 0.30;
        targetRoll += dozeRoll;
        if (actU >= 0.54) {
          const post = (actU - 0.54) / 0.46;
          targetGazeX = Math.sin(Math.min(1, post / 0.65) * Math.PI * 2) * 0.78;
          targetGazeY = 0.12;
        }
      }
      if (act.kind === 'yawn') {
        targetPitch -= this.yawnAmt * 0.22;
        targetRoll += dozeRoll;
      }
      if (act.kind === 'stretch') {
        targetPitch -= this.stretchAmt * 0.16;
      }
      if (act.kind === 'groom') {
        targetPitch += groomPitch;
        targetRoll += groomRoll;
      }
      if (act.kind === 'knead') {
        targetPitch += 0.06 * this.kneadAmt;
        targetRoll += Math.sin(this.kneadPhase) * 0.08 * this.kneadAmt;
      }
      if (act.kind === 'scratch') {
        // 扭头看向被抓的一侧，并随挠动轻晃
        targetYaw += (this.scratchAmtL - this.scratchAmtR) * 0.26;
        targetPitch += 0.04 * this.scratchAmt;
        targetRoll += Math.sin(this.scratchPhase * 0.5) * 0.05 * this.scratchAmt;
      }
      if (act.kind === 'sing') {
        targetPitch -= this.singAmt * 0.08;
        targetRoll += Math.sin((t - act.t0) * 8.0) * 0.10 * this.singAmt;
      }
      if (act.kind === 'dance') {
        targetPitch += Math.sin(this.dancePhase * 2) * 0.04 * this.danceAmt;
        targetRoll += Math.sin(this.dancePhase) * 0.16 * this.danceAmt;
        targetYaw += Math.sin(this.dancePhase * 0.5) * 0.10 * this.danceAmt;
      }
    }
    // 旅游姿态：叼着行李箱，头微低、身体略前倾。
    if (this.travelAmt > 0.001) {
      targetPitch += 0.12 * this.travelAmt;
      targetGazeY -= 0.20 * this.travelAmt;
    }
    // 抓老鼠姿态：头追老鼠左右摆，扑击瞬间前倾。
    if (this.huntAmt > 0.001) {
      const mxDir = Math.sin(this.huntPhase);
      targetYaw += mxDir * 0.30 * this.huntAmt;
      targetPitch += (0.10 + this.huntPounce * 0.16) * this.huntAmt;
      targetRoll += mxDir * 0.07 * this.huntAmt;
      targetGazeX = mix(targetGazeX, clamp(mxDir * 1.25, -1, 1), this.huntAmt);
      targetGazeY = mix(targetGazeY, -0.32, this.huntAmt);
    }
    // 泡泡浴狗扑盆：前倾脉冲（形状类似 hunt 扑击，独立变量）
    if (this.bathPounce > 0.001) {
      targetPitch += this.bathPounce * 0.28;
      targetGazeY -= this.bathPounce * 0.40;
    }
    // 进食/饮水姿态：低头俯身，舔食时小幅点头。与 idleAct 无关，独立于动作包络。
    if (this.feedAmt > 0.001) {
      const lickBob = Math.sin(this.feedLickPhase) * 0.055 * this.feedLickAmt * (this.feedItem === 'bone' ? 0.45 : 1);
      targetPitch += this.feedAmt * 0.30 + lickBob;
      // 狗吃罐头把脸埋得更深：包络已到 1，靠额外俯仰量表达
      if (this.feedItem === 'can' && this.species === 'dog') {
        targetPitch += this.feedAmt * 0.10;
      }
      // 咀嚼：头部小幅上下 + 耳朵轻颤（不新增姿态通道，直接叠加到既有目标值）
      const chewWave = Math.sin(this.feedLickPhase * 0.5);
      targetPitch += chewWave * 0.03 * this.feedChewAmt;
      targetEarPressL += chewWave * 0.04 * this.feedChewAmt;
      targetEarPressR += chewWave * 0.04 * this.feedChewAmt;
      targetGazeY -= this.feedAmt * 0.55;
      targetGazeX *= 1 - this.feedAmt * 0.7;
    }
    if (this.tailGlanceAmt > 0.05) {
      targetYaw = mix(targetYaw, 0.30, this.tailGlanceAmt * 0.82);
      targetGazeX = mix(targetGazeX, 0.90, this.tailGlanceAmt * 0.85);
      targetGazeY = mix(targetGazeY, -0.32, this.tailGlanceAmt * 0.6);
    }
    if (cross > 0.05) {
      targetYaw = mix(targetYaw, this.crossHuffDir * 0.20, cross * 0.65);
      targetGazeX = mix(targetGazeX, this.crossHuffDir * 0.72, cross * 0.65);
    }
    if (this.tailYowlAmt > 0.02) {
      targetPitch -= this.tailYowlAmt * 0.10;
    }

    const wakeEl = t - this.wakeAt;
    const wakeShake = wakeEl >= 0 && wakeEl < 0.55 ? Math.sin(wakeEl * 36) * 0.20 * (1 - wakeEl / 0.55) : 0;

    const dizzyPost = dizzy * (1 - scruff * 0.55);
    if (dizzyPost > 0.01) {
      targetRoll += Math.sin(this.dizzyWobblePhase) * 0.20 * dizzyPost;
      targetYaw += Math.cos(this.dizzyWobblePhase * 0.5) * 0.14 * dizzyPost;
      targetPitch += (-0.04 + Math.sin(this.dizzyWobblePhase * 2) * 0.05) * dizzyPost;
    }
    const dizzyRem = this.dizzyUntil - t;
    const dizzyRecoveryShake =
      !scruffWanted && dizzy > 0.12 && dizzyRem > 0 && dizzyRem < 0.42
        ? Math.sin((1 - dizzyRem / 0.42) * Math.PI * 6) * 0.24 * (dizzyRem / 0.42)
        : 0;

    if (prone > 0.001) {
      // 猫仰躺：躯干翻转后头部反向抬起朝向镜头；狗伏卧（sphinx）只轻抬，不翻转
      targetPitch += prone * (this.species === 'dog' ? 0 : 0.95);
    }
    // 犬类动作（叫/嗅/伏卧）对头部俯仰的附加量，放在所有分支之后生效
    if (this.species === 'dog') targetPitch += this.dogHeadPitch;
    // 犬侧坐：身体已侧转 DOG_SIT_SIDE_YAW，头反向转回、面向用户（转侧身坐但脸朝镜头）
    if (this.species === 'dog' && this.dogSitAmt > 0.01) {
      targetYaw -= this.dogSitAmt * DOG_SIT_SIDE_YAW;
    }
    this.headRot.pitch = this.sPitch.step(targetPitch, dt);
    this.headRot.yaw = this.sYaw.step(targetYaw, dt);
    this.headRot.roll = this.sRoll.step(targetRoll, dt) + wakeShake + this.boopShake + dizzyRecoveryShake;

    // Deform one-piece body+head smoothly & sync headMount + optional collar!
    this.deformCatBody();
    this.placeHeadAndCollar();
    this.updateDogNeck();
    this.updateCatNeck();

    // Sync 3D yawn & angry "老吴~" feline "ω"-lipped yowl mouth (wide open on "老", pursing into rounded "O" on "吴~").
    // Note: tailYowlAmt NEVER closes the eyes so angry V-eyes stay fierce & wide open.
    const mouthOpen = Math.max(this.yawnAmt, this.tailYowlAmt, this.singAmt);
    if (mouthOpen > 0.04) {
      const y = Math.min(1, mouthOpen);
      const isYowl = this.tailYowlAmt > Math.max(this.yawnAmt, this.singAmt);
      if (isYowl) {
        this.yawnGroup.visible = false;
        this.yowlGroup.visible = true;
        const sx = (0.48 + 0.54 * y) * this.tailYowlWidth;
        const sy = 0.16 + 0.86 * y;
        this.yowlGroup.scale.set(sx, sy, 1);
      } else {
        this.yowlGroup.visible = false;
        this.yawnGroup.visible = true;
        this.yawnGroup.scale.set(0.45 + 0.55 * y, 0.14 + 0.86 * y, 1);
      }
      const showRestMouth = this.mouthEnabled && mouthOpen < 0.09;
      this.mouthTube.mesh.visible = showRestMouth;
      this.blepMesh.visible = showRestMouth && this.showRestTongue;
    } else {
      this.yawnGroup.visible = false;
      this.yowlGroup.visible = false;
      this.mouthTube.mesh.visible = this.mouthEnabled;
      this.blepMesh.visible = this.showRestTongue;
    }
    this.updateDogSideMouthVisibility();
    if (this.groomLickAmt > 0.08) {
      this.lickTongueMesh.visible = true;
      const baseZ = this.surfaceZ(0, -0.112) + 0.032;
      const ls = 0.4 + 0.65 * Math.min(1, this.groomLickAmt);
      this.lickTongueMesh.position.set(0, -0.112, baseZ);
      this.lickTongueMesh.scale.set(0.88 * ls, 1.08 * ls, 1);
    } else {
      this.lickTongueMesh.visible = false;
    }
    if (this.noseMesh) {
      this.noseMesh.position.y =
        this.noseBaseY +
        this.boopCrossEye * 0.018 +
        Math.max(this.yawnAmt, this.tailYowlAmt * 0.85) * 0.014;
    }

    // 5b) Smooth drop-on gaming headset animation + reactive KuroCat-lime/cyan RGB earcup glow!
    const hsVal = clamp(this.sHeadset.step(this.headsetOn ? 1 : 0, dt), 0, 1.18);
    if (hsVal > 0.015) {
      this.headsetGroup.visible = true;
      const settled = Math.min(1, hsVal);
      const dropOffset = (1 - settled) * 0.42;
      const sc = mix(0.84, 1.0, settled) + Math.max(0, hsVal - 1) * 0.14;
      this.headsetGroup.position.set(0, dropOffset, 0);
      this.headsetGroup.scale.setScalar(sc);
      const rgbMix = 0.5 + 0.5 * Math.sin(t * 2.3 + this.excite * 2.0);
      // Smoothly breathe between KuroCat neon-lime (#d4f53d) and electric gaming cyan (#3df2e8)
      const pulse = 0.88 + 0.12 * Math.sin(t * 5.2) + this.excite * 0.16;
      const r = clamp(mix(0.83, 0.24, rgbMix * 0.58) * pulse, 0, 1);
      const g = clamp(mix(0.96, 0.95, rgbMix * 0.58) * pulse, 0, 1);
      const b = clamp(mix(0.24, 0.92, rgbMix * 0.58) * pulse, 0, 1);
      this.headsetLedMat.color.setRGB(r, g, b);
      const micPulse = 0.78 + 0.22 * Math.sin(t * 3.8);
      this.headsetMicLedMat.color.setRGB(0.22 * micPulse, 0.97 * micPulse, 0.82 * micPulse);
    } else {
      this.headsetGroup.visible = false;
    }

    // 省电档贴边：瞳孔冻结在停下的位置，不因弹簧回正而移动
    const gazeFrozen = this.powerSave && this.peekEdge !== 'none';
    const gazeX = gazeFrozen ? this.sGazeX.x : this.sGazeX.step(targetGazeX, dt);
    const gazeY = gazeFrozen ? this.sGazeY.x : this.sGazeY.step(targetGazeY, dt);

    // 6) Compact ears: perk when curious, fold flat sideways into airplane ears when cross, press down when grooming!
    const earTarget =
      0.12 * this.excite * (1 - cross) +
      0.16 * curious +
      0.14 * peek * (0.4 + 0.6 * this.peekHover) -
      (petActive ? 0.15 : 0) -
      0.56 * cross -
      0.22 * scruff -
      0.28 * dizzy -
      0.24 * this.yawnAmt -
      0.20 * this.stretchAmt -
      0.10 * this.sleepAmt;
    const earState = this.sEars.step(earTarget, dt);
    const earFlick = act && act.kind === 'ear' ? Math.sin(actU * Math.PI * 2) * 0.22 : 0;
    const isFloppyEar = this.currentContour.earShape === 'floppy';
    for (const e of this.ears) {
      const flick = act && act.kind === 'ear' && act.side === e.s ? earFlick : 0;
      const groomPress = e.s < 0 ? this.groomEarPressL : this.groomEarPressR;
      const airplaneFold = cross * 0.56 + scruff * 0.16 + groomPress * 0.52;
      if (isFloppyEar) {
        // Hanging ears swing gently outward on excitement/wag/curiosity instead of clipping inward into cheeks!
        e.group.rotation.z = -e.s * (e.tilt - airplaneFold * 0.25 - earState * 0.24 + flick * 0.75);
        e.group.rotation.x = -0.02 + cross * 0.08 + curious * 0.06;
        // 犬的垂耳要「贴在脸颊上」：绕 Y 转一点让耳片朝前外侧，而不是像耳机一样横支出去
        e.group.rotation.y = this.species === 'dog' ? -e.s * 0.5 : 0;
        e.group.position.set(
          e.s * (this.earMountX + cross * 0.03),
          this.earMountY - cross * 0.02 - groomPress * 0.02,
          0.15,
        );
      } else {
        e.group.rotation.z = -e.s * (e.tilt + airplaneFold - earState * 0.28 + flick);
        e.group.rotation.x = -0.06 - cross * 0.14 - this.yawnAmt * 0.16 + curious * 0.10;
        e.group.position.set(
          e.s * (this.earMountX + cross * 0.06 + scruff * 0.02),
          this.earMountY - cross * 0.045 - groomPress * 0.035,
          -0.015,
        );
      }
    }

    // 7) Iconic KuroCat Eyes: open / curious / scruff wide / boop cross-eye / dizzy spirals / grumpy / happy arcs / petting lazy slits / sleep arcs
    if ((curiousNow || scruffWanted || boopActive || dizzyActive) && t > this.nextBlink - 0.25) this.nextBlink = t + 0.65;
    let blinkClose = 0;
    if (this.powerSave && this.peekEdge !== 'none') {
      // 省电档贴边：连眨眼一起压掉，整只宠物完全静止
      this.nextBlink = t + 3.0;
    } else if (t >= this.nextBlink) {
      const bt = t - this.nextBlink;
      if (bt < 0.14) blinkClose = Math.sin((bt / 0.14) * Math.PI);
      else this.nextBlink = t + 2.8 + Math.random() * 3.8;
    }
    if (act && act.kind === 'slowBlink') {
      blinkClose = Math.max(blinkClose, Math.sin(actU * Math.PI));
    }
    const dozeClose = this.dozeLidClose;
    const yawnClose = Math.min(1, this.yawnAmt * 1.45);
    const stretchClose = Math.min(1, this.stretchAmt * 1.25);
    const groomClose = Math.min(0.85, this.groomAmt * 0.95);

    const forceOpenEye = boopActive || dizzy > 0.05;
    const isSleepOrPrivacy = this.sleepAmt > 0.45 || this.privacyClose > 0.45;
    const isHappyArc =
      !isSleepOrPrivacy &&
      !forceOpenEye &&
      (yawnClose > 0.48 ||
        stretchClose > 0.52 ||
        (this.chinAmt > 0.36 && blinkClose < 0.3));
    const isPetSquint = !isSleepOrPrivacy && !forceOpenEye && !isHappyArc && (this.squintAmt > 0.38 || groomClose > 0.48) && blinkClose < 0.3;
    const isBlinkClosed = !isSleepOrPrivacy && !forceOpenEye && !isHappyArc && !isPetSquint && blinkClose > 0.58;
    const showOpenEye = !isSleepOrPrivacy && !isHappyArc && !isPetSquint && !isBlinkClosed;

    const blushFloor = this.currentContour.blushAlways ? 0.38 : 0;
    const blushGoal = Math.max(
      blushFloor,
      this.privacyClose > 0.25
        ? 0.46 * this.privacyClose
        : this.chinAmt > 0.22
          ? 0.58
          : petActive
            ? 0.46
            : dizzy > 0.15
              ? 0.42 * dizzy
              : this.kneadAmt > 0.25
                ? 0.36
                : 0,
    );
    this.blushMat.opacity += (blushGoal - this.blushMat.opacity) * approach(8, dt);
    if (this.blushMat.opacity < 0.004 && blushGoal === 0) this.blushMat.opacity = 0;
    const showBlush = this.blushMat.opacity > 0.004;

    // 发声通道按物种分流：猫走呼噜通道，狗走喘气/鼾声循环，互不串音
    const dogVoice = this.species === 'dog';
    // 鼾声只在真正静止时响：迈步（含唤醒后 sleepAmt 尚未衰减完的残留窗口）一律不出鼾声，
    // 避免「一边走一边打鼾」。与下方 restVoice 的步态门同阈值。
    const sleepingVoice = this.sleepAmt > 0.45 && this.gait.amt < 0.02;
    // 鼾声/睡眠呼噜只在刚入睡时播 4 秒，之后保持安静；下次入睡重新计时。
    if (sleepingVoice) {
      if (!this.sleepVoiceArmed) {
        this.sleepVoiceArmed = true;
        this.sleepVoiceUntil = t + 4;
      }
    } else {
      this.sleepVoiceArmed = false;
      this.sleepVoiceUntil = -100;
    }
    const sleepVoiceOn = sleepingVoice && t < this.sleepVoiceUntil;
    /**
     * 只有真正静止时才允许「无事可做」的呼噜 / 喘气。
     *
     * 走动、进食、扑猎、有待机小动作时都不出声，避免出现「一边跑一边打呼噜」
     * 这类与动作对不上的声音；坐、躺、睡都算静止，可以出声。
     */
    const restVoice =
      this.idleAct === null &&
      this.feedAmt < 0.02 &&
      this.huntAmt < 0.02 &&
      this.gait.amt < 0.02;
    // 开心窗口内的补叫（狗「汪汪」/ 猫「喵」）：不再依赖循环声槽
    this.tickHappyCalls(t);
    if (this.quiet) {
      // 访客实例不碰全局持续声槽：连 0 都不写（写 0 也会停掉本体的呼噜）。
      // 一次性叫声与拟音已由 this.sfx 在调用点跳过。
    } else if (this.privacyMode || scruffWanted || dizzyActive || this.peekEdge !== 'none') {
      // 贴边躲藏同样静音：空闲呼噜/喘气与睡眠鼾声都停，只闻其声不见其形会显得诡异
      catAudio.setPurrIntensity(0);
      catAudio.setLoopVoice(null, 0);
    } else if (dogVoice) {
      // 狗没有呼噜：只有睡着打鼾；开心改由 happyCall 间歇叫，其余时间安静
      catAudio.setPurrIntensity(0);
      if (sleepingVoice && sleepVoiceOn) {
        catAudio.setLoopVoice(loopVoice('dog', 'sleep'), this.sleepAmt * 0.55);
      } else {
        catAudio.setLoopVoice(null, 0);
      }
    } else {
      catAudio.setLoopVoice(null, 0);
      if (sleepingVoice) {
        // 睡着后是低强度呼噜，替代抚摸呼噜，避免两层呼噜叠加；只响开头一小段
        catAudio.setPurrIntensity(0);
        if (sleepVoiceOn) {
          catAudio.setLoopVoice(loopVoice('cat', 'sleep'), this.sleepAmt * 0.5);
        } else {
          catAudio.setLoopVoice(null, 0);
        }
      } else if (this.chinAmt > 0.25) {
        catAudio.setPurrIntensity(this.chinAmt, 'chin');
      } else if (petActive) {
        catAudio.setPurrIntensity(0.85, 'normal');
      } else if (this.kneadAmt > 0.25) {
        catAudio.setPurrIntensity(this.kneadAmt * 0.72, 'knead');
      } else if (idleSec > 30 && restVoice) {
        // 空闲呼噜只在刚静下来的一小段里响，12 秒内淡出，不再无限循环
        catAudio.setPurrIntensity(0.4 * Math.max(0, 1 - (idleSec - 30) / 12), 'idle');
      } else {
        catAudio.setPurrIntensity(0);
      }
    }

    const pal = this.currentPalette;
    const sparkleBoost = Math.max(curious, scruff * 0.75, this.boopCrossEye * 0.65);
    const shineAmt = pal?.eyeCatchlight ? 1.0 + sparkleBoost * 0.20 : Math.min(1.16, sparkleBoost * 1.25);

    for (const e of this.eyes) {
      e.blush.visible = showBlush;
      e.mesh.visible = showOpenEye;
      e.closedArc.visible = isSleepOrPrivacy || isBlinkClosed;
      e.happyArc.visible = isHappyArc;
      e.squintSlit.visible = isPetSquint;

      if (showOpenEye) {
        const lidClose = dizzy > 0.05 ? 0 : Math.max(blinkClose * 0.8, dozeClose * 0.86);
        const dogEye = this.species === 'dog';
        const eScale = this.currentContour.eyeScale;
        const eAspect = dogEye ? 1.0 : this.currentContour.eyeAspect;
        const irisRx = (dogEye ? 0.150 : 0.156) * eScale * (1 + curious * 0.06 + scruff * 0.09 + dizzy * 0.05);
        const irisRy = Math.max(
          0.018,
          (dogEye ? 0.146 : 0.136) * eScale * eAspect * (1 + curious * 0.09 + scruff * 0.13 + dizzy * 0.08) * (1 - lidClose),
        );

        const boopShrink = 1 - this.boopCrossEye * 0.26;
        const pMul = this.currentContour.pupilScale * eScale;
        const pShape = this.currentContour.pupilShape;
        let pRx: number;
        let pRy: number;
        if (pShape === 'round') {
          const rP = (0.076 + curious * 0.036 + scruff * 0.030 + this.excite * 0.006) * pMul * (1 - cross * 0.24) * boopShrink;
          pRx = clamp(rP, 0.028, irisRx - 0.016);
          pRy = clamp(rP, 0.028, irisRy - 0.008);
        } else if (pShape === 'slit') {
          pRx = clamp(
            (0.030 + curious * 0.048 + scruff * 0.040 + this.excite * 0.004) * pMul * (1 - cross * 0.35) * boopShrink,
            0.016,
            irisRx - 0.018,
          );
          pRy = clamp(
            (0.104 + curious * 0.016 + scruff * 0.018) * pMul * eAspect * boopShrink,
            0.036,
            irisRy - 0.006,
          );
        } else if (pShape === 'dot') {
          const rDot = (0.040 + curious * 0.018 + scruff * 0.016) * pMul * boopShrink;
          pRx = clamp(rDot, 0.018, irisRx - 0.018);
          pRy = clamp(rDot, 0.018, irisRy - 0.008);
        } else {
          pRx = clamp(
            (0.064 + curious * 0.048 + scruff * 0.036 + this.excite * 0.008) * pMul * (1 - cross * 0.32) * boopShrink,
            0.026,
            irisRx - 0.018,
          );
          pRy = clamp(
            (0.094 + curious * 0.020 + scruff * 0.022) * pMul * eAspect * (1 - cross * 0.08) * boopShrink,
            0.034,
            irisRy - 0.008,
          );
        }

        const maxTx = Math.max(0.020, irisRx - pRx - 0.012);
        const maxTy = Math.max(0.014, irisRy - pRy - 0.008);
        // Cross-eyed convergence on nose boop: left eye (s=-1) pulls +X right, right eye (s=+1) pulls -X left!
        const gazeXEff = mix(gazeX, -e.s * 1.0, this.boopCrossEye);
        const gazeYEff = mix(gazeY, -0.50, this.boopCrossEye);
        const px = clamp(gazeXEff * maxTx, -maxTx, maxTx);
        const py = clamp(gazeYEff * maxTy, -maxTy, maxTy);

        (e.mat.uniforms.uScale.value as THREE.Vector2).set(irisRx / this.eyePatchRx, irisRy / this.eyePatchRy);
        e.mat.uniforms.uTilt.value = dogEye
          ? e.s * -0.01
          : e.s * -(0.06 * (1 - scruff * 0.8) + this.currentContour.eyeTilt);
        (e.mat.uniforms.uPupilCenter.value as THREE.Vector2).set(px / irisRx, py / irisRy);
        (e.mat.uniforms.uPupilRad.value as THREE.Vector2).set(pRx / irisRx, pRy / irisRy);
        e.mat.uniforms.uCross.value = dizzy > 0.2 ? 0 : Math.max(cross, this.tailGlanceAmt * 0.42);
        e.mat.uniforms.uCurious.value = Math.max(curious, scruff * 0.55);
        e.mat.uniforms.uDizzy.value = dizzy;
        e.mat.uniforms.uDizzyPhase.value = this.dizzyPhase;
        e.mat.uniforms.uShineAmt.value = shineAmt;
      }
    }

    // 8) Graceful 3D KuroCat Tail (sway, sleep curl, stretch high curve, scruff dangle, tail poke recoil, tail key patting, 3-beat grumpy desk-thump)
    let targetThumpLift = 0;
    let targetThumpLash = 0;
    if (cross > 0.08) {
      const prev = this.thumpPhase;
      this.thumpPhase += dt * 2.55;
      const beat = Math.floor(this.thumpPhase);
      const u = this.thumpPhase - beat;
      const restBeat = beat % 4 === 3;
      if (!restBeat) {
        targetThumpLift = u < 0.58 ? smoothstep(0, 0.58, u) : u < 0.72 ? 1 - ((u - 0.58) / 0.14) ** 2 : 0;
      }
      targetThumpLash = Math.sin(this.thumpPhase * Math.PI * 0.5);
      const slamAt = beat + 0.72;
      if (!restBeat && this.isCross && prev < slamAt && this.thumpPhase >= slamAt) {
        this.spawnSlamFx();
      }
    }
    this.thumpLift += (targetThumpLift - this.thumpLift) * approach(38, dt);
    this.thumpLash += (targetThumpLash - this.thumpLash) * approach(18, dt);

    const swayRate = mix(1.0, 2.5, this.excite) * (1 - 0.75 * this.sleepAmt);
    this.tailPhase = (this.tailPhase + dt * swayRate) % (Math.PI * 200);
    const tailSway =
      (1 - 0.7 * this.sleepAmt) * (1 + 0.42 * curious) +
      (act && act.kind === 'tail' ? 1.35 * actEnv : 0);

    const attached = this.tmpTailAttached;
    const loose = this.tmpTailLoose;
    const tmpTail = this.tmpTailScratch;
    this.catRoot.updateMatrixWorld(false);
    for (let i = 0; i < this.tailRestPts.length; i++) {
      const w = i / (this.tailRestPts.length - 1);
      const pt = this.tailCurve.points[i].lerpVectors(this.tailRestPts[i], this.tailSleepPts[i], this.sleepAmt);
      if (this.tailRaiseAmt > 0.01) {
        tmpTail.copy(this.tailHappyPts[i]);
        // 立起时带一点横向抖动，避免像一根硬棍
        tmpTail.x += Math.sin(this.tailPhase * 1.9 + i * 0.7) * 0.025 * w * this.tailRaiseAmt;
        pt.lerp(tmpTail, this.tailRaiseAmt);
      }
      if (this.stretchAmt > 0.01) {
        tmpTail.copy(this.tailStretchPts[i]);
        tmpTail.x += Math.sin(t * 18) * 0.05 * w * this.stretchAmt;
        pt.lerp(tmpTail, this.stretchAmt);
      }
      if (scruff > 0.01) {
        tmpTail.copy(this.tailScruffPts[i]);
        tmpTail.x += this.scruffSwing * 0.48 * w * scruff;
        pt.lerp(tmpTail, scruff);
      }
      if (this.tailRecoil > 0.01) {
        pt.lerp(this.tailRecoilPts[i], Math.min(1, this.tailRecoil));
      }
      if (cross > 0.01) {
        tmpTail.copy(this.tailThumpPts[i]);
        tmpTail.y += this.thumpLift * 1.02 * w ** 1.4;
        tmpTail.x -= this.thumpLift * 0.18 * w ** 2;
        tmpTail.z += this.thumpLash * 0.34 * w ** 1.5;
        pt.lerp(tmpTail, cross);
      }
      pt.x += Math.sin(this.tailPhase * 1.5 + i * 0.68) * 0.045 * w * tailSway;
      pt.y += Math.sin(this.tailPhase * 1.25 + i * 0.85) * 0.05 * w * w * tailSway;
      this.attachLocal(pt, attached);
      loose.copy(pt).add(this.catRoot.position);
      pt.lerpVectors(attached, loose, smoothstep(0.1, 0.7, w));
    }

    const fluffyMul = this.tailFluffy ? 1.38 : 1.0;
    const showTail = peek < 0.50 && this.species === 'cat' && this.stanceAmt < 0.35;
    this.tailLimb.fill.mesh.visible = showTail;
    for (const c of this.tailLimb.caps) c.visible = showTail;
    if (showTail) {
      this.tailLimb.update(
        (u, out) => this.tailCurve.getPoint(u, out),
        (u) => mix(0.068, 0.044, u) * fluffyMul * (1 - 0.12 * Math.sin(u * Math.PI)),
      );
    }

    // 10) Sleek Unified KuroCat Arms + Cozy Tucked Idle Belly Paws + Privacy Eye-Cover / Scruff / Edge-Peek Grip / Groom / Stretch / Knead!
    this.headMount.updateMatrixWorld(false);
    const privacyCover = smoothstep(0.05, 0.92, this.privacyClose) * peekCalm;
    const updatePaw = (paw: PawTrack3D, isLeft: boolean) => {
      const activeForPrivacy = this.privacyClose > 0.05 && peek < 0.25;
      const activeForScruff = !activeForPrivacy && scruff > 0.14 && !this.privacyMode;
      const activeForPeek = !activeForPrivacy && !activeForScruff && peek > 0.22;
      const activeForGroom =
        !activeForPrivacy &&
        !activeForScruff &&
        !activeForPeek &&
        act !== null &&
        act.kind === 'groom' &&
        ((act.side < 0 && isLeft) || (act.side > 0 && !isLeft)) &&
        this.groomAmt > 0.08;
      const activeForStretch =
        !activeForPrivacy && !activeForScruff && !activeForPeek && this.stretchAmt > 0.10;
      const activeForKnead =
        !activeForPrivacy && !activeForScruff && !activeForPeek && this.kneadAmt > 0.10;
      const activeForHunt =
        !activeForPrivacy && !activeForScruff && !activeForPeek && this.huntAmt > 0.10;
      // 洗澡：盆升起后前爪对称搭在盆沿（bathAmt 门限避开盆体从下方升起的过渡段）
      const activeForBath =
        !activeForPrivacy &&
        !activeForScruff &&
        !activeForPeek &&
        this.species !== 'dog' &&
        this.bathUntil > t &&
        this.bathAmt > 0.70;

      const wantTuck =
        !activeForPrivacy &&
        !activeForScruff &&
        !activeForPeek &&
        !activeForGroom &&
        !activeForStretch &&
        !activeForKnead &&
        !activeForHunt &&
        !activeForBath
          ? 1
          : 0;
      paw.tuckWeight += (wantTuck - paw.tuckWeight) * approach(wantTuck ? 6.5 : 20, dt);

      // 睡姿前爪：摊平外展、侧躺收向胸前，其余保持原位
      const sprawlW = this.sleepPose === 'sprawl' ? this.sleepAmt : 0;
      const sideW = this.sleepPose === 'side' ? this.sleepAmt : 0;
      this.tmpPawLocal.set(
        paw.side * (0.24 + sprawlW * 0.12 - sideW * 0.05),
        0.16 - this.sleepAmt * 0.06 + sideW * 0.05,
        0.54 + sprawlW * 0.06 - sideW * 0.05,
      );
      const tuckHome = this.attachLocal(this.tmpPawLocal, this.tmpV3);

      if (activeForPrivacy) {
        // Lift both plush paws smoothly up over left & right eyes ("捂住眼睛不偷看"!)
        const eyeSpacing = this.currentContour.eyeSpacing;
        const eyeOffsetY = this.currentContour.eyeOffsetY;
        const ex = paw.side * 0.236 * eyeSpacing;
        const ey = 0.098 - eyeOffsetY * 0.085;
        const ez = this.surfaceZ(ex, ey) + 0.096;
        const shyBob = 0;
        this.tmpV1.set(ex - paw.side * shyBob * 0.35, ey + shyBob, ez + shyBob * 0.25);
        this.tmpV1.applyMatrix4(this.headMount.matrixWorld);
        paw.pos.lerp(this.tmpV1, approach(20, dt));
        paw.spring.x.copy(paw.pos);
        paw.spring.v.set(0, 0, 0);
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForScruff) {
        // Keep front paws short, plush, and tucked naturally in front of the chest while scruffed
        // (body root already swings as a pendulum; clamped local sway prevents arms stretching like noodles!)
        const sway = scruffSwingClamped * 0.045 + Math.sin(t * 5.2 + paw.side * 0.7) * 0.020;
        const bobY = Math.abs(scruffSwingClamped) * 0.016 + Math.cos(t * 4.6 + paw.side) * 0.012;
        this.tmpPawLocal.set(paw.side * 0.31 + sway, 0.46 - scruff * 0.06 + bobY, 0.60);
        const dangleWorld = this.attachLocal(this.tmpPawLocal, this.tmpV1);
        paw.pos.copy(paw.spring.step(dangleWorld, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForPeek) {
        // Two cute chubby paws gripping flush into EACH paw's exact perspective viewport border
        // (eliminating the 24.5° camera elevation Z-depth gap on both left & right edges across all scales/layouts!).
        const isUpper = this.peekVisualEdge === 'left' ? paw.side < 0 : paw.side > 0;
        const bob = Math.sin(t * 2.4 + (isUpper ? 0 : Math.PI)) * 0.008;
        const pawY = peekHeadY + (isUpper ? 0.64 : -0.55) + bob;
        const pawZ = peekZPlane + 0.34;
        const pawEdgeX = this.frustumEdgeX(peekEdgeSign, pawY, pawZ);
        // Paw back extends 0.142 * 0.48 = 0.068 outward (> 0.055 inset) AND horizontal wrist extends
        // 0.34 past the bezel so ZERO sliver of desktop wallpaper can ever show between paw and screen border.
        const pawInset = 0.055;
        this.tmpV1.set(pawEdgeX + peekInwardDir * pawInset, pawY, pawZ);
        paw.pos.copy(paw.spring.step(this.tmpV1, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForBath) {
        // 盆沿半径 0.90、沿面高 0.22；左右各取正前方约 23° 的沿点，爪心略高于沿面
        const bob = Math.sin(t * 2.2 + paw.side * 0.7) * 0.004;
        this.tmpPawLocal.set(paw.side * 0.34, 0.30 + bob, 0.86);
        const rimHome = this.attachLocal(this.tmpPawLocal, this.tmpV1);
        paw.pos.copy(paw.spring.step(rimHome, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForGroom && act) {
        const s = paw.side;
        if (actU < 0.44) {
          const beat = actU > 0.12 ? Math.sin((((actU - 0.12) / 0.32) * 2 % 1) * Math.PI) : 0;
          this.tmpV1.set(s * 0.16, -0.11 + beat * 0.06, 0.56);
        } else {
          const wp = Math.min(1.999, ((actU - 0.44) / 0.40) * 2);
          const frac = wp % 1;
          if (frac < 0.35) {
            const u = frac / 0.35;
            this.tmpV1.set(s * mix(0.16, 0.44, u), mix(-0.10, 0.36, u), mix(0.56, 0.38, u));
          } else {
            const u = (frac - 0.35) / 0.65;
            this.tmpV1.set(s * mix(0.44, 0.24, u), mix(0.36, -0.06, u), mix(0.38, 0.56, u));
          }
        }
        this.tmpV1.applyMatrix4(this.headMount.matrixWorld);
        paw.pos.copy(paw.spring.step(this.tmpV1, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForStretch) {
        const r = this.stretchAmt;
        this.tmpV1.set(
          this.homePos.x + paw.side * (0.28 + r * 0.26),
          0.18 + (1 - r) * 0.06,
          this.homePos.z + 0.54 + r * 0.62,
        );
        paw.pos.copy(paw.spring.step(this.tmpV1, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForKnead) {
        const phase = this.kneadPhase + (isLeft ? 0 : Math.PI);
        const lift = Math.max(0, Math.sin(phase));
        const press = Math.max(0, -Math.sin(phase));
        this.tmpV1.set(
          this.homePos.x + paw.side * 0.30,
          0.19 + lift * 0.14 - press * 0.03,
          this.homePos.z + 0.86,
        );
        paw.pos.copy(paw.spring.step(this.tmpV1, dt));
        paw.last.copy(paw.pos);
        return;
      }

      if (activeForHunt) {
        // 抓猎：前爪够向道具所在的水平位置，扑击瞬间抬高并前压。
        // 幅度与 z 要对上 `huntGroup` 的落点（容器挂在 catRoot 上，需乘缩放），
        // 否则爪子会在道具后面空挥。
        const mx = Math.sin(this.huntPhase) * (this.huntPropKind === 'ball' ? 0.34 : 0.40);
        const reach = 0.94 * this.catRoot.scale.x;
        const pw = this.huntPounce * (isLeft ? (mx < 0 ? 1 : 0.35) : mx > 0 ? 1 : 0.35);
        this.tmpV1.set(
          mx * this.huntAmt + paw.side * 0.14,
          0.16 + pw * 0.20,
          this.homePos.z + reach - 0.20 + pw * 0.22,
        );
        paw.pos.copy(paw.spring.step(this.tmpV1, dt));
        paw.last.copy(paw.pos);
        return;
      }
      if (GAIT_W > 0.12) {
        // 步态：前爪与同侧后爪反相摆动，抬爪时前伸、落爪时回收
        const legPhase = gaitPhase + (isLeft ? Math.PI : 0);
        const lift = Math.max(0, Math.sin(legPhase)) * GAIT_W;
        const swing = Math.cos(legPhase) * GAIT_W;
        this.tmpPawLocal.set(paw.side * 0.28, 0.10 + lift * 0.12, 0.52 + swing * 0.16);
        const gaitHome = this.attachLocal(this.tmpPawLocal, this.tmpV1);
        paw.pos.copy(paw.spring.step(gaitHome, dt));
        paw.last.copy(paw.pos);
        return;
      }

      // Smoothly tuck sleek paws onto front tummy above the keyboard when calm/idle!
      paw.pos.copy(paw.spring.step(tuckHome, dt));
      paw.last.copy(paw.pos);
    };
    updatePaw(this.paws.L, true);
    updatePaw(this.paws.R, false);

    const scruffBlend = scruff * peekCalm;
    const catArmVisible = this.species !== 'dog' ? this.stanceAmt < 0.35 : peek > 0.02;
    for (const arm of this.arms) {
      arm.limb.fill.mesh.visible = catArmVisible;
      for (const c of arm.limb.caps) c.visible = catArmVisible;
      arm.paw.visible = catArmVisible;
      const pawTrack = arm.s < 0 ? this.paws.L : this.paws.R;
      this.attachLocal(arm.shoulderLocal, arm.shoulder);
      arm.hand.copy(pawTrack.pos);

      const tuck = pawTrack.tuckWeight;
      const reach = arm.shoulder.distanceTo(arm.hand);
      const flareScale = (1 - tuck * 0.85) * (1 - scruffBlend * 0.86);
      const lift =
        mix(0.24, 0.06, clamp((reach - 0.85) / 0.85, 0, 1)) *
        (1 - tuck * 0.65) *
        (1 - scruffBlend * 0.85) *
        peekCalm;

      this.tmpArmOff.set(
        arm.s * mix(0.14 * flareScale, 0.20, privacyCover) * peekCalm,
        ((-0.06 - 0.05 * scruffBlend) * (1 - privacyCover) - 0.04 * privacyCover) * peekCalm +
          lift * 0.32 * (1 - privacyCover),
        (mix(mix(0.18, 0.02, tuck) * (1 - scruffBlend * 0.65) + 0.05 * scruffBlend, 0.14, privacyCover)) *
          peekCalm,
      );
      arm.c1.copy(arm.shoulder).lerp(arm.hand, 0.36).add(this.tmpArmOff);

      this.tmpArmOff.set(
        arm.s * mix(0.05 * (1 - tuck) * (1 - scruffBlend * 0.85), 0.10, privacyCover) * peekCalm,
        (lift * 0.85 - 0.02 * scruffBlend) * (1 - privacyCover) * peekCalm - 0.07 * privacyCover * peekCalm,
        (mix(mix(0.12, 0.02, tuck) * (1 - scruffBlend * 0.65) + 0.03 * scruffBlend, 0.06, privacyCover)) *
          peekCalm,
      );
      arm.c2.copy(arm.shoulder).lerp(arm.hand, 0.72).add(this.tmpArmOff);

      if (peek > 0.004) {
        // Route the wrist horizontally straight from behind the monitor bezel into the paw so the bezel
        // cleanly slices the plump wrist at full thickness with zero diagonal notch or floating gap.
        const armEdgeX = this.frustumEdgeX(peekEdgeSign, arm.hand.y, arm.hand.z);
        this.tmpPeekC1.set(armEdgeX + peekEdgeSign * 0.34, arm.hand.y, arm.hand.z - 0.02);
        this.tmpPeekC2.set(armEdgeX + peekEdgeSign * 0.12, arm.hand.y, arm.hand.z);
        arm.c1.lerp(this.tmpPeekC1, peek);
        arm.c2.lerp(this.tmpPeekC2, peek);
      }

      // Terminate forearm seamlessly at the lower wrist edge of the cupping paw in privacy mode!
      const wristEndX = arm.hand.x + arm.s * 0.015 * privacyCover;
      const wristEndY = arm.hand.y - 0.055 * privacyCover;
      const wristEndZ = arm.hand.z - 0.025 * privacyCover;

      arm.limb.update(
        (u, out) => {
          const m = 1 - u;
          const m2 = m * m;
          const u2 = u * u;
          out.set(
            m2 * m * arm.shoulder.x + 3 * m2 * u * arm.c1.x + 3 * m * u2 * arm.c2.x + u2 * u * wristEndX,
            m2 * m * arm.shoulder.y + 3 * m2 * u * arm.c1.y + 3 * m * u2 * arm.c2.y + u2 * u * wristEndY,
            m2 * m * arm.shoulder.z + 3 * m2 * u * arm.c1.z + 3 * m * u2 * arm.c2.z + u2 * u * wristEndZ,
          );
        },
        // Cute chubby plush kitten arms (keep wrist plump & flush across bezel in Edge-Peek!)
        (u) =>
          mix(0.118, mix(0.082, 0.094, peek), smoothstep(0.0, 0.88, u)) *
          mix(1.0, 0.76, tuck * (1 - u * 0.4)) *
          mix(1.0, 0.88, scruffBlend * (1 - u * 0.35)) *
          mix(1.0, 0.96, peek),
      );

      // Soft sculpted plush paw resting cleanly right behind top edge of keyboard when calm,
      // lifted upright covering both eyes in privacy mode, drooping when scruffed, or gripping screen border!
      const pawScale = mix(1.0, 0.94, tuck);
      arm.paw.position.set(
        arm.hand.x,
        arm.hand.y - 0.010 * peekCalm * (1 - privacyCover) + 0.028 * privacyCover,
        arm.hand.z + 0.014 * peekCalm * (1 - privacyCover) + 0.024 * privacyCover,
      );
      arm.paw.scale.set(
        mix(mix(mix(0.126, 0.114, scruffBlend), 0.102, peek), 0.168, privacyCover) * pawScale,
        mix(mix(mix(0.080, 0.094, scruffBlend), 0.142, peek), 0.084, privacyCover) * pawScale,
        mix(mix(0.118, 0.112, scruffBlend), 0.158, privacyCover) * pawScale,
      );
      const baseRx = scruffBlend * 0.64;
      const baseRy =
        Math.atan2(arm.hand.x - arm.c2.x, Math.max(0.1, arm.hand.z - arm.c2.z)) *
        0.42 *
        peekCalm *
        (1 - scruffBlend * 0.65);
      const baseRz = peek > 0.01 ? peekEdgeSign * Math.PI * 0.5 * peek : baseRotZ * 0.72 * scruffBlend;
      if (privacyCover > 0.005) {
        this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(baseRx, baseRy, baseRz));
        // Flat palm presses backward against closed eyes (-Z), rounded furry back + toes face forward (+Z) & upward (+Y)!
        this.tmpPawQuatPriv.setFromEuler(
          this.tmpPawEuler.set(Math.PI * 0.48, -arm.s * 0.14, Math.PI + arm.s * 0.22),
        );
        arm.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv, privacyCover);
      } else {
        arm.paw.rotation.set(baseRx, baseRy, baseRz);
      }
    }

    this.updateScreenEffects(dt, t, cross, dizzy);
  }

  /** 惰性创建脚印池：世界坐标地面贴片，统一 3 秒淡出。 */
  private ensureFootprints(): void {
    if (this.footprintGroup) return;
    const group = new THREE.Group();
    group.name = 'footprints';
    this.scene.add(group);
    this.footprintGroup = group;
    const tex = getFootprintTexture();
    const geo = new THREE.PlaneGeometry(0.22, 0.26);
    const count = this.lowFx ? 64 : 128;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.renderOrder = 2;
      group.add(mesh);
      this.footprintPool.push({ mesh, age: 0, life: 3, active: false });
    }
  }

  /** 在某只脚的当前世界位置落一个脚印；贴片沿躯干朝向对齐。 */
  private spawnFootprint(paw: THREE.Object3D): void {
    if (this.privacyMode) return;
    paw.updateWorldMatrix(true, false);
    this.tmpFootprint.setFromMatrixPosition(paw.matrixWorld);
    if (this.onFootprint) {
      this.emitFootprintStamp();
      return;
    }
    this.ensureFootprints();
    if (!this.footprintPool.length) return;
    const slot = this.footprintPool[this.footprintCursor];
    this.footprintCursor = (this.footprintCursor + 1) % this.footprintPool.length;
    const yaw = this.catRoot.rotation.y + (Math.random() - 0.5) * 0.14;
    const s = 0.9 + Math.random() * 0.18;
    slot.mesh.position.set(
      this.tmpFootprint.x,
      this.catRoot.position.y + 0.012,
      this.tmpFootprint.z,
    );
    slot.mesh.rotation.order = 'YXZ';
    // x=-90° 让贴片平躺且法线朝上；z=180° 让纹理上端（趾尖）指向躯干前方
    slot.mesh.rotation.set(-Math.PI / 2, yaw, Math.PI);
    slot.mesh.scale.set(s, s, 1);
    slot.mesh.visible = true;
    slot.mesh.material.opacity = 0.58;
    slot.age = 0;
    slot.life = 3;
    slot.active = true;
  }

  /**
   * 把落脚点投影到视口，交给外壳的固定浮层绘制。
   *
   * 桌宠容器本身用 CSS translate3d 移动，画布内的贴片会跟着宠物走；
   * 固定浮层用视口坐标落点，宠物继续移动时脚印留在桌面原处。
   */
  private emitFootprintStamp(): void {
    const onFootprint = this.onFootprint;
    if (!onFootprint) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    this.camera.updateMatrixWorld(false);
    const ndc = this.tmpFootprint.clone().project(this.camera);
    if (!Number.isFinite(ndc.x) || !Number.isFinite(ndc.y) || ndc.z < -1 || ndc.z > 1) return;
    const x = rect.left + (ndc.x * 0.5 + 0.5) * rect.width;
    const y = rect.top + (-ndc.y * 0.5 + 0.5) * rect.height;
    const right = this.tmpFootprintRight.set(1, 0, 0).applyQuaternion(this.catRoot.quaternion);
    const forward = this.tmpFootprintForward.set(0, 0, 1).applyQuaternion(this.catRoot.quaternion);
    const rightNdc = this.tmpFootprint.clone().addScaledVector(right, 0.22).project(this.camera);
    const forwardNdc = this.tmpFootprint.clone().addScaledVector(forward, 0.26).project(this.camera);
    const halfW = rect.width * 0.5;
    const halfH = rect.height * 0.5;
    const widthPx = Math.hypot((rightNdc.x - ndc.x) * halfW, -(rightNdc.y - ndc.y) * halfH);
    const fwdX = (forwardNdc.x - ndc.x) * halfW;
    const fwdY = -(forwardNdc.y - ndc.y) * halfH;
    const heightPx = Math.hypot(fwdX, fwdY);
    if (!Number.isFinite(widthPx) || !Number.isFinite(heightPx)) return;
    const width = clamp(widthPx, 8, 64);
    const height = clamp(heightPx, 8, 64);
    const angle = Math.atan2(fwdY, fwdX) + Math.PI / 2 + (Math.random() - 0.5) * 0.14;
    const textureUrl =
      this.footprintTextureUrl ??
      ((getFootprintTexture().image as HTMLCanvasElement).toDataURL('image/png') as string);
    this.footprintTextureUrl = textureUrl;
    onFootprint({ x, y, angle, width, height, textureUrl });
  }

  /** 每帧推进脚印年龄并淡出。 */
  private updateFootprints(dt: number): void {
    for (const fp of this.footprintPool) {
      if (!fp.active) continue;
      fp.age += dt;
      const u = fp.age / fp.life;
      if (u >= 1) {
        fp.active = false;
        fp.mesh.visible = false;
        continue;
      }
      fp.mesh.material.opacity = 0.58 * (1 - smoothstep(0.18, 1, u));
    }
  }

  /**
   * 猫的四足站姿通道。
   *
   * 走/跑时抬起独立的四足躯干、隐藏坐姿的梨形与肚下的两只后爪；停步直接落回坐姿（不淡出）。
   * `stance` 为 0 时不改变任何现有姿态，与坐姿逐帧等价。
   */
  private applyCatStance(dt: number, gaitPhase: number, gaitAmt: number, prone: number): void {
    // 只有真在迈步且未伏卧时才站起；伏卧（露肚）必须保持梨形侧影
    const wantStance = this.species === 'cat' && gaitAmt > 0.02 && prone < 0.05 ? 1 : 0;
    // 停步直接落回坐姿：站姿躯干不淡出（淡出期间四条腿会挂在坐姿身体下方），
    // 走/跑结束后下一帧就是梨形坐姿。起势仍平滑抬起，避免站着走路时硬切。
    if (wantStance === 0) this.stanceAmt = 0;
    else this.stanceAmt += (1 - this.stanceAmt) * approach(7, dt);
    if (this.stanceAmt < 0.001) this.stanceAmt = 0;
    const stance = this.stanceAmt;
    // 头要略抬到四足背线之上才露得出脖子：下沉/埋低都会让头「直接装在身子上」。
    // 猫随站姿少量上抬（负值 = 相对 HEAD_CY 上抬）；狗恒为四足，头常量上抬。
    // 前移露颈由 CAT_HEAD_FWD / DOG_HEAD_FWD 负责。该量必须与着色器 uStanceDrop 同量。
    this.stanceHeadDrop = this.species === 'cat' ? stance * -0.28 : -0.12;

    if (!this.catQuadGroup) {
      if (wantStance === 0) return;
      this.buildCatQuadBody();
    }
    const group = this.catQuadGroup;
    if (!group) return;

    const visible = stance > 0.002;
    group.visible = visible;
    // 站姿时坐姿躯干的下半段收细成连接支架，头脸仍由 Lathe 提供
    if (visible) {
      group.position.y = mix(-0.16, 0, stance) + Math.abs(Math.sin(gaitPhase * 2)) * 0.022 * stance;
      group.scale.setScalar(mix(0.94, 1, stance));
      group.rotation.z = Math.sin(gaitPhase) * 0.035 * stance;
      group.rotation.x = Math.sin(gaitPhase * 2) * 0.018 * stance;
      const tail = this.catQuadTailPivot;
      if (tail) {
        // 纯侧面时绕 Y 的左右摆会被透视压缩；叠加绕 X 的前后摆，侧视也能看到尾巴在摇。
        tail.rotation.y = Math.sin(gaitPhase * 0.5) * 0.20 * stance;
        tail.rotation.x = Math.sin(gaitPhase * 0.5) * 0.20 * stance + Math.sin(gaitPhase) * 0.035 * stance;
        tail.rotation.z = Math.sin(gaitPhase * 0.5 + 0.6) * 0.08 * stance;
      }
      for (const leg of this.catQuadLegs) {
        // 慢走为四拍侧序（左后→左前→右后→右前），快跑过渡为对角小跑；
        // 四条腿统一用同一个旋转方向（负角 = 爪向前），避免同侧前后腿同向摆成顺拐。
        const walkOffset = leg.front
          ? (leg.side < 0 ? (3 * Math.PI) / 2 : Math.PI / 2)
          : (leg.side < 0 ? 0 : Math.PI);
        const trotOffset = (leg.front && leg.side < 0) || (!leg.front && leg.side > 0) ? 0 : Math.PI;
        const runBlend = smoothstep(1.9, 3.2, this.gait.speed);
        const offsetDelta = Math.atan2(
          Math.sin(trotOffset - walkOffset),
          Math.cos(trotOffset - walkOffset),
        );
        const phase = gaitPhase + walkOffset + offsetDelta * runBlend;
        const sinPhase = Math.sin(phase);
        const swing = Math.cos(phase) * mix(0.72, 0.95, runBlend) * stance;
        // 抬腿只发生在「向前摆」的半周：落地那半周把爪压回地面，避免倒着滑走。
        // 摆动半周与落地半周等长，脚底不会在着地时被反向拖行。
        const lift = Math.max(0, -sinPhase) * mix(0.72, 1, runBlend) * stance;
        leg.pivot.rotation.x = -swing;
        // 爪掌保持水平落地：不跟着大腿一起仰起，避免落地时只剩爪尖着地
        leg.paw.rotation.x = swing;
        // 直腿绕肩摆动会把爪甩离地面：按大腿长度补回高度，落地时才真正踩在地上
        leg.pivot.position.y =
          leg.baseY -
          leg.thighLen * (1 - Math.cos(swing)) +
          lift * mix(0.20, 0.30, runBlend);
        // 落脚瞬间（抬腿量归零）落一个脚印
        if (stance > 0.55 && gaitAmt > 0.12) {
          if (leg.lastLift !== undefined && leg.lastLift > 0.15 && lift <= 0.02) {
            this.spawnFootprint(leg.paw);
          }
          leg.lastLift = lift;
        } else {
          leg.lastLift = undefined;
        }
      }
    }
    // 命中网格随可见性增删：不可见的站姿躯干不能挡住点击
    const wantHit = visible;
    for (const m of this.catQuadHits) {
      const at = this.petMeshes.indexOf(m);
      if (wantHit) {
        if (at < 0) this.petMeshes.push(m);
      } else if (at >= 0) {
        this.petMeshes.splice(at, 1);
      }
    }
  }

  /**
   * 犬类姿态与动作通道。
   *
   * 每帧把「坐 / 伏卧 / 走跑 / 叫 / 摇尾 / 嗅地」写进犬身、四腿、尾巴与头部偏移。
   * 猫的梨形躯干在 dog 模式下只提供头部，因此这里完全不碰 `bend` 的躯干项。
   */
  private applyDogPose(dt: number, gaitPhase: number, gaitAmt: number, prone: number): void {
    if (this.species !== 'dog' || !this.dogBodyGroup) {
      this.dogSitAmt = 0;
      this.dogBarkAmt = 0;
      this.dogWagAmt = 0;
      this.dogSniffAmt = 0;
      this.dogHeadDrop = 0;
      this.dogHeadPitch = 0;
      this.dogBellyUpAmt = 0;
      this.dogHeadYaw = 0;
      this.dogHeadRoll = 0;
      this.dogHeadOffX = 0;
      this.dogHeadOffY = 0;
      this.dogHeadOffZ = 0;
      this.dogTailLift = 0;
      // 切回猫时清掉犬模式对 Lathe 头的下沉补偿与侧躺位移
      this.bodyMesh.position.set(0, 0, 0);
      this.bodyMesh.rotation.set(0, 0, 0);
      return;
    }
    const now = this.elapsed;
    const barkOn = now < this.dogBarkUntil ? 1 : 0;
    this.dogBarkAmt += (barkOn - this.dogBarkAmt) * approach(barkOn > this.dogBarkAmt ? 22 : 7, dt);
    const wagOn = now < this.dogWagUntil ? 1 : 0;
    this.dogWagAmt += (wagOn - this.dogWagAmt) * approach(wagOn > this.dogWagAmt ? 10 : 4, dt);
    const sniffOn = now < this.dogSniffUntil ? 1 : 0;
    this.dogSniffAmt += (sniffOn - this.dogSniffAmt) * approach(sniffOn > this.dogSniffAmt ? 8 : 5, dt);
    this.dogSitAmt += (this.dogSitTarget - this.dogSitAmt) * approach(6, dt);

    const bark = this.dogBarkAmt;
    const wag = this.dogWagAmt;
    const sniff = this.dogSniffAmt;
    const sit = this.dogSitAmt;
    // 狗睡眠复用伏卧通道；sleepAmt 满值时取 0.9，给头部和尾巴的睡眠微调留一点过渡余量。
    const sleep = this.sleepAmt;
    const lie = Math.max(prone, sleep * 0.9);
    const gait = gaitAmt;

    // 一次性动作进度（0~1）；结束后自然归零，smoothstep 保证起收平滑
    const rollT = clamp((now - this.dogRollStart) / this.dogRollDur, 0, 1);
    const shakeT = clamp((now - this.dogShakeStart) / this.dogShakeDur, 0, 1);
    const rollEnv = rollT < 1 ? Math.sin(rollT * Math.PI) : 0;
    const shakeEnv = shakeT < 1 ? Math.sin(shakeT * Math.PI) : 0;
    // 限时翻肚皮优先于外部持续通道
    const bellyOn = now < this.dogBellyUpUntil ? 1 : this.dogBellyUpTarget;
    this.dogBellyUpAmt += (bellyOn - this.dogBellyUpAmt) * approach(6, dt);
    const belly = this.dogBellyUpAmt;
    // 绕躯干前后轴侧躺/打滚；抖毛只在竖轴做小幅摆动。未触发时时间戳为 0 而时长可能为 0，
    // rollT 会被钳到 1，必须按「已结束」取 0，否则静止姿态就带着 -2π。
    const rollSweep = rollT < 1 ? Math.PI * 2 * smoothstep(0, 1, rollT) : 0;
    // 狗睡眠复用既有伏卧通道，不额外叠加猫式整体侧滚；侧躺睡姿只通过尾巴和头部微调表达。
    const bodyRoll = 1.30 * belly - rollSweep;
    const bodyYaw = Math.sin(now * 42) * 0.12 * shakeEnv;
    const tumble = clamp(belly + rollEnv, 0, 1);

    // 尾巴：基础慢摆，摇尾/叫/被摸时加快加大；走/跑随步态摆；坐着也摇起来（明显摆幅+更快频率）
    this.dogWagPhase += dt * (2.0 + wag * 7.5 + bark * 4.0 + gait * 3.0 + sit * 2.5);
    if (this.dogTailPivot) {
      const amp = 0.16 + wag * 0.55 + bark * 0.30 + gait * 0.30 + sit * 0.35;
      // 坐姿时尾巴沿身侧垂下、盘到前爪旁（参考图：尾贴左侧下行到爪），随 dogSitAmt 平滑混入；
      // 行走/站立 sit→0，恢复原有左右摆。卷尾主体朝 +Z（头侧），+Y 偏航把它带到 +X（狗左侧）；
      // 羽状尾朝 -Z（尾后），同一偏航会甩到右侧，故两种尾型的偏航/侧倾取相反符号。
      const isCurlTail = this.dogTraits.tailStyle === 'curl';
      const sitSide = isCurlTail ? 1 : -1;
      const sitCurlYaw = sit * (isCurlTail ? 2.05 : 0.34) * sitSide;
      const sitCurlRoll = sit * (isCurlTail ? 0.38 : 0.08) * sitSide;
      const wagWave = Math.sin(this.dogWagPhase);
      this.dogTailPivot.rotation.y = wagWave * amp + sitCurlYaw;
      this.dogTailPivot.rotation.z = Math.sin(this.dogWagPhase * 0.5) * 0.10 * amp + sitCurlRoll;
      // 参考图的幼犬尾：行走时从臀后水平略上翘，奔跑时抬得更高；坐姿自然垂到身后地面。
      const liftTarget = isCurlTail ? 0 : (0.42 * gait + 0.22 * gait * gait);
      this.dogTailLift += (liftTarget - this.dogTailLift) * approach(liftTarget > this.dogTailLift ? 8 : 5, dt);
      const sitTailPitch = sit * (isCurlTail ? 0.10 : -0.22);
      this.dogTailPivot.rotation.x =
        this.dogTailLift + sitTailPitch + wagWave * 0.14 * amp * (1 - sit);
      if (sleep > 0.001) {
        const sleepSide = this.dogTraits.tailStyle === 'curl' ? 1 : -1;
        const sleepYaw =
          sleep *
          (this.sleepPose === 'side' ? 1.25 : this.sleepPose === 'sprawl' ? 0.45 : 0.95) *
          sleepSide;
        const sleepPitch = sleep * (isCurlTail ? 0.12 : -0.18);
        this.dogTailPivot.rotation.y = mix(this.dogTailPivot.rotation.y, sleepYaw, sleep);
        this.dogTailPivot.rotation.x = mix(this.dogTailPivot.rotation.x, sleepPitch, sleep);
      }
    }

    // 犬身：坐 = 绕前肩把后躯压下（前腿仍是站姿），伏卧 = 整身贴地，叫 = 小跳
    // 腿短于基准（博美）时躯干同步下沉，爪子才不会悬空；腿长于基准（德牧）时抬起
    const restDrop = 0.95 * this.dogTraits.bodyHeight * 0.97 * (1 - this.dogTraits.legLength);
    const drop = lie * 0.34 + restDrop;
    const hop =
      bark * Math.abs(Math.sin(now * 16)) * 0.03 +
      gait * Math.abs(Math.sin(gaitPhase * 2)) * 0.02;
    // 坐姿绕前肩旋转：肩部是旋转中心，所以前腿原地不动、后躯下沉，
    // 比「整体下沉」更像真的坐下来（整体下沉会让前爪穿进地面）
    const sitTheta = -0.74 * sit;
    const shoulderY = 0.95 * this.dogTraits.bodyHeight;
    const shoulderZ = 0.27;
    const cs = Math.cos(sitTheta);
    const sn = Math.sin(sitTheta);
    const sitOffY = shoulderY - (shoulderY * cs - shoulderZ * sn);
    const sitOffZ = shoulderZ - (shoulderY * sn + shoulderZ * cs);
    // 翻转/抖毛绕躯干中心转，补偿平移后再转，否则整只狗会绕脚下原点甩出去
    const pivotY = 0.55 * this.dogTraits.bodyHeight;
    const cz = Math.cos(bodyRoll);
    const sz = Math.sin(bodyRoll);
    const cyw = Math.cos(bodyYaw);
    const syw = Math.sin(bodyYaw);
    this.dogBodyGroup.position.set(
      pivotY * sz * cyw,
      -drop + hop + sitOffY + pivotY * (1 - cz),
      sitOffZ - pivotY * sz * syw,
    );
    this.dogBodyGroup.rotation.x =
      sitTheta - lie * 0.10 - bark * 0.04 * Math.sin(now * 16);
    this.dogBodyGroup.rotation.y = bodyYaw;
    this.dogBodyGroup.rotation.z = bodyRoll;
    // Lathe 头不是 dogBodyGroup 的子节点：先按坐 / 卧 / 叫下沉，侧躺/打滚与抖毛时再按
    // 「绕躯干中心整体旋转」补平移与朝向，否则只有五官跟着转、头壳留在原地
    this.bodyMesh.position.set(
      pivotY * sz * cyw,
      pivotY - drop + hop - pivotY * cz,
      -pivotY * sz * syw,
    );
    this.bodyMesh.rotation.set(0, bodyYaw, bodyRoll, 'YXZ');

    // 四腿：对角小跑；坐 = 前腿撑地、后腿收起；伏卧 = 四肢折到身下、前爪前伸贴地
    const lieTuck = lie * 0.5;
    for (const leg of this.dogLegs) {
      const phase = gaitPhase + ((leg.front && leg.side < 0) || (!leg.front && leg.side > 0) ? 0 : Math.PI);
      const cosPhase = Math.cos(phase);
      const sinPhase = Math.sin(phase);
      const swing = cosPhase * 0.55 * gait;
      const lift = Math.max(0, sinPhase) * 0.65 * gait;
      let rx = leg.front ? -swing : swing;
      // 前腿抵消躯干 sitTheta，保持竖直撑地（参考猫/参考图：前腿直、后躯沉）
      rx += leg.front
        ? -sitTheta - 0.40 * lie
        : 0.72 * sit - 1.20 * lie;
      // 侧躺/打滚时四腿往身下收
      rx += 0.45 * tumble;
      leg.pivot.rotation.x = rx;
      // 伏卧时四腿折到身下、前腿沿地面向前伸直：腿整体缩短并沉到躯干底缘，
      // 否则会像「超人飞行」一样横在半空
      let scaleY = 1 - 0.58 * lie;
      // 坐姿：前腿撑地保持全长，后腿折叠收短，爪子落在屁股下面（坐得越深折得越多）
      scaleY *= 1 - 0.52 * sit * (leg.front ? 0 : 1);
      // 侧躺/打滚：腿全部收短，避免四条腿竖着穿出地面
      scaleY *= 1 - 0.35 * tumble;
      leg.pivot.scale.y = scaleY;
      leg.pivot.position.y =
        leg.baseY - lieTuck + lift * 0.10 * (1 - lie) + (leg.front ? 0 : 0.10 * sit);
      // 伏卧时腿略向外展，避免四条腿叠在一起
      leg.pivot.position.x = leg.side * (leg.front ? 0.225 : 0.245) * (1 + lie * 0.08);
      // 正常走/跑时检测落脚瞬间（摆动角过零、腿在最低点）
      if (gait > 0.12 && sit < 0.08 && lie < 0.08 && tumble < 0.08) {
        if (leg.lastCos !== undefined && leg.lastCos < 0 && cosPhase >= 0 && sinPhase < -0.2) {
          this.spawnFootprint(leg.paw);
        }
        leg.lastCos = cosPhase;
      } else {
        leg.lastCos = undefined;
      }
    }

    // 头部：叫 = 抬头、嗅 = 低头；坐/伏卧随躯干一起下沉，起落（hop）也要跟上，
    // 否则躯干与头壳在起伏里错开，五官会脱离头壳
    const headDropTarget = -drop + hop - sniff * 0.06 + bark * 0.02;
    this.dogHeadDrop += (headDropTarget - this.dogHeadDrop) * approach(14, dt);
    // 睡眠只在既有伏卧头上补一点低头，避免再叠加独立侧滚/下沉导致头身分离。
    const sleepHeadPitch = sleep * 0.24;
    const headPitchTarget =
      -sit * 0.10 - lie * 0.26 - bark * 0.22 + sniff * 0.38 + sleepHeadPitch;
    this.dogHeadPitch += (headPitchTarget - this.dogHeadPitch) * approach(12, dt);

    // 头不在 dogBodyGroup 里，要把躯干绕躯干中心（组位置 + pivotY）的翻转/偏航
    // 换算成头部相对静止位置的位移与朝向；躯干不翻转时三个偏移恰好为 0。
    // 力臂必须按静止头高算：坐 / 卧的下沉同时作用于躯干与头，从枢轴到头的距离不变。
    const lever = pivotY - HEAD_CY;
    this.dogHeadOffX = lever * sz * cyw;
    this.dogHeadOffY = lever * (1 - cz);
    this.dogHeadOffZ = -lever * sz * syw;
    this.dogHeadYaw = bodyYaw;
    this.dogHeadRoll = bodyRoll;
  }

  /**
   * 猫四足站姿的动态颈：猫 Quad 躯干组会随步态轻微起伏/侧倾，头又有前移和俯仰，
   * 固定颈球容易和头壳错开，形成截图里的“鬼畜脖子”。这里每帧求肩→头底方向。
   */
  private updateCatNeck(): void {
    const neck = this.catNeckMesh;
    const group = this.catQuadGroup;
    if (!neck || !group || this.species !== 'cat' || !group.visible || this.stanceAmt < 0.02) return;

    group.updateMatrix();
    const shoulder = this.tmpV1
      .set(0, 1.18, 0.34)
      .applyMatrix4(group.matrix);
    const headBase = this.tmpV2
      .set(0, -0.20, 0.02)
      .applyQuaternion(this.headMount.quaternion)
      .add(this.headMount.position);
    const direction = this.tmpV3.subVectors(headBase, shoulder);
    const distance = direction.length();
    if (distance < 1e-4) return;

    const midpoint = this.tmpV4.addVectors(shoulder, headBase).multiplyScalar(0.5);
    neck.position.copy(midpoint).applyMatrix4(this.tmpMat4.copy(group.matrix).invert());

    direction.normalize();
    this.tmpNeckQuat.setFromUnitVectors(this.tmpV4.set(0, 0, 1), direction);
    neck.quaternion.copy(group.quaternion).invert().multiply(this.tmpNeckQuat);

    const radius = 0.165 + 0.015 * this.stanceAmt;
    neck.scale.set(radius, radius * 1.12, Math.max(0.24, distance * 0.72));
  }

  /**
   * 狗颈每帧连接肩胸与头底。
   *
   * 坐姿时 dogBodyGroup 会绕前肩旋转，静态颈椭球若仍作为组内固定子节点，
   * 会被转到脑后形成鼓包；这里在 catRoot 局部空间求肩→头底方向，再反算回
   * dogBodyGroup 局部变换，使颈在坐/走/卧/翻滚时都保持连接。
   */
  private updateDogNeck(): void {
    const neck = this.dogNeckMesh;
    const group = this.dogBodyGroup;
    if (!neck || !group || this.species !== 'dog') return;

    group.updateMatrix();
    const shoulder = this.tmpV1
      .set(0, 0.95 * this.dogTraits.bodyHeight, 0.27)
      .applyMatrix4(group.matrix);
    const headBase = this.tmpV2
      .set(0, -0.20, -0.08)
      .applyQuaternion(this.headMount.quaternion)
      .add(this.headMount.position);
    const direction = this.tmpV3.subVectors(headBase, shoulder);
    const distance = direction.length();
    if (distance < 1e-4) return;

    const midpoint = this.tmpV4.addVectors(shoulder, headBase).multiplyScalar(0.5);
    neck.position.copy(midpoint).applyMatrix4(this.tmpMat4.copy(group.matrix).invert());

    direction.normalize();
    this.tmpNeckQuat.setFromUnitVectors(this.tmpV4.set(0, 0, 1), direction);
    neck.quaternion.copy(group.quaternion).invert().multiply(this.tmpNeckQuat);

    const radius = 0.132 + 0.024 * this.dogTraits.bodyHeight;
    neck.scale.set(radius, radius * 1.04, Math.max(0.20, distance * 0.62));
  }

  private updateScreenEffects(dt: number, t: number, cross: number, dizzy: number): void {
    if (cross > 0.25) {
      this.angerSprite.visible = true;
      const pulse = 1 + 0.10 * Math.sin(t * 14) + (t - this.lastSlam < 0.22 ? 0.16 : 0);
      this.headMount.updateMatrixWorld(false);
      this.tmpFxPos.set(-0.52, 0.44, 0.18).applyMatrix4(this.headMount.matrixWorld);
      this.angerSprite.position.copy(this.tmpFxPos);
      this.angerSprite.scale.setScalar(0.30 * pulse * smoothstep(0.25, 0.65, cross));
    } else {
      this.angerSprite.visible = false;
    }

    if (dizzy > 0.08 && !this.privacyMode) {
      this.headMount.updateMatrixWorld(false);
      const fade = smoothstep(0.08, 0.35, dizzy);
      for (let i = 0; i < this.dizzyStars.length; i++) {
        const star = this.dizzyStars[i];
        const ang = this.dizzyStarPhase + (i * Math.PI * 2) / this.dizzyStars.length;
        const depth = 0.5 + 0.5 * Math.sin(ang);
        this.tmpFxPos
          .set(Math.cos(ang) * 0.42, 0.50 + Math.sin(ang) * 0.055, Math.sin(ang) * 0.22)
          .applyMatrix4(this.headMount.matrixWorld);
        star.visible = true;
        star.position.copy(this.tmpFxPos);
        const sc = (0.175 + depth * 0.065) * (0.65 + 0.35 * fade);
        star.scale.setScalar(sc);
        star.material.opacity = fade * (0.56 + 0.44 * depth);
        star.material.rotation = this.dizzyStarPhase * 1.4 + i;
      }
    } else {
      for (const star of this.dizzyStars) {
        star.visible = false;
      }
    }

    if (this.sleepAmt > 0.65 && t >= this.nextZ) {
      this.nextZ = t + 1.35;
      this.headMount.updateMatrixWorld(false);
      const zPos = this.tmpFxPos.set(0.46, 0.42, 0.16).applyMatrix4(this.headMount.matrixWorld);
      this.spawnFx('z', zPos, new THREE.Vector3(0.08, 0.36, 0), 0.22, 2.3);
    }

    this.updateNameplates();
    this.updateFootprints(dt);
    this.updateTransientFx(dt, t);
  }

  /** 名牌每帧跟随头顶：取 headMount 耳尖世界坐标；贴边时隐藏。 */
  private updateNameplates(): void {
    const hidden = this.peekEdge !== 'none' || this.privacyMode;
    if (this.ownNameplate) {
      this.ownNameplate.visible = !hidden && this.ownName.length > 0;
      if (this.ownNameplate.visible) {
        // 递归刷新父链，避免移动中名牌落后 catRoot 一帧
        this.headMount.updateWorldMatrix(true, false);
        // 锚在耳尖上方，再按固定像素间距抬升；尺寸与间距都不随宠物缩放变化
        const anchor = this.tmpFxPos
          .set(0, this.nameplateAnchorY, 0.02)
          .applyMatrix4(this.headMount.matrixWorld);
        this.placeNameplate(this.ownNameplate, anchor);
        (this.ownNameplate.material as THREE.SpriteMaterial).opacity = 1;
      }
    }
  }

  private updateTransientFx(dt: number, t: number): void {

    for (let i = this.fxList.length - 1; i >= 0; i--) {
      const fx = this.fxList[i];
      const u = (t - fx.t0) / fx.dur;
      if (u >= 1) {
        this.scene.remove(fx.sprite);
        fx.sprite.material.dispose();
        this.fxList.splice(i, 1);
        continue;
      }
      fx.sprite.position.addScaledVector(fx.vel, dt);
      if (fx.kind === 'z') {
        fx.sprite.position.x = fx.baseX + Math.sin(u * Math.PI * 2.2) * 0.08 + u * 0.14;
        const sc = fx.size * (0.65 + 0.65 * u);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = smoothstep(0, 0.18, u) * (1 - smoothstep(0.62, 1, u));
      } else if (fx.kind === 'heart') {
        fx.sprite.position.x = fx.baseX + Math.sin(u * Math.PI * 2.8) * 0.09;
        const pop = smoothstep(0, 0.18, u);
        const sc = fx.size * (0.65 + 0.45 * pop) * (1 - u * 0.15);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = pop * (1 - smoothstep(0.66, 1, u));
      } else if (fx.kind === 'note') {
        fx.sprite.position.x = fx.baseX + Math.sin(u * Math.PI * 3.2) * 0.10;
        const pop = smoothstep(0, 0.15, u);
        const sc = fx.size * (0.7 + 0.4 * pop);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = pop * (1 - smoothstep(0.6, 1, u));
      } else if (fx.kind === 'sparkle') {
        const pop = Math.sin(u * Math.PI);
        const sc = fx.size * (0.45 + 0.75 * pop);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = pop;
      } else if (fx.kind === 'sneeze') {
        fx.vel.multiplyScalar(1 - approach(3.5, dt));
        const sc = fx.size * (0.6 + 0.8 * u);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = (1 - u) * 0.9;
      } else if (fx.kind === 'bang') {
        const sc = fx.size * (0.55 + 0.65 * smoothstep(0, 0.4, u));
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = 1 - smoothstep(0.35, 1, u);
      } else if (fx.kind === 'clash') {
        const pop = Math.sin(u * Math.PI);
        const sc = fx.size * (0.65 + 0.55 * pop);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = clamp(pop * 1.4, 0, 1);
      } else if (fx.kind === 'sweat') {
        fx.vel.y -= 1.6 * dt;
        const sc = fx.size * (0.7 + 0.35 * (1 - u));
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = 1 - smoothstep(0.55, 1, u);
      } else if (fx.kind === 'bubble') {
        // 恒速上浮 + 左右轻摆；末 20% 放大破裂（通用 addScaledVector 已负责位移，这里不再加 y）
        fx.sprite.position.x = fx.baseX + Math.sin(u * 3.2) * 0.05;
        const pop = u > 0.8 ? 1 + (u - 0.8) * 3 : 1;
        const sc = fx.size * pop;
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = u > 0.85 ? 1 - smoothstep(0.85, 1, u) : 0.85;
      } else if (fx.kind === 'rainbowBubble') {
        // 七彩泡泡：上浮 + 左右轻摆，末段放大破裂
        const phase = fx.baseX * 3.1 + fx.t0 * 1.7;
        fx.sprite.position.x = fx.baseX + Math.sin(u * 5.2 + phase) * 0.06;
        const popIn = smoothstep(0, 0.14, u);
        const burst = u > 0.82 ? 1 + (u - 0.82) * 2.8 : 1;
        const sc = fx.size * (0.75 + 0.35 * popIn) * burst;
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = popIn * (u > 0.82 ? 1 - smoothstep(0.82, 1, u) : 0.92);
      } else if (fx.kind === 'waterDrop') {
        // 花洒滴水：受重力加速，末段淡出
        fx.vel.y -= 2.6 * dt;
        const sc = fx.size * (0.9 + 0.25 * u);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = 0.85 * (1 - smoothstep(0.65, 1, u));
      } else {
        fx.vel.multiplyScalar(1 - approach(3.2, dt));
        const sc = fx.size * (0.8 + 0.9 * u);
        fx.sprite.scale.set(sc, sc, 1);
        fx.sprite.material.opacity = (1 - u) * 0.85;
      }
    }
  }
}

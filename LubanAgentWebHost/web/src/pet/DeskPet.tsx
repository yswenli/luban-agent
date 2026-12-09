import { createEffect, createSignal, For, onCleanup, onMount, Show, untrack } from 'solid-js';

import { t } from '../i18n';
import { ApiError, get } from '../lib/api';
import { openSettings } from '../lib/router';
import { getChat } from '../stores/chats';
import { PetBehavior } from './behavior';
import type { PetAction, PetMood } from './behavior';
import { PetEngine } from './engineAdapter';
import { PetFriendship, type PetFriend, type PetFriends } from './friendship';
import { executeIntent, INTENT_META, parseIntent } from './petIntent';
import type { PetIntent } from './petIntent';
import { PetBubbles, clearBubbles, pushBubble } from './petBubble';
import { applyPetName } from './petProfile';
import { pickReminder, REMINDER_TEXT_KEY, type ReminderId } from './reminder';
import {
  inviteOnlinePet,
  pollSocial,
  respondInvite,
  stopPlay,
  type PetSocialInvite,
  type PetSocialOutgoing,
  type PetSocialPlay,
  type PetSocialPoll,
} from './socialClient';
import { catAudio } from './engine/core/audio';
import type { FootprintStamp } from './engine/core/catEngine3d';
import {
  DEFAULT_CAT_BREED,
  DEFAULT_DOG_BREED,
  type CatBreedId,
  type DogBreedId,
} from './engine/core/catSkins';
import { pickVoice } from './voice';
import {
  loadSettings,
  saveSettings,
  SCALE_MAX,
  SCALE_MIN,
  type DeskPetSettings,
  type IdleMinutes,
  type PetEdge,
  type PetSpecies,
} from './storage';

/** 双击窗口与位移阈值：两次 pointerup 间隔 ≤300ms 且位移 ≤6px 才算双击。 */
const DOUBLE_TAP_MS = 300;
const TAP_SLOP_PX = 6;
/** 距视口边缘多少像素内松手算贴边停靠。 */
const EDGE_SNAP_PX = 40;
/** 长按抚摸：按住这么久未移动即开始，之后按间隔续播。 */
const LONG_PRESS_MS = 450;
const STROKE_REPEAT_MS = 300;
/** 滚轮抚摸节流。 */
const WHEEL_STROKE_MS = 200;
/** 社交状态常规轮询间隔；空闲时与「显示好友」的在场轮询同频，页面隐藏时跳过。 */
const SOCIAL_POLL_MS = 8000;
/** 有邀请或配对时的轮询间隔：倒计时与配对收场需要在 1 秒内感知。 */
const SOCIAL_POLL_ACTIVE_MS = 1000;
/** 画布基准尺寸；`scale` 在此基础上缩放。 */
const BASE_W = 260;
const BASE_H = 300;
/** 走与跑的水平漫游速度（px/秒）。 */
const WALK_SPEED = 42;
const RUN_SPEED = 130;
/** 旅游移动速度（px/秒）。 */
const TRAVEL_SPEED = 55;
/** 步态幅度对应引擎速度：走 / 旅游 1.6，跑 3.4（与 `engineAdapter.play` 一致）。 */
const GAIT_WALK = 1.6;
const GAIT_RUN = 3.4;
/** 到达一段终点后原地转身的停顿（毫秒）：让平滑偏航在停步时完成，避免倒退着走。 */
const TURN_PAUSE_MS = 320;
/** 缩放/尺寸变化后把容器收回视口的缓动时长（毫秒）。 */
const GLIDE_MS = 260;
/** 入场：从远处（小）走到近处（大）的时长（毫秒）。 */
const ENTRANCE_MS = 1600;
/** 退场：缩远到消失的时长（毫秒）。 */
const EXIT_MS = 1200;
/** 双宠互动的单轮间隔与抖动（毫秒）：6–8 秒一轮；每 3 轮来一次同步时刻。 */
const DUO_TURN_MS = 6000;
const DUO_TURN_JITTER_MS = 2000;
const DUO_SYNC_EVERY = 3;
/**
 * 双宠动作池：只放无一次性音效的动作。
 *
 * 狗 groom/sniff/hunt 会叫、猫 knead 会呼噜、yawn 会发呵欠声，都不能进池，
 * 否则「访客不要一直叫」会回归。
 */
const DUO_ACTIONS: Record<PetSpecies, PetAction[]> = {
  cat: ['hunt', 'ball', 'stretch', 'scratch', 'groom'],
  dog: ['ball', 'chew', 'stretch', 'scratch'],
};
/** 同步时刻两只一起做的轻动作；同样只选无声动作。 */
const DUO_SYNC_ACTIONS: PetAction[] = ['stretch', 'scratch'];
/**
 * 右键菜单尺寸（用于视口夹取，与 pet.css 的排版一致）。
 *
 * 高 = 8 项 × (13px × 1.2 + 14px 内边距) + 分隔线 9px + 容器内边距与边框 10px；
 * 宽 = `.desk-pet-menu` 的 min-width 加上内边距，再给长语种文案留余量
 * （土耳其语「Çevrimiçi evcil hayvanlar」这类长条目在 168px 下会被截断）。
 */
const MENU_W = 190;
const MENU_H = 260;

/** 社交轮询连续失败超过这个时长（距最近一次成功），清掉本端乐观态，避免残留条永久悬挂。 */
const SOCIAL_STALE_MS = 45_000;

/** 系统「减少动态效果」时跳过入退场位移/缩放。 */
function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/**
 * 位移任务。
 *
 * 统一用「目标点 + 恒定速度」推进：`roam` 水平往返，`travel` 先斜走到视口底边
 * 再沿底边往返。到达目标点先停步转身，再走向下一个目标点；除拖拽与缩放回位
 * 的短缓动外，坐标不会硬跳。
 */
interface MotionTask {
  kind: 'roam' | 'travel';
  /** 移动速度（px/秒）。 */
  speed: number;
  /** 引擎步态速度（`setGait` 第二个参数）。 */
  gaitSpeed: number;
  targetX: number;
  targetY: number;
  /** 转身停顿时，停到该时刻（performance.now）再起步。 */
  pauseUntil: number;
  /** 停顿中步态已归零，起步时需要重新迈步。 */
  paused: boolean;
}

/** 把四个分钟阈值打包给行为层；`loadSettings` 已保证严格递增。 */
function idleMinutesOf(settings: DeskPetSettings): IdleMinutes {
  return {
    daze: settings.idleDazeMinutes,
    bored: settings.idleBoredMinutes,
    wander: settings.idleWanderMinutes,
    sleep: settings.idleSleepMinutes,
  };
}

/** 按权重随机取一个键；权重为 0 的项不会被选中。 */
function pickWeighted<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  let rest = Math.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [key, weight] of entries) {
    rest -= weight;
    if (rest <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

/**
 * 好友快照合并：身份没变就复用上一轮的对象。
 *
 * 每轮快照都是全新对象，整表替换会让 `<For>` 按引用重建所有行，
 * 每 8 秒一次的轮询就会把正在点击/键盘聚焦的行冲掉。
 * 行内容只由句柄、名字、物种决定，三者都没变时复用旧对象即可。
 */
function mergeFriends(prev: PetFriend[], next: PetFriend[]): PetFriend[] {
  if (prev.length === 0) return next;
  const byHandle = new Map(prev.map((friend) => [friend.handle, friend]));
  return next.map((friend) => {
    const old = byHandle.get(friend.handle);
    if (old && old.name === friend.name && old.species === friend.species) return old;
    return friend;
  });
}

/** 头部单击三选一的权重：按当前情绪偏移，开心偏「开心」、无聊/哭偏「打呵欠」、好奇偏「眯眼」。 */
function headTapWeights(
  mood: PetMood,
  temperament: DeskPetSettings['temperament'],
): Record<'squint' | 'happy' | 'yawn', number> {
  const weights = { squint: 1, happy: 2, yawn: 1 };
  if (mood === 'happy') weights.happy += 2;
  else if (mood === 'bored' || mood === 'cry') weights.yawn += 2;
  else if (mood === 'curious') weights.squint += 2;
  // 反应强度：温和偏眯眼、活泼偏开心，两头都压低打呵欠
  if (temperament === 'gentle') {
    weights.squint += 2;
    weights.yawn = Math.max(0.2, weights.yawn - 0.5);
  } else if (temperament === 'lively') {
    weights.happy += 2;
    weights.yawn = Math.max(0.2, weights.yawn - 0.5);
  }
  return weights;
}

/** 猫头部双击三选一权重：强度档决定「哭 / 生气 / 逃跑」的倾向。 */
function doubleTapWeights(
  temperament: DeskPetSettings['temperament'],
): Record<'cry' | 'angry' | 'flee', number> {
  if (temperament === 'gentle') return { cry: 2, angry: 0.4, flee: 0.4 };
  if (temperament === 'lively') return { cry: 0.4, angry: 2, flee: 2 };
  return { cry: 1, angry: 1, flee: 1 };
}

/** 反应强度对交互动作时长的倍率：温和放慢、活泼加快。 */
function temperamentScale(temperament: DeskPetSettings['temperament']): number {
  return temperament === 'gentle' ? 1.2 : temperament === 'lively' ? 0.8 : 1;
}

export interface DeskPetProps {
  settings: DeskPetSettings;
  onChange: (next: DeskPetSettings) => void;
  /** 当前会话；无会话时不订阅 Agent 事件（桌宠仍显示）。 */
  sessionId: string | null;
  /** 退场动画播放完毕后回调（外壳据此卸载引擎 / 切物种后再入场）。 */
  onExited?: () => void;
}

/**
 * 桌宠浮层。
 *
 * 只负责 DOM 与指针事件，动作/情绪决策在 `behavior.ts`，引擎调用在 `engineAdapter.ts`。
 * 卸载时必须 `dispose()` 引擎，否则切换会话会累积 WebGL 上下文。
 */
export function DeskPet(props: DeskPetProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let hostRef: HTMLDivElement | undefined;
  /** 固定脚印浮层：不随桌宠容器 translate3d 移动，脚印才能留在桌面原处。 */
  let footprintLayerRef: HTMLDivElement | undefined;
  /** 访客完整模型的独立画布与引擎；只在配对中 inviter 一侧创建。 */
  let guestCanvasRef: HTMLCanvasElement | undefined;
  let guestEngine: PetEngine | null = null;
  /**
   * 淡出中的旧访客引擎：endVisit 已把它从 guestEngine 摘下但延迟 dispose。
   * 取消淡出定时器时必须显式 dispose 它，否则 WebGL 上下文与渲染循环永久泄漏。
   */
  let leavingGuest: PetEngine | null = null;
  /** 访客会话令牌：每次 startVisit 递增，过期的 rAF/延迟回调一律作废。 */
  let visitToken = 0;
  /** startVisit 等待 DOM 挂载的 rAF 句柄；配对提前结束时必须取消，否则造孤儿引擎。 */
  let visitRaf: number | null = null;
  /** 访客淡出后销毁引擎的延迟句柄；角色回切时取消，避免隐藏新访客。 */
  let visitExitTimer: number | null = null;
  /** 当前访客对应的配对 id；同角色换伙伴时据此刷新模型。 */
  let activePairId = '';
  let engine: PetEngine | null = null;
  let behavior: PetBehavior | null = null;
  let tickTimer: number | null = null;
  /**
   * 当前配对角色（响应式）。
   *
   * 必须用信号：`pairScene()` 既控制 `.paired` 交互锁，也用于右键/点击门禁。
   * 普通变量在配对结束清空时不会触发 `classList` 重算，`pointer-events: none`
   * 会一直留在宠物身上，只能刷新页面恢复。
   */
  const [visitingRole, setVisitingRole] = createSignal<'inviter' | 'invitee' | null>(null);
  /** 双宠轮播：每轮主演切换；`duoWatchTimer` 负责观看方回坐。 */
  let duoTimer: number | null = null;
  let duoWatchTimer: number | null = null;
  let duoTurn = 0;
  /** 当前访客物种；动作池按访客自己的物种取（狗的 hunt 会变成吠叫）。 */
  let guestSpecies: PetSpecies = 'cat';
  /** 用户明确要求走/跑：本次行为 hook 临时绕过省电模式的位移降级。 */
  let allowMotionCommand = false;
  /** 当前贴边方向；非 null 时为永久挂边，只有拖离边缘才恢复。 */
  let peekEdge: PetEdge | null = null;
  /** 配对临时退出贴边的方向；配对收场后据此贴回原边缘。 */
  let peekRestoreEdge: PetEdge | null = null;
  /** 指令演出期间的回贴定时器：非移动类动作演完才回贴，期间屏蔽配对收场的回贴。 */
  let commandPeekTimer: number | null = null;
  /** 窗口是否在前台；失焦时与切标签页一样暂停渲染。 */
  let windowFocused = true;
  /** 已下发的皮肤键（物种|品种）；只在真正变化时重建皮肤，避免拖滑块时反复重算几何。 */
  let appliedSkinKey = '';
  /** 已下发的缩放；缩放变化后需要把容器重新收进视口。 */
  let appliedScale = props.settings.scale;
  /** 已呈现的显示状态；用于「显示→隐藏」先退场再卸载。 */
  let lastVisible = props.settings.visible;

  /** 首次落位：未落位过就按右下角默认偏移摆放，之后沿用持久化坐标。 */
  function initialPos(settings: DeskPetSettings): { x: number; y: number } {
    if (settings.placed) return { x: settings.x, y: settings.y };
    const w = Math.round(BASE_W * settings.scale);
    const h = Math.round(BASE_H * settings.scale);
    return {
      x: Math.max(0, window.innerWidth - w - settings.x),
      y: Math.max(0, window.innerHeight - h - settings.y),
    };
  }

  const [pos, setPos] = createSignal(initialPos(props.settings));
  const [dragging, setDragging] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);
  const [contextLost, setContextLost] = createSignal(false);
  /**
   * 贴边躲藏中。
   *
   * `peekEdge` 是普通变量、不参与渲染，这里只做信号镜像：躲藏时不显示「一起玩」条。
   */
  const [docked, setDocked] = createSignal(false);
  /** 入退场叠加变换（缩放围绕底边中点）；`null` 表示常态。 */
  const [transition, setTransition] = createSignal<{ scale: number; dy: number; opacity?: number } | null>(null);
  /**
   * 访客会话号；null=不显示，正整数=显示。每次开新访客递增，
   * 配合 <Show keyed> 强制重建 canvas——绝不能让两个 WebGL 引擎共用同一个 canvas。
   */
  const [guestSession, setGuestSession] = createSignal<number | null>(null);
  /**
   * 访客入退场期间冻结的站位。
   *
   * 本体在访客入场前已经暂停走动，但窗口/缩放变化仍可能改坐标；
   * 入退场使用这份快照，避免访客容器跟着本体实时坐标横向滑动。
   */
  const [guestAnchor, setGuestAnchor] = createSignal<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  /** 我作为被邀请方做客中：本体退场隐藏，配对结束后回来。 */
  const [awayVisiting, setAwayVisiting] = createSignal(false);
  const [entering, setEntering] = createSignal(false);
  const [exiting, setExiting] = createSignal(false);
  /** 右键菜单的视口坐标；`null` 表示关闭。 */
  const [menu, setMenu] = createSignal<{ x: number; y: number } | null>(null);
  /** 「在线宠物」浮层是否打开。 */
  const [socialOpen, setSocialOpen] = createSignal(false);
  /** 最近一次访友快照里的好友；只给浮层列表用，同伴渲染仍走 `applyFriends`。 */
  const [onlineFriends, setOnlineFriends] = createSignal<PetFriend[]>([]);
  /** 正在发送邀请的好友句柄；非 null 时禁用邀请按钮，避免连点。 */
  const [inviting, setInviting] = createSignal<string | null>(null);
  /** 别人发来、待处理的邀请；只展示第一条，处理完自然轮到下一条。 */
  const [invites, setInvites] = createSignal<PetSocialInvite[]>([]);
  /**
   * 本端已关闭（不想处理）的邀请发起人句柄。
   *
   * 关闭会同时通知服务端拒绝，服务端不再下发这条邀请；本地记录只用于请求往返期间
   * 先把弹窗收起来。邀请真的消失后由 `syncSocial` 顺手清掉。
   */
  const [dismissedInviteHandles, setDismissedInviteHandles] = createSignal<string[]>([]);
  /** 倒计时显示用的秒级时钟；由社交轮询每秒推进一次。 */
  const [clockTick, setClockTick] = createSignal(Date.now());
  /** 自己宠物的名字（服务端档案）；用于头顶名牌，空串表示未取名。 */
  const [ownName, setOwnName] = createSignal('');
  /** 我发出的邀请状态：列表里显示「等待中 / 已被拒绝」。 */
  const [outgoing, setOutgoing] = createSignal<PetSocialOutgoing[]>([]);
  /** 进行中的「一起玩」配对；对方离线时后端不再下发。 */
  const [plays, setPlays] = createSignal<PetSocialPlay[]>([]);
  /** 接受 / 拒绝处理中；两个按钮一起禁用，避免重复提交。 */
  const [socialBusy, setSocialBusy] = createSignal(false);
  /** 邀请失败的行内提示（400/409：对方已下线或已有配对）；下一次点击邀请时清掉。 */
  const [socialError, setSocialError] = createSignal('');
  /**
   * 本端已关闭的配对。
   *
   * 只隐藏这一条：配对的生命周期由服务端 TTL 与离线判定管理，清空本地列表
   * 也会被下一次轮询原样拉回来。
   */
  const [dismissedPairId, setDismissedPairId] = createSignal('');

  // 拖拽过程中的临时量
  let dragStartX = 0;
  let dragStartY = 0;
  let originX = 0;
  let originY = 0;
  let moved = false;
  let lastTapAt = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  let singleTapTimer: number | null = null;
  /** 长按抚摸：起播定时器与续播定时器；抬手 / 拖动 / 卸载都要清掉。 */
  let longPressTimer: number | null = null;
  let strokeTimer: number | null = null;
  let stroking = false;
  let lastWheelAt = 0;

  // 位移：外壳移动容器，引擎只负责四爪步态（引擎每帧覆盖 catRoot.position，改不了位移）
  let motion: MotionTask | null = null;
  let motionRaf: number | null = null;
  let motionLastMs = 0;
  /** 位移是否真的移动过；只有移动过才需要落盘，避免每轮动作都写 localStorage。 */
  let motionMoved = false;
  /** 水平折返方向：+1 向右，-1 向左。 */
  let roamDir = 1;
  /** 旅游阶段：先在斜走到底边（true），再沿底边往返（false）。 */
  let travelDescending = true;
  /** 缩放后把容器收回视口的短缓动（唯一允许的非拖拽坐标过渡）。 */
  let glideRaf: number | null = null;
  /** 入退场动画帧；null 表示没有进行中的入退场。 */
  let entranceRaf: number | null = null;
  let entranceActive = false;
  let exitRaf: number | null = null;
  /** 退场只能开始一次（菜单连点/快捷键重复触发都拦掉）。 */
  let exitStarted = false;
  /** 访友通道；未启用访友或离线时为 null。 */
  let friendship: PetFriendship | null = null;
  /** 社交状态轮询定时器；组件卸载时清掉。 */
  let socialTimer: ReturnType<typeof setInterval> | null = null;
  /** 最近一次社交轮询成功的时刻（毫秒）；0 表示还没成功过，用于判断状态是否已陈旧。 */
  let lastSocialOkAt = 0;
  /** 互动提醒：下一次随机提示的时刻与上一条场景（避免连续重复）。 */
  let nextReminderAt = 0;
  let lastReminderId: ReminderId | null = null;

  function size(): { w: number; h: number } {
    return {
      w: Math.round(BASE_W * props.settings.scale),
      h: Math.round(BASE_H * props.settings.scale),
    };
  }

  /** 把位置限制在视口内，保证宠物不会被拖出可视区。 */
  function clampPos(x: number, y: number): { x: number; y: number } {
    const { w, h } = size();
    const maxX = Math.max(0, window.innerWidth - w);
    const maxY = Math.max(0, window.innerHeight - h);
    return {
      x: Math.min(maxX, Math.max(0, x)),
      y: Math.min(maxY, Math.max(0, y)),
    };
  }

  function persist(next: Partial<DeskPetSettings>): void {
    props.onChange({ ...props.settings, ...next });
  }

  /** 视口内的横向边界（容器完全可见时的最大 x）。 */
  function maxX(): number {
    return Math.max(0, window.innerWidth - size().w);
  }

  /** 视口内的纵向边界（容器完全可见时的最大 y）。 */
  function maxY(): number {
    return Math.max(0, window.innerHeight - size().h);
  }

  /**
   * 视口或容器尺寸变化后的落位：贴边态重新吸附到当前边缘，普通态只把越界坐标夹回视口。
   *
   * clampPos 是单向约束——窗口变宽时旧坐标仍在视口内，不会自己跟到新边缘，
   * 所以贴边态必须按新视口重算 x。
   */
  function reflowPosition(): { x: number; y: number } {
    const clamped = clampPos(pos().x, pos().y);
    if (peekEdge === 'left') return { x: 0, y: clamped.y };
    if (peekEdge === 'right') return { x: maxX(), y: clamped.y };
    return clamped;
  }

  /** 到达一侧后要去的另一侧。 */
  function oppositeEdge(x: number, limit: number): number {
    return x >= limit - 0.5 ? 0 : limit;
  }

  /**
   * 启动 / 改向一个位移任务。
   *
   * 已在移动时只替换目标，不重启动画循环，避免把本帧的时间基准清零后
   * 突然多走一大步。
   */
  function startMotion(task: MotionTask): void {
    // 位移与缩放回位互斥：两者都写坐标，同时跑会互相拉扯
    cancelGlide();
    motion = task;
    // 换任务时可能正卡在上一次的转身停顿里（步态为 0），这里统一把腿重新迈起来
    engine?.setGait(1, task.gaitSpeed);
    if (motionRaf !== null) return;
    motionMoved = false;
    motionLastMs = performance.now();
    motionRaf = requestAnimationFrame(motionStep);
  }

  /** 位移循环：恒速逼近目标点，到点交给 `arrive` 决定下一段。 */
  function motionStep(now: number): void {
    motionRaf = null;
    const task = motion;
    if (!task) return;
    const dt = Math.min(0.05, Math.max(0, (now - motionLastMs) / 1000));
    motionLastMs = now;

    // 转身停顿：坐标不动，步态已在 arrive 里归零
    if (now < task.pauseUntil) {
      motionRaf = requestAnimationFrame(motionStep);
      return;
    }
    if (task.paused) {
      task.paused = false;
      engine?.setGait(1, task.gaitSpeed);
    }

    const limitX = maxX();
    const limitY = maxY();
    const current = pos();
    const dx = task.targetX - current.x;
    const dy = task.targetY - current.y;
    const dist = Math.hypot(dx, dy);
    const stepLen = task.speed * dt;

    // 到点：吸附到目标（目标本身已夹在视口内），转身后继续
    if (dist <= Math.max(0.5, stepLen)) {
      setPos({
        x: Math.min(limitX, Math.max(0, task.targetX)),
        y: Math.min(limitY, Math.max(0, task.targetY)),
      });
      motionMoved = true;
      arrive(task, now);
      return;
    }

    const nx = Math.min(limitX, Math.max(0, current.x + (dx / dist) * stepLen));
    const ny = Math.min(limitY, Math.max(0, current.y + (dy / dist) * stepLen));
    setPos({ x: nx, y: ny });
    motionMoved = true;
    // 头与身子转向行进方向；纯纵向移动时保持正对屏幕
    if (Math.abs(dx) > 0.5) engine?.setFacing(dx > 0 ? 1 : -1);
    motionRaf = requestAnimationFrame(motionStep);
  }

  /** 到达目标点：停步转身，再把下一个目标点排上。 */
  function arrive(task: MotionTask, now: number): void {
    const limitX = maxX();
    const limitY = maxY();
    // 停步：步态归零、朝向回正，停顿期间不迈腿，避免倒退着走
    engine?.setGait(0);
    engine?.setFacing(0);
    task.pauseUntil = now + TURN_PAUSE_MS;
    task.paused = true;

    if (task.kind === 'roam') {
      roamDir = oppositeEdge(task.targetX, limitX) === 0 ? -1 : 1;
      task.targetX = roamDir > 0 ? limitX : 0;
      // 只做水平往返：纵向保持当前高度
      task.targetY = Math.min(limitY, Math.max(0, pos().y));
    } else if (travelDescending) {
      // 已斜走到底边：沿底边走向另一侧
      travelDescending = false;
      task.targetX = oppositeEdge(task.targetX, limitX);
      task.targetY = limitY;
    } else {
      // 沿底边往返
      task.targetX = oppositeEdge(task.targetX, limitX);
      task.targetY = limitY;
    }
    motionRaf = requestAnimationFrame(motionStep);
  }

  /** 水平漫游：走到视口一侧后折返；已在漫游时只改速度与步态。 */
  function setRoam(speed: number, gaitSpeed: number): void {
    if (speed <= 0) {
      stopMotion();
      return;
    }
    // 永久挂边期间不漫游，避免把躲藏中的宠物平移出画面
    if (peekEdge !== null) return;
    const limitX = maxX();
    const current = pos();
    if (motion?.kind === 'roam') {
      // 已在漫游：只更新速度，保持当前行进方向与目标点
      motion.speed = speed;
      motion.gaitSpeed = gaitSpeed;
      // 转身停顿期间不重新迈腿，否则停步的那一下会被立刻踩回去（原地倒蹬）
      if (!motion.paused) engine?.setGait(1, gaitSpeed);
      return;
    }
    // 从边界出发时朝画面内侧走，否则沿用现有方向
    if (current.x >= limitX - 0.5) roamDir = -1;
    else if (current.x <= 0.5) roamDir = 1;
    startMotion({
      kind: 'roam',
      speed,
      gaitSpeed,
      targetX: roamDir > 0 ? limitX : 0,
      targetY: current.y,
      pauseUntil: 0,
      paused: false,
    });
  }

  /**
   * 启动旅游：先斜走到视口底边，再沿底边往返。
   *
   * 与漫游互斥——旅游期间不走漫游，反之亦然（`startMotion` 覆盖任务）。
   */
  function startTravel(): void {
    if (peekEdge !== null) return;
    const limitX = maxX();
    const current = pos();
    travelDescending = true;
    startMotion({
      kind: 'travel',
      speed: TRAVEL_SPEED,
      gaitSpeed: GAIT_WALK,
      // 斜向落到距离较远的一侧，落到底边后从那一侧开始往返
      targetX: current.x <= limitX / 2 ? limitX : 0,
      targetY: maxY(),
      pauseUntil: 0,
      paused: false,
    });
  }

  /** 停止位移并落盘最终位置；位移类持续通道一并复位。 */
  function stopMotion(): void {
    if (motionRaf !== null) {
      cancelAnimationFrame(motionRaf);
      motionRaf = null;
    }
    const task = motion;
    motion = null;
    if (task) {
      engine?.setGait(0);
      engine?.setFacing(0);
      if (task.kind === 'travel') engine?.setTravel(0);
    }
    if (!motionMoved) return;
    motionMoved = false;
    const current = pos();
    persist({ x: current.x, y: current.y });
  }

  /** 打断「缩放回位」缓动。它与拖拽、漫游都写同一份坐标，接管前必须先取消。 */
  function cancelGlide(): void {
    if (glideRaf !== null) {
      cancelAnimationFrame(glideRaf);
      glideRaf = null;
    }
  }

  /** 缩放后把容器收回视口：短缓动，不硬跳。 */
  function glideTo(targetX: number, targetY: number): void {
    // 正在走/跑时先停步，再缓动回位（否则两套循环抢同一份坐标）
    stopMotion();
    cancelGlide();
    const from = pos();
    const startMs = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startMs) / GLIDE_MS);
      const eased = t * t * (3 - 2 * t);
      setPos({
        x: from.x + (targetX - from.x) * eased,
        y: from.y + (targetY - from.y) * eased,
      });
      if (t >= 1) {
        glideRaf = null;
        return;
      }
      glideRaf = requestAnimationFrame(step);
    };
    glideRaf = requestAnimationFrame(step);
  }

  /** 取消进行中的入场动画；做客、退场、切皮肤前都要先调用，避免两套 rAF 抢同一份过渡。 */
  function cancelEntrance(): void {
    entranceActive = false;
    if (entranceRaf !== null) {
      cancelAnimationFrame(entranceRaf);
      entranceRaf = null;
    }
    setEntering(false);
  }

  /**
   * 入场：从远处（小）纵向走到近处（大），落座后按物种打招呼。
   *
   * 只用 `setGait` 原地迈步，位移与缩放由外壳施加在宿主元素上；
   * 不能走 `play('walk')`——那会启动漫游位移器，抢走这里的坐标控制。
   */
  function playEntrance(onDone?: () => void): void {
    if (!engine) return;
    cancelEntrance();
    // 已贴边躲藏：不复位坐姿、不打招呼、不推时间轴——位置本来就在屏幕外，
    // 挂起状态由挂载时的 resetIdlePose + setSuspended(true) 保住
    if (peekEdge !== null) {
      behavior?.start();
      onDone?.();
      return;
    }
    // 减少动态效果：不做位移/缩放，但保留落座与招呼（声音不该被动态偏好关掉）
    if (prefersReducedMotion()) {
      engine.play('sit');
      behavior?.start();
      engine.entranceGreet();
      onDone?.();
      return;
    }
    // 起点放在同一列的上方；正上方空间不足时压缩高度，避免从屏幕外凭空出现
    const dy0 = -Math.min(160, Math.max(70, pos().y + 40));
    const scale0 = 0.62;
    const startMs = performance.now();
    entranceActive = true;
    setEntering(true);
    setTransition({ scale: scale0, dy: dy0 });
    engine.setGait(1, GAIT_WALK);
    const step = (now: number) => {
      entranceRaf = null;
      if (!entranceActive) return;
      const t = Math.min(1, (now - startMs) / ENTRANCE_MS);
      const eased = t * t * (3 - 2 * t);
      setTransition({ scale: scale0 + (1 - scale0) * eased, dy: dy0 * (1 - eased) });
      if (t < 1) {
        entranceRaf = requestAnimationFrame(step);
        return;
      }
      finishEntrance(onDone);
    };
    entranceRaf = requestAnimationFrame(step);
  }

  /** 入场结束：落座并打招呼（猫喵叫竖尾 / 狗汪汪摇尾），随后才启动待机轮播。 */
  function finishEntrance(onDone?: () => void): void {
    if (!entranceActive) return;
    entranceActive = false;
    if (entranceRaf !== null) {
      cancelAnimationFrame(entranceRaf);
      entranceRaf = null;
    }
    setTransition(null);
    setEntering(false);
    engine?.setGait(0);
    engine?.setFacing(0);
    // 先让行为层落座，再打招呼：`behavior.start()` 内部会再调一次 `play('sit')`，
    // 猫的 `triggerWakeDemo` 会清掉 petting 通道，放在招呼之后会把刚开的呼噜/眯眼冲掉
    behavior?.start();
    engine?.entranceGreet();
    onDone?.();
  }

  /** 退场动画主体：显示开关与「做客离场」共用，调用方负责各自的守卫与状态。 */
  function runExitTransition(onDone: () => void, resetOnDone: boolean): void {
    setMenu(null);
    stopMotion();
    engine?.wakeIfAsleep();
    // 退场也叫一声（猫喵/狗旺），退场动画前先叫
    engine?.exitGreet();
    const finish = () => {
      setExiting(false);
      if (resetOnDone) exitStarted = false;
      onDone();
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    // 先站起再调头：躺卧/狗坐姿退场时也要收起持续姿态，然后背对镜头走开
    // （正脸走向远处会被读成「倒着走」）
    engine?.setFacing(0);
    engine?.play('walk');
    engine?.setExitTurn(1);
    const dy1 = -Math.min(180, Math.max(80, pos().y + 40));
    const scale1 = 0.45;
    const startMs = performance.now();
    setExiting(true);
    setTransition({ scale: 1, dy: 0, opacity: 1 });
    const step = (now: number) => {
      exitRaf = null;
      const t = Math.min(1, (now - startMs) / EXIT_MS);
      const eased = t * t * (3 - 2 * t);
      setTransition({ scale: 1 + (scale1 - 1) * eased, dy: dy1 * eased, opacity: 1 - eased });
      if (t < 1) {
        exitRaf = requestAnimationFrame(step);
        return;
      }
      finish();
    };
    exitRaf = requestAnimationFrame(step);
  }

  /** 退场：从近到远缩小淡出，播完执行 `onDone`（隐藏=落盘+卸载；切物种=换皮+入场）。
   *  `resetOnDone`：切物种/再入场需复位 `exitStarted`；隐藏场景保持锁定到卸载，避免与设置 effect 重入。 */
  function playExit(onDone: () => void, resetOnDone = true): void {
    if (exitStarted) return;
    exitStarted = true;
    cancelEntrance();
    runExitTransition(onDone, resetOnDone);
  }

  /** 右键菜单：仅在允许鼠标点击交互时打开，坐标夹进视口。 */
  function onContextMenu(event: MouseEvent): void {
    if (!props.settings.pointerInteract || pairScene()) return;
    event.preventDefault();
    event.stopPropagation();
    // 贴边躲藏时干脆不弹菜单：菜单里的退出/设置/静音都会让躲藏态语义变得含糊。
    // 拦截必须放在 preventDefault 之后，否则会漏出浏览器原生右键菜单，比弹自定义菜单更打扰。
    if (peekEdge !== null) return;
    // 入退场途中不弹菜单，避免菜单跟着缩放一起飘
    if (entering() || exiting()) return;
    const x = Math.max(0, Math.min(event.clientX, window.innerWidth - MENU_W));
    const y = Math.max(0, Math.min(event.clientY, window.innerHeight - MENU_H));
    setMenu({ x, y });
  }

  /** 退出桌宠：播退场后落盘隐藏并通知外壳卸载；右键菜单与输入框指令共用。 */
  function exitPet(): void {
    playExit(() => {
      persist({ visible: false });
      props.onExited?.();
    }, false);
  }

  /** 执行右键菜单项；所有菜单动作都算有过互动，统一把时间轴清零。 */
  function runMenu(action: 'feed' | 'bath' | 'sing' | 'dance' | 'settings' | 'mute' | 'exit'): void {
    setMenu(null);
    behavior?.recordActivity(action === 'feed' ? 'happy' : undefined);
    if (action === 'exit') {
      exitPet();
      return;
    }
    if (action === 'settings') {
      openSettings('desk-pet');
      return;
    }
    if (action === 'mute') {
      // 快捷静音：直接切总音效开关，设置页会经 deskpetchange 同步
      persist({ sound: !props.settings.sound });
      return;
    }
    stopMotion();
    // 演出前退出贴边躲藏：peekEdge 是外壳状态，必须由外壳清理，
    // 否则交互门禁仍按躲藏分支走、盆会被画布裁切。
    if (peekEdge !== null) {
      peekEdge = null;
      setDocked(false);
      engine?.setPeekEdge('none');
      // 解除行为层挂起：漏了这一步，宠物视觉上离开边缘但时间轴永远停着
      // （顺序与拖出边缘一致：先复位探头，再恢复时间轴）
      behavior?.setSuspended(false);
    }
    if (action === 'feed') engine?.feed();
    else if (action === 'bath') engine?.bath();
    else {
      // 走行为层：演出结束由 actionUntil 自动回坐，避免 dog 站起后不回坐 / 被待机时间轴截断
      behavior?.interactTransient(action, action === 'sing' ? 5_200 : 5_600, 'happy');
    }
  }


  /** 访友快照到达：刷新在线好友列表，供好友浮层与邀请使用。 */
  function applyFriends(friends: PetFriends): void {
    setOnlineFriends((prev) => mergeFriends(prev, friends.friends));
  }

  /** 拉取自己的宠物名：填服务端缓存，同时更新头顶名牌。改名后由事件再次触发。 */
  async function loadOwnName(): Promise<void> {
    try {
      const mine = await get<{ name: string } | null>('/Pet/Mine', undefined, { blockOnAuth: false });
      const name = mine?.name ?? '';
      setOwnName(name);
      engine?.setOwnName(name);
      // 聊天页的「宠物名，动作」指令共用同一个名字
      applyPetName(name);
    } catch {
      /* 离线 / 未登录：名牌保持当前值 */
    }
  }

  /** 设置页改名后重新拉名字，名牌即时跟上。 */
  function onProfileChanged(): void {
    void loadOwnName();
  }

  /**
   * 访友轮询的启停。
   *
   * `PetFriendship.stop()` 是终态（内部 dispose 并清空订阅），因此重新打开开关
   * 必须新建实例，不能复用旧对象。
   */
  function startFriendship(): void {
    if (friendship) return;
    friendship = new PetFriendship(() => ({
      species: props.settings.species,
      scale: props.settings.scale,
      x: Math.round(pos().x),
      y: Math.round(pos().y),
      mood: behavior?.mood ?? 'idle',
      action: behavior?.action ?? 'sit',
      breed: props.settings.species === 'dog' ? props.settings.dogBreed : props.settings.catBreed,
    }));
    friendship.subscribe((friends: PetFriends) => applyFriends(friends));
    friendship.start();
  }

  function stopFriendship(): void {
    friendship?.stop();
    friendship = null;
    // 停止轮询后快照不再更新：留着会冻结在旧名字上，邀请只会打到早已离线的用户
    setOnlineFriends([]);
  }

  /** 浮层列表：只展示有昵称的好友（没昵称的条目认不出是谁）。 */
  function listedFriends(): PetFriend[] {
    return onlineFriends().filter((friend) => (friend.name ?? '').trim().length > 0);
  }

  /**
   * 发出邀请；发送期间禁用按钮防连点。
   *
   * 400/409 是服务端明确的拒绝（对方已下线、已有配对等），要给一行可见提示；
   * 其余失败（离线 / 未登录）保持静默，不打断桌宠。
   */
  async function inviteFriend(handle: string): Promise<void> {
    if (inviting() !== null) return;
    setSocialError('');
    setInviting(handle);
    try {
      await inviteOnlinePet(handle);
      // 先按「等待中」占位：轮询是 8 秒一轮，不乐观更新的话按钮会在这段时间里仍可点，
      // 用户看不到任何反应。服务端状态到达后由 syncSocial 整表覆盖。
      setOutgoing((prev) => [...prev.filter((item) => item.toHandle !== handle), { toHandle: handle, state: 'waiting' }]);
    } catch (error) {
      if (error instanceof ApiError && (error.code === 400 || error.code === 409)) {
        setSocialError(t('settings.deskPet.inviteFailed'));
      }
    } finally {
      setInviting(null);
    }
  }

  /** 按需拉一次在线好友快照：关掉「显示好友」后没有轮询，打开浮层前补这一次。 */
  async function refreshOnlineFriends(): Promise<void> {
    try {
      const next = await get<PetFriends>('/PetPresence/Friends', undefined, { blockOnAuth: false });
      setOnlineFriends((prev) => mergeFriends(prev, next.friends));
    } catch {
      /* 离线 / 未登录：保持当前列表 */
    }
  }

  /** 打开在线宠物列表；轮询在跑时直接用最新快照，否则先拉一次。 */
  function openOnlineList(): void {
    if (!props.settings.showFriends) void refreshOnlineFriends();
    setSocialOpen(true);
  }

  // ── 一起玩：完整模型访客与双宠编排 ──
  // inviter：对方宠物以完整模型出现在我屏幕旁，两只轮流主演；
  // invitee：我自己的宠物按显示开关动画离场，配对结束后按入场动画回来。
  // 生命周期完全由配对（plays 列表里有无我的 pairId）驱动，服务端 TTL 是唯一时钟。

  /** 停掉双宠轮播与观看方回坐计时。 */
  function stopDuo(): void {
    if (duoTimer !== null) {
      window.clearTimeout(duoTimer);
      duoTimer = null;
    }
    if (duoWatchTimer !== null) {
      window.clearTimeout(duoWatchTimer);
      duoWatchTimer = null;
    }
    duoTurn = 0;
  }

  /** 访客相对本体的方位：+1 在右、-1 在左；两只互相面向。 */
  function guestSide(): 1 | -1 {
    return guestPlacement().left >= pos().x ? 1 : -1;
  }

  /** 双宠开场：本体暂停待机时间轴并坐好，两只相对；之后由轮播驱动。 */
  function startDuo(play: PetSocialPlay): void {
    stopDuo();
    const guest = guestEngine;
    if (!guest || visitingRole() !== 'inviter') return;
    if (entranceActive) {
      cancelEntrance();
      setTransition(null);
    }
    stopMotion();
    setMenu(null);
    behavior?.setSuspended(true);
    engine?.wakeIfAsleep();
    engine?.setExitTurn(0);
    engine?.play('sit');
    engine?.setFacing(guestSide());
    guest.play('sit');
    guest.setFacing(guestSide() === 1 ? -1 : 1);
    scheduleDuoStep(DUO_TURN_MS * 0.5);
  }

  /** 把下一轮排上；节奏带随机抖动，避免像机器定时器。 */
  function scheduleDuoStep(delay = DUO_TURN_MS + Math.random() * DUO_TURN_JITTER_MS): void {
    if (duoTimer !== null) window.clearTimeout(duoTimer);
    duoTimer = window.setTimeout(() => {
      duoTimer = null;
      if (!duoStep()) return;
      scheduleDuoStep();
    }, delay);
  }

  /** 本轮编排；返回 false 表示场景已结束，不再续排。 */
  function duoStep(): boolean {
    if (visitingRole() !== 'inviter' || !guestEngine || peekEdge !== null) return false;
    if (document.hidden) return true;
    duoTurn += 1;
    const guest = guestEngine;

    // 观看方歪头，1.5 秒后回坐；下一轮开始前把姿态收回来
    const watch = (watcher: PetEngine) => {
      watcher.mood('curious');
      if (duoWatchTimer !== null) window.clearTimeout(duoWatchTimer);
      duoWatchTimer = window.setTimeout(() => {
        duoWatchTimer = null;
        if (visitingRole() !== 'inviter') return;
        watcher.play('sit');
      }, 1500);
    };

    if (duoTurn % DUO_SYNC_EVERY === 0) {
      // 同步时刻：两只同时做一个轻动作，中间冒一个表情气泡
      const action = DUO_SYNC_ACTIONS[duoTurn % DUO_SYNC_ACTIONS.length];
      engine?.play(action);
      guest.play(action);
      const { w, h } = size();
      const gp = guestPlacement();
      const midX = (pos().x + w / 2 + gp.left + gp.width / 2) / 2;
      const topY = Math.min(pos().y, gp.top) + Math.min(h, gp.height) * 0.12;
      pushBubble(midX, Math.max(56, topY), duoTurn % 2 === 0 ? '💞' : '♪');
      return true;
    }

    // 单主演：本轮谁主演由轮次奇偶决定；动作池按各自物种取，同一时刻只有一个道具
    const ownActs = duoTurn % 2 === 1;
    const actor = ownActs ? engine : guest;
    const watcher = ownActs ? guest : engine;
    if (!actor || !watcher) return true;
    const pool = DUO_ACTIONS[ownActs ? props.settings.species : guestSpecies];
    actor.play(pool[Math.floor(Math.random() * pool.length)]);
    watch(watcher);
    return true;
  }

  /** 「一起玩」按钮：立刻来一次双宠小节目，并把自动轮播重新排队。 */
  function duoShowTime(): void {
    if (visitingRole() !== 'inviter' || !guestEngine) return;
    const side = guestSide();
    engine?.setFacing(side);
    guestEngine.setFacing(side === 1 ? -1 : 1);
    engine?.play('ball');
    guestEngine.mood('curious');
    const { w, h } = size();
    const gp = guestPlacement();
    pushBubble(
      (pos().x + w / 2 + gp.left + gp.width / 2) / 2,
      Math.max(56, Math.min(pos().y, gp.top) + Math.min(h, gp.height) * 0.12),
      '💞',
    );
    scheduleDuoStep();
  }

  /** 立即释放淡出中的旧访客引擎（取消退场定时器时必须调用）。 */
  function disposeLeavingGuest(): void {
    if (leavingGuest) {
      leavingGuest.dispose();
      leavingGuest = null;
    }
  }

  /**
   * 配对开场前退出贴边躲藏，记下原边缘。
   *
   * 只改运行态、不动持久化的 edge：那是主人的长期选择，刷新后仍按它贴边。
   * 配对收场由 `restorePeekAfterPlay` 贴回同一侧。
   */
  function leavePeekForPlay(): void {
    if (peekEdge === null) return;
    peekRestoreEdge = peekEdge;
    peekEdge = null;
    setDocked(false);
    engine?.setPeekEdge('none');
    behavior?.setSuspended(false);
  }

  /**
   * 临时退出贴边并挪进视口内，供「先出来再响应」的指令与换皮肤使用。
   *
   * 与 `showFromEdge` 的区别：不持久化 edge，不改变用户的长期贴边选择。
   * 与 `leavePeekForPlay` 的区别：会把容器挪进屏内（否则演出仍被边缘裁切），
   * 并清掉待回贴标记——指令响应完就留在外面，不再自动贴回边缘。
   */
  function leavePeekVisible(): void {
    const edge = peekEdge;
    if (edge === null) return;
    if (commandPeekTimer !== null) {
      window.clearTimeout(commandPeekTimer);
      commandPeekTimer = null;
    }
    peekRestoreEdge = null;
    peekEdge = null;
    setDocked(false);
    engine?.setPeekEdge('none');
    behavior?.setSuspended(false);
    const { w } = size();
    const margin = EDGE_SNAP_PX + 24;
    const nextX =
      edge === 'left'
        ? Math.max(0, Math.min(window.innerWidth - w, margin))
        : Math.max(0, window.innerWidth - w - margin);
    setPos({ x: nextX, y: pos().y });
  }

  /**
   * 配对结束后回到原边缘。
   *
   * 新配对已接上时保留待恢复状态，等下一场也收场；退场/隐藏中直接放弃，
   * 重新显示时会按持久化的 edge 恢复贴边。
   */
  function restorePeekAfterPlay(): void {
    const edge = peekRestoreEdge;
    if (edge === null) return;
    // 指令演出在途：等它的回贴定时器收尾，避免把正在表演的宠物藏回边缘
    if (commandPeekTimer !== null) return;
    if (activePlay()) return;
    peekRestoreEdge = null;
    // 期间被手动拖离 / 关掉边缘停靠：用户操作优先，不再自动贴回
    if (peekEdge !== null || props.settings.edge !== edge) return;
    if (exitStarted || !props.settings.visible || !props.settings.edgeDock) return;
    const { w } = size();
    const next = { x: edge === 'left' ? 0 : Math.max(0, window.innerWidth - w), y: pos().y };
    setPos(next);
    peekEdge = edge;
    setDocked(true);
    engine?.setPeekEdge(edge);
    engine?.resetIdlePose();
    behavior?.setSuspended(true);
  }

  /**
   * 指令躲藏：贴到最近的屏幕边缘并持久化 edge。
   *
   * 与拖拽吸附同一套动作；已经贴边时保持原状。边缘停靠被关闭时，
   * 设置变更 effect 会立即解除躲藏（与拖拽行为一致）。
   */
  function hideToEdge(): void {
    if (peekEdge !== null) return;
    stopMotion();
    engine?.voice('scared', 0.25);
    if (commandPeekTimer !== null) {
      window.clearTimeout(commandPeekTimer);
      commandPeekTimer = null;
    }
    peekRestoreEdge = null;

    const { w } = size();
    const current = pos();
    const edge: PetEdge = current.x + w / 2 <= window.innerWidth / 2 ? 'left' : 'right';
    const next = { x: edge === 'left' ? 0 : Math.max(0, window.innerWidth - w), y: current.y };
    setPos(next);
    peekEdge = edge;
    setDocked(true);
    engine?.setPeekEdge(edge);
    engine?.resetIdlePose();
    behavior?.setSuspended(true);
    // 躲藏指令是显式要求，边缘停靠若被关掉则一并打开，否则设置 effect 会立刻解除躲藏
    persist({ x: next.x, y: next.y, edge, edgeDock: true });
  }

  /**
   * 指令出来：解除贴边并往屏幕内挪一点，持久化 edge=none。
   *
   * 也处理「临时探头」状态：取消待回贴定时器，避免刚出来又被藏回去。
   */
  function showFromEdge(): void {
    engine?.voice('happy', 0.3);
    if (commandPeekTimer !== null) {
      window.clearTimeout(commandPeekTimer);
      commandPeekTimer = null;
    }
    peekRestoreEdge = null;

    if (peekEdge === null) {
      // 没有贴边或只是临时探头：保持当前位置，坐下回应，并确保刷新后不再贴边
      persist({ edge: 'none' });
      engine?.play('sit');
      behavior?.interact('sit', 'curious');
      return;
    }

    const edge = peekEdge;
    peekEdge = null;
    setDocked(false);
    engine?.setPeekEdge('none');
    behavior?.setSuspended(false);

    const { w } = size();
    const current = pos();
    const margin = EDGE_SNAP_PX + 24;
    const nextX = edge === 'left'
      ? Math.max(0, Math.min(window.innerWidth - w, margin))
      : Math.max(0, window.innerWidth - w - margin);
    const next = { x: nextX, y: current.y };
    setPos(next);
    persist({ x: next.x, y: next.y, edge: 'none' });
  }

  /** 指令停止：停掉跑/走并坐下；已经贴边挂起时本来就静止，不解除躲藏。 */
  function stopPetMotion(): void {
    if (peekEdge !== null) return;
    stopMotion();
    engine?.voice('happy', 0.25);
    engine?.play('sit');
    behavior?.interact('sit', 'idle');
  }

  /** 指令安静：关闭音效并落盘，与右键静音一致。 */
  function mutePet(): void {
    if (!props.settings.sound) return;
    catAudio.setEnabled(false);
    persist({ sound: false });
  }

  /** inviter 侧：创建访客完整模型并播入场。画布由 guestSession 信号挂载，需等 DOM 就绪。 */
  function startVisit(play: PetSocialPlay): void {
    // 隐藏/切皮肤退场中不再造访客，等下一轮轮询补上
    if (exitStarted) return;
    // 访客入退场期间本体保持静止：否则访客容器会跟着本体走动而横移
    if (entranceActive) {
      cancelEntrance();
      setTransition(null);
    }
    stopMotion();
    behavior?.setSuspended(true);
    engine?.wakeIfAsleep();
    engine?.play('sit');
    engine?.setFacing(0);
    // 冻结访客站位，后续入场/退场都用这份快照，不再跟随本体实时坐标
    setGuestAnchor(guestPlacement());
    // 取消上一轮挂起的入场/退场回调
    if (visitRaf !== null) cancelAnimationFrame(visitRaf);
    if (visitExitTimer !== null) window.clearTimeout(visitExitTimer);
    visitRaf = null;
    visitExitTimer = null;
    // 关键：取消退场定时器意味着旧的淡出引擎不会再被 dispose，这里立即补上
    disposeLeavingGuest();
    const token = ++visitToken;
    activePairId = play.pairId;
    const species: PetSpecies = play.species === 'dog' ? 'dog' : 'cat';
    guestSpecies = species;
    // 已有引擎：仅换伙伴时更新外观并重排双宠互动，不重建 WebGL 上下文
    if (guestEngine) {
      const breed =
        species === 'dog'
          ? ((play.breed as DogBreedId) || DEFAULT_DOG_BREED)
          : ((play.breed as CatBreedId) || DEFAULT_CAT_BREED);
      guestEngine.applySpecies(species, breed as CatBreedId, breed as DogBreedId);
      // 访客头顶显示对方宠物名，便于区分两只；换伙伴时同步刷新
      guestEngine.setOwnName(play.name);
      startDuo(play);
      return;
    }
    // 递增 session：<Show keyed> 会卸载旧 canvas、创建全新 canvas，
    // 杜绝新引擎与淡出中的旧引擎共用同一个 WebGL 上下文。
    setGuestSession(token);
    // <Show> 挂载 DOM 在本次同步渲染之后，下一帧才能拿到 guestCanvasRef；
    // 回调里校验令牌与画布仍 connected——Solid 的 ref 变量在卸载后不会自动清空。
    visitRaf = requestAnimationFrame(() => {
      visitRaf = null;
      if (token !== visitToken || visitingRole() !== 'inviter') return;
      const canvas = guestCanvasRef;
      if (!canvas || !canvas.isConnected || guestEngine) return;
      guestEngine = new PetEngine(canvas, species, true, stampFootprint);
      const breed =
        species === 'dog'
          ? ((play.breed as DogBreedId) || DEFAULT_DOG_BREED)
          : ((play.breed as CatBreedId) || DEFAULT_CAT_BREED);
      guestEngine.applySpecies(species, breed as CatBreedId, breed as DogBreedId);
      // 访客头顶显示对方宠物名，便于区分两只
      guestEngine.setOwnName(play.name);
      guestEngine.start();
      // 访客入场：与显示开关同一套纵向走近动画（时长/缩放/偏移一致），不做横向位移
      const guestHost = canvas.parentElement;
      const reduced = prefersReducedMotion();
      if (guestHost && !reduced) {
        const dy0 = -Math.min(160, Math.max(70, pos().y + 40));
        const scale0 = 0.62;
        guestHost.style.transition = 'none';
        guestHost.style.opacity = '0';
        guestHost.style.transform = `translateY(${dy0}px) scale(${scale0})`;
        guestEngine.play('walk');
        requestAnimationFrame(() => {
          if (token !== visitToken || !guestEngine) return;
          guestHost.style.transition = `opacity ${ENTRANCE_MS}ms ease-in-out, transform ${ENTRANCE_MS}ms ease-in-out`;
          guestHost.style.opacity = '1';
          guestHost.style.transform = 'translateY(0) scale(1)';
        });
        window.setTimeout(() => {
          if (token !== visitToken || !guestEngine) return;
          guestEngine.play('sit');
        }, ENTRANCE_MS);
      } else {
        guestEngine.play('sit');
      }
      // 等入场过渡结束再起编排
      window.setTimeout(() => {
        if (token !== visitToken || visitingRole() !== 'inviter') return;
        const current = activePlay();
        if (current) startDuo(current);
      }, reduced ? 0 : ENTRANCE_MS);
    });
  }

  /** inviter 侧：访客退场并销毁引擎；非贴边时恢复本体待机时间轴。 */
  function endVisit(): void {
    // 作废挂起的入场回调：配对在下一帧前就结束时不能再造引擎
    if (visitRaf !== null) {
      cancelAnimationFrame(visitRaf);
      visitRaf = null;
    }
    visitToken += 1;
    stopDuo();
    activePairId = '';
    // 本体回到常态：朝向回正；行为层等访客退场动画结束后再恢复，
    // 避免本体提前走动把正在离开的访客容器横向拖走。
    if (peekEdge === null) {
      engine?.setExitTurn(0);
      engine?.setFacing(0);
    }
    if (!guestEngine) {
      disposeLeavingGuest();
      setGuestSession(null);
      setGuestAnchor(null);
      if (peekEdge === null) behavior?.setSuspended(false);
      restorePeekAfterPlay();
      return;
    }
    leavingGuest = guestEngine;
    guestEngine = null;
    // 访客按退场观感走开：调头 + 宿主纵向缩小上移淡出；引擎保持渲染到动画结束再销毁
    leavingGuest.play('walk');
    leavingGuest.setExitTurn(1);
    const guestHost = guestCanvasRef?.parentElement;
    const finish = () => {
      visitExitTimer = null;
      leavingGuest?.stop();
      disposeLeavingGuest();
      // 只有没有新会话接管时才卸载画布；keyed Show 的 session 由 startVisit 改写
      if (!guestEngine && visitingRole() !== 'inviter') setGuestSession(null);
      setGuestAnchor(null);
      if (guestHost) {
        guestHost.style.transition = '';
        guestHost.style.transform = '';
      }
      // 访客已走完：恢复本体交互，再按需回贴原边缘
      if (peekEdge === null) behavior?.setSuspended(false);
      restorePeekAfterPlay();
    };
    if (guestHost && !prefersReducedMotion()) {
      const dy1 = -Math.min(180, Math.max(80, pos().y + 40));
      const scale1 = 0.45;
      guestHost.style.transition = `opacity ${EXIT_MS}ms ease-in-out, transform ${EXIT_MS}ms ease-in-out`;
      guestHost.style.opacity = '0';
      guestHost.style.transform = `translateY(${dy1}px) scale(${scale1})`;
      visitExitTimer = window.setTimeout(finish, EXIT_MS);
    } else {
      finish();
    }
  }

  /**
   * invitee 侧：本体离场（去做客）。
   *
   * 复用「显示桌宠」开关的完整退场动画（调头走开、缩小上移、淡出），
   * 不再瞬移到隐藏态；动画结束后暂停行为时间轴并停渲染，避免隐身期间继续动作/发声。
   */
  function startAway(): void {
    if (awayVisiting() || exiting() || exitStarted) return;
    // 占用退场锁：离场动画期间配对结束/隐藏桌宠时，endAway 会先取消这套 rAF
    exitStarted = true;
    cancelEntrance();
    setAwayVisiting(true);
    // 动画期间就挂起行为层：否则 tick 会在 1.2s 的走开过程里切动作
    behavior?.setSuspended(true);
    runExitTransition(() => {
      // 减少动态效果时 runExitTransition 不写 opacity，这里统一把本体藏起来
      setTransition({ scale: 0.45, dy: -120, opacity: 0 });
      engine?.stop();
    }, true);
  }

  /**
   * invitee 侧：做客结束，按「显示桌宠」同一套入场动画回来。
   *
   * `instant`：隐藏桌宠 / 贴边收场时使用，不播回场动画（交由后续 playExit 或保持挂起）。
   */
  function endAway(options?: { instant?: boolean }): void {
    if (!awayVisiting()) return;
    setAwayVisiting(false);
    // 配对可能在 1.2s 离场动画结束前就结束：取消残留 rAF，否则退场 onDone 会在回场后停掉引擎
    if (exitRaf !== null) {
      cancelAnimationFrame(exitRaf);
      exitRaf = null;
    }
    exitStarted = false;
    setExiting(false);
    setTransition(null);
    engine?.setExitTurn(0);
    engine?.setFacing(0);
    engine?.setGait(0);
    if (options?.instant) return;
    engine?.start();
    behavior?.setSuspended(false);
    // 回场动画结束后再贴回原边缘：边走回边躲进边缘会看着像半路消失
    playEntrance(() => restorePeekAfterPlay());
  }

  /**
   * 当前要展示的邀请：跳过本端已关闭的那几条，处理完自然轮到下一条。
   * 到期时刻已过的条目直接不展示——服务端 TTL 作废不需要前端再发拒绝请求。
   */
  const activeInvite = () =>
    invites().find(
      (invite) =>
        !dismissedInviteHandles().includes(invite.fromHandle) &&
        Date.parse(invite.expiresAt) > clockTick(),
    );

  /** 邀请剩余秒数（向上取整，最小 0）；按服务端绝对到期时刻算，刷新后续上。 */
  function inviteSecondsLeft(invite: PetSocialInvite): number {
    const left = Date.parse(invite.expiresAt) - clockTick();
    return left > 0 ? Math.ceil(left / 1000) : 0;
  }

  /**
   * 关闭邀请弹窗：记下发起人句柄（本地隐藏），同时当作「拒绝」告诉服务端。
   *
   * 不发应答的话发起方要一直等到 60 秒 TTL 才看到结果，而这期间他那边一直显示
   * 「等待中」。请求不等待结果：本地已经收起来了，失败由下一轮轮询兜底。
   */
  function dismissInvite(fromHandle: string): void {
    setDismissedInviteHandles((prev) => (prev.includes(fromHandle) ? prev : [...prev, fromHandle]));
    void respondInvite(fromHandle, false).catch(() => {});
  }

  /** 当前要展示的配对：跳过本端已经关闭的那一条。 */
  const activePlay = () => plays().find((play) => play.pairId !== dismissedPairId());

  /** 配对场景进行中：本端有访客，或本体正在做客（两种角色都要锁住主人对宠物的互动）。 */
  const pairScene = () => visitingRole() !== null || activePlay() !== undefined;

  /** 某位好友的邀请状态；没有则返回 null（列表里显示邀请按钮）。 */
  function outgoingState(handle: string): PetSocialOutgoing['state'] | null {
    return outgoing().find((item) => item.toHandle === handle)?.state ?? null;
  }

  /**
   * 轮询结果落信号。
   *
   * 配对的入场与轮播由 activePlay 的 effect 驱动，这里只落状态。
   */
  /**
   * 已叫过声的邀请：键含到期时刻，同一人过期后重新邀请（新 ExpiresAt）视为新邀请可再叫一次。
   * 旧键由 syncSocial 每轮按当前 incoming 清掉。
   */
  const voicedInvites = new Set<string>();
  const inviteVoiceKey = (invite: PetSocialInvite): string => `${invite.fromHandle}|${invite.expiresAt}`;

  function syncSocial(next: PetSocialPoll): void {
    setClockTick(Date.now());
    // 没昵称的条目认不出是谁，直接丢掉
    const incoming = next.invites.filter((invite) => !!invite.name);
    const active = next.plays.filter((play) => !!play.name);

    // 新邀请到达：按物种叫一声提醒主人（贴边静默，弹窗照常）；同一条只叫一次
    for (const invite of incoming) {
      const key = inviteVoiceKey(invite);
      if (voicedInvites.has(key)) continue;
      voicedInvites.add(key);
      if (peekEdge !== null) continue;
      const isDog = invite.species === 'dog';
      const voice = pickVoice(isDog ? 'dog' : 'cat', 'happy');
      if (voice) {
        catAudio.playVoice(voice, { gain: 0.8, onFallback: isDog ? () => catAudio.playBark() : undefined });
      }
    }
    const liveKeys = new Set(incoming.map(inviteVoiceKey));
    for (const key of Array.from(voicedInvites)) {
      if (!liveKeys.has(key)) voicedInvites.delete(key);
    }

    setInvites(incoming);
    setOutgoing(next.outgoing);
    setPlays(active);

    // 档位切换：邀请或配对在进行中时提速到秒级，空了退回常规间隔
    const shouldBeActive = incoming.length > 0 || active.length > 0;
    if (socialTimer !== null && shouldBeActive !== socialPollActive) {
      scheduleSocialPolling(shouldBeActive);
    }
    // 已关闭的邀请若已从服务端消失，清掉本地记录，避免同一个人再次邀请时被挡住
    setDismissedInviteHandles((prev) => {
      const kept = prev.filter((handle) => incoming.some((invite) => invite.fromHandle === handle));
      return kept.length === prev.length ? prev : kept;
    });
  }

  /**
   * 宿主长时间不可达时清掉本端乐观态。
   *
   * 轮询失败不会再更新任何状态，断网 / 宿主停机时「已邀请，等待对方接受…」与
   * 「一起玩」条会一直挂在屏幕上、等不到下一轮。只清这两处：
   * - plays：整条清空（配对以服务端为准，恢复后轮询会重新拉回）；
   * - outgoing：只清 waiting；rejected / expired 是已定性的结果，留着不影响操作。
   * 不动 invites：服务端邀请自带 TTL，恢复后轮询自然会重建或消失，本地先清反而闪一下。
   */
  function dropStaleSocial(): void {
    if (lastSocialOkAt === 0 || Date.now() - lastSocialOkAt <= SOCIAL_STALE_MS) return;
    if (plays().length > 0) setPlays([]);
    if (outgoing().some((item) => item.state === 'waiting')) {
      setOutgoing((prev) => prev.filter((item) => item.state !== 'waiting'));
    }
  }

  /** 拉一次社交状态；离线 / 未登录 / 网络抖动都静默，下一轮再试。 */
  async function pollSocialOnce(): Promise<void> {
    // 页面隐藏时不轮询：前台轮询已够用，后台标签不必持续唤醒宿主
    if (document.hidden) return;
    try {
      syncSocial(await pollSocial());
      lastSocialOkAt = Date.now();
    } catch {
      /* 未登录或服务不可用：桌宠照常显示，不弹任何提示 */
      dropStaleSocial();
    }
  }

  /**
   * 社交轮询启停。
   *
   * 与「显示好友」无关：关掉好友只停在场快照与同伴渲染，邀请与配对必须继续收，
   * 否则用户看不到别人发来的邀请。挂载即启动，卸载时清掉。
   */
  /** 当前轮询档位；邀请/配对出现时切到秒级，消失后回到常规间隔。 */
  let socialPollActive = false;

  function scheduleSocialPolling(active: boolean): void {
    if (socialTimer !== null) window.clearInterval(socialTimer);
    socialPollActive = active;
    const interval = active ? SOCIAL_POLL_ACTIVE_MS : SOCIAL_POLL_MS;
    socialTimer = window.setInterval(() => {
      // 倒计时与页面可见性无关，每档都推进，避免请求失败时数字卡住
      setClockTick(Date.now());
      // 页面隐藏时不清：这段时间本来就不轮询，清掉会把仍有效的状态误删
      if (!document.hidden) dropStaleSocial();
      void pollSocialOnce();
    }, interval);
  }

  function startSocialPolling(): void {
    if (socialTimer !== null) return;
    void pollSocialOnce();
    scheduleSocialPolling(false);
  }

  function stopSocialPolling(): void {
    if (socialTimer === null) return;
    window.clearInterval(socialTimer);
    socialTimer = null;
    socialPollActive = false;
  }

  /** 提醒是否适合出现：正常显示、非贴边/配对/睡眠/入退场/移动/弹窗。 */
  function reminderReady(): boolean {
    if (document.hidden || !windowFocused) return false;
    if (peekEdge !== null || awayVisiting() || pairScene()) return false;
    if (entranceActive || exitStarted || dragging()) return false;
    // 走/跑/旅游或缩放回位中：气泡坐标是静态的，先不弹，避免留在原地
    if (motion !== null || glideRaf !== null) return false;
    if (menu() || socialOpen() || activeInvite()) return false;
    if (behavior?.asleep || behavior?.tier === 'sleep') return false;
    return true;
  }

  /** 到点尝试弹一条互动提醒；不合适就 5 秒后再试，不消耗完整间隔。 */
  function maybeShowReminder(): void {
    const now = Date.now();
    if (now < nextReminderAt) return;
    if (!reminderReady()) {
      nextReminderAt = now + 5_000;
      return;
    }
    const scene = pickReminder(
      {
        pointerInteract: props.settings.pointerInteract,
        touchPet: props.settings.touchPet,
        showFriends: props.settings.showFriends,
        edgeDock: props.settings.edgeDock,
        lockPosition: props.settings.lockPosition,
        hasName: ownName().trim().length > 0,
      },
      Math.random,
      lastReminderId,
    );
    if (scene) {
      lastReminderId = scene.id;
      const { w, h } = size();
      // 气泡按底部中点定位（CSS translate -50% / -100%）：放到头顶上方并夹进视口
      const marginX = Math.min(150, Math.max(16, window.innerWidth / 2 - 8));
      const x = Math.max(marginX, Math.min(window.innerWidth - marginX, pos().x + w / 2));
      const y = Math.max(56, pos().y + Math.round(h * 0.16));
      pushBubble(
        x,
        y,
        scene.emoji,
        t(REMINDER_TEXT_KEY[scene.id], { name: ownName() }),
        { ttlMs: 4500 },
      );
    }
    // 用户选定「频繁」：30–60 秒一轮
    nextReminderAt = now + 30_000 + Math.random() * 30_000;
  }

  /** 接受 / 拒绝当前展示的邀请。服务端判定失效（409）时本地立即移除，其它失败等轮询。 */
  async function respondInviteForCurrent(accept: boolean): Promise<void> {
    const invite = activeInvite();
    if (!invite || socialBusy()) return;
    setSocialBusy(true);
    try {
      await respondInvite(invite.fromHandle, accept);
      // 按句柄移除而不是 slice(1)：等待期间轮询可能插入新邀请重排列表
      setInvites((prev) => prev.filter((item) => item.fromHandle !== invite.fromHandle));
      // 接受后立即拉一次：配对与「一起玩」条不必等下一轮轮询
      void pollSocialOnce();
    } catch (error) {
      // 409：服务端已判定邀请失效（发起人离线、已被撤销），留着只会挂到下一轮才消失
      if (error instanceof ApiError && error.code === 409) {
        setInvites((prev) => prev.filter((item) => item.fromHandle !== invite.fromHandle));
      }
      /* 网络失败保持现状：服务端邀请可能仍有效，留给轮询与关闭按钮兜底 */
    } finally {
      setSocialBusy(false);
    }
  }

  /**
   * 把引擎投影出的落脚点画到固定浮层。
   *
   * 桌宠本体是 `translate3d` 移动的，画布内贴片会跟着走；这里用视口坐标创建
   * 独立元素，宠物继续移动时脚印留在桌面原处，约 3 秒后淡出移除。
   */
  function stampFootprint(stamp: FootprintStamp): void {
    const layer = footprintLayerRef;
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'desk-pet-footprint';
    el.style.left = `${stamp.x}px`;
    el.style.top = `${stamp.y}px`;
    el.style.width = `${stamp.width}px`;
    el.style.height = `${stamp.height}px`;
    el.style.backgroundImage = `url("${stamp.textureUrl}")`;
    el.style.transform = `translate(-50%, -50%) rotate(${stamp.angle}rad)`;
    layer.appendChild(el);
    if (typeof el.animate === 'function') {
      el.animate(
        [
          { opacity: 0.64, offset: 0 },
          { opacity: 0.64, offset: 0.16 },
          { opacity: 0, offset: 1 },
        ],
        { duration: 3000, easing: 'linear', fill: 'forwards' },
      );
    } else {
      el.style.transition = 'opacity 5s linear';
      requestAnimationFrame(() => {
        el.style.opacity = '0';
      });
    }
    window.setTimeout(() => el.remove(), 3200);
  }

  onMount(() => {
    // 设置页入口：关掉鼠标点击交互后右键菜单打不开，用户只能从这里唤起列表
    const onOpenOnline = () => openOnlineList();
    window.addEventListener('deskpet:open-online', onOpenOnline);
    onCleanup(() => window.removeEventListener('deskpet:open-online', onOpenOnline));

    if (!canvasRef) return;
    engine = new PetEngine(canvasRef, props.settings.species, false, stampFootprint);
    behavior = new PetBehavior(
      {
        play: (action) => {
          // 退场途中不再接受行为层的动作切换，避免把退场的迈步姿态冲掉
          if (exitStarted) return;
          // 省电模式：自动行为里的位移类动作改为原地待机；用户明确指令走/跑时放行
          if (!allowMotionCommand && props.settings.powerSave && (action === 'walk' || action === 'run' || action === 'travel')) {
            stopMotion();
            engine?.play('sit');
            return;
          }
          engine?.play(action);
          // 走/跑时由外壳恒速移动容器；旅游先下到底边再沿底边往返；其余动作立即停下
          if (action === 'walk') {
            setRoam(WALK_SPEED * props.settings.scale, GAIT_WALK);
          } else if (action === 'run') {
            setRoam(RUN_SPEED * props.settings.scale, GAIT_RUN);
          } else if (action === 'travel') {
            startTravel();
          } else stopMotion();
        },
        mood: (mood) => {
          if (exitStarted) return;
          engine?.mood(mood);
          stopMotion();
        },
      },
      Math.random,
      {
        autoBehavior: props.settings.autoBehavior,
        behaviorRate: props.settings.behaviorRate,
        idleMinutes: idleMinutesOf(props.settings),
        species: props.settings.species,
      },
    );

    /** 按意图元数据弹一个短气泡；空 emoji 表示该意图不弹。 */
    const pushIntentBubble = (intent: PetIntent): void => {
      const meta = INTENT_META[intent];
      if (meta.bubbleEmoji) {
        pushBubble(pos().x + 10, pos().y - 20, meta.bubbleEmoji, meta.bubbleText);
      }
    };

    // 「宠物名，动作」输入框指令：聊天页派发，桌宠接受后才清空输入；配对/退场中拒绝，消息按普通聊天发送
    const onPetCommand = (event: Event) => {
      const detail = (event as CustomEvent<{ intent: PetIntent; accept: () => void }>).detail;
      const petEngine = engine;
      const petBehavior = behavior;
      if (!detail?.intent || !petEngine || !petBehavior) return;
      if (exitStarted || pairScene()) return;
      detail.accept();
      // 入场动画未结束时先取消：否则 finishEntrance 会再落座打招呼，把指令动作冲掉
      if (entranceActive) {
        cancelEntrance();
        setTransition(null);
      }

      // 环境类指令自己管理贴边/退场/音效，不走「临时解除贴边 + 定时回贴」
      if (detail.intent === 'exit') {
        exitPet();
        return;
      }
      if (detail.intent === 'hide') {
        hideToEdge();
        return;
      }
      if (detail.intent === 'show') {
        showFromEdge();
        pushIntentBubble(detail.intent);
        return;
      }
      if (detail.intent === 'stop') {
        stopPetMotion();
        if (peekEdge === null) pushIntentBubble(detail.intent);
        return;
      }
      if (detail.intent === 'mute') {
        mutePet();
        if (peekEdge === null) pushIntentBubble(detail.intent);
        return;
      }

      // 贴边时临时解除躲藏，保证动作可见；非移动类动作结束后回贴原边缘
      leavePeekForPlay();
      // 用户明确要求走/跑：放行本次位移，不被省电模式的自动降级拦下
      if (detail.intent === 'run' || detail.intent === 'walk') allowMotionCommand = true;
      try {
        executeIntent(petEngine, petBehavior, detail.intent, {
          suspended: petBehavior.isSuspended,
          openSettings,
        });
      } finally {
        allowMotionCommand = false;
      }
      pushIntentBubble(detail.intent);
      // 清掉上一场指令的回贴定时器：本次演出期间同样要屏蔽配对收场的回贴
      if (commandPeekTimer !== null) window.clearTimeout(commandPeekTimer);
      commandPeekTimer = null;
      if (detail.intent === 'run' || detail.intent === 'walk') {
        // 跑/走会移动本体，结束后不强行拉回屏幕边缘
        peekRestoreEdge = null;
      } else {
        // 演出够长再回贴：喂食/洗澡约 6.5s，唱/跳/玩约 5.5s，其余短动作 4s
        const restoreDelay =
          detail.intent === 'feed' || detail.intent === 'bath'
            ? 6_800
            : detail.intent === 'sing' || detail.intent === 'dance' || detail.intent === 'play'
              ? 5_800
              : 4_000;
        commandPeekTimer = window.setTimeout(() => {
          commandPeekTimer = null;
          restorePeekAfterPlay();
        }, restoreDelay);
      }
    };
    window.addEventListener('deskpet:command', onPetCommand);

    // 本地模型没听懂：桌宠在时接住这条消息并弹气泡，不让它落到普通聊天
    const onPetUnknown = (event: Event) => {
      const detail = (event as CustomEvent<{ name?: string; accept: () => void }>).detail;
      const petEngine = engine;
      const petBehavior = behavior;
      if (!detail?.accept || !petEngine || !petBehavior) return;
      if (exitStarted || pairScene()) return;
      detail.accept();

      leavePeekForPlay();
      const name = (detail.name || ownName()).trim();
      pushBubble(
        pos().x + 10,
        pos().y - 20,
        '🤔',
        name ? `不好意思，${name}没有明白主人的意思` : '不好意思，我没有明白主人的意思',
      );

      // 气泡停留几秒后回贴原边缘；与短动作共用同一个回贴定时器
      if (commandPeekTimer !== null) window.clearTimeout(commandPeekTimer);
      commandPeekTimer = window.setTimeout(() => {
        commandPeekTimer = null;
        restorePeekAfterPlay();
      }, 4_000);
    };
    window.addEventListener('deskpet:unknown', onPetUnknown);

    onCleanup(() => {
      window.removeEventListener('deskpet:command', onPetCommand);
      window.removeEventListener('deskpet:unknown', onPetUnknown);
      if (commandPeekTimer !== null) {
        window.clearTimeout(commandPeekTimer);
        commandPeekTimer = null;
      }
    });

    catAudio.setEnabled(props.settings.sound);
    catAudio.setMasterVolume(props.settings.volume);
    // 长时间无交互的低强度呼噜/喘气自动开启，跟随总音效开关，不单设 UI 项
    catAudio.setIdlePurrEnabled(true);
    engine.setPowerSave(props.settings.powerSave);
    engine.setFpsCap(props.settings.fpsCap);
    engine.setShadow(props.settings.showShadow);
    engine.setEyeTrack(props.settings.eyeTrack);
    engine.setTemperament(props.settings.temperament);
    engine.applySpecies(props.settings.species, props.settings.catBreed, props.settings.dogBreed);
    appliedSkinKey = `${props.settings.species}|${props.settings.catBreed}|${props.settings.dogBreed}`;

    // 永久挂边：刷新后仍保持躲藏态（关掉边缘停靠时不再恢复）
    if (props.settings.edge !== 'none' && props.settings.edgeDock) {
      peekEdge = props.settings.edge;
      setDocked(true);
      engine.setPeekEdge(peekEdge);
      // 刷新后仍是贴边态：与刚拖过去一样静默，不摆坐姿、不推时间轴
      engine.resetIdlePose();
      behavior?.setSuspended(true);
    }

    // 访友：每 8 秒上报位置并拉取同伴；离线或未登录时静默跳过
    if (props.settings.showFriends) startFriendship();

    // 社交状态（收到的邀请 / 我发出的邀请 / 进行中的配对）与访友开关无关，挂载即轮询
    startSocialPolling();

    // 配对建立/消失/被本端关闭时驱动完整编排。
    // 只跟踪 `activePlay()`：位置 `pos()` 每帧都在变，跟着它会把站位重算成每帧一次。
    createEffect(() => {
      const play = activePlay();
      untrack(() => {
        const role = play?.role ?? null;
        const pairId = play?.pairId ?? '';
        // 隐藏/切皮肤退场中：不再开启新访客，等下一轮轮询补上；
        // 但做客离场允许继续清理，否则配对在 1.2s 退场动画内结束时要等下一轮轮询才回场。
        if (exitStarted && !awayVisiting()) return;
        // 贴边即静默：没有配对时，挂边期间不启动访客/做客编排；
        // 已有编排则收场（配对本身仍由服务端记着，解除贴边后下一轮会补上）。
        // 无论有无配对，都要收场已有编排，否则配对在贴边期间结束时
        // 访客引擎/做客态会永久残留（peekEdge 不是信号，拖离边缘不会重跑本 effect）。
        if (peekEdge !== null) {
          if (!play) {
            if (visitingRole() === 'inviter') endVisit();
            else if (visitingRole() === 'invitee') endAway({ instant: true });
            setVisitingRole(null);
            activePairId = '';
            return;
          }
          // 邀请成功 / 被接受：先退出贴边，让两只同屏演出；收场后贴回原边缘
          leavePeekForPlay();
        }
        if (role === visitingRole() && pairId === activePairId) {
          return;
        }
        // 同角色换伙伴：startVisit 内部会更新外观/名字，不走完整收场
        if (role === 'inviter' && visitingRole() === 'inviter' && pairId !== activePairId) {
          if (play) startVisit(play);
          return;
        }
        // 先收场旧角色
        if (visitingRole() === 'inviter') endVisit();
        else if (visitingRole() === 'invitee') endAway();
        setVisitingRole(role);
        // 两种角色都要记住当前配对：invitee 不经过 startVisit，漏了会让轮询每轮重放收场/开场
        activePairId = pairId;
        // 再开场新角色
        if (role === 'inviter' && play) startVisit(play);
        else if (role === 'invitee') startAway();
      });
    });

    // 宠物名字由服务端进程内缓存带给在场快照：宿主重启后，没打开过设置页的已取名宠物
    // 在别人列表里会显示成未取名（不能邀请）。挂载时查自己的档案：既填缓存，也用于头顶名牌。
    void loadOwnName();
    window.addEventListener('deskpet:profile-changed', onProfileChanged);

    // 首帧后再 start：等布局完成，resize 读到正确容器尺寸
    requestAnimationFrame(() => {
      engine?.start();
      setLoaded(true);
      // 入场在首帧后播放；落座打招呼后才启动待机轮播（见 finishEntrance）
      playEntrance();
    });

    // 首次落位：把右下角默认位置写回，之后拖拽沿用 x/y
    if (!props.settings.placed) persist({ placed: true, x: pos().x, y: pos().y });

    // 每秒推进一次时间轴。省电模式：页面隐藏或窗口失焦都冻结；关闭省电时
    // 时间轴继续走（浏览器会节流 interval，但状态不会停），只是看不见动画。
    // 互动提醒也挂在这条 1s 心跳上：首次 30s，之后由 maybeShowReminder 重排 30–60s。
    nextReminderAt = Date.now() + 30_000;
    tickTimer = window.setInterval(() => {
      if (exitStarted) return;
      if (dragging()) return;
      if (props.settings.powerSave && (document.hidden || !windowFocused)) return;
      behavior?.tick();
      maybeShowReminder();
    }, 1000);

    const onVisibility = () => {
      if (document.hidden) engine?.stop();
      else if (!awayVisiting() && (!props.settings.powerSave || windowFocused)) engine?.start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onWindowBlur = () => {
      windowFocused = false;
      // 省电模式失焦即停渲染；关闭省电时保持动作，只是窗口不在前台
      if (props.settings.powerSave) engine?.stop();
      setMenu(null);
    };
    const onWindowFocus = () => {
      windowFocused = true;
      // 做客中本体处于离场态：回焦不重启渲染，回场由 endAway 负责
      if (!document.hidden && !awayVisiting()) engine?.start();
    };
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);

    // 视口尺寸变化：画布跟上容器，贴边态重新吸附，普通态把宠物收回可视区（缓动，不硬跳）
    const onWindowResize = () => {
      engine?.resize();
      // 访客画布尺寸由 guestPlacement 跟着视口变，WebGL drawing buffer 也要跟上
      guestEngine?.resize();
      // 访客入退场用冻结站位：视口变化时只把快照夹回可视区，不重新跟随本体
      const anchor = guestAnchor();
      if (anchor) {
        setGuestAnchor({
          left: Math.max(8, Math.min(window.innerWidth - anchor.width - 8, anchor.left)),
          top: Math.max(8, Math.min(window.innerHeight - anchor.height - 8, anchor.top)),
          width: anchor.width,
          height: anchor.height,
        });
      }
      // 拖拽中由 onPointerMove 自行夹取；退场中不再写位置
      if (dragging() || exitStarted) return;
      const next = reflowPosition();
      if (next.x === pos().x && next.y === pos().y) return;
      // 入退场由 transition 接管位移表现，直接落位，避免两套缓动叠加
      if (entering() || exiting()) {
        setPos(next);
        return;
      }
      glideTo(next.x, next.y);
      persist({ x: next.x, y: next.y });
    };
    window.addEventListener('resize', onWindowResize);

    // 右键菜单：点空白处、按 Esc、窗口失焦都关闭
    const closeMenu = () => setMenu(null);
    const onMenuKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // 菜单/社交面板开着时按 Esc 关闭也算一次主动交互
      if (menu() || socialOpen()) behavior?.recordActivity();
      setMenu(null);
      setSocialOpen(false);
    };
    window.addEventListener('pointerdown', closeMenu);
    window.addEventListener('keydown', onMenuKey);

    /*
     * Esc 分层：邀请弹窗 → 在线列表 → 右键菜单 / 设置页。
     *
     * 必须走捕获阶段：设置页的 Esc 监听挂在 window 冒泡阶段，同一层里谁先注册谁先跑，
     * 无法表达「邀请盖在设置页之上」。捕获阶段先手消费后 stopPropagation，
     * 设置页与下面的 onMenuKey 都收不到这次按键，不会出现「关邀请顺带关设置」。
     */
    const onEscLayering = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const invite = activeInvite();
      if (invite) {
        event.preventDefault();
        event.stopPropagation();
        dismissInvite(invite.fromHandle);
        return;
      }
      if (socialOpen()) {
        event.preventDefault();
        event.stopPropagation();
        setSocialOpen(false);
      }
      // 只剩右键菜单时交给 onMenuKey（它还负责关列表，但那两种已经先行命中）
    };
    window.addEventListener('keydown', onEscLayering, true);

    // WebGL 上下文丢失：先停渲染，恢复后重建尺寸；不可恢复时保留静态首帧与提示
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
      engine?.stop();
    };
    const onContextRestored = () => {
      setContextLost(false);
      engine?.resize();
      if (!document.hidden && !awayVisiting() && (windowFocused || !props.settings.powerSave)) engine?.start();
    };
    canvasRef.addEventListener('webglcontextlost', onContextLost, false);
    canvasRef.addEventListener('webglcontextrestored', onContextRestored, false);

    const onWindowMove = (event: PointerEvent) => {
      if (!engine || !canvasRef) return;
      const rect = canvasRef.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
      const relY = (event.clientY - rect.top) / Math.max(1, rect.height);
      const overCat = relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1;
      engine.onWindowCursor(relX, relY, overCat);
      // 悬停也算用户主动交互：指针落在身上即归零待机时间轴。
      // 睡觉中不走这里——悬停不叫醒（唤醒留给点击/拖拽/抚摸），引擎与行为层的睡姿保持一致；
      // 鼠标点击交互关闭时悬停同样不算交互。
      if (overCat && props.settings.pointerInteract && behavior?.asleep !== true && !pairScene()) {
        behavior?.recordActivity();
      }
    };
    window.addEventListener('pointermove', onWindowMove);

    // 滚轮抚摸：必须非 passive 才能 preventDefault，避免页面跟着滚
    const onWheel = (event: WheelEvent) => {
      if (!engine) return;
      if (pairScene()) return;
      if (!props.settings.pointerInteract || !props.settings.touchPet) return;
      event.preventDefault();
      const at = performance.now();
      if (at - lastWheelAt < WHEEL_STROKE_MS) return;
      lastWheelAt = at;
      engine.wakeIfAsleep();
      engine.petStroke();
      behavior?.recordActivity('happy');
    };
    hostRef?.addEventListener('wheel', onWheel, { passive: false });

    onCleanup(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pointerdown', closeMenu);
      window.removeEventListener('deskpet:profile-changed', onProfileChanged);
      window.removeEventListener('keydown', onMenuKey);
      window.removeEventListener('keydown', onEscLayering, true);
      canvasRef?.removeEventListener('webglcontextlost', onContextLost, false);
      canvasRef?.removeEventListener('webglcontextrestored', onContextRestored, false);
      window.removeEventListener('pointermove', onWindowMove);
      hostRef?.removeEventListener('wheel', onWheel);
      if (tickTimer !== null) window.clearInterval(tickTimer);
      clearBubbles();
      stopDuo();
      // 作废挂起的访客入场/退场回调，否则卸载后仍会造引擎或写已卸载的 DOM
      if (visitRaf !== null) cancelAnimationFrame(visitRaf);
      if (visitExitTimer !== null) window.clearTimeout(visitExitTimer);
      visitToken += 1;
      // 淡出中的旧引擎只能由定时器 finish 释放；这里取消定时器后必须手动补上
      disposeLeavingGuest();
      guestEngine?.dispose();
      guestEngine = null;
      if (singleTapTimer !== null) window.clearTimeout(singleTapTimer);
      stopPetting();
      if (motionRaf !== null) cancelAnimationFrame(motionRaf);
      motionRaf = null;
      if (glideRaf !== null) cancelAnimationFrame(glideRaf);
      glideRaf = null;
      entranceActive = false;
      if (entranceRaf !== null) cancelAnimationFrame(entranceRaf);
      entranceRaf = null;
      if (exitRaf !== null) cancelAnimationFrame(exitRaf);
      exitRaf = null;
      friendship?.stop();
      friendship = null;
      stopSocialPolling();
      engine?.dispose();
      engine = null;
      behavior = null;
    });
  });

  // PetReact 监听：会话池实例的 PetReact 工具调用 → 桌宠执行 + 气泡。
  // 必须用 getChat（与对话页同一实例）：createChat 会另建不接 SSE 的空实例，监听不到任何帧。
  // 池实例生命周期由 chats.ts 管理，这里只读、不 dispose。
  // 每个 session 的 handled callId 单独跟踪，避免切换会话时跨会话脏记忆。
  const handledBySession = new Map<string, Set<string>>();

  createEffect(() => {
    const sid = props.sessionId;
    if (!sid) return;
    if (!engine || !behavior) return;

    // 会话切换时清掉上一会话的记录（同一个 sessionId 内保持）
    if (!handledBySession.has(sid)) handledBySession.set(sid, new Set());
    const handled = handledBySession.get(sid)!;

    const chat = getChat(sid);

    // createEffect 本身响应 chat.items() 的任何变化
    for (const item of chat.items()) {
      if (item.kind !== 'assistant') continue;
      for (const block of item.blocks) {
        if (block.kind !== 'tool') continue;
        const tool = block.tool;
        if (tool.name !== 'PetReact') continue;
        // 只处理 running 状态（tool.started 到达）；done 状态跳过避免重复
        if (tool.status !== 'running') continue;
        if (handled.has(tool.callId)) continue;
        handled.add(tool.callId);

        // 配对期间主人不能打断双宠场景：意图照常消费掉，但不驱动宠物
        if (pairScene()) continue;

        const intent = parseIntent(tool.argumentsText);
        if (!intent) continue;

        // 贴边躲藏时先出来再响应：否则动作被边缘裁切，气泡也会贴着屏幕边弹出。
        // 整段放进 untrack：本 effect 的依赖是 chat.items()，而气泡已经读了 pos()，
        // 先出来那次 setPos 若留在追踪作用域内会让 effect 自己再跑一轮。
        // 引擎/行为层先收进 const：untrack 回调里可变捕获变量的非空收窄会失效。
        const petEngine = engine;
        const petBehavior = behavior;
        if (!petEngine || !petBehavior) continue;
        untrack(() => {
          leavePeekVisible();
          executeIntent(petEngine, petBehavior, intent, {
            suspended: petBehavior.isSuspended,
            openSettings,
          });

          const meta = INTENT_META[intent];
          if (meta.bubbleEmoji) {
            pushBubble(pos().x + 10, pos().y - 20, meta.bubbleEmoji, meta.bubbleText);
          }
        });
      }
    }
  });

  // 设置变化即时生效
  createEffect(() => {
    const settings = props.settings;
    if (!loaded()) return;
    catAudio.setEnabled(settings.sound);
    catAudio.setMasterVolume(settings.volume);
    engine?.setPowerSave(settings.powerSave);
    // 省电开关切换后同步渲染启停：关掉省电要让被失焦停掉的引擎重新跑起来
    if (!settings.powerSave) {
      if (!document.hidden && !awayVisiting()) engine?.start();
    } else if (document.hidden || !windowFocused) {
      engine?.stop();
    }
    engine?.setFpsCap(settings.fpsCap);
    engine?.setShadow(settings.showShadow);
    engine?.setEyeTrack(settings.eyeTrack);
    engine?.setTemperament(settings.temperament);
    // 显示→隐藏：先退场，退场完成再落盘+卸载（隐藏→显示由外壳重新挂载触发入场）
    if (settings.visible !== lastVisible) {
      lastVisible = settings.visible;
      // 做客中本体已处于离场隐藏态（opacity 0 + 引擎停）：此时不能再播退场，
      // 否则 endAway 清掉 opacity、playExit 又从 1 缩到 0，停掉的引擎会把最后
      // 一帧静态画面亮出来约 EXIT_MS 之久。直接落盘卸载。
      const wasAway = !settings.visible && awayVisiting();
      if (wasAway) endAway({ instant: true });
      // 访客先按退场动画离开，避免隐藏本体后对方宠物孤零零留在屏幕上
      if (!settings.visible && visitingRole() === 'inviter') endVisit();
      if (wasAway) {
        untrack(() => {
          persist({ visible: false });
          props.onExited?.();
        });
      } else if (!settings.visible) {
        untrack(() =>
          playExit(() => {
            persist({ visible: false });
            props.onExited?.();
          }, false),
        );
      }
    }
    // 皮肤重建会重算轮廓与毛色材质，只在物种/品种真正变化时做；切换走「退场→换皮→入场」。
    // 退场途中再切物种则直接换皮（避免叠动画）。
    const skinKey = `${settings.species}|${settings.catBreed}|${settings.dogBreed}`;
    if (skinKey !== appliedSkinKey) {
      appliedSkinKey = skinKey;
      const swap = () => engine?.applySpecies(settings.species, settings.catBreed, settings.dogBreed);
      if (awayVisiting()) {
        // 做客中换皮肤：本体不在屏幕上，静默换皮并保持离场，不能把入场动画吃掉
        swap();
      } else if (settings.visible && !exitStarted) {
        // 换皮肤会「退场→换皮→入场」，贴边时先出来，否则三段动画都被边缘裁切。
        // 包 untrack：leavePeekVisible 内部读写 pos/docked，不隔离会把它们变成设置 effect 的依赖
        untrack(() => leavePeekVisible());
        untrack(() =>
          playExit(() => {
            swap();
            // 退场调过头（setExitTurn(1)），再入场前复位，否则会背对镜头走回来
            engine?.setExitTurn(0);
            // 配对中换皮：入场完成后重新挂起行为并重启双宠编排；配对已结束则收场访客
            playEntrance(() => {
              if (visitingRole() !== 'inviter') return;
              const current = activePlay();
              if (current) startDuo(current);
              else endVisit();
            });
          }, true),
        );
        // 退场期间停掉双宠轮播，避免它与退场/入场动画抢动作
        if (visitingRole() === 'inviter') stopDuo();
      } else {
        swap();
      }
    }
    behavior?.updateOptions({
      autoBehavior: settings.autoBehavior,
      behaviorRate: settings.behaviorRate,
      idleMinutes: idleMinutesOf(settings),
      species: settings.species,
    });
    // 访友开关：关闭时立即收起同伴并停止上报
    if (settings.showFriends) {
      startFriendship();
    } else {
      stopFriendship();
    }
    // 关掉边缘停靠时，正躲藏中的宠物立即回到常态并恢复行为
    if (!settings.edgeDock && peekEdge !== null) {
      peekEdge = null;
      setDocked(false);
      engine?.setPeekEdge('none');
      behavior?.setSuspended(false);
      persist({ edge: 'none' });
    }
    // 缩放变化后容器尺寸变了：贴边态重新吸附，普通态收回视口（不硬跳），画布也跟上新尺寸
    if (settings.scale !== appliedScale) {
      appliedScale = settings.scale;
      const next = untrack(reflowPosition);
      if (next.x !== pos().x || next.y !== pos().y) {
        glideTo(next.x, next.y);
        persist({ x: next.x, y: next.y });
      }
      requestAnimationFrame(() => {
        engine?.resize();
        guestEngine?.resize();
        // 缩放变化后访客尺寸也变：按当前站位刷新一次冻结快照
        if (guestSession()) setGuestAnchor(guestPlacement());
      });
    }
  });

  /** 开始抚摸（长按 / 滚轮）：需 pointerInteract 与 touchPet 同时开启。 */
  function startPetting(clientX: number, clientY: number): void {
    if (pairScene()) return;
    if (!props.settings.pointerInteract || !props.settings.touchPet) return;
    if (!engine?.hitTest(clientX, clientY)) return;
    stopPetting();
    stroking = true;
    engine.petStroke();
    behavior?.recordActivity('happy');
    strokeTimer = window.setInterval(() => {
      if (!stroking) return;
      engine?.petStroke();
      // 持续抚摸也算持续交互：不断归零，摸多久待机时间轴都不推进
      behavior?.recordActivity('happy');
    }, STROKE_REPEAT_MS * temperamentScale(props.settings.temperament));
  }

  /** 停止抚摸：清掉起播与续播定时器（幂等）。 */
  function stopPetting(): void {
    const wasStroking = stroking;
    stroking = false;
    if (strokeTimer !== null) {
      window.clearInterval(strokeTimer);
      strokeTimer = null;
    }
    if (longPressTimer !== null) {
      window.clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    // 抚摸结束是交互终点：时间轴从抬手这一刻重新起算（仅真摸过才归零）
    if (wasStroking) behavior?.recordActivity('happy');
  }

  function onPointerDown(event: PointerEvent): void {
    if (!hostRef) return;
    // 配对期间主人不能打断双宠场景
    if (pairScene()) return;
    // 右键交给上下文菜单：不进入拖拽/抚摸流程，避免右键顺带唤醒宠物或抢指针
    if (event.button !== 0) return;
    event.preventDefault();
    hostRef.setPointerCapture(event.pointerId);
    // 缩放回位缓动还在跑时按下：立即接管坐标，否则它会与下面的拖拽互相覆盖
    cancelGlide();
    // 睡觉中：任何指针按下都先把它叫醒（单击/双击/拖拽/长按抚摸都经过这里）
    engine?.wakeIfAsleep();
    behavior?.recordActivity();
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    const current = pos();
    originX = current.x;
    originY = current.y;
    moved = false;
    // 长按抚摸：按住不动够久才开始，移动或抬手即取消
    stopPetting();
    if (props.settings.pointerInteract && props.settings.touchPet) {
      const px = event.clientX;
      const py = event.clientY;
      longPressTimer = window.setTimeout(() => {
        longPressTimer = null;
        if (moved) return;
        startPetting(px, py);
      }, LONG_PRESS_MS);
    }
  }

  function onPointerMove(event: PointerEvent): void {
    if (!hostRef || !hostRef.hasPointerCapture(event.pointerId)) return;
    // 配对开始瞬间可能仍有上一秒按下的拖拽：不再移动本体，抬手时只做清理
    if (pairScene()) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    // 一旦移动超出阈值就取消长按抚摸，避免「一边拖一边摸」
    if (!moved && Math.hypot(dx, dy) > TAP_SLOP_PX) stopPetting();
    if (!moved && !props.settings.lockPosition && Math.hypot(dx, dy) > TAP_SLOP_PX) {
      moved = true;
      // 从永久挂边拖出：先退出躲藏再恢复行为，否则身体大半还在屏幕外
      if (peekEdge !== null) {
        peekEdge = null;
        setDocked(false);
        engine?.setPeekEdge('none');
        behavior?.setSuspended(false);
        persist({ edge: 'none' });
      }
      setDragging(true);
      engine?.setDragging(true);
      stopMotion();
      // 拖拽全程接管坐标：缩放回位缓动若还活着会与下面的 setPos 打架
      cancelGlide();
    }
    if (!moved) return;
    const next = clampPos(originX + dx, originY + dy);
    setPos(next);
    // 关闭拖拽手感时只给很小的抖动，避免毛皮全程剧烈甩动
    engine?.updateDragVelocity(props.settings.dragPhysics ? dx : dx * 0.2);
  }

  function onPointerUp(event: PointerEvent): void {
    if (!hostRef) return;
    // 与 onPointerDown 对称：非左键（右键菜单）不参与拖拽收尾与单击判定；
    // pointercancel 的 button 可能为 -1，仍要放行以完成拖拽清理
    if (event.button !== 0 && event.type !== 'pointercancel') return;
    hostRef.releasePointerCapture?.(event.pointerId);
    const wasStroking = stroking;
    stopPetting();

    if (moved) {
      setDragging(false);
      engine?.setDragging(false);
      // 配对期间抬手：只清理拖拽态，不落位、不改行为挂起
      if (pairScene()) return;
      // 松手落地：开启拖拽手感才有抖毛/甩水，猫同时播落地音
      if (props.settings.dragPhysics) {
        engine?.shake();
        catAudio.playSoftLand(1, props.settings.species);
      }
      finishDrag();
      return;
    }

    // 长按抚摸期间的抬手不再当作单击，避免「摸完又点一下」
    if (wasStroking) return;

    handleTap(event.clientX, event.clientY);
  }

  /** 松手后判定是否贴边停靠。 */
  function finishDrag(): void {
    // 配对期间不允许改落位/解除行为挂起
    if (pairScene()) return;
    // 拖放结束是一次完整交互的终点：待机时间轴从松手这一刻重新起算
    behavior?.recordActivity();
    const current = pos();
    const { w } = size();
    // 关掉边缘停靠时松手就停在原地，不吸附也不进入躲藏
    const nearLeft = props.settings.edgeDock && current.x <= EDGE_SNAP_PX;
    const nearRight = props.settings.edgeDock && current.x + w >= window.innerWidth - EDGE_SNAP_PX;
    let edge: PetEdge = 'none';
    let snappedX = current.x;
    if (nearLeft) {
      edge = 'left';
      snappedX = 0;
    } else if (nearRight) {
      edge = 'right';
      snappedX = Math.max(0, window.innerWidth - w);
    }

    if (edge !== 'none') {
      const next = { x: snappedX, y: current.y };
      setPos(next);
      peekEdge = edge;
      setDocked(true);
      engine?.setPeekEdge(edge);
      // 贴边即静默：先复位成探头（收道具/醒睡/清步态与狗坐姿），再挂起时间轴与 Agent 事件
      engine?.resetIdlePose();
      behavior?.setSuspended(true);
      persist({ x: next.x, y: next.y, edge });
    } else {
      peekEdge = null;
      setDocked(false);
      engine?.setPeekEdge('none');
      behavior?.setSuspended(false);
      persist({ x: current.x, y: current.y, edge: 'none' });
    }
  }

  /**
   * 单击/双击判定：按物种分派反应，尾巴受 `tailPrank` 约束。
   *
   * 不用引擎的 `onCatTapAtClientPoint`——它内部立即触发反馈，没有等待双击的余地，
   * 会出现「单击效果已出、双击再叠加一次」。这里只调纯判定的 `hitTestRegion`。
   */
  function handleTap(clientX: number, clientY: number): void {
    // 鼠标点击交互关闭：只响应拖拽，不做任何点击反馈
    if (!props.settings.pointerInteract || pairScene()) return;
    const settings = props.settings;
    const isDog = settings.species === 'dog';
    /** 反应强度：温和动作放慢、活泼加快，时长按倍率缩放。 */
    const scale = temperamentScale(settings.temperament);
    const now = performance.now();
    const isDouble =
      now - lastTapAt <= DOUBLE_TAP_MS &&
      Math.hypot(clientX - lastTapX, clientY - lastTapY) <= TAP_SLOP_PX;

    const hit = () => engine?.hitTestRegion(clientX, clientY) ?? null;

    if (isDouble) {
      if (singleTapTimer !== null) {
        window.clearTimeout(singleTapTimer);
        singleTapTimer = null;
      }
      lastTapAt = 0;
      const target = hit();
      const zone = target?.zone ?? null;
      if (!zone) return;
      if (zone === 'tail' && !settings.tailPrank) return;
      if (zone === 'head') {
        if (isDog) {
          // 狗被双击头是低吼警告，不是猫式哭闹
          engine?.headDoubleTap(scale);
          behavior?.recordActivity('angry');
          return;
        }
        // 头部双击三选一：哭 / 生气 / 逃跑（权重随反应强度偏移）
        const outcome = pickWeighted(doubleTapWeights(settings.temperament));
        if (outcome === 'cry') {
          engine?.headDoubleTap(scale);
          behavior?.recordActivity('cry');
        } else if (outcome === 'angry') {
          // 生气 = 抱臂 + 哈气（引擎既有 cross 演示），不是抓痒
          engine?.mood('angry');
          behavior?.recordActivity('angry');
        } else {
          engine?.flee();
          behavior?.recordActivity();
        }
        return;
      }
      if (zone === 'body') {
        // 猫哈气跳开 / 狗就地打滚；哈气已经是对得上的声音，不再叠甩尾音效
        if (!isDog) catAudio.playHiss();
        engine?.bodyDoubleTap(scale);
        behavior?.recordActivity(isDog ? 'happy' : 'angry');
        return;
      }
      behavior?.recordActivity('angry');
      return;
    }

    lastTapAt = now;
    lastTapX = clientX;
    lastTapY = clientY;

    // 延迟到双击窗口结束再执行单击，避免先单击后双击叠加
    if (singleTapTimer !== null) window.clearTimeout(singleTapTimer);
    singleTapTimer = window.setTimeout(() => {
      singleTapTimer = null;
      const target = hit();
      if (!target?.zone) return;
      if (target.zone === 'tail' && !settings.tailPrank) return;
      switch (target.zone) {
        case 'head': {
          // 头部单击三选一：眯眼 / 开心 / 打呵欠；权重随情绪与反应强度偏移
          const outcome = pickWeighted(
            headTapWeights(behavior?.mood ?? 'idle', settings.temperament),
          );
          if (outcome === 'squint') {
            engine?.petHead(scale);
            behavior?.recordActivity('happy');
          } else if (outcome === 'happy') {
            engine?.headTap(scale);
            behavior?.recordActivity('happy');
          } else {
            engine?.play('yawn');
            // 打呵欠只是「有点困」的即时反应，不写 bored 情绪：
            // 写入 bored 会被 engineAdapter 映射成打盹演示（点一下就瞌睡），
            // 且会把呵欠概率从 1/4 抬到 3/6，形成越点越困的自我强化。
            behavior?.recordActivity();
          }
          return;
        }
        case 'nose':
          // 鼻尖：后仰惊讶 + 喷嚏（猫狗同一套反射）
          engine?.tapZone('nose');
          behavior?.recordActivity('curious');
          return;
        case 'chin':
          // 下巴：猫抬下巴呼噜加强；狗眯眼轻嗅
          engine?.petChin(scale);
          behavior?.recordActivity('happy');
          return;
        case 'tail':
          // 尾巴：猫甩尾警告；狗回头追尾。引擎内部已按次数播甩尾声/长嚎，
          // 外壳不再补音，否则一次点击会叠出两层声音
          engine?.tailTap(scale);
          behavior?.recordActivity(isDog ? 'curious' : 'angry');
          return;
        case 'body':
        default:
          // 躯干上半 = 背/肩，下半 = 肚子，两套完全不同的反应
          if (target.region === 'lower') {
            engine?.bellyTap(scale);
            behavior?.recordActivity(isDog ? 'happy' : 'angry');
          } else {
            engine?.bodyTap(scale);
            behavior?.recordActivity('happy');
          }
          return;
      }
    }, DOUBLE_TAP_MS);
  }

  const dims = () => size();

  /**
   * 访客站位：优先本体右侧；右侧放不下就放左侧。两侧都夹在视口内，
   * 避免宠物停在右下角（默认位置）时访客整只跑到屏幕外。
   */
  function guestPlacement(): { left: number; top: number; width: number; height: number } {
    const { w, h } = size();
    const gw = Math.round(w * 0.86);
    const gh = Math.round(h * 0.86);
    const gap = 12;
    const rightX = pos().x + w + gap;
    const leftX = pos().x - gw - gap;
    const roomRight = rightX + gw <= window.innerWidth - 8;
    const roomLeft = leftX >= 8;
    const x = roomRight ? rightX : roomLeft ? leftX : Math.max(8, window.innerWidth - gw - 8);
    return {
      left: Math.max(8, Math.min(window.innerWidth - gw - 8, x)),
      top: Math.max(8, Math.min(window.innerHeight - gh - 8, pos().y + h - gh)),
      width: gw,
      height: gh,
    };
  }

  /** 访客当前站位：入退场用冻结快照，正常情况下回落实时计算。 */
  const guestBox = () => guestAnchor() ?? guestPlacement();

  return (
    <>
      <PetBubbles />
      <div ref={footprintLayerRef} class="desk-pet-footprints" aria-hidden="true" />
      <div
        ref={hostRef}
        class="desk-pet"
        classList={{
          dragging: dragging(),
          loaded: loaded(),
          entering: entering(),
          exiting: exiting(),
          away: awayVisiting(),
          paired: pairScene(),
        }}
        style={{
          width: `${dims().w}px`,
          height: `${dims().h}px`,
          transform: `translate3d(${pos().x}px, ${pos().y + (transition()?.dy ?? 0)}px, 0) scale(${transition()?.scale ?? 1})`,
          opacity: transition()?.opacity,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={onContextMenu}
      >
        <canvas ref={canvasRef} class="desk-pet-canvas" />
        <Show when={contextLost()}>
          {/* WebGL 上下文丢失且未恢复：保留首帧位置上的静态占位，提示降级而非空白 */}
          <div class="desk-pet-fallback" role="img" aria-label={t('settings.tab.deskPet')}>
            🐾
          </div>
        </Show>
      </div>
      {/* 「一起玩」访客完整模型：inviter 一侧创建，独立画布与本体重叠错开站位 */}
      {/* keyed：session 变化即重建整棵子树，保证每次访客会话都是全新 canvas，
          两个 WebGL 引擎永远不会共用同一 canvas 的 GL 上下文 */}
      <Show when={guestSession()} keyed>
        <div
          class="desk-pet-guest"
          style={{
            left: `${guestBox().left}px`,
            top: `${guestBox().top}px`,
            width: `${guestBox().width}px`,
            height: `${guestBox().height}px`,
          }}
        >
          <canvas ref={guestCanvasRef} class="desk-pet-canvas" />
        </div>
      </Show>
      <Show when={menu()}>
        {(m) => (
          <div
            class="desk-pet-menu"
            role="menu"
            style={{ left: `${m().x}px`, top: `${m().y}px` }}
            onPointerDown={(event) => event.stopPropagation()}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('feed')}>
              {t('settings.deskPet.menu.feed')}
            </button>
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('bath')}>
              {t('settings.deskPet.menu.bath')}
            </button>
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('sing')}>
              {t('settings.deskPet.menu.sing')}
            </button>
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('dance')}>
              {t('settings.deskPet.menu.dance')}
            </button>
            <div class="desk-pet-menu-sep" role="separator" />
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('settings')}>
              {t('settings.deskPet.menu.settings')}
            </button>
            <button
              type="button"
              class="desk-pet-menu-item"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                openOnlineList();
              }}
            >
              {t('settings.deskPet.onlineList')}
            </button>
            <button type="button" class="desk-pet-menu-item" role="menuitem" onClick={() => runMenu('mute')}>
              {props.settings.sound ? t('settings.deskPet.menu.mute') : t('settings.deskPet.menu.unmute')}
            </button>
            <button type="button" class="desk-pet-menu-item danger" role="menuitem" onClick={() => runMenu('exit')}>
              {t('settings.deskPet.menu.exit')}
            </button>
          </div>
        )}
      </Show>
      <Show when={socialOpen()}>
        <div class="desk-pet-social-backdrop" onPointerDown={() => setSocialOpen(false)} />
        <div
          class="desk-pet-social"
          role="dialog"
          aria-label={t('settings.deskPet.onlineList')}
          onPointerDown={(event) => event.stopPropagation()}
          onContextMenu={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          <div class="desk-pet-social-head">
            <span class="desk-pet-social-title">{t('settings.deskPet.onlineList')}</span>
            <button type="button" class="desk-pet-social-close" onClick={() => setSocialOpen(false)}>
              {t('common.close')}
            </button>
          </div>
          {/* 「显示好友」关着时列表只是残留快照：邀请按钮禁用，并说明原因 */}
          <Show when={!props.settings.showFriends}>
            <div class="desk-pet-social-note">{t('settings.deskPet.onlineNeedsFriends')}</div>
          </Show>
          <Show
            when={listedFriends().length > 0}
            fallback={<div class="desk-pet-social-empty">{t('settings.deskPet.onlineEmpty')}</div>}
          >
            <div class="desk-pet-social-list">
              <For each={listedFriends()}>
                {(friend) => (
                  <div
                    class="desk-pet-social-row"
                    classList={{ pending: outgoingState(friend.handle) !== null }}
                  >
                    {/* 列表只收在线用户：常亮小圆点表示「在线」，省掉一行状态文案 */}
                    <span class="desk-pet-social-dot" aria-hidden="true" />
                    <span class="desk-pet-social-name" title={friend.name}>
                      {friend.name}
                    </span>
                    {/* 同名人不少见：句柄前四位足以区分，也能挡住「看着像同一个名字」的冒充 */}
                    <span class="desk-pet-social-handle">#{friend.handle.slice(0, 4)}</span>
                    <span class="desk-pet-social-species">
                      {friend.species === 'dog' ? t('settings.deskPet.dog') : t('settings.deskPet.cat')}
                    </span>
                    <Show when={outgoingState(friend.handle)}>
                      {(state) => (
                        <span class="desk-pet-social-hint" classList={{ warn: state() !== 'waiting' }}>
                          {state() === 'waiting'
                            ? t('settings.deskPet.inviteWaiting')
                            : state() === 'expired'
                              ? t('settings.deskPet.inviteExpired')
                              : t('settings.deskPet.inviteRejected')}
                        </span>
                      )}
                    </Show>
                    <button
                      type="button"
                      class="desk-pet-social-invite"
                      disabled={
                        inviting() !== null ||
                        !props.settings.showFriends ||
                        outgoingState(friend.handle) === 'waiting'
                      }
                      onClick={() => void inviteFriend(friend.handle)}
                    >
                      {t('settings.deskPet.invite')}
                    </button>
                  </div>
                )}
              </For>
            </div>
          </Show>
          <Show when={socialError()}>
            <div class="desk-pet-social-note warn">{socialError()}</div>
          </Show>
        </div>
      </Show>
      <Show when={activeInvite()}>
        {(invite) => (
          <div
            class="desk-pet-invite"
            role="dialog"
            aria-label={t('settings.deskPet.inviteIncoming', { name: invite().name })}
            onPointerDown={(event) => event.stopPropagation()}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <div class="desk-pet-invite-head">
              <div class="desk-pet-invite-text">
                {t('settings.deskPet.inviteIncoming', { name: invite().name })}
                {/* 同名/形近名无法只靠名字分辨，补充句柄前四位 */}
                <span class="desk-pet-social-handle">#{invite().fromHandle.slice(0, 4)}</span>
                <span class="desk-pet-invite-countdown">
                  {t('settings.deskPet.inviteCountdown', { seconds: inviteSecondsLeft(invite()) })}
                </span>
              </div>
              {/* 兜底出口：请求失败或挂起时也能把弹窗收起来，不挡住桌面 */}
              <button
                type="button"
                class="desk-pet-social-close"
                onClick={() => dismissInvite(invite().fromHandle)}
              >
                {t('common.close')}
              </button>
            </div>
            <div class="desk-pet-invite-actions">
              <button
                type="button"
                class="desk-pet-social-invite"
                disabled={socialBusy()}
                onClick={() => void respondInviteForCurrent(true)}
              >
                {t('settings.deskPet.inviteAccept')}
              </button>
              <button
                type="button"
                class="desk-pet-social-close"
                disabled={socialBusy()}
                onClick={() => void respondInviteForCurrent(false)}
              >
                {t('settings.deskPet.inviteDecline')}
              </button>
            </div>
          </div>
        )}
      </Show>
      {/* 贴边躲藏时整只宠物在屏幕外，条不该浮在那儿；「一起玩」按钮也只在该条里 */}
      <Show when={docked() ? undefined : activePlay()}>
        {(play) => (
          <div class="desk-pet-playbar" role="status">
            <span class="desk-pet-playbar-text" title={play().name}>
              {t('settings.deskPet.playingWith', { name: play().name })}
            </span>
            <Show when={play().role === 'inviter'}>
              <button type="button" class="desk-pet-social-invite" onClick={() => duoShowTime()}>
                {t('settings.deskPet.playTogether')}
              </button>
            </Show>
            <button
              type="button"
              class="desk-pet-social-close"
              onClick={() => {
                setDismissedPairId(play().pairId);
                // 本地只隐藏这一条，还要告诉服务端解散配对：否则对方那条一直挂着
                void stopPlay().catch(() => {});
              }}
            >
              {t('settings.deskPet.endPlay')}
            </button>
          </div>
        )}
      </Show>
    </>
  );
}

/** 供设置页与外部读取当前值的便捷函数。 */
export function readDeskPetSettings(): DeskPetSettings {
  return loadSettings();
}

export { saveSettings, SCALE_MIN, SCALE_MAX };
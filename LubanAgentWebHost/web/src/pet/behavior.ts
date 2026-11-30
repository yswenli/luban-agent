import type { AgentSnapshot, PetAction, PetMood } from './agentBridge';
import { moodFromSnapshot } from './agentBridge';

/** 无活动时间轴的档位；阈值见 `IDLE_THRESHOLDS`。 */
export type IdleTier = 'active' | 'daze' | 'bored' | 'wander';

/** 3 / 5 / 10 分钟三级递进（用户已定）。 */
const IDLE_THRESHOLDS = {
  daze: 3 * 60_000,
  bored: 5 * 60_000,
  wander: 10 * 60_000,
} as const;

/** 各档位可轮播的动作；只含首版已实现动作，二期动作落地后补入。 */
const IDLE_POOL: Record<Exclude<IdleTier, 'active'>, PetAction[]> = {
  // 3 分钟档：发呆 + 吃东西 / 喝水（用户定：3 分钟无互动即开始进食类动作）
  daze: ['sit', 'lie', 'scratch', 'eat', 'drink', 'stretch'],
  // 5 分钟档：无聊 → 打呵欠 / 睡觉为主；伸懒腰与踩奶归入原地放松类
  bored: ['yawn', 'sleep', 'lie', 'groom', 'scratch', 'drink', 'hunt', 'stretch', 'knead'],
  // 10 分钟档：原地徘徊（二期补旅游后并入）
  wander: ['walk', 'run', 'travel'],
};

export interface BehaviorHooks {
  /** 引擎动作触发；`durationMs` 为 0 表示持续动作（如睡觉）直到下一次切换。 */
  play(action: PetAction, durationMs: number): void;
  /** 情绪切换。 */
  mood(mood: PetMood): void;
}

/**
 * 桌宠行为状态机。
 *
 * 三路输入：Agent 事件（优先级最高）、无活动时间轴（次之）、自动轮播（最低）。
 * 交互事件（单击/双击/拖拽）由外壳直接调 `interact()`，优先级高于以上三路。
 */
export class PetBehavior {
  private readonly hooks: BehaviorHooks;
  private lastActivityAt = Date.now();
  private currentMood: PetMood = 'idle';
  private idleTier: IdleTier = 'active';
  /** 睡觉中：Agent 事件只切情绪，不切动作，直到用户交互唤醒。 */
  private sleeping = false;
  /** 当前动作的结束时刻（performance 无关，用 Date.now 便于与活动时间比较）。 */
  private actionUntil = 0;
  private curAction: PetAction = 'sit';
  private nextIdleActAt = 0;
  private readonly reroll: () => number;

  constructor(hooks: BehaviorHooks, random: () => number = Math.random) {
    this.hooks = hooks;
    this.reroll = random;
  }

  /** 开始计时；外壳在组件挂载后调用一次。 */
  start(): void {
    this.lastActivityAt = Date.now();
    this.applyMood('idle');
    this.playAction('sit', 0);
  }

  get mood(): PetMood {
    return this.currentMood;
  }

  get action(): PetAction {
    return this.curAction;
  }

  get tier(): IdleTier {
    return this.idleTier;
  }

  /** 用户交互：最高优先级，立即唤醒并清零活动计时。 */
  interact(action: PetAction, mood?: PetMood): void {
    this.lastActivityAt = Date.now();
    this.sleeping = false;
    if (mood) this.applyMood(mood);
    this.playAction(action, 0);
  }

  /**
   * 用户交互后的恢复：交互动作播完回到待机。
   *
   * 单击/双击触发的是短暂动作，播完不应停留在该动作上。
   */
  interactTransient(action: PetAction, durationMs: number, mood?: PetMood): void {
    this.lastActivityAt = Date.now();
    this.sleeping = false;
    if (mood) this.applyMood(mood);
    this.playAction(action, durationMs);
  }

  /**
   * 只刷新活动计时与情绪，不切换动作。
   *
   * 头部点击的效果由引擎的 `trigger*Demo` 直接驱动（走行为层的 `play` 会先复位
   * 步态通道、把刚触发的效果冲掉），这里只负责把「刚有过交互」同步给时间轴。
   */
  recordActivity(mood?: PetMood): void {
    this.lastActivityAt = Date.now();
    this.sleeping = false;
    if (mood) this.applyMood(mood);
  }

  /** Agent 事件到达。 */
  onAgent(snapshot: AgentSnapshot): void {
    const eventMood = moodFromSnapshot(snapshot);
    if (!eventMood) return;

    // 有 Agent 活动即视为非闲置，重置时间轴
    if (snapshot.streaming || snapshot.awaitingConfirm || snapshot.awaitingQuestion) {
      this.lastActivityAt = Date.now();
      this.idleTier = 'active';
    }

    // 睡觉期间只切情绪，不切动作
    this.applyMood(eventMood);
    if (this.sleeping) return;

    if (eventMood === 'focus' || eventMood === 'angry') {
      this.playAction(eventMood === 'angry' ? 'scratch' : 'sit', 0);
    }
  }

  /**
   * 每秒由外壳调用一次；按时间轴推进档位并驱动自动轮播。
   *
   * 用轮询而不是定时器，便于外壳在页面隐藏时直接停掉调用（省电/暂停语义一致）。
   */
  tick(now: number = Date.now()): void {
    const idleMs = now - this.lastActivityAt;
    const tier: IdleTier = idleMs >= IDLE_THRESHOLDS.wander
      ? 'wander'
      : idleMs >= IDLE_THRESHOLDS.bored
        ? 'bored'
        : idleMs >= IDLE_THRESHOLDS.daze
          ? 'daze'
          : 'active';

    if (tier !== this.idleTier) {
      this.idleTier = tier;
      if (tier === 'daze') {
        // 3 分钟：发呆；情绪交给轮播后的 applyMood
        if (!this.sleeping) this.applyMood('idle');
        this.nextIdleActAt = 0;
      } else if (tier === 'bored') {
        this.applyMood('bored');
        this.nextIdleActAt = 0;
      } else if (tier === 'wander') {
        this.applyMood('bored');
        this.nextIdleActAt = 0;
      } else {
        this.applyMood('idle');
      }
    }

    // 短暂动作播完回坐
    if (this.actionUntil > 0 && now >= this.actionUntil) {
      this.actionUntil = 0;
      this.playAction(this.sleeping ? 'sleep' : 'sit', 0);
    }

    if (tier === 'active') return;

    // 自动轮播：每 8~20 秒换一个原地动作
    if (now < this.nextIdleActAt) return;
    const pool = IDLE_POOL[tier];
    const pick = pool[Math.floor(this.reroll() * pool.length) % pool.length];
    const gapMs = 8_000 + this.reroll() * 12_000;
    this.nextIdleActAt = now + gapMs;
    this.playAction(pick, 0);
  }

  /** 唤醒（用户交互已覆盖，保留显式入口给外壳的「摸醒」场景）。 */
  wake(): void {
    this.sleeping = false;
    this.interact('sit', 'idle');
  }

  private applyMood(mood: PetMood): void {
    if (mood === this.currentMood) return;
    this.currentMood = mood;
    this.hooks.mood(mood);
  }

  private playAction(action: PetAction, durationMs: number): void {
    this.curAction = action;
    this.sleeping = action === 'sleep';
    this.actionUntil = durationMs > 0 ? Date.now() + durationMs : 0;
    this.hooks.play(action, durationMs);
  }
}
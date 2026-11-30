import type { AgentSnapshot, PetAction, PetMood } from './agentBridge';
import { moodFromSnapshot } from './agentBridge';
import type { BehaviorRate } from './storage';
import type { PetSpecies } from './species';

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
  // 3 分钟档：发呆与原地放松（进食类归入无聊档，避免刚闲下来就吃）
  daze: ['sit', 'lie', 'scratch', 'stretch'],
  // 5 分钟档：无聊 → 打呵欠 / 睡觉为主；伸懒腰与踩奶归入原地放松类
  bored: ['yawn', 'sleep', 'lie', 'groom', 'scratch', 'drink', 'hunt', 'stretch', 'knead'],
  // 10 分钟档：原地徘徊；重复 walk/run 降低 travel 权重
  wander: ['walk', 'walk', 'run', 'run', 'travel'],
};

/**
 * 狗的动作池：剔除猫专属的踩奶/舔毛/扑猎，换成犬类动作。
 *
 * 坐/躺/走/跑/打呵欠/伸懒腰/吃/喝与猫共用；狗额外有叫、摇尾、嗅地。
 */
const IDLE_POOL_DOG: Record<Exclude<IdleTier, 'active'>, PetAction[]> = {
  daze: ['sit', 'lie', 'wag', 'sniff'],
  bored: ['yawn', 'sleep', 'lie', 'drink', 'wag', 'sniff', 'bark', 'stretch'],
  wander: ['walk', 'walk', 'run', 'run', 'travel'],
};

/** 轮播频率对应的间隔区间（毫秒）。 */
const RATE_GAP_MS: Record<BehaviorRate, { min: number; span: number }> = {
  low: { min: 20_000, span: 20_000 },
  normal: { min: 8_000, span: 12_000 },
  high: { min: 3_000, span: 5_000 },
};

/** 各动作的默认时长；0 表示持续动作，直到下一次切换。 */
const ACTION_DURATION_MS: Partial<Record<PetAction, number>> = {
  groom: 3_800,
  scratch: 2_200,
  yawn: 2_600,
  stretch: 2_600,
  knead: 3_000,
  eat: 2_600,
  drink: 2_200,
  hunt: 3_000,
  bark: 1_400,
  wag: 2_600,
  sniff: 2_800,
};

export interface BehaviorHooks {
  /** 引擎动作触发；`durationMs` 为 0 表示持续动作（如睡觉）直到下一次切换。 */
  play(action: PetAction, durationMs: number): void;
  /** 情绪切换。 */
  mood(mood: PetMood): void;
}

/** 行为层可调参数；设置页改动后由外壳实时下发。 */
export interface BehaviorOptions {
  /** 自动待机轮播总开关；关闭后只保持坐姿与眨眼。 */
  autoBehavior: boolean;
  /** 轮播频率。 */
  behaviorRate: BehaviorRate;
  /** 是否跟随 Agent 事件切换情绪与动作。 */
  syncAgentMood: boolean;
  /** 当前物种；决定待机动作池（狗不踩奶/不舔毛）。 */
  species: PetSpecies;
}

/**
 * 桌宠行为状态机。
 *
 * 三路输入：Agent 事件（优先级最高）、无活动时间轴（次之）、自动轮播（最低）。
 * 交互事件（单击/双击/拖拽）由外壳直接调 `interact()`，优先级高于以上三路。
 */
export class PetBehavior {
  private readonly hooks: BehaviorHooks;
  private options: BehaviorOptions;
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

  constructor(
    hooks: BehaviorHooks,
    random: () => number = Math.random,
    options: Partial<BehaviorOptions> = {},
  ) {
    this.hooks = hooks;
    this.reroll = random;
    this.options = {
      autoBehavior: options.autoBehavior ?? true,
      behaviorRate: options.behaviorRate ?? 'normal',
      syncAgentMood: options.syncAgentMood ?? true,
      species: options.species ?? 'cat',
    };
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

  /** 设置页改动后下发，无需重建状态机。 */
  updateOptions(next: Partial<BehaviorOptions>): void {
    const prev = this.options;
    this.options = { ...prev, ...next };
    const turnedOff = prev.autoBehavior && next.autoBehavior === false;
    const turnedOn = !prev.autoBehavior && next.autoBehavior === true;
    const rateChanged = next.behaviorRate !== undefined && next.behaviorRate !== prev.behaviorRate;
    const speciesChanged = next.species !== undefined && next.species !== prev.species;
    // 用 else-if 串联而不是提前 return：这四项可能在同一次下发里同时变化
    // （设置整体回写），提前返回会静默丢掉后面的开关/频率处理。
    if (speciesChanged) {
      // 换物种后旧动作可能在新物种里没有对应表现，直接回默认姿态并重排；
      // 这里已包含「关闭自动轮播回坐」与「重排等待时刻」两个效果
      this.nextIdleActAt = 0;
      this.playAction('sit', 0);
    } else if (turnedOff) {
      // 关闭自动轮播：立刻回坐姿。否则正在走/跑时 tick 会提前返回，动作永远停不下来
      this.nextIdleActAt = 0;
      if (this.curAction !== 'sit') this.playAction('sit', 0);
    } else if (turnedOn || rateChanged) {
      // 重新打开或换频率：清掉旧等待时刻，让新档位立即生效
      this.nextIdleActAt = 0;
    }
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
    if (!this.options.syncAgentMood) return;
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

    // 生气由引擎抱臂叫唤演示直接驱动；行为层再叠 scratch 会把刚触发的姿态冲掉
    if (eventMood === 'angry') return;
    if (eventMood === 'focus') this.playAction('sit', 0);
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

    const changed = tier !== this.idleTier;
    if (changed) {
      this.idleTier = tier;
      if (tier !== 'active') this.nextIdleActAt = 0;
    }

    // 短暂动作播完回坐
    if (this.actionUntil > 0 && now >= this.actionUntil) {
      this.actionUntil = 0;
      this.playAction(this.sleeping ? 'sleep' : 'sit', 0);
    }

    // 自动轮播关闭：只保持当前动作与眨眼，不再推进情绪/动作
    if (!this.options.autoBehavior) return;

    if (changed) {
      if (tier === 'daze') {
        // 3 分钟：发呆；情绪交给轮播后的 applyMood
        if (!this.sleeping) this.applyMood('idle');
      } else if (tier === 'bored' || tier === 'wander') {
        this.applyMood('bored');
      } else {
        this.applyMood('idle');
      }
    }

    if (tier === 'active') return;
    // 睡觉期间不轮播，等用户交互唤醒
    if (this.sleeping) return;

    // 自动轮播：按频率档位换一个原地动作
    if (now < this.nextIdleActAt) return;
    const pool = (this.options.species === 'dog' ? IDLE_POOL_DOG : IDLE_POOL)[tier];
    const pick = pool[Math.floor(this.reroll() * pool.length) % pool.length];
    const gap = RATE_GAP_MS[this.options.behaviorRate];
    this.nextIdleActAt = now + gap.min + this.reroll() * gap.span;
    this.playAction(pick, ACTION_DURATION_MS[pick] ?? 0);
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
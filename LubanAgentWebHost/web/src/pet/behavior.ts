import type { AgentSnapshot, PetAction, PetMood } from './agentBridge';
import { moodFromSnapshot } from './agentBridge';
import type { BehaviorRate, IdleMinutes } from './storage';
import { DEFAULT_IDLE_MINUTES } from './storage';
import type { PetSpecies } from './species';

/**
 * 无活动时间轴的阶段。
 *
 * 顺序固定为 活跃 → 走动 → 无聊 → 发呆 → 睡觉；各阶段阈值来自设置页，
 * 睡觉是终态：进入后不再自动轮播，睡到用户交互为止。
 */
export type IdleTier = 'active' | 'wander' | 'bored' | 'daze' | 'sleep';

/** 可轮播动作的阶段（活跃与睡觉不轮播）。 */
type IdleStageTier = Exclude<IdleTier, 'active' | 'sleep'>;

/** 各档位可轮播的动作；时间轴前期先消耗精力（走动），越久越静态。 */
const IDLE_POOL: Record<IdleStageTier, PetAction[]> = {
  // 第一阶段：先到处走到发泄精力（重复 walk/run 降低 travel/球类权重）
  wander: ['walk', 'walk', 'run', 'travel', 'hunt', 'ball'],
  // 第二阶段：无聊 → 舔毛、进食、抓痒、啃咬、打呵欠
  bored: ['groom', 'eat', 'drink', 'scratch', 'chew', 'yawn'],
  // 第三阶段：发呆 → 只剩坐/躺/打呵欠
  daze: ['sit', 'lie', 'yawn'],
};

/**
 * 狗的动作池：剔除猫专属的踩奶，换成犬类动作。
 *
 * 走/跑/旅游/抓球/啃咬/喝水与猫共用；狗额外有嗅地。
 */
const IDLE_POOL_DOG: Record<IdleStageTier, PetAction[]> = {
  wander: ['walk', 'walk', 'run', 'travel', 'hunt', 'ball'],
  bored: ['groom', 'chew', 'drink', 'scratch', 'sniff', 'yawn'],
  daze: ['sit', 'lie', 'yawn'],
};

/** 轮播频率对应的间隔区间（毫秒）。 */
const RATE_GAP_MS: Record<BehaviorRate, { min: number; span: number }> = {
  low: { min: 20_000, span: 20_000 },
  normal: { min: 8_000, span: 12_000 },
  high: { min: 3_000, span: 5_000 },
};

/**
 * 各动作的默认时长；0 表示持续动作，直到下一次切换。
 *
 * 必须与 `catEngine3d.ts` 里同名演示的默认时长一致（triggerGroom 3.4s、
 * triggerScratch 3.8s、triggerYawn 2.5s、triggerStretch 2.7s、triggerKnead 4.0s、
 * triggerEatFish 5.2s、triggerDrink 4.4s、triggerHunt 6.0s、triggerBall 5.4s、
 * triggerChew 4.6s、triggerBark 1.4s、triggerWag 2.6s、triggerSniff 2.8s）。
 * 短于演示时长会在没播完时被「回坐」截断，长于演示时长则是空等。
 */
const ACTION_DURATION_MS: Partial<Record<PetAction, number>> = {
  groom: 3_400,
  scratch: 3_800,
  yawn: 2_500,
  stretch: 2_700,
  knead: 4_000,
  eat: 5_200,
  drink: 4_400,
  hunt: 6_000,
  ball: 5_400,
  chew: 4_600,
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
  /** 待机时间轴各阶段阈值（分钟）；设置页改动后实时生效。 */
  idleMinutes: IdleMinutes;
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
  /** 贴边躲藏期间挂起：不推时间轴、不轮播、不响应 Agent 事件。 */
  private suspended = false;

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
      idleMinutes: options.idleMinutes ?? { ...DEFAULT_IDLE_MINUTES },
      species: options.species ?? 'cat',
    };
  }

  /** 开始计时；外壳在组件挂载后调用一次。 */
  start(): void {
    this.lastActivityAt = Date.now();
    this.applyMood('idle');
    // 贴边挂起（含刷新后仍是贴边态）：只落状态，不碰引擎姿态
    if (this.suspended) {
      this.curAction = 'sit';
      this.actionUntil = 0;
      return;
    }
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

  /** 是否处于睡觉状态：自动「一起玩」据此让路（睡觉是时间轴终点，访客叫不醒）。 */
  get asleep(): boolean {
    return this.sleeping;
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
      // 这里已包含「关闭自动轮播回坐」与「重排等待时刻」两个效果。
      // 贴边挂起时不碰姿态：外壳已把宠物复位成探头，摆坐姿会让狗又坐回去
      this.nextIdleActAt = 0;
      if (!this.suspended) this.playAction('sit', 0);
    } else if (turnedOff) {
      // 关闭自动轮播：立刻回坐姿。否则正在走/跑时 tick 会提前返回，动作永远停不下来
      this.nextIdleActAt = 0;
      if (!this.suspended && this.curAction !== 'sit') this.playAction('sit', 0);
    } else if (turnedOn || rateChanged) {
      // 重新打开或换频率：清掉旧等待时刻，让新档位立即生效
      this.nextIdleActAt = 0;
    }
  }

  /**
   * 贴边挂起 / 解除挂起。
   *
   * 挂起期间时间轴、轮播与 Agent 事件都不再推进，贴边只露头时不播动作、不发声、
   * 不到点入睡；解除后从「活跃」重新计时，不会一出来就掉进睡觉档。
   * 姿态复位（收道具/站起/醒睡）由外壳在贴边瞬间调引擎完成，这里只管状态。
   */
  setSuspended(on: boolean): void {
    const next = Boolean(on);
    if (next === this.suspended) return;
    this.suspended = next;
    this.lastActivityAt = Date.now();
    this.idleTier = 'active';
    this.nextIdleActAt = 0;
    this.actionUntil = 0;
    this.sleeping = false;
    this.curAction = 'sit';
    this.applyMood('idle');
    // 解除挂起要主动落座：活跃档本来不轮播，只恢复计时会让它一直站着
    if (!next) this.playAction('sit', 0);
  }

  /**
   * 时间轴归零：以「此刻刚被用户交互过」为原点重算待机阶段。
   *
   * 档位回 active、轮播等待清零；睡觉中被叫醒时只把动作名收回坐姿并复位情绪，
   * 唤醒演示由交互外壳直接驱动引擎，这里不 play（避免把演示冲掉）。
   */
  private restartIdleTimeline(): void {
    const wasSleeping = this.sleeping || this.curAction === 'sleep';
    this.lastActivityAt = Date.now();
    this.sleeping = false;
    this.idleTier = 'active';
    this.nextIdleActAt = 0;
    if (wasSleeping) {
      this.curAction = 'sit';
      this.actionUntil = 0;
      this.applyMood('idle');
    }
  }

  /** 用户交互：最高优先级，立即唤醒并把待机时间轴归零重算。 */
  interact(action: PetAction, mood?: PetMood): void {
    this.restartIdleTimeline();
    if (mood) this.applyMood(mood);
    this.playAction(action, 0);
  }

  /**
   * 用户交互后的恢复：交互动作播完回到待机。
   *
   * 单击/双击触发的是短暂动作，播完不应停留在该动作上。
   */
  interactTransient(action: PetAction, durationMs: number, mood?: PetMood): void {
    this.restartIdleTimeline();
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
    this.restartIdleTimeline();
    if (mood) this.applyMood(mood);
  }

  /** Agent 事件到达。 */
  onAgent(snapshot: AgentSnapshot): void {
    // 贴边挂起：Agent 事件一律忽略，解除后由时间轴重新接管情绪与动作
    if (this.suspended) return;
    if (!this.options.syncAgentMood) return;
    const eventMood = moodFromSnapshot(snapshot);
    if (!eventMood) return;

    // 有 Agent 活动即视为非闲置，重置时间轴。
    // 睡觉中只更新时间戳而不动档位：改成 active 会让下一个 tick 误判为「刚离开睡觉」，
    // 重放 triggerSleepDemo 并重掷睡姿，与下方「睡觉期间只切情绪」冲突。
    if (snapshot.streaming || snapshot.awaitingConfirm || snapshot.awaitingQuestion) {
      this.lastActivityAt = Date.now();
      if (!this.sleeping) this.idleTier = 'active';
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
    // 贴边挂起：时间轴与轮播全部停摆（姿态由外壳复位成探头）
    if (this.suspended) return;
    // 睡觉期间不再看阈值：即使把睡觉阈值调大，也不能让它中途「假醒」
    const tier: IdleTier = this.sleeping ? 'sleep' : this.stageFor(now);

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
      if (tier === 'sleep') {
        // 睡觉是时间轴终点，直接进入；情绪保持进入前的无聊，避免再触发打盹演示
        this.playAction('sleep', 0);
      } else if (tier === 'daze') {
        // 最后一段：发呆；情绪交给轮播后的 applyMood
        this.applyMood('idle');
      } else if (tier === 'bored' || tier === 'wander') {
        // 走动/无聊：情绪交给轮播后的 applyMood
        this.applyMood('bored');
      } else {
        this.applyMood('idle');
        // 从睡觉中被叫醒：动作名离开 sleep，但不再驱动引擎——
        // 点击/拖动已经触发过引擎的唤醒与演示，这里再调 play 会把演示冲掉
        if (this.curAction === 'sleep') {
          this.curAction = 'sit';
          this.actionUntil = 0;
        }
      }
    }

    // 睡觉期间不轮播，等用户交互唤醒
    if (tier === 'sleep' || this.sleeping) return;
    if (tier === 'active') return;

    // 自动轮播：按频率档位换一个原地动作
    if (now < this.nextIdleActAt) return;
    const pool = (this.options.species === 'dog' ? IDLE_POOL_DOG : IDLE_POOL)[tier];
    const pick = pool[Math.floor(this.reroll() * pool.length) % pool.length];
    const gap = RATE_GAP_MS[this.options.behaviorRate];
    this.nextIdleActAt = now + gap.min + this.reroll() * gap.span;
    this.playAction(pick, ACTION_DURATION_MS[pick] ?? 0);
  }

  /** 按累计闲置时长算阶段；阈值彼此保证严格递增（见 `normalizeIdleMinutes`）。 */
  private stageFor(now: number): IdleTier {
    // now 早于 lastActivityAt 说明时钟回拨，按活跃处理
    if (now < this.lastActivityAt) return 'active';
    const idleMs = now - this.lastActivityAt;
    const minutes = this.options.idleMinutes;
    const at = (value: number) => value * 60_000;
    if (idleMs >= at(minutes.sleep)) return 'sleep';
    if (idleMs >= at(minutes.daze)) return 'daze';
    if (idleMs >= at(minutes.bored)) return 'bored';
    if (idleMs >= at(minutes.wander)) return 'wander';
    return 'active';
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
import type { PetBehavior } from './behavior';
import type { PetEngine } from './engineAdapter';

/**
 * 桌宠可识别的交互意图。
 *
 * 前 13 个与后端 PetIntent.cs 一致，可由 PetReact 工具下发；
 * 后 10 个（run/walk/bark/sing/dance/exit/hide/show/stop/mute）只由本机输入框指令产生，
 * 不参与工具参数校验。
 */
export type PetIntent =
  | 'wake' | 'come' | 'sit' | 'pet' | 'feed' | 'bath'
  | 'praise' | 'apologize' | 'play' | 'comfort' | 'sleep' | 'hello' | 'name_me'
  | 'run' | 'walk' | 'bark' | 'sing' | 'dance'
  | 'exit' | 'hide' | 'show' | 'stop' | 'mute';

/** 意图元数据：气泡配置（emoji + 可选文字）；emoji 为空串表示该意图不弹气泡。 */
export interface PetIntentMeta {
  bubbleEmoji: string;
  bubbleText?: string;
}

/** 全部意图的元数据映射。 */
export const INTENT_META: Record<PetIntent, PetIntentMeta> = {
  wake:       { bubbleEmoji: '☀️', bubbleText: '早安～' },
  come:       { bubbleEmoji: '🐾', bubbleText: '来啦' },
  sit:        { bubbleEmoji: '' },
  pet:        { bubbleEmoji: '♥' },
  feed:       { bubbleEmoji: '🍖', bubbleText: '好吃！' },
  bath:       { bubbleEmoji: '🛁' },
  praise:     { bubbleEmoji: '✨' },
  apologize:  { bubbleEmoji: '😿' },
  play:       { bubbleEmoji: '🎾', bubbleText: '来玩！' },
  comfort:    { bubbleEmoji: '🫶' },
  sleep:      { bubbleEmoji: '💤' },
  hello:      { bubbleEmoji: '👋', bubbleText: '喵～' },
  name_me:    { bubbleEmoji: '🐾', bubbleText: '给我起个名？' },
  // 跑/走会移动，气泡留在原地反而突兀，所以不弹
  run:        { bubbleEmoji: '' },
  walk:       { bubbleEmoji: '' },
  bark:       { bubbleEmoji: '🔊' },
  sing:       { bubbleEmoji: '🎤' },
  dance:      { bubbleEmoji: '💃' },
  // 退出/躲藏由外壳直接执行，气泡会跟着退场或被边缘裁掉，所以不弹
  exit:       { bubbleEmoji: '' },
  hide:       { bubbleEmoji: '' },
  show:       { bubbleEmoji: '👋', bubbleText: '我出来啦' },
  stop:       { bubbleEmoji: '✋', bubbleText: '好，停下' },
  mute:       { bubbleEmoji: '🤫', bubbleText: '安静啦' },
};

/** 前端可驱动的全部意图；用于校验本地解析接口的返回值。 */
const ALL_INTENTS: ReadonlySet<string> = new Set(Object.keys(INTENT_META));

/** 判断任意字符串是否是桌宠意图。 */
export function isPetIntent(value: unknown): value is PetIntent {
  return typeof value === 'string' && ALL_INTENTS.has(value);
}

/** 输入框「跑起来 / 走起来」的演出时长：到点自动回坐并停下，避免无界漫游。 */
const RUN_COMMAND_MS = 8_000;
const WALK_COMMAND_MS = 10_000;

/** 服务端 PetReact 工具可下发的意图：与后端 PetIntent.cs 的 13 个白名单保持一致。 */
const TOOL_INTENTS: ReadonlySet<string> = new Set([
  'wake','come','sit','pet','feed','bath','praise',
  'apologize','play','comfort','sleep','hello','name_me',
]);

function validateIntent(value: unknown): PetIntent | null {
  if (typeof value !== 'string') return null;
  const lower = value.trim().toLowerCase();
  return TOOL_INTENTS.has(lower) ? (lower as PetIntent) : null;
}

/** 反序列化 PetReact tool 的 arguments，非法值返回 null；只认后端下发的 13 个意图。 */
export function parseIntent(raw: unknown): PetIntent | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const obj = JSON.parse(raw);
      return validateIntent(obj?.intent);
    } catch {
      return validateIntent(raw.trim().toLowerCase());
    }
  }
  if (typeof raw === 'object' && 'intent' in (raw as object)) {
    return validateIntent((raw as { intent?: unknown }).intent);
  }
  return null;
}

/** 执行上下文：贴边状态与设置页入口，由 DeskPet 提供。 */
export interface PetIntentContext {
  suspended: boolean;
  openSettings: (panel: string) => void;
}

/**
 * 执行桌宠交互意图：映射到引擎动作 + 行为层状态切换。
 * 不直接调气泡——调用方（DeskPet）根据 INTENT_META 自行渲染。
 */
export function executeIntent(
  engine: PetEngine | undefined,
  behavior: PetBehavior | undefined,
  intent: PetIntent,
  ctx: PetIntentContext,
): void {
  if (!engine || !behavior) return;

  // 贴边挂起时：跳过漫游类/位移类动作，只保留静音通道
  if (ctx.suspended && (intent === 'come' || intent === 'play' || intent === 'run' || intent === 'walk')) {
    engine.mood('curious');
    return;
  }

  switch (intent) {
    case 'wake':
      engine.wakeIfAsleep();
      engine.voice('happy', 0.3);
      behavior.recordActivity('curious');
      break;

    case 'come':
      // 引擎的步态通道不含视口位移，漫游需外壳配合；当前先以眼神跟随 + 坐好表达响应。
      engine.setEyeTrack(true);
      engine.play('sit');
      engine.voice('happy', 0.3);
      behavior.interact('sit', 'curious');
      break;

    case 'sit':
      engine.play('sit');
      engine.voice('happy', 0.25);
      behavior.interact('sit', 'idle');
      break;

    case 'pet':
      engine.petStroke();
      // 狗在 petStroke 里已经摇尾 + 短吠，再走 groom 会重复一次；猫用舔毛动作收尾
      if (engine.petSpecies === 'dog') behavior.recordActivity('happy');
      else behavior.interactTransient('groom', 3400, 'happy');
      break;

    case 'feed':
      engine.feed();
      behavior.recordActivity('happy');
      break;

    case 'bath':
      engine.bath();
      behavior.recordActivity('curious');
      break;

    case 'praise':
      // mood('happy') 已按物种分派：猫咪叫、狗摇尾短吠，不再额外 play('wag') 造成重复叫声
      engine.mood('happy');
      behavior.recordActivity('happy');
      break;

    case 'apologize':
      engine.mood('curious');
      engine.voice('scared', 0.3);
      behavior.recordActivity('curious');
      if (ctx.suspended) behavior.setSuspended(false);
      break;

    case 'play':
      engine.play('ball');
      behavior.recordActivity('happy');
      break;

    case 'comfort':
      // petStroke 已按物种发声：猫呼噜、狗摇尾短吠；不再叠 mood('happy') 造成二次叫声
      engine.petStroke();
      behavior.recordActivity('happy');
      break;

    case 'sleep':
      engine.play('sleep');
      behavior.interact('sleep', 'bored');
      break;

    case 'hello':
      engine.entranceGreet();
      behavior.recordActivity('happy');
      break;

    case 'name_me':
      ctx.openSettings('desk-pet');
      engine.mood('curious');
      break;

    case 'run':
      // 走/跑的容器位移由行为层 hook 启动（setRoam）；给指令一个有限时长，
      // 到点由行为层自动回坐并停下，避免无界漫游
      behavior.interactTransient('run', RUN_COMMAND_MS, 'happy');
      break;

    case 'walk':
      behavior.interactTransient('walk', WALK_COMMAND_MS, 'happy');
      break;

    case 'bark':
      engine.play('bark');
      behavior.recordActivity('curious');
      break;

    case 'sing':
      behavior.interactTransient('sing', 5200, 'happy');
      break;

    case 'dance':
      behavior.interactTransient('dance', 5600, 'happy');
      break;

    case 'exit':
    case 'hide':
    case 'show':
    case 'stop':
    case 'mute':
      // 环境类指令依赖外壳状态（退场/贴边/音效），由 DeskPet.onPetCommand 单独处理
      break;
  }
}

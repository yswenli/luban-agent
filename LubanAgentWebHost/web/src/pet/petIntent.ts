import type { PetBehavior } from './behavior';
import type { PetEngine } from './engineAdapter';

/** 桌宠可识别的交互意图，与后端 PetIntent.cs 保持一致。 */
export type PetIntent =
  | 'wake' | 'come' | 'sit' | 'pet' | 'feed' | 'bath'
  | 'praise' | 'apologize' | 'play' | 'comfort' | 'sleep' | 'hello' | 'name_me';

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
};

const ALL_INTENTS: ReadonlySet<string> = new Set([
  'wake','come','sit','pet','feed','bath','praise',
  'apologize','play','comfort','sleep','hello','name_me',
]);

function validateIntent(value: unknown): PetIntent | null {
  if (typeof value !== 'string') return null;
  const lower = value.trim().toLowerCase();
  return ALL_INTENTS.has(lower) ? (lower as PetIntent) : null;
}

/** 反序列化 PetReact tool 的 arguments，非法值返回 null。 */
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
  if (ctx.suspended && (intent === 'come' || intent === 'play')) {
    engine.mood('curious');
    return;
  }

  switch (intent) {
    case 'wake':
      engine.wakeIfAsleep();
      behavior.recordActivity('curious');
      break;

    case 'come':
      // 引擎的步态通道不含视口位移，漫游需外壳配合；当前先以眼神跟随 + 坐好表达响应。
      engine.setEyeTrack(true);
      engine.play('sit');
      behavior.interact('sit', 'curious');
      break;

    case 'sit':
      engine.play('sit');
      behavior.interact('sit', 'idle');
      break;

    case 'pet':
      engine.petStroke();
      behavior.interactTransient('groom', 3400, 'happy');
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
      engine.mood('happy');
      engine.play('wag');
      behavior.recordActivity('happy');
      break;

    case 'apologize':
      engine.mood('curious');
      behavior.recordActivity('curious');
      if (ctx.suspended) behavior.setSuspended(false);
      break;

    case 'play':
      engine.play('ball');
      behavior.recordActivity('happy');
      break;

    case 'comfort':
      engine.petStroke();
      engine.mood('happy');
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
  }
}

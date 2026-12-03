import { createSignal, For, Show } from 'solid-js';

/** 气泡数据项。 */
export interface PetBubbleItem {
  id: number;
  x: number;
  y: number;
  emoji: string;
  text?: string;
  createdAt: number;
  /** 显示时长（毫秒）；与 CSS 动画时长一致。 */
  ttlMs: number;
}

/** 默认气泡持续显示毫秒数；与 pet.css 中 desk-pet-bubble 的动画时长保持一致。 */
const BUBBLE_LIFETIME_MS = 3000;

/** 推送气泡的可选项。 */
export interface PetBubbleOptions {
  /** 覆盖默认显示时长；提醒类文案更长，给用户留出阅读时间。 */
  ttlMs?: number;
}

/** 气泡队列（顶部弹出式）。 */
const [bubbles, setBubbles] = createSignal<PetBubbleItem[]>([]);

let _nextId = 0;
let _cleanupTimer: ReturnType<typeof setInterval> | null = null;

function stopCleanupTimer(): void {
  if (_cleanupTimer) {
    clearInterval(_cleanupTimer);
    _cleanupTimer = null;
  }
}

/** 清空全部气泡并停掉清理定时器（桌宠卸载时调用）。 */
export function clearBubbles(): void {
  setBubbles([]);
  stopCleanupTimer();
}

/**
 * 推送一个气泡。队列满（>= 5 条）时丢弃最旧的。
 * 淡入淡出由 CSS 动画完成，这里只负责入队与过期移除。
 */
export function pushBubble(
  x: number,
  y: number,
  emoji: string,
  text?: string,
  options?: PetBubbleOptions,
): void {
  if (!emoji) return;
  const now = performance.now();
  const ttlMs = Math.max(500, options?.ttlMs ?? BUBBLE_LIFETIME_MS);
  setBubbles((prev) => {
    const item: PetBubbleItem = { id: ++_nextId, x, y, emoji, text, createdAt: now, ttlMs };
    const next = [...prev, item];
    if (next.length > 5) next.splice(0, next.length - 5);
    return next;
  });

  // 有气泡在播时才跑清理定时器，队列空即自停
  if (!_cleanupTimer) {
    _cleanupTimer = setInterval(() => {
      const current = performance.now();
      setBubbles((prev) => {
        const next = prev.filter((b) => current - b.createdAt < b.ttlMs);
        if (next.length === 0) stopCleanupTimer();
        return next;
      });
    }, 300);
  }
}

/** Solid.js 组件：把气泡队列渲染为 DOM overlay。放在 DeskPet 顶层就一行。 */
export function PetBubbles() {
  return (
    <For each={bubbles()}>
      {(b) => (
        <div
          class="desk-pet-bubble"
          style={{
            left: `${b.x}px`,
            top: `${b.y}px`,
            'animation-duration': `${b.ttlMs}ms`,
          }}
        >
          <span class="desk-pet-bubble-emoji">{b.emoji}</span>
          <Show when={b.text}>
            <span class="desk-pet-bubble-text">{b.text}</span>
          </Show>
        </div>
      )}
    </For>
  );
}

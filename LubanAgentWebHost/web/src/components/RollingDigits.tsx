import { createEffect, onCleanup } from 'solid-js';

/**
 * 数字变化时逐位向上翻滚的计数器。
 *
 * 规则：首次渲染与 0→1 直接显示；新值大于 1 且与旧值不同时，仅发生变化的位滚动，
 * 进位（如 9→10）时最前位从下方滚入。动画中途再来新值时先收口到上一次目标再继续。
 * 滚动时长须与 styles.css 的 `.count-col.rolling` 保持一致（240ms）。
 */
const ROLL_MS = 240;

export function RollingDigits(props: { value: number }) {
  let host!: HTMLSpanElement;
  let target: number | null = null;
  let busy = false;
  let timer: number | undefined;
  let onTransitionEnd: (() => void) | null = null;

  const paintStatic = (text: string) => {
    host.innerHTML = Array.from(text, (ch) => `<span class="count-digit"><span class="count-item">${ch}</span></span>`).join(
      '',
    );
  };

  const stopAnimation = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
    if (onTransitionEnd) {
      host.removeEventListener('transitionend', onTransitionEnd);
      onTransitionEnd = null;
    }
  };

  const snapToTarget = () => {
    if (!busy) return;
    busy = false;
    stopAnimation();
    if (target !== null) paintStatic(String(target));
  };

  const roll = (from: string, to: string) => {
    const width = to.length;
    const padded = from.padStart(width, ' ');
    let html = '';
    for (let i = 0; i < width; i += 1) {
      const prev = padded[i];
      const next = to[i];
      if (prev === next) {
        html += `<span class="count-digit"><span class="count-item">${next}</span></span>`;
      } else {
        html +=
          '<span class="count-digit"><span class="count-col">' +
          `<span class="count-item">${prev === ' ' ? '&nbsp;' : prev}</span>` +
          `<span class="count-item">${next}</span>` +
          '</span></span>';
      }
    }
    host.innerHTML = html;
    const cols = host.querySelectorAll<HTMLElement>('.count-col');
    // 先按未位移态完成布局，再加滚动类与位移，过渡才会触发
    host.getBoundingClientRect();
    for (const col of cols) {
      col.classList.add('rolling');
      col.style.transform = 'translateY(calc(var(--count-row-h) * -1))';
    }
    busy = true;
    onTransitionEnd = () => snapToTarget();
    host.addEventListener('transitionend', onTransitionEnd);
    timer = window.setTimeout(snapToTarget, ROLL_MS + 140);
  };

  createEffect(() => {
    const value = props.value;
    if (value === target) return;
    const from = target;
    snapToTarget();
    target = value;
    if (from !== null && value > 1 && String(from) !== String(value) && !prefersReducedMotion()) {
      roll(String(from), String(value));
    } else {
      paintStatic(String(value));
    }
  });

  onCleanup(() => {
    stopAnimation();
    busy = false;
  });

  return <span class="count-roll" ref={host} />;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

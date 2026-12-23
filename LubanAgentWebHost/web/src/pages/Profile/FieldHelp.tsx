import type { JSX } from 'solid-js';
import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Portal } from 'solid-js/web';

import { t } from '../../i18n';

/** 气泡与图标、气泡与视口边缘的间距。 */
const GAP = 8;

/** 气泡坐标：左右已夹进视口，`placement` 表示气泡在图标下方还是上方。 */
interface BubbleBox {
  left: number;
  top: number;
  placement: 'bottom' | 'top';
}

/**
 * 字段说明图标：标签名后紧跟的 14px 圆钮，悬停 / 聚焦 / 点击弹出说明气泡。
 *
 * 气泡挂在 `document.body` 的 `position: fixed` 浮层里，**不能**用 `absolute`：
 * 本页在 `.settings-body`（`overflow-y: auto`）里滚动，`absolute` 会被滚动容器裁掉。
 * 坐标按图标的 `getBoundingClientRect()` 计算：气泡水平居中于图标，左右夹到视口内，
 * 下方放不下时翻到图标上方。
 *
 * 不使用原生 `title`：样式不可控、延迟长、触屏不可见。
 */
export function FieldHelp(props: { label: string; text: string; code?: string }): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [box, setBox] = createSignal<BubbleBox>({ left: 0, top: 0, placement: 'bottom' });

  let trigger!: HTMLButtonElement;
  let bubble: HTMLDivElement | undefined;

  /** 按图标当前视口位置与气泡实际尺寸算坐标；气泡未挂载时按 0 尺寸先落一个值。 */
  const place = (): void => {
    const anchor = trigger?.getBoundingClientRect();
    if (!anchor) return;

    const width = bubble?.offsetWidth ?? 0;
    const height = bubble?.offsetHeight ?? 0;

    // 水平：与图标中线对齐，再夹进视口
    const centered = anchor.left + anchor.width / 2 - width / 2;
    const left = Math.max(GAP, Math.min(centered, window.innerWidth - width - GAP));

    // 垂直：默认在图标下方；下方放不下就翻到上方
    const below = anchor.bottom + GAP;
    const fitsBelow = below + height <= window.innerHeight - GAP;
    const top = fitsBelow ? below : Math.max(GAP, anchor.top - height - GAP);

    setBox({ left, top, placement: fitsBelow ? 'bottom' : 'top' });
  };

  // 打开后气泡才挂载、尺寸才可测：此处按真实尺寸再定位一次，避免首帧错位
  createEffect(() => {
    if (!open()) return;
    place();
  });

  const show = (): void => {
    setOpen(true);
  };

  const hide = (): void => {
    setOpen(false);
  };

  const toggle = (): void => {
    if (open()) hide();
    else show();
  };

  onMount(() => {
    // 外层滚动会让气泡留在原地跑偏：捕获阶段监听滚动即收起
    const onScroll = (): void => hide();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') hide();
    };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('keydown', onKey);
    onCleanup(() => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('keydown', onKey);
    });
  });

  return (
    <>
      <button
        ref={trigger}
        type="button"
        class="help-tip"
        tabindex="0"
        aria-label={t('profile.agentConfig.helpAria', { label: props.label })}
        aria-expanded={open()}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => {
          event.preventDefault();
          toggle();
        }}
      >
        ?
      </button>
      <Show when={open()}>
        <Portal mount={document.body}>
          <div
            ref={bubble}
            class="tip-bubble show"
            role="tooltip"
            data-placement={box().placement}
            style={{ left: `${box().left}px`, top: `${box().top}px` }}
          >
            <b>{props.label}</b>
            <span>{props.text}</span>
            <Show when={props.code}>
              <code>{props.code}</code>
            </Show>
          </div>
        </Portal>
      </Show>
    </>
  );
}

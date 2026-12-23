import type { JSX } from 'solid-js';
import { createEffect, createSignal, createUniqueId, onCleanup, onMount, Show } from 'solid-js';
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
 * 字段说明图标：标签名后紧跟的 14px 圆钮，**悬停 / 聚焦 / 点击**都会弹出同一种说明气泡。
 *
 * 点击与悬停的冲突：真实事件顺序是 `mouseenter → focus → click`，所以 click 触发时气泡
 * 早已被 hover/focus 打开。因此 click **不做** `open` 的 toggle，而是维护独立的 `pinned`
 * 标记：未钉住 → 钉住并保持打开（触屏 tap、键盘 Enter/Space 同理，气泡不会在点下的瞬间消失）；
 * 已钉住 → 再点一次收起。钉住后 `mouseleave` 不再收起，由再次点击 / 失焦 / Esc / 滚动收起。
 *
 * 无障碍：气泡是 `role="tooltip"` 且带 `id`，触发器用 `aria-describedby` 指向它，
 * 使真正的说明文本能被读屏播出（按钮的可访问名称只有「关于 X」这类模板文案）。
 * 气泡只在打开时挂载，故 `aria-describedby` 也随之出现，避免指向不存在的 id。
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
  /** 是否被「点击」钉住：钉住后悬停移出不收起，只有再次点击 / 失焦 / Esc / 滚动才收。 */
  const [pinned, setPinned] = createSignal(false);
  const [box, setBox] = createSignal<BubbleBox>({ left: 0, top: 0, placement: 'bottom' });

  // 气泡的 id：写进 `role="tooltip"` 的 div，并由触发器的 aria-describedby 引用
  const tipId = createUniqueId();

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

  /** 悬停 / 聚焦打开（不钉住）。 */
  const show = (): void => {
    setOpen(true);
  };

  /** 收起并解除钉住。 */
  const hide = (): void => {
    setPinned(false);
    setOpen(false);
  };

  /** 鼠标移出：只有未被点击钉住时才收起。 */
  const onPointerLeave = (): void => {
    if (!pinned()) setOpen(false);
  };

  /**
   * 点击：**不**基于 `open` 做 toggle（click 时 open 通常已因 hover/focus 为 true，
   * toggle 会让气泡在点下的瞬间消失，触屏与键盘都踩）。改为按 `pinned` 切换：
   * 未钉住 → 钉住保持打开；已钉住 → 收起。
   */
  const onClick = (event: MouseEvent): void => {
    event.preventDefault();
    if (pinned()) {
      hide();
    } else {
      setPinned(true);
      show();
    }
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
        aria-describedby={open() ? tipId : undefined}
        onMouseEnter={show}
        onMouseLeave={onPointerLeave}
        onFocus={show}
        onBlur={hide}
        onClick={onClick}
      >
        ?
      </button>
      <Show when={open()}>
        <Portal mount={document.body}>
          <div
            ref={bubble}
            id={tipId}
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

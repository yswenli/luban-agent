import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js';

import { copyImageToClipboard } from '../lib/copyImage';
import { fileDownloadUrl, filePreviewName } from '../lib/filePreview';
import { formatBytes } from '../lib/format';
import { showToast } from '../stores/app';
import {
  closeImageViewer,
  imageViewer,
  setImageViewerIndex,
  type ImageViewerItem,
} from '../stores/imageViewer';

import { Icon } from './Icons';
import { clampPosition, PopMenu } from './PopMenu';
import { t } from '../i18n';

/** 缩放范围与「适应窗口」的留白系数。 */
const MIN_SCALE = 0.05;
const MAX_SCALE = 8;
const FIT_PADDING = 0.86;

/** 视图变换状态：缩放、平移、旋转、镜像。 */
interface ViewState {
  scale: number;
  x: number;
  y: number;
  rot: number;
  flipX: number;
  flipY: number;
}

const INITIAL_VIEW: ViewState = { scale: 1, x: 0, y: 0, rot: 0, flipX: 1, flipY: 1 };

/**
 * 全屏图片查看器：点击预览图弹出，支持缩放（滚轮以光标为锚点）、拖动、
 * 旋转 / 镜像翻转、适应窗口 / 原尺寸、多图上一张 / 下一张、复制图片与下载。
 *
 * 标题条显示文件名、序号与分辨率 / 体积 / 缩放信息；工具条是居中的悬浮胶囊。
 * 右键任意位置弹出操作菜单（与工具条同一套动作）。
 * 键盘：Esc 关闭（菜单打开时先关菜单）、+/- 缩放、0 复位、R 旋转、F 水平翻转、
 * Ctrl+C 复制图片、←/→ 翻图。触屏：单指拖动、双指捏合缩放。
 */
export function ImageViewer() {
  return (
    <Show when={imageViewer()}>
      {(target) => <ImageViewerBody items={target().items} index={target().index} />}
    </Show>
  );
}

function ImageViewerBody(props: { items: readonly ImageViewerItem[]; index: number }) {
  const [view, setView] = createSignal<ViewState>(INITIAL_VIEW);
  const [natural, setNatural] = createSignal<{ width: number; height: number } | null>(null);
  const [dragging, setDragging] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  /** 右键菜单坐标：null 表示未打开。 */
  const [menu, setMenu] = createSignal<{ x: number; y: number } | null>(null);
  /** 复制中：防止连点重复取图（大图 fetch + canvas 转码有明显耗时）。 */
  const [copying, setCopying] = createSignal(false);

  let stageEl: HTMLDivElement | undefined;
  let imgEl: HTMLImageElement | undefined;
  /** 换图后待「适应窗口」；加载完成时执行，失败图不动视图。 */
  let fitPending = true;

  const item = () => props.items[props.index] ?? null;
  const hasMany = () => props.items.length > 1;

  // ── 基础变换 ─────────────────────────────────────────────────────────

  /** 以窗口锚点缩放：保持锚点下的像素点不动。 */
  function zoomAt(clientX: number, clientY: number, factor: number): void {
    const stage = stageEl;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const current = view();
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale * factor));
    if (next === current.scale) return;
    const px = clientX - rect.left - rect.width / 2 - current.x;
    const py = clientY - rect.top - rect.height / 2 - current.y;
    const k = next / current.scale - 1;
    setView({ ...current, scale: next, x: current.x - px * k, y: current.y - py * k });
  }

  /** 缩放至舞台中心（按钮 / 快捷键用）。 */
  function zoomCenter(factor: number): void {
    const stage = stageEl;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, factor);
  }

  /** 适应窗口：按旋转后的包围盒取整幅可见的最紧缩放，居中。 */
  function fit(): void {
    const stage = stageEl;
    const size = natural();
    if (!stage || !size) return;
    // 尺寸非正（损坏的图或零尺寸 viewBox）时不做除法，避免 NaN/Infinity 写进变换
    if (!(size.width > 0) || !(size.height > 0)) return;
    const rect = stage.getBoundingClientRect();
    if (!(rect.width > 0) || !(rect.height > 0)) return;
    const current = view();
    const swapped = ((current.rot % 180) + 180) % 180 === 90;
    const width = swapped ? size.height : size.width;
    const height = swapped ? size.width : size.height;
    const raw = Math.min((rect.width * FIT_PADDING) / width, (rect.height * FIT_PADDING) / height);
    // 超出缩放范围的尺寸（超大或极小 viewBox）夹到边界，避免缩放后滚轮首次缩放跳变
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, raw));
    setView({ ...current, scale, x: 0, y: 0 });
  }

  /** 原尺寸（1:1）：平移归零，保留旋转与镜像。 */
  function actualSize(): void {
    setView({ ...view(), scale: 1, x: 0, y: 0 });
  }

  /** 复位：旋转/镜像归零并重新适应窗口。 */
  function reset(): void {
    setView(INITIAL_VIEW);
    if (natural()) fit();
  }

  function rotate(delta: 90 | -90): void {
    setView({ ...view(), rot: view().rot + delta });
  }

  function flip(axis: 'x' | 'y'): void {
    const current = view();
    if (axis === 'x') setView({ ...current, flipX: current.flipX * -1 });
    else setView({ ...current, flipY: current.flipY * -1 });
  }

  function step(delta: number): void {
    setImageViewerIndex(props.index + delta);
  }

  // ── 复制图片：写位图进剪贴板（非安全上下文降级为选区复制） ──────────

  async function copyImage(): Promise<void> {
    const current = item();
    if (!current || copying()) return;
    setCopying(true);
    try {
      const outcome = await copyImageToClipboard(current.url, { viewBox: current.viewBox });
      if (outcome === 'copied') showToast(t('imageViewer.copied'), 'success');
      else if (outcome === 'unsupported') showToast(t('imageViewer.copyUnsupported'), 'error');
      else showToast(t('imageViewer.copyFailed'), 'error');
    } finally {
      setCopying(false);
    }
  }

  // ── 右键菜单：整个查看器统一接管，避免标题条/工具条上弹出原生菜单 ──

  /** 菜单估算尺寸：与 `.image-viewer .menu` 的实际高度/最小宽度保持一致，用于边界收敛。 */
  const MENU_WIDTH = 214;
  const MENU_HEIGHT = 250;

  function openMenu(event: MouseEvent): void {
    // 在菜单自身上右键不重新定位
    if ((event.target as HTMLElement | null)?.closest('.menu')) return;
    event.preventDefault();
    const { x, y } = clampPosition(event.clientX, event.clientY, MENU_WIDTH, MENU_HEIGHT);
    setMenu({ x, y });
  }

  // ── 指针：拖动 + 双指捏合（只在舞台上，工具条/标题条不受影响） ──────

  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDistance = 0;
  let dragOrigin: { x: number; y: number; viewX: number; viewY: number } | null = null;

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    // 导航按钮等子控件自己消费点击，不进入拖动/捏合
    if ((event.target as HTMLElement | null)?.closest('button')) return;
    const stage = stageEl;
    if (!stage) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 1) {
      const current = view();
      dragOrigin = { x: event.clientX, y: event.clientY, viewX: current.x, viewY: current.y };
      setDragging(true);
    } else if (pointers.size === 2) {
      // 双指接管：拖动作废，进入捏合缩放
      dragOrigin = null;
      setDragging(false);
      const [a, b] = [...pointers.values()];
      pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  function onPointerMove(event: PointerEvent): void {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDistance > 0 && distance > 0) {
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, distance / pinchDistance);
      }
      pinchDistance = distance;
      return;
    }

    if (!dragOrigin) return;
    setView({
      ...view(),
      x: dragOrigin.viewX + (event.clientX - dragOrigin.x),
      y: dragOrigin.viewY + (event.clientY - dragOrigin.y),
    });
  }

  function onPointerUp(event: PointerEvent): void {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchDistance = 0;
    if (pointers.size === 0) {
      dragOrigin = null;
      setDragging(false);
    }
  }

  /** 双击切换：适应窗口 ↔ 原尺寸。 */
  function onDoubleClick(): void {
    const current = view();
    if (Math.abs(current.scale - 1) < 0.02 && current.x === 0 && current.y === 0) fit();
    else actualSize();
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    zoomAt(event.clientX, event.clientY, event.deltaY < 0 ? 1.12 : 1 / 1.12);
  }

  // ── 键盘：捕获阶段截获，Esc 只关查看器、不透传给下层弹窗 ────────────

  function onKeyDown(event: KeyboardEvent): void {
    // 输入框聚焦时不抢按键
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

    // 菜单打开时 Esc 只关菜单：否则会把整个查看器一起关掉
    if (event.key === 'Escape' && menu()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      setMenu(null);
      return;
    }

    if ((event.ctrlKey || event.metaKey) && (event.key === 'c' || event.key === 'C')) {
      if (item()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        void copyImage();
      }
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopImmediatePropagation();
        closeImageViewer();
        break;
      case 'ArrowLeft':
        if (hasMany()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          step(-1);
        }
        break;
      case 'ArrowRight':
        if (hasMany()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          step(1);
        }
        break;
      case '+':
      case '=':
        event.preventDefault();
        zoomCenter(1.25);
        break;
      case '-':
        event.preventDefault();
        zoomCenter(1 / 1.25);
        break;
      case '0':
        event.preventDefault();
        reset();
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        rotate(90);
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        flip('x');
        break;
    }
  }

  onMount(() => {
    // 捕获阶段 + 立即停止传播：下层 FilePreviewDialog 的 Esc 关闭不会被连带触发
    window.addEventListener('keydown', onKeyDown, true);
  });
  onCleanup(() => window.removeEventListener('keydown', onKeyDown, true));

  // ── 换图：重置视图，图片加载完成后适应窗口 ─────────────────────────

  createEffect(() => {
    const current = item();
    void current?.url;
    setView(INITIAL_VIEW);
    setNatural(null);
    setFailed(false);
    fitPending = true;
  });

  function onImageLoad(): void {
    const image = imgEl;
    if (!image) return;
    setFailed(false);

    // SVG 可能没有固有像素尺寸（只有 viewBox、width="100%" 或两者皆无），此时 naturalWidth 为 0：
    // 依次退回 viewBox 宽高、元素已布局的呈现尺寸，避免 fit 永不执行或按除零计算
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    if (!(width > 0) || !(height > 0)) {
      const box = item()?.viewBox;
      if (box && box.width > 0 && box.height > 0) {
        width = box.width;
        height = box.height;
      } else {
        const rect = image.getBoundingClientRect();
        width = Math.round(rect.width);
        height = Math.round(rect.height);
      }
    }
    if (!(width > 0) || !(height > 0)) return;

    setNatural({ width, height });
    if (fitPending) {
      fitPending = false;
      fit();
    }
  }

  // ── 信息栏：分辨率 · 体积 · 缩放比例 ────────────────────────────────

  const info = () => {
    const size = natural();
    const current = item();
    const missing = '—';
    const zoom = String(Math.round(view().scale * 100));
    const bytes = current?.bytes != null ? formatBytes(current.bytes) : missing;
    if (current?.vector) {
      // 矢量图没有像素分辨率：显示「矢量」与 viewBox 数值（缺 viewBox 时不带尺寸）
      const box = current.viewBox;
      return box
        ? t('imageViewer.infoVector', {
            width: String(box.width),
            height: String(box.height),
            size: bytes,
            zoom,
          })
        : t('imageViewer.infoVectorNoSize', { size: bytes, zoom });
    }
    return t('imageViewer.info', {
      width: size ? String(size.width) : missing,
      height: size ? String(size.height) : missing,
      size: bytes,
      zoom,
    });
  };

  const transformCss = () => {
    const current = view();
    return `translate(-50%, -50%) translate(${current.x}px, ${current.y}px) rotate(${current.rot}deg) scale(${current.scale * current.flipX}, ${current.scale * current.flipY})`;
  };

  return (
    <div class="image-viewer" onContextMenu={openMenu}>
      <div class="image-viewer-head">
        <Icon name="image" size={16} />
        <span class="image-viewer-title">{item()?.name ?? ''}</span>
        <Show when={hasMany()}>
          <span class="image-viewer-counter">
            {t('imageViewer.counter', { current: String(props.index + 1), total: String(props.items.length) })}
          </span>
        </Show>
        <div class="spacer" />
        <span class="image-viewer-info">{info()}</span>
        <button class="icon-btn" title={t('common.close')} aria-label={t('common.close')} onClick={closeImageViewer}>
          <Icon name="close" size={16} />
        </button>
      </div>

      <div
        class="image-viewer-stage"
        classList={{ 'is-dragging': dragging() }}
        ref={stageEl}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onDblClick={onDoubleClick}
      >
        <Show when={item()} fallback={<div class="image-viewer-state">{t('filePreview.notFound')}</div>}>
          {(current) => (
            <img
              ref={imgEl}
              class="image-viewer-img"
              classList={{ 'is-dragging': dragging(), 'is-hidden': failed() }}
              style={{ transform: transformCss() }}
              src={current().url}
              alt={current().name}
              draggable={false}
              onLoad={onImageLoad}
              onError={() => {
                setNatural(null);
                setFailed(true);
              }}
            />
          )}
        </Show>

        <Show when={failed()}>
          <div class="image-viewer-state">{t('imageViewer.unsupported')}</div>
        </Show>

        <Show when={hasMany()}>
          <button
            class="image-viewer-nav is-prev"
            title={t('imageViewer.prev')}
            aria-label={t('imageViewer.prev')}
            onClick={(event) => {
              event.stopPropagation();
              step(-1);
            }}
          >
            <Icon name="chevron-left" size={22} />
          </button>
          <button
            class="image-viewer-nav is-next"
            title={t('imageViewer.next')}
            aria-label={t('imageViewer.next')}
            onClick={(event) => {
              event.stopPropagation();
              step(1);
            }}
          >
            <Icon name="chevron-right" size={22} />
          </button>
        </Show>
      </div>

      <div class="image-viewer-toolbar">
        <div class="image-viewer-pill">
          <Show when={hasMany()}>
            <button class="icon-btn" title={t('imageViewer.prev')} onClick={() => step(-1)}>
              <Icon name="chevron-left" size={16} />
            </button>
            <button class="icon-btn" title={t('imageViewer.next')} onClick={() => step(1)}>
              <Icon name="chevron-right" size={16} />
            </button>
            <span class="image-viewer-sep" />
          </Show>

          <button class="icon-btn" title={t('imageViewer.zoomOut')} onClick={() => zoomCenter(1 / 1.25)}>
            <Icon name="zoom-out" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.zoomIn')} onClick={() => zoomCenter(1.25)}>
            <Icon name="zoom-in" size={16} />
          </button>
          <span class="image-viewer-sep" />
          <button class="icon-btn" title={t('imageViewer.rotateLeft')} onClick={() => rotate(-90)}>
            <Icon name="rotate-left" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.rotateRight')} onClick={() => rotate(90)}>
            <Icon name="rotate-right" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.flipHorizontal')} onClick={() => flip('x')}>
            <Icon name="flip-h" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.flipVertical')} onClick={() => flip('y')}>
            <Icon name="flip-v" size={16} />
          </button>
          <span class="image-viewer-sep" />
          <button class="icon-btn" title={t('imageViewer.fitWindow')} onClick={fit}>
            <Icon name="fit" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.actualSize')} onClick={actualSize}>
            <Icon name="actual-size" size={16} />
          </button>
          <button class="icon-btn" title={t('imageViewer.reset')} onClick={reset}>
            <Icon name="refresh" size={16} />
          </button>
          <span class="image-viewer-sep" />

          <button
            class="icon-btn"
            title={t('imageViewer.copyImage')}
            aria-label={t('imageViewer.copyImage')}
            disabled={copying() || !item()}
            onClick={() => void copyImage()}
          >
            <Icon name="copy" size={16} />
          </button>

          <Show when={item()?.local ? null : item()}>
            {(current) => (
              <a
                class="icon-btn"
                href={fileDownloadUrl({ path: current().path, workspaceId: current().workspaceId })}
                download={current().name || filePreviewName(current().path)}
                title={t('common.download')}
              >
                <Icon name="download" size={16} />
              </a>
            )}
          </Show>
        </div>
      </div>

      <Show when={menu()}>
        {(position) => (
          <PopMenu
            style={{ left: `${position().x}px`, top: `${position().y}px`, 'min-width': '214px' }}
            onClose={() => setMenu(null)}
          >
            <button
              class="menu-item"
              disabled={copying() || !item()}
              onClick={() => {
                setMenu(null);
                void copyImage();
              }}
            >
              <Icon name="copy" size={15} />
              {t('imageViewer.copyImage')}
              <span class="image-viewer-menu-hint">Ctrl C</span>
            </button>
            <Show when={item()?.local ? null : item()}>
              {(current) => (
                <a
                  class="menu-item"
                  href={fileDownloadUrl({ path: current().path, workspaceId: current().workspaceId })}
                  download={current().name || filePreviewName(current().path)}
                  onClick={() => setMenu(null)}
                >
                  <Icon name="download" size={15} />
                  {t('common.download')}
                </a>
              )}
            </Show>
            <div class="image-viewer-menu-sep" />
            <button
              class="menu-item"
              onClick={() => {
                setMenu(null);
                fit();
              }}
            >
              <Icon name="fit" size={15} />
              {t('imageViewer.fitWindow')}
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setMenu(null);
                actualSize();
              }}
            >
              <Icon name="actual-size" size={15} />
              {t('imageViewer.actualSize')}
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setMenu(null);
                rotate(90);
              }}
            >
              <Icon name="rotate-right" size={15} />
              {t('imageViewer.rotateRight')}
              <span class="image-viewer-menu-hint">R</span>
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setMenu(null);
                flip('x');
              }}
            >
              <Icon name="flip-h" size={15} />
              {t('imageViewer.flipHorizontal')}
              <span class="image-viewer-menu-hint">F</span>
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setMenu(null);
                reset();
              }}
            >
              <Icon name="refresh" size={15} />
              {t('imageViewer.reset')}
              <span class="image-viewer-menu-hint">0</span>
            </button>
          </PopMenu>
        )}
      </Show>
    </div>
  );
}

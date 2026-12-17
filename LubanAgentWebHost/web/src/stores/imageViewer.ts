import { createSignal } from 'solid-js';

/** 查看器里的一张图片：`url` 可直接交给 `<img>`，`bytes` 已知时用于体积展示。 */
export interface ImageViewerItem {
  /** 标题显示的文件名。 */
  name: string;
  /** 原始路径：下载地址组装用。 */
  path: string;
  /** 图片地址：预览 blob 或 `/file/read` 直链。 */
  url: string;
  workspaceId?: string;
  /** 文件字节数（已知时）；未知则信息区不显示体积。 */
  bytes?: number;
  /**
   * 本地对象地址（`blob:`，尚未落盘）：不提供下载。
   * 输入区待发送的图片走本地预览，`path` 不是工作区相对路径，拼不出下载地址。
   */
  local?: boolean;
  /** 矢量图（SVG）：信息栏按矢量展示，而非像素分辨率。 */
  vector?: boolean;
  /** SVG 根元素的 viewBox 宽高：缺少固有像素尺寸时作为适配窗口的基准。 */
  viewBox?: { width: number; height: number };
}

/** 打开的图集与当前张序号。 */
export interface ImageViewerTarget {
  items: ImageViewerItem[];
  index: number;
}

const [imageViewer, setImageViewer] = createSignal<ImageViewerTarget | null>(null);

export { imageViewer };

/** 在全屏查看器里打开一组图片，`index` 为起始张序号。 */
export function openImageViewer(items: ImageViewerItem[], index = 0): void {
  if (!items.length) return;
  const clamped = Math.min(Math.max(index, 0), items.length - 1);
  setImageViewer({ items, index: clamped });
}

export function closeImageViewer(): void {
  setImageViewer(null);
}

/** 切换张序号（上一张 / 下一张）；序号夹在范围内，不变时不重渲染。 */
export function setImageViewerIndex(index: number): void {
  const target = imageViewer();
  if (!target) return;
  const clamped = Math.min(Math.max(index, 0), target.items.length - 1);
  if (clamped === target.index) return;
  setImageViewer({ items: target.items, index: clamped });
}

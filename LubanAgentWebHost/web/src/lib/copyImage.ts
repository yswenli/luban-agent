/**
 * 把图片本身写入剪贴板（不是复制链接，也不是下载）。
 *
 * 优先走 `navigator.clipboard.write([new ClipboardItem(...)])`，效果等同于在网页上右键「复制图片」，
 * 之后可以直接 Ctrl+V 粘到聊天软件或文档里。
 *
 * 宿主常以 `http://<内网地址>` 访问，属于非安全上下文：`navigator.clipboard` / `ClipboardItem`
 * 在多数浏览器里直接是 `undefined`。此时退回「把 `<img>` 放进可编辑容器并全选 + `execCommand('copy')`」——
 * Chromium 会把选区里的图片位图写进剪贴板，通道与「选中网页图片再 Ctrl+C」相同。
 * 文本用的 textarea 兜底在这里没用：它只能写纯文本。
 */

/** 复制结果：已写入 / 当前环境写不了图片 / 取图或转码失败。 */
export type CopyImageOutcome = 'copied' | 'unsupported' | 'failed';

/** 取图失败、解码失败、canvas 转码失败都归一成 failed，由调用方给一句统一提示。 */
export async function copyImageToClipboard(
  url: string,
  options?: { viewBox?: { width: number; height: number } },
): Promise<CopyImageOutcome> {
  let blob: Blob;
  try {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) return 'failed';
    blob = await response.blob();
  } catch {
    return 'failed';
  }

  // ClipboardItem 只保证 image/png：JPEG / WebP / SVG 一律先转成 PNG 再写入
  let png: Blob;
  try {
    png = await toPngBlob(blob, options?.viewBox);
  } catch {
    return 'failed';
  }

  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      return 'copied';
    } catch {
      // 非安全上下文或权限被拒：继续走选区兜底
    }
  }

  return (await copyBySelection(url)) ? 'copied' : 'unsupported';
}

/**
 * 非 PNG 转 PNG。
 *
 * 统一走 `<img>` + canvas，不用 `createImageBitmap`：后者对 SVG 的支持依浏览器而异，
 * 而查看器里的 SVG 是按 blob 交给 `<img>` 渲染的，同一路径能保证 SVG 也能转。
 */
async function toPngBlob(blob: Blob, viewBox?: { width: number; height: number }): Promise<Blob> {
  if (blob.type === 'image/png') return blob;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = await loadImage(objectUrl);
    // SVG 可能没有固有像素尺寸（只声明 viewBox）：依次退回 viewBox、元素布局尺寸。
    // drawImage 显式给了目标宽高，解码器会按该尺寸栅格化，不依赖 SVG 自身的 width/height。
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    if (!(width > 0) || !(height > 0)) {
      width = viewBox?.width ?? 0;
      height = viewBox?.height ?? 0;
    }
    if (!(width > 0) || !(height > 0)) throw new Error('image has no intrinsic size');

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas 2d context unavailable');
    // 透明底图（WebP / SVG）转 PNG 时保留透明通道：canvas 初始就是透明底，不做填充
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const converted = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!converted) throw new Error('canvas.toBlob returned null');
    return converted;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image decode failed'));
    image.src = src;
  });
}

/**
 * 选区兜底：把图片放进离屏可编辑容器，全选后执行 `copy`。
 *
 * `execCommand('copy')` 在非安全上下文仍可用；选区含图片时 Chromium 会把位图一起放进剪贴板。
 * 容器固定在视口外，避免页面滚动；结束后清空选区，否则残留选区会让后续点击与快捷键异常。
 */
async function copyBySelection(url: string): Promise<boolean> {
  let image: HTMLImageElement;
  try {
    image = await loadImage(url);
  } catch {
    return false;
  }

  const holder = document.createElement('div');
  holder.contentEditable = 'true';
  holder.setAttribute('aria-hidden', 'true');
  holder.style.position = 'fixed';
  holder.style.top = '0';
  holder.style.left = '-9999px';
  holder.style.opacity = '0';

  const selection = window.getSelection();
  try {
    holder.appendChild(image);
    document.body.appendChild(holder);
    holder.focus({ preventScroll: true });

    const range = document.createRange();
    range.selectNode(image);
    selection?.removeAllRanges();
    selection?.addRange(range);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    selection?.removeAllRanges();
    holder.remove();
  }
}
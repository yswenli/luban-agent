/**
 * 写入剪贴板，返回是否成功。
 *
 * 宿主常以 `http://<内网地址>` 访问，属于非安全上下文，`navigator.clipboard` 在多数浏览器里直接是
 * `undefined`；因此必须有 `execCommand('copy')` 兜底，否则按钮点了毫无反应或直接抛异常。
 */
export async function writeClipboard(value: string): Promise<boolean> {
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 权限被拒或非安全上下文：继续走下方兜底
  }

  // 兜底：临时 textarea 全选后执行 copy 命令。元素固定到视口外，避免页面滚动与重排
  const area = document.createElement('textarea');
  try {
    area.value = value;
    area.setAttribute('readonly', '');
    area.setAttribute('aria-hidden', 'true');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    // 部分浏览器（Firefox、部分 WebView）不聚焦元素时 copy 命令直接返回 false
    area.focus({ preventScroll: true });
    area.select();
    area.setSelectionRange(0, value.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    // 还原焦点：否则复制按钮失去焦点，接着按 Esc / 空格等快捷键会落到 body 上
    previous?.focus?.({ preventScroll: true });
  }
}
/**
 * 写入剪贴板，返回是否成功。
 *
 * 宿主常以 `http://<内网地址>` 访问，属于非安全上下文，`navigator.clipboard` 在多数浏览器里直接是
 * `undefined`；因此必须有 `execCommand('copy')` 兜底，否则按钮点了毫无反应或直接抛异常。
 */
export async function writeClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 权限被拒或非安全上下文：继续走下方兜底
  }

  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}
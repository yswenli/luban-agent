import { ApiError } from './api';
import { t } from '../i18n';

/** 服务端文件名缺失时的兜底（与后端 SessionExportMarkdown 的回退文案一致）。 */
const FALLBACK_FILE_NAME = '会话导出.md';

/**
 * 从 Content-Disposition 解析下载文件名。
 *
 * 优先 RFC 5987 的 `filename*=UTF-8''...`（中文标题走它），次之普通 `filename=`；
 * 都解析不出返回 null，由调用方兜底。
 */
function fileNameFromDisposition(header: string | null): string | null {
  if (!header) return null;
  const extended = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (extended?.[1]) {
    try {
      return decodeURIComponent(extended[1].trim());
    } catch {
      /* 编码坏了就落到 filename= 分支 */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1]?.trim() || null;
}

/**
 * 导出会话：拉 Markdown 文件流并触发浏览器下载。
 *
 * 不用裸 `<a href>` 直跳：错误态（403/404）会把 JSON 错误壳当文件下下来；
 * 这里按 api.ts 的错误壳解析后抛 `ApiError`，由调用方 toast。
 */
export async function exportSession(sessionId: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`/session/export?sessionId=${encodeURIComponent(sessionId)}`, {
      method: 'GET',
      headers: { Accept: 'text/markdown' },
      // 访问令牌在 HttpOnly Cookie 里，必须带同源凭据
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(0, t('api.networkFailed'));
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    let code = response.status;
    let message = t('api.httpFailed', { status: response.status });
    if (text) {
      try {
        const envelope = JSON.parse(text) as { success?: boolean; code?: number; message?: string };
        if (envelope && envelope.success === false) {
          code = envelope.code || response.status;
          message = envelope.message || t('api.requestFailed');
        }
      } catch {
        /* 非 JSON：保留兜底文案 */
      }
    }
    throw new ApiError(code, message);
  }

  const blob = await response.blob();
  const fileName = fileNameFromDisposition(response.headers.get('Content-Disposition')) ?? FALLBACK_FILE_NAME;
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

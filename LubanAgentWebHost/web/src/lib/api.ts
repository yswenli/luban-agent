import { blockForAuth } from '../stores/session';
import { locale, t } from '../i18n';
import { createTimeoutSignal } from './requestTimeout';
import type { ApiEnvelope } from './types';

export class ApiError extends Error {
  constructor(
    public readonly code: number,
    message: string,
    /** 失败响应壳里的附加数据（如创建工作区的冲突类型）。 */
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RuntimeConfig {
  userId?: string;
  port?: number;
}

/** 读取 WebHost 启动时写入的 `runtime-config.js`；开发模式下缺失即视为空配置。 */
export function runtimeConfig(): RuntimeConfig {
  const value = (window as unknown as { __LUBAN__?: RuntimeConfig }).__LUBAN__;
  return value ?? {};
}

/**
 * 请求头。
 *
 * 访问令牌不落前端：宿主把地址栏 `?t=` 换成 HttpOnly Cookie，浏览器之后的同源请求自动携带，
 * JS 读不到也无需读。`Authorization` 只给 CLI / Codex / 插件用。
 *
 * `X-Luban-Locale` 让服务端按界面语言渲染提示：账号语言在库里的、本次请求可能还没读，
 * 前端知道当前语言就直接带上，服务端不必为一句提示多查一次用户表。
 */
function authHeaders(): Record<string, string> {
  const current = locale();
  return current ? { Accept: 'application/json', 'X-Luban-Locale': current } : { Accept: 'application/json' };
}

function buildQuery(params?: Record<string, string | number | boolean | null | undefined>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

/**
 * 401 说明浏览器侧的令牌已失效，前端无法自愈，统一置位整页提示。
 *
 * 登录 / 注册这类公开接口必须关掉该行为（`blockOnAuth: false`）：密码输错也是 401，
 * 但此时应留在登录页显示错误，而不是被整页「令牌已过期」挡住。
 */
function fail(status: number, code: number, message: string, blockOnAuth = true, data?: unknown): ApiError {
  const error = new ApiError(code, message, data);
  if (blockOnAuth && (code === 401 || status === 401)) blockForAuth(message);
  return error;
}

async function parseEnvelope<T>(response: Response, blockOnAuth = true): Promise<T> {
  const text = await response.text();
  if (!text) {
    if (response.ok) return undefined as T;
    throw fail(response.status, response.status, t('api.httpFailed', { status: response.status }), blockOnAuth);
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = JSON.parse(text) as ApiEnvelope<T>;
  } catch {
    throw fail(response.status, response.status, text.slice(0, 200), blockOnAuth);
  }

  if (!envelope.success) {
    throw fail(
      response.status,
      envelope.code || response.status,
      envelope.message || t('api.requestFailed'),
      blockOnAuth,
      envelope.data,
    );
  }

  return envelope.data as T;
}

const DEFAULT_GET_TIMEOUT_MS = 20_000;
const DEFAULT_POST_TIMEOUT_MS = 30_000;

export interface RequestOptions {
  /** 收到 401 是否触发整页「会话已过期」；仅登录 / 注册 / 状态查询等公开接口传 false。 */
  blockOnAuth?: boolean;
  /** 请求超时毫秒数；传 0 表示不启用超时，供长时间运行的导入、生成、Git 等接口使用。 */
  timeoutMs?: number;
}

/**
 * 发请求。
 *
 * fetch 在服务不可达时抛 TypeError('Failed to fetch')，直接把 message 展示给用户
 * 会变成英文技术错误；这里统一换成可读文案。主动取消（AbortError）保持原样抛出，
 * 避免打断 SSE 停止流程。内部超时也归一为网络失败，让页面可以停止 loading 并提示重试。
 */
async function send(url: string, init: RequestInit, timeoutMs?: number): Promise<Response> {
  const timeout = createTimeoutSignal(init.signal ?? undefined, timeoutMs);
  try {
    return await fetch(url, { ...init, signal: timeout.signal });
  } catch (error) {
    if (timeout.timedOut) throw new ApiError(0, t('api.networkFailed'));
    if ((error as { name?: string })?.name === 'AbortError') throw error;
    throw new ApiError(0, t('api.networkFailed'));
  } finally {
    timeout.clear();
  }
}

export async function get<T>(
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>,
  options?: RequestOptions,
): Promise<T> {
  const response = await send(
    `${path}${buildQuery(params)}`,
    {
      method: 'GET',
      headers: authHeaders(),
      // 访问令牌放在 HttpOnly Cookie 里，必须带上同源凭据
      credentials: 'same-origin',
    },
    options?.timeoutMs ?? DEFAULT_GET_TIMEOUT_MS,
  );
  return parseEnvelope<T>(response, options?.blockOnAuth ?? true);
}

export async function post<T>(path: string, body: unknown = {}, options?: RequestOptions): Promise<T> {
  const response = await send(
    path,
    {
      method: 'POST',
      headers: {
        ...authHeaders(),
        // SAEA.MVC 只在 Content-Type 精确含这个子串时才绑定 JSON 到动作参数
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({ payload: JSON.stringify(body) }),
      credentials: 'same-origin',
    },
    options?.timeoutMs ?? DEFAULT_POST_TIMEOUT_MS,
  );
  return parseEnvelope<T>(response, options?.blockOnAuth ?? true);
}

/** SSE 需要直接拿到 Response 与自定义请求头，故单独暴露请求构造。 */
export function sseRequest(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  return send(path, {
    method: 'POST',
    headers: {
      ...authHeaders(),
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({ payload: JSON.stringify(body) }),
    signal,
    credentials: 'same-origin',
  });
}

/** 把 HTTP 失败响应解析成可读错误（SSE 请求失败时用）。 */
export async function toApiError(response: Response): Promise<ApiError> {
  const text = await response.text().catch(() => '');
  if (text) {
    try {
      const envelope = JSON.parse(text) as ApiEnvelope<unknown>;
      if (envelope && envelope.success === false) {
        return fail(response.status, envelope.code || response.status, envelope.message || t('api.requestFailed'));
      }
    } catch {
      /* 非 JSON：走兜底 */
    }
  }
  return fail(response.status, response.status, t('api.httpFailed', { status: response.status }));
}
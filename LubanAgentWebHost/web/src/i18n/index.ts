import { createSignal } from 'solid-js';

import type { MessageKey } from './keys.generated';

/**
 * 界面语言运行时。
 *
 * 词表唯一真源在后端（`LubanAgentWebHost/I18n/locales/*.json`），前端不再打包任何语言文件：
 * 启动时向 `/i18n/locales` 取语言清单与词表版本，再按需下载 `/i18n/locale?lang=xx`，
 * 存进 localStorage（按版本分键）后由 `t()` 同步渲染。切换语言时按需拉取，拉完再切。
 *
 * 语言清单同样来自后端，前端不维护第二份：菜单的顺序、自称、图案标识都读接口。
 */
export type { MessageKey };

/** 语言菜单项（后端 `SupportedLanguages.cs` 的直传）。 */
export interface LocaleInfo {
  code: string;
  label: string;
  flag: string;
}

/** 本地缓存的界面语言键。首次渲染与匿名选择只认它，账号语言在登录后覆盖。 */
export const LOCALE_STORAGE_KEY = 'luban.web.locale';

/** 词表缓存：`luban.i18n.<版本>.<语言>`，版本变化即整体失效。 */
const CACHE_PREFIX = 'luban.i18n.';

/** 兜底链：当前语言 → 英文 → 默认语言 → 键名。 */
const FALLBACK_CODE = 'en';

/** 所有已下载的词表（按语言代码）。 */
const dictionaries: Record<string, Record<string, string>> = {};

/** 语言清单（启动时由 `/i18n/locales` 填充）。 */
const [locales, setLocales] = createSignal<LocaleInfo[]>([]);

/** 后端声明的默认语言（清单到达前为空串）。 */
let defaultLocale = '';

/** 词表版本，用作缓存键与失效依据。 */
let catalogVersion = '';

const [locale, setLocaleSignal] = createSignal<string>('');

/** 当前界面语言（响应式）。 */
export { locale, locales };

/** 浏览器 Intl 使用的语言标签；与界面语言一致。 */
export function localeTag(): string {
  return locale();
}

/** 语言代码归一化：大小写不敏感，`zh-hant` / `zh-HK` 归到 `zh-TW`，其余按主语言匹配。 */
export function normalizeLocale(value: string | null | undefined): string | null {
  const raw = (value ?? '').trim().replace(/_/g, '-');
  if (!raw) return null;

  const codes = locales().map((item) => item.code);
  const exact = codes.find((code) => code.toLowerCase() === raw.toLowerCase());
  if (exact) return exact;

  if (/^zh/i.test(raw)) {
    const traditional = /hant|tw|hk|mo/i.test(raw);
    return codes.find((code) => code === (traditional ? 'zh-TW' : 'zh-CN')) ?? null;
  }

  const primary = raw.split('-')[0].toLowerCase();
  return codes.find((code) => code.toLowerCase() === primary) ?? null;
}

/** 语言菜单项；未知代码回落到代码本身，避免菜单出现空白。 */
export function localeMeta(code: string): LocaleInfo {
  return locales().find((item) => item.code === code) ?? { code, label: code, flag: code };
}

/** 浏览器首选语言里第一个受支持的；一个都命中不了返回 null。 */
function matchBrowserLocale(): string | null {
  if (typeof navigator === 'undefined') return null;
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const item of list) {
    const hit = normalizeLocale(item);
    if (hit) return hit;
  }
  return null;
}

function readCachedLocale(): string | null {
  try {
    return normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeCachedLocale(value: string): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, value);
  } catch {
    // 隐私模式下写不进去：本次会话仍按内存里的语言渲染
  }
}

function cacheKey(code: string): string {
  return `${CACHE_PREFIX}${catalogVersion}.${code}`;
}

function readCachedDictionary(code: string): Record<string, string> | null {
  try {
    const raw = window.localStorage.getItem(cacheKey(code));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedDictionary(code: string, messages: Record<string, string>): void {
  try {
    window.localStorage.setItem(cacheKey(code), JSON.stringify(messages));
  } catch {
    // 配额不足（一份词表约 100KB）：只影响下次启动的下载量，不影响本次渲染
  }
}

/** 清掉旧版本留下的词表，避免升级几次就把 localStorage 撑满。 */
function dropStaleDictionaries(): void {
  try {
    const store = window.localStorage;
    const stale: string[] = [];
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index);
      if (key?.startsWith(CACHE_PREFIX) && !key.startsWith(cacheKey(''))) stale.push(key);
    }
    for (const key of stale) store.removeItem(key);
  } catch {
    // 读不到就留着，不影响功能
  }
}

function syncDocumentLang(value: string): void {
  if (value && typeof document !== 'undefined') {
    document.documentElement.lang = value;
  }
}

interface CatalogResponse {
  defaultLocale: string;
  version: string;
  locales: LocaleInfo[];
}

interface LocaleResponse {
  locale: string;
  version: string;
  messages: Record<string, string>;
}

/** 取响应壳里的 `data`；失败时抛错，由启动流程决定怎么退化。 */
async function fetchData<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
  });

  const text = await response.text();
  if (!text) throw new Error(`${path}: HTTP ${response.status}`);

  const envelope = JSON.parse(text) as { success?: boolean; message?: string; data?: T };
  if (!envelope.success || envelope.data === undefined) {
    throw new Error(envelope.message || `${path}: HTTP ${response.status}`);
  }
  return envelope.data;
}

/** 下载（或读缓存）一种语言的词表。 */
async function ensureDictionary(code: string): Promise<void> {
  if (dictionaries[code]) return;

  const cached = readCachedDictionary(code);
  if (cached) {
    dictionaries[code] = cached;
    return;
  }

  const payload = await fetchData<LocaleResponse>(`/i18n/locale?lang=${encodeURIComponent(code)}`);
  const key = payload.locale || code;
  dictionaries[key] = payload.messages ?? {};
  writeCachedDictionary(key, dictionaries[key]);
}

/** 把 `{name}` 占位符替换为参数值。 */
function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  let result = text;
  for (const [name, value] of Object.entries(params)) {
    result = result.split(`{${name}}`).join(String(value));
  }
  return result;
}

/**
 * 启动装载：语言清单 + 当前语言词表。
 *
 * 必须在首次 `render` 之前 `await`，否则首帧只能渲染出键名。
 * 词表接口不可达时保持空词表（界面显示键名），不阻塞应用启动。
 */
export async function initI18n(): Promise<void> {
  const catalog = await fetchData<CatalogResponse>('/i18n/locales');
  if (!catalog?.locales?.length) throw new Error('i18n catalog is empty');

  catalogVersion = catalog.version || '0';
  defaultLocale = catalog.defaultLocale || catalog.locales[0].code;
  setLocales(catalog.locales);

  const initial = readCachedLocale() ?? matchBrowserLocale() ?? defaultLocale;
  const needed = [...new Set([initial, FALLBACK_CODE, defaultLocale])];
  await Promise.all(needed.map((code) => ensureDictionary(code)));

  setLocaleSignal(initial);
  writeCachedLocale(initial);
  syncDocumentLang(initial);
  dropStaleDictionaries();
}

/**
 * 取文案。
 *
 * 缺失时按「当前语言 → 英文 → 默认语言 → 键名」回退，避免个别漏译直接显示空白。
 * 后端提示（`err.*`）与界面文案走同一张表，前端不再为错误码单独维护映射。
 */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const code = locale();
  const text =
    dictionaries[code]?.[key] ?? dictionaries[FALLBACK_CODE]?.[key] ?? dictionaries[defaultLocale]?.[key] ?? key;
  return interpolate(text, params);
}

/**
 * 切换到指定语言：先确保词表在手，再切界面（避免先切成空词表再回填造成的闪字）。
 *
 * 账号持久化由调用方按登录态决定，避免 i18n 模块反向依赖 auth store。
 */
export async function applyLocale(next: string): Promise<void> {
  const target = normalizeLocale(next) ?? defaultLocale;
  if (!target) return;

  try {
    await ensureDictionary(target);
  } catch {
    // 拉不到就按兜底链渲染：界面留在原语言也好过卡住不动
    setLocaleSignal(target);
    return;
  }

  setLocaleSignal(target);
  writeCachedLocale(target);
  syncDocumentLang(target);
}

/**
 * 用账号里的语言覆盖本地：账号未设置（老用户）时保留浏览器检测结果，不写回账号。
 */
export async function applyAccountLocale(language: string | null | undefined): Promise<void> {
  const next = normalizeLocale(language);
  if (next && next !== locale()) await applyLocale(next);
}

/**
 * 首屏防闪：在登录状态返回前，用缓存的语言先渲染。
 *
 * 账号语言在 `/auth/status` 返回后由 `applyAccountLocale` 覆盖。
 */
export function preferredLocale(): string {
  return locale();
}

import { createSignal } from 'solid-js';

/**
 * 个人中心左侧两列（导航 / 用户列表）的宽度与拖拽状态。
 *
 * 沿用 lib/sidebar.ts 的做法：
 * - 都是模块级信号：切换页签、离开再进入个人中心都不回到默认宽度；
 * - 单独记录用户意图宽度 preferred*，容器变窄时只夹显示值，放宽后恢复；
 * - 拖拽期间只改信号，松手或键盘操作后才落 localStorage。
 */

const NAV_STORAGE_KEY = 'luban.web.profileNavWidth';
const USERS_STORAGE_KEY = 'luban.web.profileUsersWidth';

export const PROFILE_NAV_MIN_WIDTH = 160;
export const PROFILE_NAV_MAX_WIDTH = 320;
export const PROFILE_NAV_DEFAULT_WIDTH = 208;

export const PROFILE_USERS_MIN_WIDTH = 200;
export const PROFILE_USERS_MAX_WIDTH = 380;
export const PROFILE_USERS_DEFAULT_WIDTH = 272;

/** 第三栏内容区最小宽度：再窄表格与表单会被压坏。 */
export const PROFILE_CONTENT_MIN_WIDTH = 360;

/** 接缝宽度，与 styles.css 的 .side-resizer 一致。 */
const RESIZER_WIDTH = 5;

/** 分栏容器宽度：由个人中心页面用 ResizeObserver 回填；0 表示尚未测量，按视口兜底。 */
const [containerWidth, setContainerWidth] = createSignal(0);

/** 回填个人中心分栏容器宽度（窗口缩放、应用侧栏收起都会改变它）。 */
export function setProfileLayoutWidth(width: number): void {
  const next = Number.isFinite(width) ? Math.max(0, Math.round(width)) : 0;
  if (next !== containerWidth()) setContainerWidth(next);
}

function hostWidth(): number {
  const measured = containerWidth();
  return measured > 0 ? measured : window.innerWidth;
}

function readStoredWidth(key: string, fallback: number, min: number, max: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
  } catch {
    /* 隐私模式读不到 localStorage：退回默认值 */
    return fallback;
  }
}

function writeStoredWidth(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

let preferredNavWidth = readStoredWidth(
  NAV_STORAGE_KEY,
  PROFILE_NAV_DEFAULT_WIDTH,
  PROFILE_NAV_MIN_WIDTH,
  PROFILE_NAV_MAX_WIDTH,
);
let preferredUsersWidth = readStoredWidth(
  USERS_STORAGE_KEY,
  PROFILE_USERS_DEFAULT_WIDTH,
  PROFILE_USERS_MIN_WIDTH,
  PROFILE_USERS_MAX_WIDTH,
);

const [navWidth, setNavWidthSignal] = createSignal(preferredNavWidth);
const [usersWidth, setUsersWidthSignal] = createSignal(preferredUsersWidth);
const [navDragging, setNavDragging] = createSignal(false);
const [usersDragging, setUsersDragging] = createSignal(false);

/** 当前显示的导航栏宽度。 */
export function profileNavWidth(): number {
  return navWidth();
}

/** 当前显示的用户列表宽度（用户列隐藏时保留上一次显示值）。 */
export function profileUsersWidth(): number {
  return usersWidth();
}

/** 导航栏接缝是否正在拖动。 */
export function profileNavDragging(): boolean {
  return navDragging();
}

export function setProfileNavDragging(value: boolean): void {
  setNavDragging(value);
}

/** 用户列表接缝是否正在拖动。 */
export function profileUsersDragging(): boolean {
  return usersDragging();
}

export function setProfileUsersDragging(value: boolean): void {
  setUsersDragging(value);
}

function navMaxWidth(usersVisible: boolean): number {
  const total = hostWidth();
  const users = usersVisible ? usersWidth() : 0;
  const separators = usersVisible ? RESIZER_WIDTH * 2 : RESIZER_WIDTH;
  return Math.max(
    PROFILE_NAV_MIN_WIDTH,
    Math.min(PROFILE_NAV_MAX_WIDTH, total - users - separators - PROFILE_CONTENT_MIN_WIDTH),
  );
}

function usersMaxWidth(navWidthNow: number): number {
  const total = hostWidth();
  return Math.max(
    PROFILE_USERS_MIN_WIDTH,
    Math.min(PROFILE_USERS_MAX_WIDTH, total - navWidthNow - RESIZER_WIDTH * 2 - PROFILE_CONTENT_MIN_WIDTH),
  );
}

function clampNav(value: number, usersVisible: boolean): number {
  return Math.min(navMaxWidth(usersVisible), Math.max(PROFILE_NAV_MIN_WIDTH, Math.round(value)));
}

function clampUsers(value: number, navWidthNow: number): number {
  return Math.min(usersMaxWidth(navWidthNow), Math.max(PROFILE_USERS_MIN_WIDTH, Math.round(value)));
}

/** 导航栏可拖到的最大宽度（供 aria-valuemax）。 */
export function maxProfileNavWidth(usersVisible: boolean): number {
  return navMaxWidth(usersVisible);
}

/** 用户列表可拖到的最大宽度（供 aria-valuemax）。 */
export function maxProfileUsersWidth(): number {
  return usersMaxWidth(navWidth());
}

/** 按当前容器宽度与用户列显隐，把显示宽度夹回允许区间。 */
export function syncProfileLayout(usersVisible: boolean): void {
  const nav = clampNav(preferredNavWidth, usersVisible);
  if (nav !== navWidth()) setNavWidthSignal(nav);
  if (!usersVisible) return;
  const users = clampUsers(preferredUsersWidth, nav);
  if (users !== usersWidth()) setUsersWidthSignal(users);
}

export function setProfileNavWidth(value: number, usersVisible: boolean): void {
  if (!Number.isFinite(value)) return;
  preferredNavWidth = Math.max(PROFILE_NAV_MIN_WIDTH, Math.round(value));
  const next = clampNav(preferredNavWidth, usersVisible);
  if (next !== navWidth()) setNavWidthSignal(next);
}

export function setProfileUsersWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredUsersWidth = Math.max(PROFILE_USERS_MIN_WIDTH, Math.round(value));
  const next = clampUsers(preferredUsersWidth, navWidth());
  if (next !== usersWidth()) setUsersWidthSignal(next);
}

export function persistProfileNavWidth(): void {
  writeStoredWidth(NAV_STORAGE_KEY, navWidth());
}

export function persistProfileUsersWidth(): void {
  writeStoredWidth(USERS_STORAGE_KEY, usersWidth());
}

/** 双击或按 Home：导航栏宽度回到默认值。 */
export function resetProfileNavWidth(usersVisible: boolean): void {
  preferredNavWidth = PROFILE_NAV_DEFAULT_WIDTH;
  setNavWidthSignal(clampNav(PROFILE_NAV_DEFAULT_WIDTH, usersVisible));
  persistProfileNavWidth();
}

/** 双击或按 Home：用户列表宽度回到默认值。 */
export function resetProfileUsersWidth(): void {
  preferredUsersWidth = PROFILE_USERS_DEFAULT_WIDTH;
  setUsersWidthSignal(clampUsers(PROFILE_USERS_DEFAULT_WIDTH, navWidth()));
  persistProfileUsersWidth();
}

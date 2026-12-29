import { createSignal } from 'solid-js';

import type { ResizeTarget } from '../components/SideResizer';
import { sidebarCollapsed, sideWidth } from './sidebar';

/**
 * 定时任务页面中间「任务列表」栏的宽度与收起态。
 *
 * 与智能体页（`lib/agentPanel.ts`）和项目侧栏（`lib/sidebar.ts`）同形但互不共享：
 * 三个栏位的展开偏好不应互相覆盖，所以状态、localStorage 键都独立。
 * 信号放在模块级：进出页面会卸载组件，状态留在模块里才不会回到默认值。
 *
 * 三栏布局（项目栏 | 任务栏 | 详情）下，上限还要给详情留出可读宽度，
 * 见 {@link maxSchedulePanelWidth}。
 */

const WIDTH_STORAGE_KEY = 'luban.web.schedulePanelWidth';
const COLLAPSED_STORAGE_KEY = 'luban.web.schedulePanelCollapsed';

/** 宽度区间：再窄放不下任务名与触发摘要；上限见 {@link maxSchedulePanelWidth}。 */
export const SCHEDULE_PANEL_MIN_WIDTH = 240;
export const SCHEDULE_PANEL_DEFAULT_WIDTH = 300;

/** 任务栏最宽占视口的 45%，再宽会把右栏压得不可读。 */
export const SCHEDULE_PANEL_MAX_RATIO = 0.45;

/** 项目栏收起态宽度：与 `styles.css` 的 `.home-side.collapsed` 一致。 */
export const SCHEDULE_PANEL_COLLAPSED_SIDE_WIDTH = 56;

/** 右侧详情至少保留的宽度：再窄详情卡与时间线都没法读。 */
export const SCHEDULE_PANEL_DETAIL_MIN_WIDTH = 560;

/** 视口宽度信号：窗口缩放时同步，驱动最大宽度与 aria 重算。 */
const [viewportWidth, setViewportWidth] = createSignal(window.innerWidth);

/** 当前视口下任务栏可拖到的最大宽度（不低于最小宽度，且给详情留足空间）。 */
export function maxSchedulePanelWidth(): number {
  // 无条件读一次信号：窗口 / 项目栏变化后 aria-valuemax 才会重算
  const viewport = viewportWidth();
  const project = sidebarCollapsed() ? SCHEDULE_PANEL_COLLAPSED_SIDE_WIDTH : sideWidth();
  // 两条 5px 拖拽接缝也占宽度
  const fitDetail = viewport - project - SCHEDULE_PANEL_DETAIL_MIN_WIDTH - 10;
  const ratio = Math.round(viewport * SCHEDULE_PANEL_MAX_RATIO);
  return Math.max(SCHEDULE_PANEL_MIN_WIDTH, Math.min(ratio, fitDetail));
}

export function clampSchedulePanelWidth(value: number): number {
  if (!Number.isFinite(value)) return SCHEDULE_PANEL_DEFAULT_WIDTH;
  return Math.min(maxSchedulePanelWidth(), Math.max(SCHEDULE_PANEL_MIN_WIDTH, Math.round(value)));
}

function readStoredWidth(): number {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    return raw === null ? SCHEDULE_PANEL_DEFAULT_WIDTH : clampSchedulePanelWidth(Number(raw));
  } catch {
    /* 隐私模式读不到 localStorage：退回默认值即可 */
    return SCHEDULE_PANEL_DEFAULT_WIDTH;
  }
}

function readStoredCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/** 用户拖到的宽度：窗口变窄只压缩显示值，放宽后恢复到这一档。 */
let preferredWidth = readStoredWidth();

const [schedulePanelWidth, setSchedulePanelWidthSignal] = createSignal(clampSchedulePanelWidth(preferredWidth));
const [schedulePanelDragging, setSchedulePanelDraggingSignal] = createSignal(false);
const [schedulePanelCollapsed, setSchedulePanelCollapsedSignal] = createSignal(readStoredCollapsed());

function syncWidthToViewport(): void {
  setViewportWidth(window.innerWidth);
  // 拖拽中不改写信号：pointermove 按「起始宽度 + 位移」重算，这里夹一次会让下一次移动跳变
  if (schedulePanelDragging()) return;
  const clamped = clampSchedulePanelWidth(preferredWidth);
  if (clamped !== schedulePanelWidth()) setSchedulePanelWidthSignal(clamped);
}

/**
 * 项目栏宽度 / 收起态变化后重算可用上限。
 *
 * 只夹显示值、保留 `preferredWidth`：项目栏重新变窄时，任务栏恢复到用户拖过的那一档。
 * 在页面里放进 effect 调用，读到项目栏信号后即可自动跟随。
 */
export function syncSchedulePanelWidth(): void {
  if (schedulePanelDragging()) return;
  const clamped = clampSchedulePanelWidth(preferredWidth);
  if (clamped !== schedulePanelWidth()) setSchedulePanelWidthSignal(clamped);
}

window.addEventListener('resize', syncWidthToViewport);
// Vite HMR 重新执行本模块时摘掉旧监听，否则同一 resize 会叠加多个回调
import.meta.hot?.dispose(() => window.removeEventListener('resize', syncWidthToViewport));

export { schedulePanelCollapsed, schedulePanelDragging, schedulePanelWidth };

/** 拖动 / 键盘调整只改信号，松手才落盘（见 SideResizer），避免每帧写 localStorage。 */
export function setSchedulePanelWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredWidth = Math.max(SCHEDULE_PANEL_MIN_WIDTH, Math.round(value));
  setSchedulePanelWidthSignal(clampSchedulePanelWidth(preferredWidth));
}

export function setSchedulePanelDragging(value: boolean): void {
  setSchedulePanelDraggingSignal(value);
}

export function persistSchedulePanelWidth(): void {
  try {
    window.localStorage.setItem(WIDTH_STORAGE_KEY, String(schedulePanelWidth()));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

/** 双击或按 Home：宽度回到默认值。 */
export function resetSchedulePanelWidth(): void {
  preferredWidth = SCHEDULE_PANEL_DEFAULT_WIDTH;
  setSchedulePanelWidthSignal(clampSchedulePanelWidth(preferredWidth));
  persistSchedulePanelWidth();
}

/** 设置收起态并落盘，供窄屏切换与「记住偏好」共用。 */
export function setSchedulePanelCollapsed(value: boolean): void {
  setSchedulePanelCollapsedSignal(value);
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* 只影响刷新后恢复 */
  }
}

export function toggleSchedulePanelCollapsed(): void {
  setSchedulePanelCollapsed(!schedulePanelCollapsed());
}

/** 交给 `SideResizer` 的拖拽目标；字段与项目侧栏的 `ResizeTarget` 一致。 */
export const schedulePanelTarget: ResizeTarget = {
  width: schedulePanelWidth,
  setWidth: setSchedulePanelWidth,
  minWidth: SCHEDULE_PANEL_MIN_WIDTH,
  maxWidth: maxSchedulePanelWidth,
  dragging: schedulePanelDragging,
  setDragging: setSchedulePanelDragging,
  persist: persistSchedulePanelWidth,
  reset: resetSchedulePanelWidth,
};

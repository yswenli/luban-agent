import { createSignal } from 'solid-js';

import type { ResizeTarget } from '../components/SideResizer';
import { sidebarCollapsed, sideWidth } from './sidebar';

/**
 * Agent 页面中间「Agent 列表」栏的宽度与收起态。
 *
 * 与项目侧栏（`lib/sidebar.ts`）同形但互不共享：两个页面的展开偏好不应互相覆盖，
 * 所以状态、localStorage 键都独立。信号放在模块级：进出页面会卸载组件，
 * 状态留在模块里才不会回到默认值。
 *
 * 三栏布局（项目栏 | Agent 栏 | 详情）下，上限还要给详情留出可读宽度，
 * 见 {@link maxAgentPanelWidth}。
 */

const WIDTH_STORAGE_KEY = 'luban.web.agentPanelWidth';
const COLLAPSED_STORAGE_KEY = 'luban.web.agentPanelCollapsed';

/** 宽度区间：再窄放不下 Agent 名与分组；上限见 {@link maxAgentPanelWidth}。 */
export const AGENT_PANEL_MIN_WIDTH = 240;
export const AGENT_PANEL_DEFAULT_WIDTH = 300;

/** 侧栏最宽占视口的 45%，再宽会把右栏压得不可读。 */
export const AGENT_PANEL_MAX_RATIO = 0.45;

/** 项目栏收起态宽度：与 `styles.css` 的 `.home-side.collapsed` 一致。 */
const COLLAPSED_SIDE_WIDTH = 56;

/** 右侧详情至少保留的宽度：再窄统计卡与定义都没法读。 */
const DETAIL_MIN_WIDTH = 560;

/** 视口宽度信号：窗口缩放时同步，驱动最大宽度与 aria 重算。 */
const [viewportWidth, setViewportWidth] = createSignal(window.innerWidth);

/** 当前视口下 Agent 栏可拖到的最大宽度（不低于最小宽度，且给详情留足空间）。 */
export function maxAgentPanelWidth(): number {
  // 无条件读一次信号：窗口 / 项目栏变化后 aria-valuemax 才会重算
  const viewport = viewportWidth();
  const project = sidebarCollapsed() ? COLLAPSED_SIDE_WIDTH : sideWidth();
  // 两条 5px 拖拽接缝也占宽度
  const fitDetail = viewport - project - DETAIL_MIN_WIDTH - 10;
  const ratio = Math.round(viewport * AGENT_PANEL_MAX_RATIO);
  return Math.max(AGENT_PANEL_MIN_WIDTH, Math.min(ratio, fitDetail));
}

export function clampAgentPanelWidth(value: number): number {
  if (!Number.isFinite(value)) return AGENT_PANEL_DEFAULT_WIDTH;
  return Math.min(maxAgentPanelWidth(), Math.max(AGENT_PANEL_MIN_WIDTH, Math.round(value)));
}

function readStoredWidth(): number {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    return raw === null ? AGENT_PANEL_DEFAULT_WIDTH : clampAgentPanelWidth(Number(raw));
  } catch {
    /* 隐私模式读不到 localStorage：退回默认值即可 */
    return AGENT_PANEL_DEFAULT_WIDTH;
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

const [agentPanelWidth, setAgentPanelWidthSignal] = createSignal(clampAgentPanelWidth(preferredWidth));
const [agentPanelDragging, setAgentPanelDraggingSignal] = createSignal(false);
const [agentPanelCollapsed, setAgentPanelCollapsedSignal] = createSignal(readStoredCollapsed());

function syncWidthToViewport(): void {
  setViewportWidth(window.innerWidth);
  // 拖拽中不改写信号：pointermove 按「起始宽度 + 位移」重算，这里夹一次会让下一次移动跳变
  if (agentPanelDragging()) return;
  const clamped = clampAgentPanelWidth(preferredWidth);
  if (clamped !== agentPanelWidth()) setAgentPanelWidthSignal(clamped);
}

/**
 * 项目栏宽度 / 收起态变化后重算可用上限。
 *
 * 只夹显示值、保留 `preferredWidth`：项目栏重新变窄时，Agent 栏恢复到用户拖过的那一档。
 * 在页面里放进 effect 调用，读到项目栏信号后即可自动跟随。
 */
export function syncAgentPanelWidth(): void {
  if (agentPanelDragging()) return;
  const clamped = clampAgentPanelWidth(preferredWidth);
  if (clamped !== agentPanelWidth()) setAgentPanelWidthSignal(clamped);
}

window.addEventListener('resize', syncWidthToViewport);
// Vite HMR 重新执行本模块时摘掉旧监听，否则同一 resize 会叠加多个回调
import.meta.hot?.dispose(() => window.removeEventListener('resize', syncWidthToViewport));

export { agentPanelCollapsed, agentPanelDragging, agentPanelWidth };

/** 拖动 / 键盘调整只改信号，松手才落盘（见 SideResizer），避免每帧写 localStorage。 */
export function setAgentPanelWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredWidth = Math.max(AGENT_PANEL_MIN_WIDTH, Math.round(value));
  setAgentPanelWidthSignal(clampAgentPanelWidth(preferredWidth));
}

export function setAgentPanelDragging(value: boolean): void {
  setAgentPanelDraggingSignal(value);
}

export function persistAgentPanelWidth(): void {
  try {
    window.localStorage.setItem(WIDTH_STORAGE_KEY, String(agentPanelWidth()));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

/** 双击或按 Home：宽度回到默认值。 */
export function resetAgentPanelWidth(): void {
  preferredWidth = AGENT_PANEL_DEFAULT_WIDTH;
  setAgentPanelWidthSignal(clampAgentPanelWidth(preferredWidth));
  persistAgentPanelWidth();
}

/** 设置收起态并落盘，供窄屏切换与「记住偏好」共用。 */
export function setAgentPanelCollapsed(value: boolean): void {
  setAgentPanelCollapsedSignal(value);
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* 只影响刷新后恢复 */
  }
}

export function toggleAgentPanelCollapsed(): void {
  setAgentPanelCollapsed(!agentPanelCollapsed());
}

/** 交给 `SideResizer` 的拖拽目标；字段与项目侧栏的 `ResizeTarget` 一致。 */
export const agentPanelTarget: ResizeTarget = {
  width: agentPanelWidth,
  setWidth: setAgentPanelWidth,
  minWidth: AGENT_PANEL_MIN_WIDTH,
  maxWidth: maxAgentPanelWidth,
  dragging: agentPanelDragging,
  setDragging: setAgentPanelDragging,
  persist: persistAgentPanelWidth,
  reset: resetAgentPanelWidth,
};
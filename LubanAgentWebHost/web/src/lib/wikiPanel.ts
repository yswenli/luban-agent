import { createSignal } from 'solid-js';

import type { ResizeTarget } from '../components/SideResizer';
import { sidebarCollapsed, sideWidth } from './sidebar';

/**
 * 知识库页中间「知识库列表」栏的宽度与收起态。
 *
 * 与项目侧栏、Agent 栏的状态和 localStorage 键都独立：三个页面的展开偏好互不覆盖。
 */

const WIDTH_STORAGE_KEY = 'luban.web.wikiPanelWidth';
const COLLAPSED_STORAGE_KEY = 'luban.web.wikiPanelCollapsed';

export const WIKI_PANEL_MIN_WIDTH = 240;
export const WIKI_PANEL_DEFAULT_WIDTH = 300;
export const WIKI_PANEL_MAX_RATIO = 0.45;

const COLLAPSED_SIDE_WIDTH = 56;
const DETAIL_MIN_WIDTH = 560;

const [viewportWidth, setViewportWidth] = createSignal(window.innerWidth);

export function maxWikiPanelWidth(): number {
  const viewport = viewportWidth();
  const project = sidebarCollapsed() ? COLLAPSED_SIDE_WIDTH : sideWidth();
  const fitDetail = viewport - project - DETAIL_MIN_WIDTH - 10;
  const ratio = Math.round(viewport * WIKI_PANEL_MAX_RATIO);
  return Math.max(WIKI_PANEL_MIN_WIDTH, Math.min(ratio, fitDetail));
}

export function clampWikiPanelWidth(value: number): number {
  if (!Number.isFinite(value)) return WIKI_PANEL_DEFAULT_WIDTH;
  return Math.min(maxWikiPanelWidth(), Math.max(WIKI_PANEL_MIN_WIDTH, Math.round(value)));
}

function readStoredWidth(): number {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    return raw === null ? WIKI_PANEL_DEFAULT_WIDTH : clampWikiPanelWidth(Number(raw));
  } catch {
    return WIKI_PANEL_DEFAULT_WIDTH;
  }
}

function readStoredCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

let preferredWidth = readStoredWidth();

const [wikiPanelWidth, setWikiPanelWidthSignal] = createSignal(clampWikiPanelWidth(preferredWidth));
const [wikiPanelDragging, setWikiPanelDraggingSignal] = createSignal(false);
const [wikiPanelCollapsed, setWikiPanelCollapsedSignal] = createSignal(readStoredCollapsed());

function syncWidthToViewport(): void {
  setViewportWidth(window.innerWidth);
  if (wikiPanelDragging()) return;
  const clamped = clampWikiPanelWidth(preferredWidth);
  if (clamped !== wikiPanelWidth()) setWikiPanelWidthSignal(clamped);
}

export function syncWikiPanelWidth(): void {
  if (wikiPanelDragging()) return;
  const clamped = clampWikiPanelWidth(preferredWidth);
  if (clamped !== wikiPanelWidth()) setWikiPanelWidthSignal(clamped);
}

window.addEventListener('resize', syncWidthToViewport);
import.meta.hot?.dispose(() => window.removeEventListener('resize', syncWidthToViewport));

export { wikiPanelCollapsed, wikiPanelDragging, wikiPanelWidth };

export function setWikiPanelWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredWidth = Math.max(WIKI_PANEL_MIN_WIDTH, Math.round(value));
  setWikiPanelWidthSignal(clampWikiPanelWidth(preferredWidth));
}

export function setWikiPanelDragging(value: boolean): void {
  setWikiPanelDraggingSignal(value);
}

export function persistWikiPanelWidth(): void {
  try {
    window.localStorage.setItem(WIDTH_STORAGE_KEY, String(wikiPanelWidth()));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复 */
  }
}

export function resetWikiPanelWidth(): void {
  preferredWidth = WIKI_PANEL_DEFAULT_WIDTH;
  setWikiPanelWidthSignal(clampWikiPanelWidth(preferredWidth));
  persistWikiPanelWidth();
}

export function setWikiPanelCollapsed(value: boolean): void {
  setWikiPanelCollapsedSignal(value);
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* 只影响刷新后恢复 */
  }
}

export function toggleWikiPanelCollapsed(): void {
  setWikiPanelCollapsed(!wikiPanelCollapsed());
}

export const wikiPanelTarget: ResizeTarget = {
  width: wikiPanelWidth,
  setWidth: setWikiPanelWidth,
  minWidth: WIKI_PANEL_MIN_WIDTH,
  maxWidth: maxWikiPanelWidth,
  dragging: wikiPanelDragging,
  setDragging: setWikiPanelDragging,
  persist: persistWikiPanelWidth,
  reset: resetWikiPanelWidth,
};
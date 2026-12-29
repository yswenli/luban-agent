import { createEffect } from 'solid-js';

import { t } from '../i18n';
import { sessionTitle, sessions, workspaceName } from '../stores/app';
import { draftWorkspaceId } from './draftSession';
import { getCachedSessionSummary } from './sessionFallback';
import type { Route } from './router';

/**
 * 首页等非会话视图的固定标题，与 `index.html` 里的静态 `<title>` 保持一致。
 *
 * 浏览器标签页在容器里被压窄时只能显示十几个像素，所以标题只做「工作区 / 会话」，
 * 不放应用名——同一浏览器里开了多个标签时，用户靠这段文字区分。
 */
const APP_TITLE = 'LuBan Agent';

/** 「工作区 / 会话」的分隔符；与顶栏标签 `title` 属性同一写法。 */
const TITLE_SEPARATOR = ' / ';

/**
 * 把浏览器标签页标题同步成「工作区 / 会话」。
 *
 * 入参是**当前视图**而不是原始路由：插件管理是浮层，浮层打开时会话页仍在下面，
 * 标签页标题不该因此变回应用名。取值来源与顶栏标签一致（`TopBar` 的标签 `title` 属性），
 * 避免两处显示同一个会话时给出不同名字。
 */
export function useDocumentTitle(view: () => Route): void {
  createEffect(() => {
    const current = view();
    if (current.name === 'chat') document.title = sessionTitleOf(current.sessionId);
    else if (current.name === 'profile') document.title = t('profile.title');
    else if (current.name === 'agents') document.title = t('agents.manage');
    else if (current.name === 'schedules') document.title = t('schedule.title');
    else if (current.name === 'logs') document.title = t('logs.title');
    else document.title = APP_TITLE;
  });
}

/** 会话存在时取「工作区 / 标题」，会话尚未加载到时两侧都回落占位文案。 */
function sessionTitleOf(sessionId: string): string {
  // 调度会话不在普通会话列表里，store 找不到时读兜底缓存（见 lib/sessionFallback.ts）
  const session = sessions().find((item) => item.sessionId === sessionId)
    ?? getCachedSessionSummary(sessionId);
  const project = workspaceName(session?.workspaceId ?? draftWorkspaceId(sessionId)) || t('topbar.unnamedProject');
  const title = session ? sessionTitle(session) : t('topbar.unnamedSession');
  return `${project}${TITLE_SEPARATOR}${title}`;
}
import { createSignal, onCleanup } from 'solid-js';

import { createDraftSessionId, isDraftSessionId } from './draftSession';

export type Route =
  | { name: 'sessions' }
  | { name: 'chat'; sessionId: string }
  | { name: 'profile'; tab: string }
  | { name: 'logs' }
  | { name: 'wiki' }
  | { name: 'plugins' }
  | { name: 'plugin'; pluginId: string; entryId: string }
  | { name: 'agents'; agentId?: string; creating?: boolean }
  | { name: 'schedules'; taskId?: string; creating?: 'form' | 'chat' };

/**
 * SAEA.MVC 只按 `/{controller}/{action}` 派发、没有 SPA 回退，
 * 所以路由必须全部放在 hash 里（`#/`、`#/s/<id>`、`#/profile/<tab>`、`#/wiki`、
 * `#/plugins`、`#/plugin/<pluginId>/<entryId>`、`#/agents`、`#/agents/a/<id>`、`#/agents/new`）。
 */
export function parseHash(hash: string): Route {
  const value = hash.replace(/^#/, '');
  if (!value || value === '/') return { name: 'sessions' };

  const chat = value.match(/^\/s\/([^/?#]+)/);
  if (chat) return { name: 'chat', sessionId: decodeURIComponent(chat[1]) };

  // 顺序要求：「新建」先于「详情」再于列表，否则 `/agents/new` 会被当成 agentId
  if (/^\/agents\/new(?:[/?#]|$)/.test(value)) return { name: 'agents', creating: true };

  const agent = value.match(/^\/agents\/a\/([^/?#]+)/);
  if (agent) return { name: 'agents', agentId: decodeURIComponent(agent[1]) };

  if (/^\/agents(?:[/?#]|$)/.test(value)) return { name: 'agents' };

  // 顺序要求：「对话创建」先于「新建」再于「详情」最后列表
  if (/^\/schedules\/new\/chat(?:[/?#]|$)/.test(value)) return { name: 'schedules', creating: 'chat' };
  if (/^\/schedules\/new(?:[/?#]|$)/.test(value)) return { name: 'schedules', creating: 'form' };

  const schedule = value.match(/^\/schedules\/t\/([^/?#]+)/);
  if (schedule) return { name: 'schedules', taskId: decodeURIComponent(schedule[1]) };

  if (/^\/schedules(?:[/?#]|$)/.test(value)) return { name: 'schedules' };

  // 旧链接 #/settings/<tab> 仍在收藏夹里：解析成同一个页签，避免 404 回首页
  const legacyProfile = value.match(/^\/settings(?:\/([^/?#]+))?/);
  if (legacyProfile) return { name: 'profile', tab: legacyProfile[1] ?? 'account' };

  const profile = value.match(/^\/profile(?:\/([^/?#]+))?/);
  // 省略页签时落到导航第一项，与侧栏「个人中心」入口的预期一致
  if (profile) return { name: 'profile', tab: profile[1] ?? 'account' };

  if (/^\/wiki(?:[/?#]|$)/.test(value)) return { name: 'wiki' };

  if (/^\/logs(?:[/?#]|$)/.test(value)) return { name: 'logs' };

  if (/^\/plugins(?:[/?#]|$)/.test(value)) return { name: 'plugins' };

  const plugin = value.match(/^\/plugin\/([^/?#]+)\/([^/?#]+)/);
  if (plugin) {
    return {
      name: 'plugin',
      pluginId: decodeURIComponent(plugin[1]),
      entryId: decodeURIComponent(plugin[2]),
    };
  }

  return { name: 'sessions' };
}

export function useRoute() {
  const [route, setRoute] = createSignal<Route>(parseHash(window.location.hash));
  const onChange = () => {
    const next = parseHash(window.location.hash);
    setRoute(next);
    // 插件管理是浮层：记住打开前的视图，关闭时回到原处而不是固定回首页
    if (next.name !== 'plugins') setLastView(next);
  };
  window.addEventListener('hashchange', onChange);
  onCleanup(() => window.removeEventListener('hashchange', onChange));
  return route;
}

export function navigate(path: string): void {
  if (window.location.hash === path) return;
  window.location.hash = path;
}

export function openSession(sessionId: string): void {
  navigate(`#/s/${encodeURIComponent(sessionId)}`);
}

/**
 * 草稿会话绑定真实会话后，用真实会话路由替换当前历史记录（不新增返回记录）。
 *
 * `history.replaceState` 不会触发 `hashchange`，这里手动派发一次，让 `useRoute` 同步到新路由；
 * 因为不新增历史记录，后退不会回到已失效的草稿路由。
 */
export function replaceSession(sessionId: string): void {
  const path = `#/s/${encodeURIComponent(sessionId)}`;
  if (window.location.hash === path) return;
  window.history.replaceState(null, '', path);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** 打开草稿会话：不立即创建服务端会话，首次发送时才创建真实会话。 */
export function openDraftSession(workspaceId: string): void {
  openSession(createDraftSessionId(workspaceId));
}

export function openSessions(): void {
  navigate('#/');
}

export function openProfile(tab = 'account'): void {
  navigate(`#/profile/${tab}`);
}

export function openWiki(): void {
  navigate('#/wiki');
}

export function openPlugins(): void {
  navigate('#/plugins');
}

/** 打开日志管理页（仅内置管理员可见入口）。 */
export function openLogs(): void {
  navigate('#/logs');
}

export function openPlugin(pluginId: string, entryId: string): void {
  navigate(`#/plugin/${encodeURIComponent(pluginId)}/${encodeURIComponent(entryId)}`);
}

/** Agent 视图的 hash：浮层关闭与页面跳转共用同一份拼装规则。 */
export function agentHash(route: Route): string {
  if (route.name !== 'agents') return '#/agents';
  if (route.creating) return '#/agents/new';
  if (route.agentId) return `#/agents/a/${encodeURIComponent(route.agentId)}`;
  return '#/agents';
}

/** 打开 Agent 页；带 id 时直达详情。 */
export function openAgents(agentId?: string): void {
  navigate(agentHash({ name: 'agents', agentId: agentId ?? undefined }));
}

/** 打开对话式新建 Agent。 */
export function openNewAgent(): void {
  navigate(agentHash({ name: 'agents', creating: true }));
}

/** 定时任务视图的 hash：浮层关闭与页面跳转共用同一份拼装规则。 */
export function scheduleHash(route: Route): string {
  if (route.name !== 'schedules') return '#/schedules';
  if (route.creating === 'chat') return '#/schedules/new/chat';
  if (route.creating === 'form') return '#/schedules/new';
  if (route.taskId) return `#/schedules/t/${encodeURIComponent(route.taskId)}`;
  return '#/schedules';
}

/** 打开定时任务页；带 id 时直达详情。 */
export function openSchedules(taskId?: string): void {
  navigate(scheduleHash({ name: 'schedules', taskId: taskId ?? undefined }));
}

/** 打开定时任务表单新建。 */
export function openNewSchedule(): void {
  navigate(scheduleHash({ name: 'schedules', creating: 'form' }));
}

/** 打开定时任务对话创建。 */
export function openScheduleChat(): void {
  navigate(scheduleHash({ name: 'schedules', creating: 'chat' }));
}

const initialView = parseHash(window.location.hash);
const [lastView, setLastView] = createSignal<Route>(
  initialView.name === 'plugins' ? { name: 'sessions' } : initialView,
);

/** 插件管理浮层下方要渲染的视图。 */
export { lastView };

/**
 * 旧名兼容：宠物意图与 sidecar 动作串里仍用 `openSettings`。
 * 新代码请用 openProfile。
 */
export function openSettings(tab = 'account'): void {
  openProfile(tab);
}

/** 插件管理浮层关闭后回到打开前的视图。 */
export function closePlugins(): void {
  closeOverlay();
}

/**
 * 会话被批量删除（如设置页清空会话数据）后修正视图。
 *
 * 当前路由或「打开插件浮层前的视图」指向已删会话时回首页：否则会停留在已清空的对话页，
 * 消息来自内存池、发送又会被服务端按「会话不存在」拒绝。浮层本身打开时不改 hash，只修底层视图。
 */
export function pruneSessionView(existing: Iterable<string>): void {
  const keep = new Set(existing);
  const view = lastView();
  if (view.name === 'chat' && !isDraftSessionId(view.sessionId) && !keep.has(view.sessionId)) {
    setLastView({ name: 'sessions' });
  }

  const current = parseHash(window.location.hash);
  if (current.name === 'chat' && !isDraftSessionId(current.sessionId) && !keep.has(current.sessionId)) {
    navigate('#/');
  }
}

function closeOverlay(): void {
  const view = lastView();
  if (view.name === 'chat') navigate(`#/s/${encodeURIComponent(view.sessionId)}`);
  else if (view.name === 'wiki') navigate('#/wiki');
  else if (view.name === 'agents') navigate(agentHash(view));
  else if (view.name === 'schedules') navigate(scheduleHash(view));
  else if (view.name === 'logs') navigate('#/logs');
  else if (view.name === 'plugin') navigate(`#/plugin/${encodeURIComponent(view.pluginId)}/${encodeURIComponent(view.entryId)}`);
  else navigate('#/');
}
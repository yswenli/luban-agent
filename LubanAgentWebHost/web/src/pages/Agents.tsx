import { createEffect, createMemo, createSignal, For, onMount, Show } from 'solid-js';

import { ConfirmActionDialog, Modal, TextPromptDialog } from '../components/Dialog';
import { Icon } from '../components/Icons';
import { AboutDialog, HelpDialog } from '../components/InfoDialogs';
import { PopMenu, menuAt } from '../components/PopMenu';
import { SideResizer } from '../components/SideResizer';
import {
  copyAgent,
  deleteAgent,
  listAgents,
  patchAgentMeta,
  publishAgent,
  renameGroup as renameGroupApi,
  startAgentSession,
} from '../lib/agents';
import {
  agentPanelCollapsed,
  agentPanelTarget,
  agentPanelWidth,
  toggleAgentPanelCollapsed,
} from '../lib/agentPanel';
import { formatNumber } from '../lib/format';
import {
  openAgents,
  openNewAgent,
  openPlugins,
  openSession,
  openSettings,
  openWiki,
  useRoute,
} from '../lib/router';
import { useNarrowViewport } from '../lib/sidebar';
import type { AgentDetail as AgentDetailData, AgentSummary } from '../lib/types';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { bootstrap, LLM_WIKI_TYPE, refreshSessions, showToast } from '../stores/app';
import { currentUser } from '../stores/auth';
import { t } from '../i18n';
import { AgentDetail } from './agents/AgentDetail';
import { AgentDraftView } from './agents/AgentDraftView';
import { AgentProjectPicker } from './agents/AgentProjectPicker';

/** 左栏一行分组：`shared` 是他人共享的虚拟组，`raw` 为后端分组名（空串 = 未分组）。 */
interface AgentGroup {
  key: string;
  name: string;
  raw: string;
  shared: boolean;
  items: AgentSummary[];
}

type DialogState =
  | { kind: 'renameAgent'; agent: AgentSummary }
  | { kind: 'renameGroup'; group: AgentGroup }
  | { kind: 'deleteGroup'; group: AgentGroup }
  | { kind: 'deleteAgent'; agent: AgentSummary }
  | { kind: 'copyAgent'; agent: AgentSummary }
  | { kind: 'publishAgent'; agent: AgentSummary; shared: boolean }
  | { kind: 'moveAgent'; agent: AgentSummary }
  | { kind: 'startShared'; detail: AgentDetailData };

/** 菜单项高度：仅用于把浮层夹在视口内，按行高 34px 估。 */
const MENU_ITEM_HEIGHT = 34;

/** 移动分组的 datalist id 每次挂载唯一。 */
let moveListSeed = 0;

/** 移动分组弹层：可直接输入新分组，也可点现有分组 chip。 */
function MoveAgentDialog(props: {
  agent: AgentSummary;
  groups: string[];
  busy: boolean;
  onClose: () => void;
  onConfirm: (groupName: string) => void;
}) {
  const listId = `agents-move-${++moveListSeed}`;
  /** 输入框与 datalist 不能共用同一个 id：label 指向输入框，`list` 指向候选列表。 */
  const inputId = `${listId}-input`;
  const [group, setGroup] = createSignal(props.agent.groupName ?? '');
  let inputEl: HTMLInputElement | undefined;
  onMount(() => inputEl?.focus());
  const confirm = () => {
    if (props.busy) return;
    props.onConfirm(group().trim());
  };
  return (
    <Modal
      title={t('agents.move')}
      subtitle={t('agents.moveHint')}
      busy={props.busy}
      onClose={props.onClose}
      footer={
        <>
          <button class="btn ghost" disabled={props.busy} onClick={props.onClose}>
            {t('common.cancel')}
          </button>
          <button class="btn primary" disabled={props.busy} onClick={confirm}>
            {t('common.save')}
          </button>
        </>
      }
    >
      <div class="form-stack">
        <div class="field">
          <label class="field-label" for={inputId}>
            {t('agents.field.group')}
          </label>
          <input
            id={inputId}
            ref={inputEl}
            class="text-input"
            list={listId}
            value={group()}
            disabled={props.busy}
            placeholder={t('agents.moveNewPlaceholder')}
            onInput={(event) => setGroup(event.currentTarget.value)}
            onKeyDown={(event) => {
              // 中文输入法组词期间的回车只用于选词，不能当确认提交
              if (event.isComposing || event.keyCode === 229) return;
              if (event.key === 'Enter') confirm();
            }}
          />
          <datalist id={listId}>
            <For each={props.groups}>{(name) => <option value={name} />}</For>
          </datalist>
        </div>
        <div class="agents-chips">
          <button
            type="button"
            class="agents-chip"
            classList={{ selected: group().trim() === '' }}
            disabled={props.busy}
            onClick={() => setGroup('')}
          >
            {t('agents.ungrouped')}
          </button>
          <For each={props.groups}>
            {(name) => (
              <button
                type="button"
                class="agents-chip"
                classList={{ selected: group().trim() === name }}
                disabled={props.busy}
                onClick={() => setGroup(name)}
              >
                {name}
              </button>
            )}
          </For>
        </div>
      </div>
    </Modal>
  );
}

/**
 * 共享 Agent 开聊确认：默认聚焦「继续」，键盘用户回车即可进入项目选择。
 */
function SharedStartDialog(props: {
  detail: AgentDetailData;
  onCancel: () => void;
  onContinue: () => void;
}) {
  let confirmEl: HTMLButtonElement | undefined;
  onMount(() => confirmEl?.focus());
  return (
    <Modal
      title={t('agents.sharedConfirmTitle')}
      onClose={props.onCancel}
      footer={
        <>
          <button class="btn ghost" onClick={props.onCancel}>
            {t('common.cancel')}
          </button>
          <button ref={confirmEl} class="btn primary" onClick={props.onContinue}>
            {t('agents.sharedConfirmContinue')}
          </button>
        </>
      }
    >
      <p style={{ margin: '0 0 6px' }}>
        {t('agents.sharedConfirmMessage', { name: props.detail.summary.name })}
      </p>
    </Modal>
  );
}

/**
 * Agent 管理页：左栏分组树、右栏详情 / 对话式新建。
 *
 * 列表独立取数（不进首页 store），左栏宽度与收起态走 `lib/agentPanel.ts`。
 * 分组就是 `groupName` 字符串：重命名 / 删除分组走后端 `/agents/renameGroup` 一条语句批量改，不逐成员保存。
 */
export function AgentsPage() {
  const route = useRoute();
  const narrow = useNarrowViewport();

  const [items, setItems] = createSignal<AgentSummary[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  const [query, setQuery] = createSignal('');
  const [collapsedGroups, setCollapsedGroups] = createSignal<string[]>([]);
  const [agentMenu, setAgentMenu] = createSignal<{ agent: AgentSummary; x: number; y: number } | null>(null);
  const [groupMenu, setGroupMenu] = createSignal<{ group: AgentGroup; x: number; y: number } | null>(null);
  const [dialog, setDialog] = createSignal<DialogState | null>(null);
  /** 移动分组弹窗自身的提交态：弹窗留在原地等请求结束，不提前关闭。 */
  const [moving, setMoving] = createSignal(false);
  const [info, setInfo] = createSignal<'help' | 'about' | null>(null);
  const [detailVersion, setDetailVersion] = createSignal(0);
  /** 详情处于编辑态且有未保存改动；离开前需确认。 */
  const [detailDirty, setDetailDirty] = createSignal(false);
  /** 待执行的离开动作：脏状态时先弹确认，确认后再跑。 */
  const [pendingLeave, setPendingLeave] = createSignal<{ go: () => void } | null>(null);
  const [picker, setPicker] = createSignal<AgentDetailData | null>(null);
  const [starting, setStarting] = createSignal(false);

  const collapsed = () => agentPanelCollapsed() && !narrow();
  const routeAgents = () => {
    const current = route();
    return current.name === 'agents' ? current : null;
  };
  const selectedId = () => routeAgents()?.agentId ?? null;
  const creating = () => routeAgents()?.creating === true;
  const hasPane = () => creating() || !!selectedId();

  /** 列表请求序号：只让最新一次响应落到列表，慢请求不覆盖新数据。 */
  let reloadSeq = 0;

  const reload = async (silent = false): Promise<void> => {
    const seq = ++reloadSeq;
    if (!silent) setLoading(true);
    try {
      const list = await listAgents();
      if (seq !== reloadSeq) return;
      setItems(list);
      setLoadError(null);
    } catch (cause) {
      if (seq !== reloadSeq) return;
      setLoadError((cause as Error).message);
      if (silent) showToast((cause as Error).message, 'error');
    } finally {
      // 无论本次是否静默，最新一次请求都要收掉 loading：否则被静默请求顶掉的首屏请求会让列表卡在加载态
      if (seq === reloadSeq) setLoading(false);
    }
  };

  onMount(() => {
    void reload();
  });

  const groups = createMemo<AgentGroup[]>(() => {
    const own = items().filter((item) => item.isOwner);
    const shared = items().filter((item) => !item.isOwner);
    const named = new Map<string, AgentSummary[]>();
    const ungrouped: AgentSummary[] = [];
    for (const agent of own) {
      const name = (agent.groupName ?? '').trim();
      if (!name) {
        ungrouped.push(agent);
        continue;
      }
      const bucket = named.get(name) ?? [];
      bucket.push(agent);
      named.set(name, bucket);
    }
    const result: AgentGroup[] = [...named.keys()]
      .sort((left, right) => left.localeCompare(right))
      .map((name) => ({ key: `g:${name}`, name, raw: name, shared: false, items: named.get(name) ?? [] }));
    if (ungrouped.length > 0) {
      result.push({ key: 'g:', name: t('agents.ungrouped'), raw: '', shared: false, items: ungrouped });
    }
    if (shared.length > 0) {
      result.push({ key: 'shared', name: t('agents.sharedGroup'), raw: '', shared: true, items: shared });
    }
    return result;
  });

  const matches = (agent: AgentSummary, keyword: string): boolean =>
    [agent.name, agent.groupName, agent.description].some((text) =>
      (text ?? '').toLowerCase().includes(keyword),
    );

  const filteredGroups = createMemo<AgentGroup[]>(() => {
    const keyword = query().trim().toLowerCase();
    if (!keyword) return groups();
    return groups()
      .map((group) => {
        // 分组名命中时整组保留；否则按成员名称 / 分组 / 描述过滤
        const groupHit = !group.shared && group.name.toLowerCase().includes(keyword);
        const list = groupHit ? group.items : group.items.filter((agent) => matches(agent, keyword));
        return { ...group, items: list };
      })
      .filter((group) => group.items.length > 0);
  });

  const flatAgents = createMemo<AgentSummary[]>(() => filteredGroups().flatMap((group) => group.items));

  const groupNames = (): string[] =>
    groups()
      .filter((group) => !group.shared && group.raw)
      .map((group) => group.name);

  /**
   * 管理员可管理他人共享的 Agent（取消发布 / 删除），但只能读、不能编辑或发布。
   * 他人私有 Agent 管理员看不到，因此这里只认 `shared`。
   */
  const canModerate = (agent: AgentSummary): boolean =>
    !agent.isOwner && agent.visibility === 'shared' && currentUser()?.isAdmin === true;

  /** 搜索过滤后的分组只保留命中成员，计数与操作要回到未过滤的那一份。 */
  const fullGroup = (group: AgentGroup): AgentGroup =>
    groups().find((item) => item.key === group.key) ?? group;

  const expanded = (group: AgentGroup): boolean =>
    query().trim().length > 0 || !collapsedGroups().includes(group.key);

  const toggleGroup = (group: AgentGroup): void => {
    setCollapsedGroups((current) =>
      current.includes(group.key) ? current.filter((key) => key !== group.key) : [...current, group.key],
    );
  };

  // 宽屏下 #/agents 默认落到第一个 Agent；窄屏保持列表，避免一进页面就跳详情
  createEffect(() => {
    const current = routeAgents();
    if (!current || current.creating || current.agentId) return;
    if (narrow() || loading() || loadError()) return;
    const first = filteredGroups()[0]?.items[0];
    if (first) openAgents(first.agentId);
  });

  const openAgentMenu = (event: MouseEvent, agent: AgentSummary) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // 菜单项数：作者 5 项；管理员对他人共享 Agent 只有复制 / 取消发布 / 删除 3 项
    const rows = agent.isOwner ? 5 : canModerate(agent) ? 3 : 1;
    const position = menuAt(rect, {
      width: 196,
      height: rows * MENU_ITEM_HEIGHT + 12,
      align: 'end',
    });
    setAgentMenu({ agent, ...position });
  };

  const openGroupMenu = (event: MouseEvent, group: AgentGroup) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = menuAt(rect, { width: 176, height: 2 * MENU_ITEM_HEIGHT + 12, align: 'end' });
    setGroupMenu({ group, ...position });
  };

  /**
   * 有未保存改动时先确认再导航。
   *
   * 只拦页面内的跳转（换 Agent / 新建 / 返回列表）；地址栏 hash 变化不拦，
   * 避免和浏览器前进后退打架。
   */
  const guardLeave = (action: () => void): void => {
    if (!detailDirty()) {
      action();
      return;
    }
    setPendingLeave({ go: action });
  };

  /** 切到指定 Agent；点当前行不触发确认（同 id 不会重建详情）。 */
  const openAgent = (agentId: string): void => {
    if (agentId === selectedId()) return;
    guardLeave(() => openAgents(agentId));
  };

  const applyWarnings = (warnings: string[]): void => {
    if (warnings.length === 0) return;
    showToast(warnings.slice(0, 2).join(t('common.listSeparator')), 'info');
  };

  const renameAgent = async (agent: AgentSummary, name: string): Promise<void> => {
    if (name === agent.name) return;
    try {
      // 只改名称：不拿详情回填重存，避免把别处的改动（定义 / 能力）覆盖回旧值
      await patchAgentMeta(agent.agentId, name, agent.groupName ?? '');
      await reload(true);
      setDetailVersion((value) => value + 1);
      showToast(t('agents.saved'), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const moveAgent = async (agent: AgentSummary, groupName: string): Promise<void> => {
    if ((agent.groupName ?? '').trim() === groupName) {
      setDialog(null);
      return;
    }
    if (moving()) return;
    setMoving(true);
    try {
      await patchAgentMeta(agent.agentId, agent.name, groupName);
      await reload(true);
      setDetailVersion((value) => value + 1);
      showToast(t('agents.moved', { group: groupName || t('agents.ungrouped') }), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setMoving(false);
      // 弹窗留到请求结束再关：中途关掉会让用户以为已经移动成功
      setDialog(null);
    }
  };

  /** 重命名 / 删除分组：后端一条语句原子改完，不逐成员重存，能力与默认值原样保留。 */
  const applyGroupChange = async (from: string, to: string): Promise<void> => {
    if (from === to) return;
    try {
      await renameGroupApi(from, to);
      await reload(true);
      setDetailVersion((value) => value + 1);
      showToast(to ? t('agents.group.renamed') : t('agents.group.deleted'), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const copy = async (agent: AgentSummary): Promise<void> => {
    try {
      const result = await copyAgent(agent.agentId);
      await reload(true);
      showToast(t('agents.copied', { name: result.agent.name }), 'success');
      applyWarnings(result.warnings);
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const publish = async (agent: AgentSummary, shared: boolean): Promise<void> => {
    try {
      await publishAgent(agent.agentId, shared);
      await reload(true);
      setDetailVersion((value) => value + 1);
      showToast(shared ? t('agents.published') : t('agents.unpublished'), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const remove = async (agent: AgentSummary): Promise<void> => {
    try {
      await deleteAgent(agent.agentId);
      await reload(true);
      if (selectedId() === agent.agentId) openAgents();
      showToast(t('agents.deleted'), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  /** 作者默认项目可用就不弹选择；共享 Agent 与缺失默认项目一律现场选。 */
  const usableWorkspace = (workspaceId: string | null | undefined): boolean => {
    if (!workspaceId) return false;
    const workspace = (bootstrap()?.workspaces ?? []).find((item) => item.workspaceId === workspaceId);
    return !!workspace && workspace.type !== LLM_WIKI_TYPE;
  };

  const launch = async (agentId: string, workspaceId?: string): Promise<void> => {
    setStarting(true);
    try {
      const result = await startAgentSession(agentId, workspaceId);
      // 先刷新会话池：否则新会话不会出现在左栏与会话页
      await refreshSessions();
      openSession(result.sessionId);
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setStarting(false);
    }
  };

  const startChat = (detail: AgentDetailData): void => {
    if (starting()) return;
    // 共享 Agent 由他人编写，非作者每次开聊前都确认：将以查看者自己的工具与凭据运行
    if (!detail.summary.isOwner) {
      setDialog({ kind: 'startShared', detail });
      return;
    }
    if (usableWorkspace(detail.defaultWorkspaceId)) {
      void launch(detail.summary.agentId);
      return;
    }
    setPicker(detail);
  };

  const pickProject = async (workspaceId: string): Promise<void> => {
    const target = picker();
    if (!target || starting()) return;
    await launch(target.summary.agentId, workspaceId);
    setPicker(null);
  };

  const agentRow = (agent: AgentSummary) => (
    <div
      class="agents-row"
      classList={{ selected: agent.agentId === selectedId() }}
      role="button"
      tabIndex={0}
      title={[agent.name, agent.groupName, agent.description].filter(Boolean).join(' · ')}
      onClick={() => openAgent(agent.agentId)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openAgent(agent.agentId);
        }
      }}
    >
      <span class="agents-avatar" style={{ background: workspaceColor(agent.agentId) }}>
        {workspaceInitial(agent.name)}
      </span>
      <span class="agents-row-name">{agent.name}</span>
      <Show when={agent.isOwner && agent.visibility === 'shared'}>
        <span class="tag agents-row-tag">{t('agents.sharedGroup')}</span>
      </Show>
      <span class="agents-row-count" title={t('agents.stat.turns')}>
        {formatNumber(agent.usage.turns)}
      </span>
      <span class="session-actions">
        <button
          class="icon-btn"
          title={t('common.more')}
          aria-label={t('common.more')}
          onClick={(event) => openAgentMenu(event, agent)}
        >
          <Icon name="more" size={15} />
        </button>
      </span>
    </div>
  );

  return (
    <div class="home-body agents-page">
      <Show when={!narrow() || !hasPane()}>
        <aside
          class="home-side agents-side"
          classList={{ collapsed: collapsed() }}
          style={narrow() || collapsed() ? undefined : { 'flex-basis': `${agentPanelWidth()}px` }}
        >
          <div class="side-head">
            <Show when={!narrow()}>
              <button
                class="icon-btn side-toggle"
                title={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-label={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-expanded={!collapsed()}
                onClick={() => toggleAgentPanelCollapsed()}
              >
                <Icon name="panel-left" size={17} />
              </button>
            </Show>
            <Show when={!collapsed()}>
              <span class="section-label">{t('agents.title')}</span>
            </Show>
            <Show when={collapsed()}>
              <div class="side-actions">
                <button class="icon-btn" title={t('agents.new')} aria-label={t('agents.new')} onClick={() => guardLeave(() => openNewAgent())}>
                  <Icon name="plus" size={17} />
                </button>
              </div>
            </Show>
          </div>

          <Show when={!collapsed()}>
            <button class="btn primary agents-new" onClick={() => guardLeave(() => openNewAgent())}>
              <Icon name="plus" size={16} />
              {t('agents.new')}
            </button>
            <div class="side-search">
              <input
                type="search"
                placeholder={t('agents.searchPlaceholder')}
                aria-label={t('agents.searchPlaceholder')}
                value={query()}
                onInput={(event) => setQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setQuery('');
                    event.currentTarget.blur();
                  }
                }}
              />
              <Show when={query()}>
                <button class="icon-btn" title={t('sidebar.clearSearch')} onClick={() => setQuery('')}>
                  <Icon name="close" size={13} />
                </button>
              </Show>
            </div>
          </Show>

          <Show when={collapsed()}>
            <div class="agents-rail">
              <For each={flatAgents()}>
                {(agent) => (
                  <button
                    class="agents-rail-item"
                    classList={{ selected: agent.agentId === selectedId() }}
                    title={agent.name}
                    aria-label={agent.name}
                    onClick={() => openAgent(agent.agentId)}
                  >
                    <span class="agents-avatar" style={{ background: workspaceColor(agent.agentId) }}>
                      {workspaceInitial(agent.name)}
                    </span>
                  </button>
                )}
              </For>
            </div>
          </Show>

          <Show when={!collapsed()}>
            <div class="agents-tree">
              <Show when={!loading()} fallback={<span class="side-hint faint">{t('common.loading')}</span>}>
                <Show when={!loadError()} fallback={<span class="side-hint faint">{loadError()}</span>}>
                  <For each={filteredGroups()}>
                    {(group) => (
                      <div class="agents-group">
                        <div
                          class="agents-group-head"
                          role="button"
                          tabIndex={0}
                          aria-expanded={expanded(group)}
                          onClick={() => toggleGroup(group)}
                          onKeyDown={(event) => {
                            if (event.target !== event.currentTarget) return;
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              toggleGroup(group);
                            }
                          }}
                        >
                          <button
                            class="side-chevron"
                            aria-expanded={expanded(group)}
                            title={expanded(group) ? t('sidebar.collapse') : t('sidebar.expand')}
                            aria-label={expanded(group) ? t('sidebar.collapse') : t('sidebar.expand')}
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleGroup(group);
                            }}
                          >
                            <Icon name={expanded(group) ? 'chevron-down' : 'chevron-right'} size={13} />
                          </button>
                          <span class="agents-group-name">{group.name}</span>
                          <span class="side-count">{group.items.length}</span>
                          <Show when={!group.shared && group.raw}>
                            <span class="session-actions">
                              <button
                                class="icon-btn"
                                title={t('agents.groupActions')}
                                aria-label={t('agents.groupActions')}
                                onClick={(event) => openGroupMenu(event, group)}
                              >
                                <Icon name="more" size={15} />
                              </button>
                            </span>
                          </Show>
                        </div>
                        <Show when={expanded(group)}>
                          <div class="agents-rows">
                            <For each={group.items}>{(agent) => agentRow(agent)}</For>
                          </div>
                        </Show>
                      </div>
                    )}
                  </For>
                  <Show when={filteredGroups().length === 0}>
                    <span class="side-hint faint">
                      {query().trim() ? t('agents.noMatch') : t('agents.emptySide')}
                    </span>
                  </Show>
                </Show>
              </Show>
            </div>
          </Show>

          <div class="side-links agents-side-links">
            <button class="side-link current" title={t('agents.manage')} onClick={() => guardLeave(() => openAgents())}>
              <Icon name="agents" size={16} />
              <Show when={!collapsed()}>{t('agents.manage')}</Show>
            </button>
            <button class="side-link" title={t('sidebar.wiki')} onClick={() => openWiki()}>
              <Icon name="file" size={16} />
              <Show when={!collapsed()}>{t('sidebar.wiki')}</Show>
            </button>
            <button class="side-link" title={t('sidebar.settings')} onClick={() => openSettings()}>
              <Icon name="settings" size={16} />
              <Show when={!collapsed()}>{t('sidebar.settings')}</Show>
            </button>
            <button class="side-link" title={t('app.help')} onClick={() => setInfo('help')}>
              <Icon name="help" size={16} />
              <Show when={!collapsed()}>{t('app.help')}</Show>
            </button>
            <button class="side-link" title={t('app.about')} onClick={() => setInfo('about')}>
              <Icon name="info" size={16} />
              <Show when={!collapsed()}>{t('app.about')}</Show>
            </button>
            <button class="side-link" title={t('sidebar.plugins')} onClick={() => openPlugins()}>
              <Icon name="plug" size={16} />
              <Show when={!collapsed()}>{t('sidebar.plugins')}</Show>
            </button>
          </div>
        </aside>
      </Show>

      <Show when={!narrow() && !collapsed()}>
        <SideResizer label={t('agents.resizeLabel')} target={agentPanelTarget} />
      </Show>

      <Show when={!narrow() || hasPane()}>
        <div class="home-main agents-main">
          <Show
            when={creating()}
            fallback={
              <Show
                when={selectedId()}
                keyed
                fallback={
                  <Show
                    when={!loading() && !loadError()}
                    fallback={
                      <div class="empty agents-empty">
                        <Show when={loading()} fallback={<Icon name="alert" size={28} />}>
                          <span class="agents-spinner lg" aria-hidden="true" />
                        </Show>
                        <h2>{loading() ? t('common.loading') : t('agents.loadFailed')}</h2>
                        <Show when={loadError()}>
                          <p>{loadError()}</p>
                          <button class="btn" onClick={() => void reload()}>
                            {t('common.retry')}
                          </button>
                        </Show>
                      </div>
                    }
                  >
                    <div class="empty agents-empty">
                      <span class="agents-avatar xl">
                        <Icon name="agents" size={28} />
                      </span>
                      <h2>{t('agents.emptyTitle')}</h2>
                      <p>{t('agents.emptyHint')}</p>
                      <button class="btn primary" onClick={() => openNewAgent()}>
                        <Icon name="plus" size={16} />
                        {t('agents.new')}
                      </button>
                    </div>
                  </Show>
                }
              >
                {(agentId) => (
                  <AgentDetail
                    agentId={agentId}
                    version={detailVersion()}
                    narrow={narrow()}
                    starting={starting()}
                    groups={groupNames()}
                    onBack={() => guardLeave(() => openAgents())}
                    onChanged={() => void reload(true)}
                    onDirtyChange={setDetailDirty}
                    onStartChat={startChat}
                    onCopy={(agent) => setDialog({ kind: 'copyAgent', agent })}
                    onPublish={(agent, shared) => setDialog({ kind: 'publishAgent', agent, shared })}
                    onDelete={(agent) => setDialog({ kind: 'deleteAgent', agent })}
                  />
                )}
              </Show>
            }
          >
            <AgentDraftView
              narrow={narrow()}
              groups={groupNames()}
              onBack={() => openAgents()}
              onSaved={(agentId) => {
                void reload(true);
                setDetailVersion((value) => value + 1);
                openAgents(agentId);
              }}
            />
          </Show>
        </div>
      </Show>

      <Show when={agentMenu()}>
        {(menu) => (
          <PopMenu
            style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '196px' }}
            onClose={() => setAgentMenu(null)}
          >
            <Show when={menu().agent.isOwner}>
              <button
                class="menu-item"
                onClick={() => {
                  const agent = menu().agent;
                  setAgentMenu(null);
                  setDialog({ kind: 'renameAgent', agent });
                }}
              >
                <Icon name="pencil" size={15} />
                {t('common.rename')}
              </button>
              <button
                class="menu-item"
                onClick={() => {
                  const agent = menu().agent;
                  setAgentMenu(null);
                  setDialog({ kind: 'moveAgent', agent });
                }}
              >
                <Icon name="folder" size={15} />
                {t('agents.move')}
              </button>
            </Show>
            <button
              class="menu-item"
              onClick={() => {
                const agent = menu().agent;
                setAgentMenu(null);
                setDialog({ kind: 'copyAgent', agent });
              }}
            >
              <Icon name="copy" size={15} />
              {t('common.copy')}
            </button>
            <Show when={menu().agent.isOwner || canModerate(menu().agent)}>
              <button
                class="menu-item"
                onClick={() => {
                  const agent = menu().agent;
                  setAgentMenu(null);
                  setDialog({ kind: 'publishAgent', agent, shared: agent.visibility !== 'shared' });
                }}
              >
                <Icon name={menu().agent.visibility === 'shared' ? 'close' : 'globe'} size={15} />
                {menu().agent.visibility === 'shared' ? t('agents.unpublish') : t('agents.publish')}
              </button>
              <button
                class="menu-item"
                onClick={() => {
                  const agent = menu().agent;
                  setAgentMenu(null);
                  setDialog({ kind: 'deleteAgent', agent });
                }}
              >
                <Icon name="trash" size={15} />
                {t('common.delete')}
              </button>
            </Show>
          </PopMenu>
        )}
      </Show>

      <Show when={groupMenu()}>
        {(menu) => (
          <PopMenu
            style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '176px' }}
            onClose={() => setGroupMenu(null)}
          >
            <button
              class="menu-item"
              onClick={() => {
                const group = menu().group;
                setGroupMenu(null);
                setDialog({ kind: 'renameGroup', group });
              }}
            >
              <Icon name="pencil" size={15} />
              {t('agents.group.rename')}
            </button>
            <button
              class="menu-item"
              onClick={() => {
                const group = menu().group;
                setGroupMenu(null);
                setDialog({ kind: 'deleteGroup', group });
              }}
            >
              <Icon name="trash" size={15} />
              {t('agents.group.delete')}
            </button>
          </PopMenu>
        )}
      </Show>

      <Show when={pendingLeave()}>
        {(pending) => (
          <ConfirmActionDialog
            title={t('agents.unsavedTitle')}
            message={t('agents.unsavedLeave')}
            confirmText={t('common.confirm')}
            onClose={() => setPendingLeave(null)}
            onConfirm={() => {
              const go = pending().go;
              setPendingLeave(null);
              go();
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'renameAgent' ? (dialog() as Extract<DialogState, { kind: 'renameAgent' }>) : null}>
        {(state) => (
          <TextPromptDialog
            title={t('common.rename')}
            subtitle={t('agents.renameHint')}
            label={t('common.name')}
            initialValue={state().agent.name}
            confirmText={t('common.save')}
            onClose={() => setDialog(null)}
            onConfirm={(value) => {
              const agent = state().agent;
              setDialog(null);
              void renameAgent(agent, value);
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'renameGroup' ? (dialog() as Extract<DialogState, { kind: 'renameGroup' }>) : null}>
        {(state) => (
          <TextPromptDialog
            title={t('agents.group.rename')}
            subtitle={t('agents.group.renameHint')}
            label={t('agents.field.group')}
            initialValue={state().group.raw}
            confirmText={t('common.save')}
            onClose={() => setDialog(null)}
            onConfirm={(value) => {
              const from = state().group.raw;
              setDialog(null);
              void applyGroupChange(from, value.trim());
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'deleteGroup' ? (dialog() as Extract<DialogState, { kind: 'deleteGroup' }>) : null}>
        {(state) => (
          <ConfirmActionDialog
            title={t('agents.group.delete')}
            message={t('agents.group.deleteMessage', {
              name: state().group.name,
              // 搜索过滤后的分组只剩命中的成员，这里要用未过滤的一份算人数
              count: fullGroup(state().group).items.length,
            })}
            onClose={() => setDialog(null)}
            onConfirm={() => {
              const from = fullGroup(state().group).raw;
              setDialog(null);
              void applyGroupChange(from, '');
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'deleteAgent' ? (dialog() as Extract<DialogState, { kind: 'deleteAgent' }>) : null}>
        {(state) => (
          <ConfirmActionDialog
            title={t('agents.deleteTitle')}
            message={t('agents.deleteMessage', { name: state().agent.name })}
            onClose={() => setDialog(null)}
            onConfirm={() => {
              const agent = state().agent;
              setDialog(null);
              void remove(agent);
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'copyAgent' ? (dialog() as Extract<DialogState, { kind: 'copyAgent' }>) : null}>
        {(state) => (
          <ConfirmActionDialog
            title={t('common.copy')}
            message={t('agents.copyMessage', { name: state().agent.name })}
            confirmText={t('common.copy')}
            onClose={() => setDialog(null)}
            onConfirm={() => {
              const agent = state().agent;
              setDialog(null);
              void copy(agent);
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'publishAgent' ? (dialog() as Extract<DialogState, { kind: 'publishAgent' }>) : null}>
        {(state) => (
          <ConfirmActionDialog
            title={state().shared ? t('agents.publish') : t('agents.unpublish')}
            message={
              state().shared
                ? t('agents.publishMessage', { name: state().agent.name })
                : t('agents.unpublishMessage', { name: state().agent.name })
            }
            confirmText={state().shared ? t('agents.publish') : t('agents.unpublish')}
            onClose={() => setDialog(null)}
            onConfirm={() => {
              const agent = state().agent;
              const shared = state().shared;
              setDialog(null);
              void publish(agent, shared);
            }}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'moveAgent' ? (dialog() as Extract<DialogState, { kind: 'moveAgent' }>) : null}>
        {(state) => (
          <MoveAgentDialog
            agent={state().agent}
            groups={groupNames()}
            busy={moving()}
            onClose={() => {
              if (!moving()) setDialog(null);
            }}
            onConfirm={(groupName) => void moveAgent(state().agent, groupName)}
          />
        )}
      </Show>

      <Show when={dialog()?.kind === 'startShared' ? (dialog() as Extract<DialogState, { kind: 'startShared' }>) : null}>
        {(state) => (
          <SharedStartDialog
            detail={state().detail}
            onCancel={() => setDialog(null)}
            onContinue={() => {
              const detail = state().detail;
              setDialog(null);
              setPicker(detail);
            }}
          />
        )}
      </Show>

      <Show when={picker()}>
        <AgentProjectPicker
          workspaces={bootstrap()?.workspaces ?? []}
          busy={starting()}
          onClose={() => setPicker(null)}
          onPick={(workspaceId) => void pickProject(workspaceId)}
        />
      </Show>

      <Show when={info() === 'help'}>
        <HelpDialog onClose={() => setInfo(null)} />
      </Show>

      <Show when={info() === 'about'}>
        <AboutDialog onClose={() => setInfo(null)} />
      </Show>
    </div>
  );
}
import { createEffect, createMemo, createResource, For, on, onCleanup, onMount, Show, Switch, Match } from 'solid-js';

import { Icon } from '../../components/Icons';
import { SideResizer, type ResizeTarget } from '../../components/SideResizer';
import { t } from '../../i18n';
import {
  PROFILE_NAV_MIN_WIDTH,
  PROFILE_USERS_MIN_WIDTH,
  maxProfileNavWidth,
  maxProfileUsersWidth,
  persistProfileNavWidth,
  persistProfileUsersWidth,
  profileNavDragging,
  profileNavWidth,
  profileUsersDragging,
  profileUsersWidth,
  resetProfileNavWidth,
  resetProfileUsersWidth,
  setProfileLayoutWidth,
  setProfileNavDragging,
  setProfileNavWidth,
  setProfileUsersDragging,
  setProfileUsersWidth,
  syncProfileLayout,
} from '../../lib/profileLayout';
import { profileViewUserId, setProfileViewUserId } from '../../lib/profileView';
import { openSessions } from '../../lib/router';
import { projectWorkspaces } from '../../stores/app';
import { currentUser, listUsers } from '../../stores/auth';
import { DataTab } from '../settings/DataTab';
import { DeskPetTab } from '../settings/DeskPetTab';
import { GitCredentialsTab } from '../settings/GitCredentialsTab';
import { InviteTab } from '../settings/InviteTab';
import { McpTab } from '../settings/McpTab';
import { ModelTab } from '../settings/ModelTab';
import { NotifyTab } from '../settings/NotifyTab';
import { ProviderTab } from '../settings/ProviderTab';
import { RootsTab } from '../settings/RootsTab';
import { RuleTab } from '../settings/RuleTab';
import { SkillTab } from '../settings/SkillTab';
import { UsersTab } from '../settings/UsersTab';
import { WorkspaceTab } from '../settings/WorkspaceTab';
import { AccountInfoTab } from './AccountInfoTab';
import { ConnectorTab } from './ConnectorTab';
import { isCapabilityTab, profileGroups, profileTabs } from './tabs';
import { UsageTab } from './UsageTab';
import { UserListPane } from './UserListPane';

/**
 * 个人中心：设置类页面的唯一入口，作为独立视图渲染在主壳内。
 *
 * 导航按性质分组，模型接入置顶（它决定应用能否跑起来，而不配 Git 凭据或连接器应用照样能用）。
 * 规则 / 技能 / MCP 各自一页，不合并成一张表——三者字段与操作完全不同。
 * 能力类页签不提供「全局 / 工作区」作用域：条目跟着用户走。
 *
 * 布局按页签自适应：普通用户恒为「导航 + 内容」两栏；管理员在用户维度页签
 * （账号 / 词元用量 / Git 凭据 / 规则 / 技能 / MCP）多出一栏用户列表，
 * 点击用户后第三栏显示该用户的数据；切到系统级页签自动收回两栏，选中状态保留。
 */
export function Profile(props: { tab: string }) {
  const isAdmin = () => currentUser()?.isAdmin ?? false;

  /** 管理员选人用的用户列表；非管理员不请求。 */
  const [users, { refetch: refetchUsers }] = createResource(
    () => isAdmin(),
    async (admin) => (admin ? listUsers() : []),
  );

  // 退出管理态时清空视角，避免残留他人归属把列表过滤成空
  createEffect(
    on(isAdmin, (admin) => {
      if (!admin) setProfileViewUserId(null);
    }),
  );

  /** 当前用户可见的页签：非管理员看不到管理组。 */
  const allowedTabs = createMemo(() => profileTabs.filter((tab) => !tab.adminOnly || isAdmin()));

  /** 当前页签；id 非法时回退到第一个可见页签。 */
  const activeTab = createMemo(() => allowedTabs().find((tab) => tab.id === props.tab) ?? allowedTabs()[0]);

  /** 管理员在用户维度页签才显示第二栏用户列表；系统级页签自动收成两栏。 */
  const showUsersColumn = () => isAdmin() && activeTab().userScoped === true;

  /** 当前选中用户的展示名：列表未加载完时回落用户标识。 */
  const selectedUserLabel = () => {
    const id = profileViewUserId();
    if (!id) return '';
    const matched = (users() ?? []).find((user) => user.userId === id);
    return matched ? matched.displayName?.trim() || matched.userName : id;
  };

  const usersError = (): string | null => {
    const error = users.error;
    if (!error) return null;
    return error instanceof Error ? error.message : t('profile.users.loadError');
  };

  /** 用户下的项目工作区（不含知识库），顺序沿用首页拖动结果。 */
  const projects = () => projectWorkspaces();

  /** 需要工作区才能渲染表单，但当前一个都没有。 */
  const needWorkspace = () => !!activeTab().requiresWorkspace && projects().length === 0;

  /** 工作区类页签的作用域值；能力类页签不使用它。 */
  const workspaceScope = () => projects()[0]?.workspaceId ?? '';

  const workspaceLabel = (workspaceId: string): string => {
    const workspace = projects().find((item) => item.workspaceId === workspaceId);
    return workspace?.name || workspace?.rootPath || workspaceId;
  };

  const subtitle = () => {
    const tab = activeTab();
    if (isCapabilityTab(tab.id)) {
      return t('profile.capabilityHint');
    }
    if (tab.requiresWorkspace && workspaceScope()) {
      return workspaceLabel(workspaceScope());
    }
    return t('profile.subtitle');
  };

  let layoutRef: HTMLDivElement | undefined;

  // 分栏容器宽度随窗口缩放、应用侧栏收起而变化：交给 ResizeObserver 回填，宽度夹取才有真实分母
  onMount(() => {
    const element = layoutRef;
    if (!element) return;
    setProfileLayoutWidth(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (typeof width === 'number') setProfileLayoutWidth(width);
    });
    observer.observe(element);
    onCleanup(() => observer.disconnect());
  });

  // 页签在「用户维度 / 系统级」之间切换时列数会变，把两列宽度夹回允许区间
  createEffect(() => {
    const visible = showUsersColumn();
    syncProfileLayout(visible);
  });

  /** 导航栏接缝的拖拽目标。 */
  const navTarget: ResizeTarget = {
    width: () => profileNavWidth(),
    setWidth: (value) => setProfileNavWidth(value, showUsersColumn()),
    minWidth: PROFILE_NAV_MIN_WIDTH,
    maxWidth: () => maxProfileNavWidth(showUsersColumn()),
    dragging: profileNavDragging,
    setDragging: setProfileNavDragging,
    persist: persistProfileNavWidth,
    reset: () => resetProfileNavWidth(showUsersColumn()),
  };

  /** 用户列表接缝的拖拽目标。 */
  const usersTarget: ResizeTarget = {
    width: () => profileUsersWidth(),
    setWidth: setProfileUsersWidth,
    minWidth: PROFILE_USERS_MIN_WIDTH,
    maxWidth: maxProfileUsersWidth,
    dragging: profileUsersDragging,
    setDragging: setProfileUsersDragging,
    persist: persistProfileUsersWidth,
    reset: resetProfileUsersWidth,
  };

  // 页签切换时回到顶部：从长列表切到短表单时不该停在半空
  let bodyRef: HTMLDivElement | undefined;
  createEffect(
    on(
      () => activeTab().id,
      () => bodyRef?.scrollTo({ top: 0 }),
    ),
  );

  return (
    <div class="profile-page">
      <div
        class="settings-layout"
        ref={layoutRef}
        style={{
          '--profile-nav-width': `${profileNavWidth()}px`,
          '--profile-users-width': `${profileUsersWidth()}px`,
        }}
      >
        <div class="settings-nav">
          <For each={profileGroups}>
            {(group) => (
              <Show when={allowedTabs().some((tab) => tab.group === group.id)}>
                <div class="settings-group">{t(group.labelKey)}</div>
                <For each={allowedTabs().filter((tab) => tab.group === group.id)}>
                  {(tab) => (
                    <a
                      class="nav-item"
                      classList={{ active: tab.id === activeTab().id }}
                      href={`#/profile/${tab.id}`}
                    >
                      <Icon name={tab.icon} size={16} />
                      {t(tab.labelKey)}
                    </a>
                  )}
                </For>
              </Show>
            )}
          </For>

          <div class="profile-nav-back">
            <button class="nav-item" onClick={openSessions}>
              <Icon name="arrow-left" size={16} />
              {t('profile.backToSessions')}
            </button>
          </div>
        </div>

        <SideResizer label={t('profile.resizer.nav')} target={navTarget} />

        <Show when={showUsersColumn()}>
          <div class="profile-users">
            <UserListPane
              users={users() ?? []}
              loading={users.loading}
              error={usersError()}
              activeUserId={profileViewUserId()}
              selfUserId={currentUser()?.userId ?? null}
              onSelect={(userId) => setProfileViewUserId(userId)}
              onRetry={() => void refetchUsers()}
            />
          </div>
          <SideResizer label={t('profile.resizer.users')} target={usersTarget} />
        </Show>

        <div class="settings-body" ref={bodyRef}>
          <div class="settings-head profile-page-head">
            <div>
              <div class="dialog-title">{t(activeTab().labelKey)}</div>
              <div class="dialog-sub">{subtitle()}</div>
            </div>
            <Show when={showUsersColumn() && (profileViewUserId() || activeTab().id !== 'account')}>
              <div class="profile-view-target">
                <Show when={profileViewUserId()} fallback={<span>{t('profile.users.allUsersView')}</span>}>
                  <span>{t('profile.viewAs.prefix')}</span>
                  <b>{selectedUserLabel()}</b>
                </Show>
              </div>
            </Show>
          </div>

          <Show
            when={!needWorkspace()}
            fallback={
              <div class="notice warn">
                <Icon name="alert" size={16} />
                <span>{t('settings.noWorkspace')}</span>
              </div>
            }
          >
            <Switch>
              <Match when={activeTab().id === 'provider'}>
                <ProviderTab />
              </Match>
              <Match when={activeTab().id === 'model'}>
                <ModelTab />
              </Match>
              <Match when={activeTab().id === 'account'}>
                <AccountInfoTab />
              </Match>
              <Match when={activeTab().id === 'usage'}>
                <UsageTab />
              </Match>
              <Match when={activeTab().id === 'git-credentials'}>
                <GitCredentialsTab />
              </Match>
              <Match when={activeTab().id === 'connector'}>
                <ConnectorTab />
              </Match>
              <Match when={activeTab().id === 'rule'}>
                <RuleTab />
              </Match>
              <Match when={activeTab().id === 'skill'}>
                <SkillTab />
              </Match>
              <Match when={activeTab().id === 'mcp'}>
                <McpTab />
              </Match>
              <Match when={activeTab().id === 'workspace'}>
                <WorkspaceTab workspaceId={workspaceScope()} />
              </Match>
              <Match when={activeTab().id === 'notify'}>
                <NotifyTab />
              </Match>
              <Match when={activeTab().id === 'desk-pet'}>
                <DeskPetTab />
              </Match>
              <Match when={activeTab().id === 'data'}>
                <DataTab />
              </Match>
              <Match when={activeTab().id === 'users'}>
                <UsersTab />
              </Match>
              <Match when={activeTab().id === 'invites'}>
                <InviteTab />
              </Match>
              <Match when={activeTab().id === 'roots'}>
                <RootsTab />
              </Match>
            </Switch>
          </Show>
        </div>
      </div>
    </div>
  );
}

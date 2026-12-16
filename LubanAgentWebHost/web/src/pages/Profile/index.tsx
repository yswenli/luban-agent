import { createEffect, createMemo, createResource, For, on, Show, Switch, Match } from 'solid-js';

import { Icon } from '../../components/Icons';
import { t } from '../../i18n';
import {
  capabilityApi,
  capabilityOwnerView,
  setCapabilityOwnerView,
} from '../../lib/capability';
import { bootstrap, projectWorkspaces } from '../../stores/app';
import { currentUser } from '../../stores/auth';
import { AccountTab } from '../settings/AccountTab';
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
import { ConnectorTab } from './ConnectorTab';
import { isCapabilityTab, profileGroups, profileTabs } from './tabs';
import { UsageTab } from './UsageTab';

/**
 * 个人中心：设置类页面的唯一入口。
 *
 * 导航按性质分组，模型接入置顶（它决定应用能否跑起来，而不配 Git 凭据或连接器应用照样能用）。
 * 规则 / 技能 / MCP 各自一页，不合并成一张表——三者字段与操作完全不同。
 * 能力类页签不提供「全局 / 工作区」作用域：条目跟着用户走。
 */
export function Profile(props: {
  /** 当前页签 id。 */
  tab: string;
  /** 关闭回到打开前的视图。 */
  onClose: () => void;
}) {
  const isAdmin = () => currentUser()?.isAdmin ?? false;

  /** 管理员切换视角用的归属用户；非管理员不请求。 */
  const [owners] = createResource(
    () => isAdmin(),
    async (admin) => (admin ? capabilityApi.owners() : []),
  );

  // 退出管理态时清空视角，避免残留他人归属把列表过滤成空
  createEffect(
    on(isAdmin, (admin) => {
      if (!admin) setCapabilityOwnerView(null);
    }),
  );

  /** 当前用户可见的页签：非管理员看不到管理组。 */
  const allowedTabs = createMemo(() => profileTabs.filter((tab) => !tab.adminOnly || isAdmin()));

  /** 当前页签；id 非法时回退到第一个可见页签。 */
  const activeTab = createMemo(() => allowedTabs().find((tab) => tab.id === props.tab) ?? allowedTabs()[0]);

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

  // 页签切换时回到顶部：从长列表切到短表单时不该停在半空
  let bodyRef: HTMLDivElement | undefined;
  createEffect(
    on(
      () => activeTab().id,
      () => bodyRef?.scrollTo({ top: 0 }),
    ),
  );

  return (
    <div class="overlay" onClick={() => props.onClose()}>
      <div class="overlay-panel" onClick={(event) => event.stopPropagation()}>
        <div class="settings-head">
          <div>
            <div class="dialog-title">{t('profile.title')}</div>
            <div class="dialog-sub">{t('profile.subtitle')}</div>
          </div>
          <button class="icon-btn" title={t('settings.close')} onClick={() => props.onClose()}>
            <Icon name="close" size={17} />
          </button>
        </div>

        <div class="settings-layout">
          <div class="settings-nav">
            <Show when={isAdmin()}>
              <div class="settings-group">{t('profile.group.viewAs')}</div>
              <select
                class="input owner-switcher"
                value={capabilityOwnerView() ?? ''}
                onChange={(event) => setCapabilityOwnerView(event.currentTarget.value || null)}
              >
                <option value="">{t('capability.owner.self')}</option>
                <For each={owners() ?? []}>
                  {(owner) => <option value={owner.userId}>{owner.displayName || owner.userId}</option>}
                </For>
              </select>
            </Show>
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
          </div>

          <div class="settings-body" ref={bodyRef}>
            <div class="settings-head">
              <div>
                <div class="dialog-title">{t(activeTab().labelKey)}</div>
                <div class="dialog-sub">{subtitle()}</div>
              </div>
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
                  <AccountTab />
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
    </div>
  );
}
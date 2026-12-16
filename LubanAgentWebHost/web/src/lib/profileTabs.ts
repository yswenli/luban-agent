import type { IconName } from '../components/Icons';
import type { MessageKey } from '../i18n';

/** 个人中心导航分组标识。 */
export type ProfileGroupId = 'model' | 'personal' | 'credential' | 'capability' | 'environment' | 'admin';

/** 导航分组顺序与标题。模型接入置顶：它决定应用能否跑起来。 */
export const profileGroups: { id: ProfileGroupId; labelKey: MessageKey }[] = [
  { id: 'model', labelKey: 'profile.group.model' },
  { id: 'personal', labelKey: 'profile.group.personal' },
  { id: 'credential', labelKey: 'profile.group.credential' },
  { id: 'capability', labelKey: 'profile.group.capability' },
  { id: 'environment', labelKey: 'profile.group.environment' },
  { id: 'admin', labelKey: 'profile.group.admin' },
];

/** 个人中心页签定义。 */
export interface ProfileTabDef {
  id: string;
  /** 展示名走词表：模块级常量不能存已翻译的字符串，否则切换语言后列表不刷新。 */
  labelKey: MessageKey;
  icon: IconName;
  group: ProfileGroupId;
  /** 仅管理员可见；非管理员连入口都不显示。 */
  adminOnly?: boolean;
  /** 需要已选工作区才能渲染表单。 */
  requiresWorkspace?: boolean;
}

/**
 * 全部页签。
 *
 * 规则 / 技能 / MCP 三者各自独立成页：它们的字段集合与操作完全不同
 * （规则是触发条件与优先级，技能是正文与文件树，MCP 是传输与目标），
 * 共用一张表只会逼出一堆条件分支。归属与可见性规则是三者唯一共用的部分。
 */
export const profileTabs: ProfileTabDef[] = [
  { id: 'provider', labelKey: 'settings.tab.provider', icon: 'folder', group: 'model' },
  { id: 'model', labelKey: 'settings.tab.model', icon: 'brain', group: 'model' },
  { id: 'account', labelKey: 'settings.tab.account', icon: 'user', group: 'personal' },
  { id: 'usage', labelKey: 'profile.tab.usage', icon: 'grid', group: 'personal' },
  { id: 'git-credentials', labelKey: 'settings.tab.gitCredentials', icon: 'git', group: 'credential' },
  { id: 'connector', labelKey: 'profile.tab.connector', icon: 'terminal', group: 'credential' },
  { id: 'rule', labelKey: 'settings.tab.rule', icon: 'shield', group: 'capability' },
  { id: 'skill', labelKey: 'settings.tab.skill', icon: 'spark', group: 'capability' },
  { id: 'mcp', labelKey: 'settings.tab.mcp', icon: 'terminal', group: 'capability' },
  { id: 'workspace', labelKey: 'settings.tab.workspace', icon: 'file', group: 'environment', requiresWorkspace: true },
  { id: 'notify', labelKey: 'settings.tab.notify', icon: 'bell', group: 'environment' },
  { id: 'desk-pet', labelKey: 'settings.tab.deskPet', icon: 'pet', group: 'environment' },
  { id: 'data', labelKey: 'settings.tab.data', icon: 'grid', group: 'environment' },
  { id: 'users', labelKey: 'settings.tab.users', icon: 'shield', group: 'admin', adminOnly: true },
  { id: 'invites', labelKey: 'settings.tab.invites', icon: 'key', group: 'admin', adminOnly: true },
  { id: 'roots', labelKey: 'settings.tab.roots', icon: 'folder', group: 'admin', adminOnly: true },
];

/** 能力类页签：这三个页面共用归属与可见性规则，但不共用表格。 */
export const capabilityTabIds = ['rule', 'skill', 'mcp'] as const;

/** 判断页签 id 是否为能力类。 */
export function isCapabilityTab(id: string): boolean {
  return (capabilityTabIds as readonly string[]).includes(id);
}
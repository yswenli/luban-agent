import type { IconName } from '../../components/Icons';
import type { MessageKey } from '../../i18n';

/** 导航分组标识。 */
export type ProfileGroupId = 'model' | 'personal' | 'credential' | 'capability' | 'env' | 'admin';

/** 页签定义。 */
export interface ProfileTab {
  id: string;
  /** 展示名走词表：模块级常量不能存已翻译的字符串，否则切换语言后列表不刷新。 */
  labelKey: MessageKey;
  icon: IconName;
  group: ProfileGroupId;
  /** 是否提供「全局 + 工作区」作用域下拉。能力类页签不给：条目跟着用户走，只有个人归属。 */
  scoped?: boolean;
  /** 仅管理员可见；非管理员连入口都不显示。 */
  adminOnly?: boolean;
  /** 是否按用户维度展示：管理员选中用户后，本页第三栏只显示该用户的数据。 */
  userScoped?: boolean;
}

/**
 * 导航分组顺序与标题。模型接入置顶：它决定应用能否跑起来，
 * 而不配 Git 凭据或连接器应用照样能用。
 */
export const profileGroups: { id: ProfileGroupId; labelKey: MessageKey }[] = [
  { id: 'model', labelKey: 'profile.group.model' },
  { id: 'personal', labelKey: 'profile.group.personal' },
  { id: 'credential', labelKey: 'profile.group.credential' },
  { id: 'capability', labelKey: 'profile.group.capability' },
  { id: 'env', labelKey: 'profile.group.env' },
  { id: 'admin', labelKey: 'profile.group.admin' },
];

/**
 * 全部页签，数组顺序即侧栏顺序，每个 id 只出现一次。
 *
 * 规则 / 技能 / MCP 各自独立成页：规则是触发条件与优先级、技能是正文与文件树、
 * MCP 是传输与目标，字段集合完全不同，共用一张表只会逼出一堆条件分支。
 */
export const profileTabs: ProfileTab[] = [
  { id: 'provider', labelKey: 'settings.tab.provider', icon: 'folder', group: 'model', userScoped: true },
  { id: 'model', labelKey: 'settings.tab.model', icon: 'brain', group: 'model', userScoped: true },
  { id: 'account', labelKey: 'settings.tab.account', icon: 'user', group: 'personal', userScoped: true },
  { id: 'usage', labelKey: 'profile.tab.usage', icon: 'grid', group: 'personal', userScoped: true },
  { id: 'git-credentials', labelKey: 'settings.tab.gitCredentials', icon: 'git', group: 'credential', userScoped: true },
  { id: 'connector', labelKey: 'profile.tab.connector', icon: 'connector', group: 'credential', userScoped: true },
  { id: 'rule', labelKey: 'settings.tab.rule', icon: 'shield', group: 'capability' },
  { id: 'skill', labelKey: 'settings.tab.skill', icon: 'skill-diamond', group: 'capability' },
  { id: 'mcp', labelKey: 'settings.tab.mcp', icon: 'mcp', group: 'capability' },
  { id: 'notify', labelKey: 'settings.tab.notify', icon: 'bell', group: 'env' },
  { id: 'desk-pet', labelKey: 'settings.tab.deskPet', icon: 'pet', group: 'env' },
  { id: 'environment', labelKey: 'settings.tab.environment', icon: 'settings', group: 'env', adminOnly: true },
  { id: 'data', labelKey: 'settings.tab.data', icon: 'chart', group: 'env', adminOnly: true },
  { id: 'invites', labelKey: 'settings.tab.invites', icon: 'key', group: 'admin', adminOnly: true },
  { id: 'roots', labelKey: 'settings.tab.roots', icon: 'folder', group: 'admin', adminOnly: true },
  // 系统级配置（进程内所有用户共用），不设 userScoped，否则管理员会多出第三栏用户列表
  { id: 'agent-config', labelKey: 'settings.tab.agentConfig', icon: 'settings', group: 'admin', adminOnly: true },
];

/** 能力类页签：共用归属与可见性规则，但不共用表格。 */
export const capabilityTabIds = ['rule', 'skill', 'mcp'] as const;

/** 判断页签 id 是否为能力类。 */
export function isCapabilityTab(id: string): boolean {
  return (capabilityTabIds as readonly string[]).includes(id);
}
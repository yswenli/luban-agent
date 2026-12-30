/**
 * 活动汇总的工具归类：把「工具 N 次」拆成用户一眼能看懂的**动作项**。
 *
 * 归类依据是框架与产品实际暴露的工具名：
 * - 显式命名的短名（`Read` / `Bash` / `WebFetch` …）：见各 Plugin 的 `AIFunctionFactoryHelper.Create(..., name:)`；
 * - 其余按 C# 方法名暴露并带 `Async` 后缀（`GrepAsync` / `GetFileInfoAsync`），查表前统一剥掉后缀；
 * - MCP 固定 `mcp_{server}_{tool}` 前缀，另有 `mcp_list_resources` / `mcp_read_resource`。
 *
 * 新增工具或改名时只改 `ACTIVITY_FACTS` 这张表，`classifyTool` 与 `summarizeActivityFacts` 不必动。
 */
import type { MessageKey } from '../i18n';

/** 动作类别：数组顺序即汇总行里的展示顺序。 */
export type ActivityFactKey =
  | 'read'
  | 'edit'
  | 'list'
  | 'search'
  | 'run'
  | 'output'
  | 'fetch'
  | 'browser'
  | 'shot'
  | 'mcp'
  | 'git'
  | 'other';

export interface ActivityFact {
  key: ActivityFactKey;
  /** 汇总行图标名（取 `Icons.tsx` 已有的线性图标）。 */
  icon: string;
  /** 计数文案键，形如「读取 {count} 个文件」。 */
  labelKey: MessageKey;
  /** 收录的工具名（归一化后的短名）；同时用作悬停明细。`other` 为兜底类，留空。 */
  tools: readonly string[];
}

export const ACTIVITY_FACTS: readonly ActivityFact[] = [
  {
    key: 'read',
    icon: 'eye',
    labelKey: 'chat.activityRead',
    tools: ['Read', 'ReadSpreadsheet', 'ReadFile', 'GetFileInfo', 'ReadIndex', 'ReadPage', 'LogStats', 'LogSlice'],
  },
  {
    key: 'edit',
    icon: 'pencil',
    labelKey: 'chat.activityEdit',
    tools: [
      'Write',
      'WriteFile',
      'Edit',
      'EditFile',
      'MultiEdit',
      'MultiEditFile',
      'BatchEdit',
      'CreateDirectory',
      'CopyFile',
      'MoveFile',
      'DeleteFile',
      'DeleteDirectory',
      'SavePage',
      'DeletePage',
    ],
  },
  {
    key: 'list',
    icon: 'folder',
    labelKey: 'chat.activityList',
    tools: ['LS', 'ListDirectory', 'GetWorkspaceOverview'],
  },
  {
    key: 'search',
    icon: 'search',
    labelKey: 'chat.activitySearch',
    tools: ['Grep', 'Glob', 'SearchFiles', 'SearchCode', 'Search', 'LogGrep'],
  },
  {
    key: 'run',
    icon: 'terminal',
    labelKey: 'chat.activityRun',
    tools: ['Bash', 'RunShell', 'RunPython', 'RunLua'],
  },
  {
    // 后台进程的查看与结束：不算「运行命令」，单列；与生成中指示里 BashOutput/KillShell 同属终端图标
    key: 'output',
    icon: 'terminal',
    labelKey: 'chat.activityOutput',
    tools: ['BashOutput', 'KillShell'],
  },
  {
    key: 'fetch',
    icon: 'globe',
    labelKey: 'chat.activityFetch',
    tools: ['WebFetch', 'FetchUrl'],
  },
  {
    key: 'browser',
    icon: 'monitor',
    labelKey: 'chat.activityBrowser',
    tools: ['Navigate', 'Click', 'TypeText', 'GetContent', 'WaitForSelector', 'GetCurrentUrl'],
  },
  {
    key: 'shot',
    icon: 'camera',
    labelKey: 'chat.activityShot',
    tools: ['Screenshot'],
  },
  {
    // MCP 工具名带服务器前缀，按前缀归类，不逐条登记（见 classifyTool）
    key: 'mcp',
    icon: 'mcp',
    labelKey: 'chat.activityMcp',
    tools: [],
  },
  {
    key: 'git',
    icon: 'git',
    labelKey: 'chat.activityGit',
    tools: [
      'GitRead',
      'GitStatus',
      'GitDiff',
      'GitLog',
      'GitShow',
      'GitBranchList',
      'GitRemoteList',
      'GitBlame',
      'GitStashList',
      'GitAdd',
      'GitCommit',
      'GitCheckout',
      'GitSwitch',
      'GitBranchCreate',
      'GitCherryPick',
      'GitRevert',
      'GitRestore',
      'GitMerge',
      'GitStash',
      'GitInit',
      'GitClone',
      'GitFetch',
      'GitPull',
      'GitPush',
      'GitReset',
      'GitRebase',
      'GitClean',
      'EnterWorktree',
      'FinishWorktree',
      'AbandonWorktree',
      'WorktreeStatus',
    ],
  },
  {
    // 兜底类：技能、待办、记忆、子智能体、提问、上下文压缩、连接器/MCP 管理、检索索引等
    key: 'other',
    icon: 'toolbox',
    labelKey: 'chat.activityOther',
    tools: [],
  },
];

const FACT_BY_KEY = new Map<ActivityFactKey, ActivityFact>(ACTIVITY_FACTS.map((fact) => [fact.key, fact]));

const FACT_BY_TOOL = new Map<string, ActivityFactKey>();
for (const fact of ACTIVITY_FACTS) {
  for (const tool of fact.tools) FACT_BY_TOOL.set(tool, fact.key);
}

/** 工具名归一化：显式命名的工具是短名，其余按 C# 方法名暴露、带 `Async` 后缀。 */
export function normalizeToolName(name: string): string {
  return name.endsWith('Async') ? name.slice(0, -'Async'.length) : name;
}

/** 单个工具名归到哪一类；未登记的工具落 `other`。 */
export function classifyTool(toolName: string): ActivityFactKey {
  const name = normalizeToolName(toolName.trim());
  const known = FACT_BY_TOOL.get(name);
  if (known) return known;
  // MCP：`mcp_{server}_{tool}` 与 `mcp_list_resources` / `mcp_read_resource`
  if (name.startsWith('mcp_')) return 'mcp';
  // Git：对外名成套 GitXxx，另有三枚 worktree 工具不带 Git 前缀（已在表内登记）
  if (/^Git[A-Z]/.test(name)) return 'git';
  return 'other';
}

export interface ActivityFactCount {
  fact: ActivityFact;
  count: number;
}

/** 按类别计数：只返回出现过的类别，顺序与 `ACTIVITY_FACTS` 一致（零计数项不占位）。 */
export function summarizeActivityFacts(toolNames: readonly string[]): ActivityFactCount[] {
  const counts = new Map<ActivityFactKey, number>();
  for (const name of toolNames) {
    const key = classifyTool(name);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const result: ActivityFactCount[] = [];
  for (const fact of ACTIVITY_FACTS) {
    const count = counts.get(fact.key) ?? 0;
    if (count > 0) result.push({ fact, count });
  }
  return result;
}

/** 类别定义（测试与界面共用，避免各处再建一份 Map）。 */
export function activityFact(key: ActivityFactKey): ActivityFact {
  const fact = FACT_BY_KEY.get(key);
  if (!fact) throw new Error(`unknown activity fact: ${key}`);
  return fact;
}

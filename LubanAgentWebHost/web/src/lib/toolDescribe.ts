/**
 * 工具调用的统一「人话」描述。
 *
 * 会话页的工具组摘要、工具卡收起行、底部实时状态行，以及子智能体活动弹窗共用这一份口径：
 * 工具名 → 图标 + 动作词（完成态 / 进行时）+ 从参数里提取的对象（文件、搜索词、命令、URL…）。
 *
 * 背景：工具组标题过去只显示「工具调用 N 次」，工具卡只显示英文原始工具名与整段 JSON，
 * 用户在明细列表里看不出 Agent 具体做了什么。实时状态行虽然已有一张提示表，但没有复用到历史明细。
 *
 * 参数来源有两种形态，都要兼容：
 * - 主会话：`argumentsText` 是 pretty-print 后的参数 JSON（实时帧与历史落库 `tool_calls` 同构）；
 * - 子智能体活动流：`args` 是框架侧压缩过的单行文本，不一定是 JSON，解析失败时直接压成摘要。
 *
 * 新增工具或改名时只改 `SPECS` 表；未登记工具按 MCP / Git / 审查 / 兜底分类处理。
 */
import type { MessageKey } from '../i18n';

/**
 * 工具名归一化：显式命名的工具是短名（`Read` / `Glob` / `Bash`），
 * 其余按 C# 方法名暴露、带 `Async` 后缀（`GrepAsync` / `GetFileInfoAsync`）。
 *
 * 与 `activityFacts.ts` 的 `normalizeToolName` 保持同口径；这里内联是为了让本模块
 * 不产生运行时相对导入，node --experimental-strip-types 可直接跑单测。
 */
function normalizeToolName(name: string): string {
  return name.endsWith('Async') ? name.slice(0, -'Async'.length) : name;
}

/** 参数解析结果：`ok=false` 时 `raw` 仍保留原文，供纯文本形态降级展示。 */
export interface ToolArgumentsParse {
  ok: boolean;
  args: Record<string, unknown>;
  raw: string;
}

/** 解析工具参数 JSON；空串、非法 JSON、非对象都返回空表，不抛异常。 */
export function parseToolArgumentsDetailed(text?: string | null): ToolArgumentsParse {
  const raw = (text ?? '').trim();
  if (!raw) return { ok: false, args: {}, raw: '' };
  try {
    const value = JSON.parse(raw) as unknown;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return { ok: true, args: value as Record<string, unknown>, raw };
    }
    return { ok: false, args: {}, raw };
  } catch {
    return { ok: false, args: {}, raw };
  }
}

/** 兼容旧调用：非法 / 空参数返回空对象。 */
export function parseToolArguments(text?: string | null): Record<string, unknown> {
  return parseToolArgumentsDetailed(text).args;
}

/** 压掉换行与连续空白，避免单行摘要被参数里的缩进撑成多行。 */
function collapse(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** 单行截断（与 lib/format.ts 的 truncate 同口径，这里内联以保持本模块可被 node 单测直接加载）。 */
function truncateText(text: string, max: number): string {
  const value = collapse(text);
  return value.length <= max ? value : `${value.slice(0, Math.max(0, max - 1))}…`;
}

/** 路径只留末段文件名；取不到分隔符时原样返回。 */
function basename(path: string): string {
  const parts = path.split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] ?? path;
}

/** 按候选字段顺序取第一个非空字符串；数字 / 布尔转字符串。 */
function firstString(args: Record<string, unknown>, fields: readonly string[]): string {
  for (const field of fields) {
    const value = args[field];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  }
  return '';
}

/** 工具描述规格：字段名与框架实际参数对齐（见 GrepGuardToolInterceptor / ReadDedupToolInterceptor）。 */
interface ToolDescribeSpec {
  icon: string;
  /** 完成态动作词，用于明细行与组头摘要（如「编辑文件」）。 */
  actionKey: MessageKey;
  /** 进行时动作词，用于底部实时状态行（如「正在编辑文件」）。 */
  liveKey: MessageKey;
  /** 主对象候选字段，按序取第一个非空值。 */
  fields?: readonly string[];
  /** 主对象是路径：只展示末段文件名（悬停 title 可看全路径）。 */
  basename?: boolean;
  /** 副对象候选字段（如 Grep 的搜索范围 / glob），命中值用 ` · ` 拼接。 */
  secondaryFields?: readonly string[];
  /** JSON 解析失败（子智能体压缩文本）时，是否把原始文本压成对象；默认 true。 */
  plainFallback?: boolean;
  /** 取不到对象时用归一化工具名当对象（Git / MCP / 未知工具）。 */
  nameSubject?: boolean;
}

const FILE_FIELDS = ['path', 'filePath', 'file', 'fileName'] as const;

const SPECS: Record<string, ToolDescribeSpec> = {
  // 查看：读文件、列目录、文件信息、工作区概览
  Read: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  ReadSpreadsheet: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  ReadFile: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  GetFileInfo: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  ReadIndex: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  ReadPage: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  LogStats: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  LogSlice: { icon: 'eye', actionKey: 'chat.toolActionRead', liveKey: 'chat.liveReading', fields: FILE_FIELDS, basename: true },
  LS: { icon: 'folder', actionKey: 'chat.toolActionList', liveKey: 'chat.liveReading', fields: ['path', 'directory', 'dir', ...FILE_FIELDS], basename: true },
  ListDirectory: { icon: 'folder', actionKey: 'chat.toolActionList', liveKey: 'chat.liveReading', fields: ['path', 'directory', 'dir'], basename: true },
  GetWorkspaceOverview: { icon: 'folder', actionKey: 'chat.toolActionList', liveKey: 'chat.liveReading', fields: ['rootPath', 'path'], basename: true },

  // 网页抓取
  WebFetch: { icon: 'globe', actionKey: 'chat.toolActionFetch', liveKey: 'chat.liveFetching', fields: ['url', 'uri', 'href'] },
  FetchUrl: { icon: 'globe', actionKey: 'chat.toolActionFetch', liveKey: 'chat.liveFetching', fields: ['url', 'uri', 'href'] },

  // 检索：Grep 的主对象是正则 / 关键字，范围（path/rootPath）与文件过滤（glob/filePattern）放副对象
  Grep: {
    icon: 'search',
    actionKey: 'chat.toolActionSearch',
    liveKey: 'chat.liveSearching',
    fields: ['pattern', 'query', 'keyword', 'searchText'],
    secondaryFields: ['rootPath', 'path', 'directory', 'filePattern', 'glob'],
  },
  SearchFiles: {
    icon: 'search',
    actionKey: 'chat.toolActionSearch',
    liveKey: 'chat.liveSearching',
    fields: ['pattern', 'query', 'keyword', 'searchText'],
    secondaryFields: ['rootPath', 'path', 'directory', 'glob', 'filePattern'],
  },
  SearchCode: {
    icon: 'search',
    actionKey: 'chat.toolActionSearch',
    liveKey: 'chat.liveSearching',
    fields: ['pattern', 'query', 'keyword', 'searchText'],
    secondaryFields: ['rootPath', 'path', 'directory', 'glob', 'filePattern'],
  },
  Search: {
    icon: 'search',
    actionKey: 'chat.toolActionSearch',
    liveKey: 'chat.liveSearching',
    fields: ['pattern', 'query', 'keyword', 'searchText'],
    secondaryFields: ['rootPath', 'path', 'directory', 'glob', 'filePattern'],
  },
  LogGrep: {
    icon: 'search',
    actionKey: 'chat.toolActionSearch',
    liveKey: 'chat.liveSearching',
    fields: ['pattern', 'query', 'keyword'],
    secondaryFields: ['path', 'file', 'glob', 'filePattern'],
  },
  Glob: { icon: 'search', actionKey: 'chat.toolActionGlob', liveKey: 'chat.liveFinding', fields: ['pattern', 'glob', 'query', 'path'] },

  // 编辑：写入、替换、增删、移动
  Write: { icon: 'pencil', actionKey: 'chat.toolActionWrite', liveKey: 'chat.liveWriting', fields: FILE_FIELDS, basename: true },
  WriteFile: { icon: 'pencil', actionKey: 'chat.toolActionWrite', liveKey: 'chat.liveWriting', fields: FILE_FIELDS, basename: true },
  Edit: { icon: 'pencil', actionKey: 'chat.toolActionEdit', liveKey: 'chat.liveEditing', fields: FILE_FIELDS, basename: true },
  EditFile: { icon: 'pencil', actionKey: 'chat.toolActionEdit', liveKey: 'chat.liveEditing', fields: FILE_FIELDS, basename: true },
  MultiEdit: { icon: 'pencil', actionKey: 'chat.toolActionEdit', liveKey: 'chat.liveEditing', fields: FILE_FIELDS, basename: true },
  MultiEditFile: { icon: 'pencil', actionKey: 'chat.toolActionEdit', liveKey: 'chat.liveEditing', fields: FILE_FIELDS, basename: true },
  BatchEdit: { icon: 'pencil', actionKey: 'chat.toolActionEdit', liveKey: 'chat.liveEditing', fields: FILE_FIELDS, basename: true },
  CreateDirectory: { icon: 'pencil', actionKey: 'chat.toolActionMkdir', liveKey: 'chat.liveEditing', fields: ['path', 'directory', 'dir'], basename: true },
  CopyFile: { icon: 'pencil', actionKey: 'chat.toolActionCopy', liveKey: 'chat.liveEditing', fields: ['destPath', 'destination', 'to', ...FILE_FIELDS], basename: true },
  MoveFile: { icon: 'pencil', actionKey: 'chat.toolActionMove', liveKey: 'chat.liveEditing', fields: ['destPath', 'destination', 'to', ...FILE_FIELDS], basename: true },
  DeleteFile: { icon: 'trash', actionKey: 'chat.toolActionDelete', liveKey: 'chat.liveDeleting', fields: FILE_FIELDS, basename: true },
  DeleteDirectory: { icon: 'trash', actionKey: 'chat.toolActionDelete', liveKey: 'chat.liveDeleting', fields: ['path', 'directory', 'dir'], basename: true },

  // 执行：命令、脚本、后台进程
  Bash: { icon: 'terminal', actionKey: 'chat.toolActionRun', liveKey: 'chat.liveRunning', fields: ['command', 'cmd', 'script'] },
  RunShell: { icon: 'terminal', actionKey: 'chat.toolActionRun', liveKey: 'chat.liveRunning', fields: ['command', 'cmd', 'script'] },
  RunPython: { icon: 'terminal', actionKey: 'chat.toolActionScript', liveKey: 'chat.liveRunning', fields: ['command', 'code', 'script', 'file', 'path'] },
  RunLua: { icon: 'terminal', actionKey: 'chat.toolActionScript', liveKey: 'chat.liveRunning', fields: ['command', 'code', 'script', 'file', 'path'] },
  BashOutput: { icon: 'terminal', actionKey: 'chat.toolActionOutput', liveKey: 'chat.liveRunning', plainFallback: false },
  KillShell: { icon: 'terminal', actionKey: 'chat.toolActionKill', liveKey: 'chat.liveRunning', plainFallback: false },

  // 浏览器与截图
  Navigate: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser', fields: ['url', 'uri'] },
  Click: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser', fields: ['selector', 'element', 'text', 'url'] },
  TypeText: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser', fields: ['text', 'selector'] },
  GetContent: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser', fields: ['url', 'selector'] },
  WaitForSelector: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser', fields: ['selector'] },
  GetCurrentUrl: { icon: 'monitor', actionKey: 'chat.toolActionBrowser', liveKey: 'chat.liveBrowser' },
  Screenshot: { icon: 'camera', actionKey: 'chat.toolActionShot', liveKey: 'chat.liveOther', fields: FILE_FIELDS, basename: true },
};

/** 未登记工具的兜底规格：MCP / Git / 审查类 / 普通工具。 */
function fallbackSpec(name: string): ToolDescribeSpec {
  if (name.startsWith('mcp_')) {
    return { icon: 'mcp', actionKey: 'chat.toolActionMcp', liveKey: 'chat.liveMcp', nameSubject: true, plainFallback: false };
  }
  if (/^Git[A-Z]/.test(name) || ['EnterWorktree', 'FinishWorktree', 'AbandonWorktree', 'WorktreeStatus'].includes(name)) {
    return { icon: 'git', actionKey: 'chat.toolActionGit', liveKey: 'chat.liveGit', nameSubject: true, plainFallback: false };
  }
  if (/review|audit|scan/i.test(name)) {
    return { icon: 'search', actionKey: 'chat.toolActionReview', liveKey: 'chat.liveReviewing', nameSubject: true };
  }
  return { icon: 'toolbox', actionKey: 'chat.toolActionOther', liveKey: 'chat.liveOther', nameSubject: true };
}

/** MCP 工具名 `mcp_{server}_{tool}` 转成 `server/tool`，便于在一行里看出是哪个服务的哪个工具。 */
function mcpDisplayName(name: string): string {
  const rest = name.startsWith('mcp_') ? name.slice('mcp_'.length) : name;
  const index = rest.indexOf('_');
  return index > 0 ? `${rest.slice(0, index)}/${rest.slice(index + 1)}` : rest;
}

/** 一条工具调用的展示描述；所有字段都已做过单行截断，可直接绑定到界面。 */
export interface ToolDescriptor {
  /** 原始工具名（可能带 Async 后缀），用于 title 与弱化展示。 */
  rawName: string;
  /** 归一化后的工具名（剥掉 Async 后缀）。 */
  name: string;
  icon: string;
  /** 完成态动作词键。 */
  actionKey: MessageKey;
  /** 进行时动作词键。 */
  liveKey: MessageKey;
  /** 主对象（文件名 / 搜索词 / 命令 / URL / 工具名）；取不到为空串。 */
  subject: string;
  /** 主对象未截断原文（路径仍取末段文件名），供悬停提示显示完整内容；取不到为空串。 */
  subjectFull: string;
  /** 副对象（如搜索范围）；取不到为空串。 */
  secondary: string;
}

/**
 * 描述一次工具调用。
 * @param rawToolName 工具名（实时帧或落库记录里的原始名）。
 * @param argumentsText 参数 JSON 字符串；子智能体场景也可能是压缩纯文本。
 */
export function describeToolCall(rawToolName: string, argumentsText?: string | null): ToolDescriptor {
  const rawName = (rawToolName ?? '').trim() || 'unknown';
  const name = normalizeToolName(rawName);
  const spec = SPECS[name] ?? fallbackSpec(name);
  const parsed = parseToolArgumentsDetailed(argumentsText);

  let subject = '';
  let subjectFull = '';
  if (spec.fields?.length) {
    const value = firstString(parsed.args, spec.fields);
    if (value) {
      subjectFull = spec.basename ? basename(value) : value;
      subject = truncateText(subjectFull, spec.basename ? 48 : 100);
    }
  }

  let secondary = '';
  if (spec.secondaryFields?.length) {
    const parts: string[] = [];
    for (const field of spec.secondaryFields) {
      const value = firstString(parsed.args, [field]);
      if (!value) continue;
      const text = truncateText(value, 60);
      if (!parts.includes(text)) parts.push(text);
    }
    secondary = parts.join(' · ');
  }

  // 子智能体活动流的参数是压缩纯文本（JSON 解析失败）：直接压成一行当对象
  if (!subject && !parsed.ok && parsed.raw && spec.plainFallback !== false) {
    subjectFull = collapse(parsed.raw);
    subject = truncateText(subjectFull, 80);
  }

  // 无固定参数的工具（Git / MCP / 未知）用工具名当对象，避免只剩一个动作词
  if (!subject && spec.nameSubject) {
    subjectFull = name.startsWith('mcp_') ? mcpDisplayName(name) : name;
    subject = truncateText(subjectFull, 48);
  }

  return { rawName, name, icon: spec.icon, actionKey: spec.actionKey, liveKey: spec.liveKey, subject, subjectFull, secondary };
}

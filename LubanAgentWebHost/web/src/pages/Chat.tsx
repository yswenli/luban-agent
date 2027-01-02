import { createEffect, createMemo, createSignal, For, Index, Match, on, onCleanup, onMount, Show, Switch, untrack } from 'solid-js';

import lubanAgentMarkUrl from '../asserts/lubanagent-mark.png';
import { AnchorDock } from '../components/AnchorDock';
import { AttachmentChip, attachmentImageUrl } from '../components/AttachmentChip';
import { ComposerEditor, type ComposerAnchor, type ComposerAttachment, type ComposerEditorHandle, type MentionToken } from '../components/ComposerEditor';
import { SkillChip, type SkillChipInfo } from '../components/SkillChip';
import { ConfirmActionDialog, hasOpenModal } from '../components/Dialog';
import { Icon } from '../components/Icons';
import { AsyncState } from '../components/LoadingMask';
import { Markdown } from '../components/Markdown';
import { PopMenu, menuAt } from '../components/PopMenu';
import { ProjectSidebar } from '../components/ProjectSidebar';
import { RollingDigits } from '../components/RollingDigits';
import { SideResizer, type ResizeTarget } from '../components/SideResizer';
import { SubAgentActivityDialog } from '../components/SubAgentActivityDialog';
import { ToolActionLine, ToolGroupPreview } from '../components/ToolAction';
import { ScreenshotOverlay } from '../components/screenshot/ScreenshotOverlay';
import { isCaptureSupported } from '../components/screenshot/capture';
import { buildClearWarning, createSessionActions } from '../components/SessionActions';
import { WorkspacePanel } from '../components/WorkspacePanel';
import { post } from '../lib/api';
import { attachSessionAgent, getSessionAgent, listAgents } from '../lib/agents';
import {
  applyChatSearchHighlight,
  CHAT_SEARCH_MATCH_LIMIT,
  clearChatSearchHighlight,
  collectChatSearchMatches,
  type ChatSearchMatch,
  type ChatSearchRole,
} from '../lib/chatSearch';
import { composerHistory, rememberComposerInput } from '../lib/composerHistory';
import { draftWorkspaceId, isDraftSessionId } from '../lib/draftSession';
import { stripImageTokens, splitInlineContent, type InlineSegment } from '../lib/inlineContent';
import {
  formatCompactDuration,
  formatDuration,
  formatMessageTime,
  formatNumber,
  formatTokenCompact,
  isImageMediaType,
  truncate,
} from '../lib/format';
import { collapseFragmentedText } from '../lib/fragments';
import { filterModelGroups } from '../lib/modelSearch';
import { requestModelProfile } from '../lib/modelProfileRequest';
import { ensureSessionSummary, fallbackRevision, getCachedSessionSummary } from '../lib/sessionFallback';
import { WINDOW_PRESETS } from '../lib/modelWindow';
import { setProfileViewUserId } from '../lib/profileView';
import { openProfile, openSettings, openSessions, openWiki, replaceSession } from '../lib/router';
import { resetAgent, settingsApi } from '../lib/settings';
import { SUBAGENT_TOOL_NAME } from '../lib/subAgent';
import { ACTIVITY_FACTS, summarizeActivityFacts, type ActivityFactCount, type ActivityFactKey } from '../lib/activityFacts';
import { describeToolCall, parseToolArguments } from '../lib/toolDescribe';
import { buildLiveStatusTexts, questionDetail, thinkingDetail } from '../lib/liveStatus';
import { sidebarCollapsed, useNarrowViewport } from '../lib/sidebar';
import type { AgentSummary, AvailableMcp, AvailableSkill, ModelProfile, SessionSummary, StoredAttachment, WebCommand } from '../lib/types';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { hasWorkspaceDrag, readWorkspaceDrag, type WorkspaceDropEntry } from '../lib/workspaceDrag';
import {
  fileGlyph,
  fileKindClass,
  flattenSearchFiles,
  listWorkspaceFiles,
  searchWorkspaceFiles,
  type WorkspaceEntry,
} from '../lib/workspaceFiles';
import {
  WORKSPACE_MIN_WIDTH,
  applyRememberedPanelOpen,
  maxWorkspaceWidth,
  persistWorkspaceWidth,
  requestUsageTab,
  resetWorkspaceWidth,
  setWorkspaceDragging,
  setWorkspaceWidth,
  toggleWorkspacePanel,
  workspaceDragging,
  workspaceOpen,
  workspaceWidth,
} from '../lib/workspacePanel';
import { hasImageEntry, partitionImageFiles } from '../lib/attachmentSupport';
import {
  type AssistantBlock,
  type ChatItem,
  type PendingQuestionRequest,
  type QaAnswerItem,
  type QaQuestionKind,
  type ToolCard,
  type UserQuestionAnswer,
} from '../stores/chat';
import { dropChat, getChat } from '../stores/chats';
import { openImageViewer, type ImageViewerItem } from '../stores/imageViewer';
import { rememberSession } from '../stores/tabs';
import { QUESTION_TOOL_NAME, type QaBlock } from '../lib/qaBlocks';
import {
  UNASSIGNED_PROJECT,
  bootstrap,
  clearSessionMessages,
  commands,
  cyclePermissionMode,
  loadCommands,
  permissionModeKey,
  permissionModeLabel,
  permissionModeLabelFor,
  setPermissionModeKey,
  loadSessionGeneration,
  refreshProviderModels,
  refreshProviders,
  readonlyWikiWorkspaceIds,
  refreshSessions,
  reloadSessionGenerations,
  revealProjectSessions,
  saveSessionGeneration,
  selectModel,
  selectProject,
  selectSessionModel,
  sessionGeneration,
  sessionModel,
  sessionModelLabel,
  sessions,
  showToast,
  wikiWorkspaceIds,
  workspaceName,
} from '../stores/app';
import { currentUser } from '../stores/auth';
import { t, type MessageKey } from '../i18n';
import { parsePetCommand, parsePetIntentRemote, splitPetCommand } from '../pet/command';
import type { PetIntent } from '../pet/petIntent';
import { ensurePetName, petName } from '../pet/petProfile';

/** 派发桌宠指令；返回桌宠是否接受（未挂载/配对/退场时拒绝）。 */
function dispatchPetIntent(intent: PetIntent): boolean {
  let accepted = false;
  window.dispatchEvent(
    new CustomEvent('deskpet:command', {
      detail: {
        intent,
        accept: () => {
          accepted = true;
        },
      },
    }),
  );
  return accepted;
}

/** 派发「没明白」气泡；返回桌宠是否接受。 */
function dispatchPetUnknown(name: string): boolean {
  let accepted = false;
  window.dispatchEvent(
    new CustomEvent('deskpet:unknown', {
      detail: {
        name,
        accept: () => {
          accepted = true;
        },
      },
    }),
  );
  return accepted;
}

/** 思考档位显示名；未知枚举名原样显示，避免新档位被吞掉。 */
function effortLabel(value: string): string {
  switch (value) {
    case '':
      return t('effort.followModel');
    case 'None':
      return t('effort.none');
    case 'Low':
      return t('effort.low');
    case 'Medium':
      return t('effort.medium');
    case 'High':
      return t('effort.high');
    case 'ExtraHigh':
      return t('effort.extraHigh');
    default:
      return value;
  }
}

/** 会话内搜索结果的来源标签；未知来源不显示标签，只保留时间。 */
function searchRoleLabel(role: ChatSearchRole): string {
  switch (role) {
    case 'user':
      return t('chat.searchRoleUser');
    case 'assistant':
      return t('chat.searchRoleAssistant');
    case 'tool':
      return t('chat.searchRoleTool');
    case 'notice':
      return t('chat.searchRoleNotice');
    default:
      return '';
  }
}

/**
 * 会破坏数据、执行前必须二次确认的命令动作。
 * `/clear` 经 messageRepo 物理删除当前会话全部消息（含软删标记），不可恢复。
 */
const DANGEROUS_COMMAND_ACTIONS = new Set(['action:clearMessages']);

/** 子任务面板的一行：标题/角色来自任务子智能体参数，耗时与状态来自工具卡。 */
interface SubAgentRow {
  tool: ToolCard;
  title: string;
  agentType: string;
  prompt: string;
  modelName: string;
}

/** `#` Agent 候选的一行：`agent` 为空表示「不使用 Agent」。 */
interface AgentMenuRow {
  agent: AgentSummary | null;
}

/**
 * 子智能体标题：TaskSubAgent 的 `description`（模型给的短标题），缺失时退到 prompt 首行。
 * 面板行、弹窗副标题与派发播报行共用一个口径，三处不能各写一套回退。
 */
function subAgentTitle(args: Record<string, unknown>): string {
  const prompt = String(args.prompt ?? '');
  return (
    String(args.description ?? '').trim() ||
    truncate(prompt.split('\n').find((line) => line.trim().length > 0)?.trim() ?? '', 60) ||
    t('chat.subAgentUntitled')
  );
}

/**
 * 生成中指示的一档：图标 + 进行时文案键 + 可选分隔符。
 * 具体动作与对象由 lib/toolDescribe.ts 统一描述，这里只承载状态行的展示结构；
 * `detail` 保留完整内容，展示时的 30 字截断与悬停全文由 LiveStatusLine 处理。
 */
interface LiveStatusHint {
  icon: string;
  labelKey: MessageKey;
  /** 动作与对象之间的分隔符，缺省一个空格（子智能体行用「 · 」分段）。 */
  separator?: string;
}

/**
 * 档位刻度：预算档位按 K/M 展示（300K、600K、1M），与设计口径一致；
 * 1M 固定按 1024K 展示，其余窗口最多两位小数（1.05M），避免 1,050,000 被四舍五入成 1.1M；
 * 实际用量统一用 K/M/B/T/Q（`formatTokenCompact`），两者语义不同不要混用。
 */
function formatTier(tokens: number): string {
  if (!Number.isFinite(tokens) || tokens <= 0) return '0';
  if (tokens === 1_048_576) return '1M';
  if (tokens < 1_000_000) return `${Math.round(tokens / 1000)}K`;
  const value = (tokens / 1_000_000).toFixed(2).replace(/\.?0+$/, '');
  return `${value}M`;
}

/** 把确认请求的参数归一成 describeToolCall 可解析的文本：对象序列化 JSON，字符串原样。 */
function confirmArgumentsText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function ChatPage(props: { sessionId: string }) {
  const chat = getChat(props.sessionId);
  // 草稿首次发送的建会话/单飞/池键迁移收口在 chat store（ensureSessionId，方案 A）；
  // 页面只补齐草稿期设置与 Agent 的落库、绑定后的标签记忆与路由替换（replace，不新增历史记录）。
  chat.setSessionBindHooks({
    persistDraft: async (createdId) => {
      const pendingGen = draftGeneration();
      if (pendingGen.effort !== undefined || pendingGen.tier !== undefined) {
        await saveSessionGeneration(createdId, currentEffort(), currentTier());
      }
      if (draftAgent) {
        try {
          await attachSessionAgent(createdId, draftAgent.agentId);
        } catch (error) {
          showToast(
            t('chat.agentSwitchFailed', {
              message: error instanceof Error ? error.message : String(error),
            }),
            'error',
          );
        }
      }
    },
    onSessionBound: (_fromSessionId, toSessionId) => {
      rememberSession(toSessionId);
      replaceSession(toSessionId);
    },
  });
  /** 草稿会话所属工作区；非草稿为 null。 */
  const draftWorkspace = createMemo(() => draftWorkspaceId(props.sessionId));
  const isDraft = () => draftWorkspaceId(props.sessionId) !== null;

  // 未发送就离开草稿页：直接销毁本地草稿实例，服务端不产生任何记录
  onCleanup(() => {
    if (isDraftSessionId(props.sessionId)) dropChat(props.sessionId);
    window.clearTimeout(hoverPanelTimer);
  });

  const [input, setInput] = createSignal(chat.composerDraft());
  const [plusMenu, setPlusMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [permissionMenu, setPermissionMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [modelMenu, setModelMenu] = createSignal<{ x: number; y: number } | null>(null);
  /** 右侧参数面板当前绑定的模型（光标悬停的模型项）；null 表示只展示模型列表。 */
  const [hoverModel, setHoverModel] = createSignal<{ providerId: string; modelId: string; providerName: string } | null>(null);
  /** 右侧面板目标模型的能力档案（档位与窗口预设）。 */
  const [panelModelProfile, setPanelModelProfile] = createSignal<ModelProfile | null>(null);
  const [windowBusy, setWindowBusy] = createSignal(false);
  const [budgetOpen, setBudgetOpen] = createSignal(false);
  let modelMenuAnchor: DOMRect | null = null;
  let hoverPanelTimer: number | undefined;
  /** PopMenu 捕获阶段的外部点击会先触发 onClose；据此区分「再次点舱关闭」与「打开」。 */
  let modelMenuClosedAt = 0;
  const [modelsLoading, setModelsLoading] = createSignal(false);
  /** 模型菜单顶部搜索框的关键词：即时筛选下方模型列表。 */
  const [modelQuery, setModelQuery] = createSignal('');
  let modelSearchEl: HTMLInputElement | undefined;
  /** 模型菜单的过滤结果：按供应商分组裁剪，无命中的分组整体隐藏。 */
  const filteredModelGroups = createMemo(() =>
    filterModelGroups(bootstrap()?.providers ?? [], modelQuery()),
  );
  /** 是否存在任何可展示的模型：用于区分「还没有模型」与「搜索无命中」。 */
  const hasAnyModel = createMemo(() =>
    (bootstrap()?.providers ?? []).some((provider) => provider.models.length > 0),
  );
  /** 会话「···」菜单：与列表侧共用同一套五项菜单（重命名 / 导出会话 / ─ / 清空消息 / 删除会话）。 */
  const sessionActions = createSessionActions({ onAfterDelete: () => openSessions() });
  const [dragging, setDragging] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [commandIndex, setCommandIndex] = createSignal(0);
  /** `@` 技能候选：候选集（当前会话可用技能）与是否正在展示。 */
  const [mentionSkills, setMentionSkills] = createSignal<AvailableSkill[]>([]);
  /** `@` MCP 候选：候选集（当前会话已启用且已连接的 MCP 服务器）。 */
  const [mentionMcps, setMentionMcps] = createSignal<AvailableMcp[]>([]);
  const [mentionOpen, setMentionOpen] = createSignal(false);
  const [mentionQuery, setMentionQuery] = createSignal('');
  const [mentionIndex, setMentionIndex] = createSignal(0);
  /** `@` token 的 DOM 定位（不透明句柄），选中技能后据此原地替换成胶囊。 */
  const [mentionToken, setMentionToken] = createSignal<MentionToken | null>(null);
  /** 文件组首屏与翻页条数。 */
  const MENTION_FILE_PAGE_SIZE = 30;
  /** 文件组远端搜索防抖：输入停顿满该时长才发请求。 */
  const MENTION_FILE_SEARCH_DEBOUNCE_MS = 2_000;
  /** `@` 面板当前层级：根分组 / 技能组 / 文件组 / MCP 组。 */
  type MentionGroup = 'root' | 'skills' | 'files' | 'mcp';
  const [mentionGroup, setMentionGroup] = createSignal<MentionGroup>('root');
  /** 文件组分页：已累计条目、总数、首屏/翻页请求中、下一页 offset。 */
  const [fileEntries, setFileEntries] = createSignal<WorkspaceEntry[]>([]);
  const [fileTotal, setFileTotal] = createSignal(0);
  const [fileLoading, setFileLoading] = createSignal(false);
  let fileNextOffset = 0;
  /** 文件组远端搜索：结果（null 展示累计列表）、请求中、迟到响应代次。 */
  const [fileRemote, setFileRemote] = createSignal<WorkspaceEntry[] | null>(null);
  const [fileSearching, setFileSearching] = createSignal(false);
  let fileEpoch = 0;
  /** 文件组远端搜索防抖定时器：停顿满 2 秒才发请求。 */
  let mentionFileTimer: number | undefined;
  /** `#` Agent 候选：候选集（自己的 + 他人共享的）、展示状态、过滤词与高亮行。 */
  const [agentOptions, setAgentOptions] = createSignal<AgentSummary[]>([]);
  const [agentMenuOpen, setAgentMenuOpen] = createSignal(false);
  const [agentQuery, setAgentQuery] = createSignal('');
  const [agentIndex, setAgentIndex] = createSignal(0);
  /** `#` token 的 DOM 定位，选中后据此抹掉 `#query`。 */
  const [agentToken, setAgentToken] = createSignal<MentionToken | null>(null);
  /** 当前会话绑定的 Agent；null 表示未绑定。 */
  const [activeAgent, setActiveAgent] = createSignal<AgentSummary | null>(null);
  /** 切换在途：期间重复选择直接忽略。 */
  const [switching, setSwitching] = createSignal(false);
  /** 待确认的他人共享 Agent；非空即弹确认框。 */
  const [pendingSharedAgent, setPendingSharedAgent] = createSignal<AgentSummary | null>(null);
  const [helpOpen, setHelpOpen] = createSignal(false);
  /** 等待二次确认的危险命令；非空即弹确认框，确认后才真正执行。 */
  const [pendingCommand, setPendingCommand] = createSignal<WebCommand | null>(null);
  /** 等待二次确认的「停止本轮」：点击停止按钮与 Esc 都先落到这里，避免误操作掐断在跑的回合。 */
  const [confirmStop, setConfirmStop] = createSignal(false);
  const [screenshotOpen, setScreenshotOpen] = createSignal(false);
  /** 改写请求在途：期间锁住输入与发送，避免改写到一半又被编辑 */
  const [optimizing, setOptimizing] = createSignal(false);
  /** 长耗时工具计时基准：每秒推进，只在确有工具执行时启动（避免空闲耗电）。 */
  const [toolClock, setToolClock] = createSignal(Date.now());
  /** 历史与活跃轮次探活都结束（探活失败也算落定）：右侧面板据此冻结默认页签。 */
  const [historySettled, setHistorySettled] = createSignal(false);

  /** 会话内搜索：输入草稿、已提交关键词、命中集与当前序号相互独立。 */
  const [searchOpen, setSearchOpen] = createSignal(false);
  const [searchDraft, setSearchDraft] = createSignal('');
  const [searchQuery, setSearchQuery] = createSignal('');
  const [searchMatches, setSearchMatches] = createSignal<ChatSearchMatch[]>([]);
  const [searchIndex, setSearchIndex] = createSignal(-1);
  const [searchTruncated, setSearchTruncated] = createSignal(false);
  /** 结果面板单独开合：点面板外只收面板，保留高亮。 */
  const [searchPanelOpen, setSearchPanelOpen] = createSignal(false);

  /** 单个工具执行多久算「长耗时」：超过这个时长才显示状态条。 */
  const LONG_TOOL_MS = 60_000;

  /**
   * 单个工具已执行的时长（毫秒）。
   *
   * 扣掉等待人工确认的时间（`pausedMs` + 当前暂停区间），
   * 否则一次长确认会把刚跑几秒的工具误判成长耗时。
   */
  function elapsedOf(tool: ToolCard): number {
    if (tool.startedAt === undefined) return 0;
    const now = toolClock();
    const pausing = tool.pausedAt === undefined ? 0 : Math.max(0, now - tool.pausedAt);
    return Math.max(0, now - tool.startedAt - (tool.pausedMs ?? 0) - pausing);
  }

  /**
   * 正在执行中的工具（按调用先后排列）；只保留卡片本身，时长在渲染时按 `elapsedOf` 现算。
   *
   * 按 `callId` 去重：断线续流或切前台恢复时，同一助手气泡可能被追加出同 `id` 的第二份，
   * 两份各持一张 `callId` 与 `startedAt` 都相同的工具卡，不去重会把同一个调用数两遍。
   * 同一 `callId` 优先保留非历史气泡的那张——它是之后还会继续收帧的一份。
   */
  const runningTools = createMemo(() => {
    // Map 保持首次插入位置，替换已有键不改变顺序，因此结果仍是调用先后顺序
    const picked = new Map<string, { tool: ToolCard; history: boolean }>();
    for (const item of chat.items()) {
      if (item.kind !== 'assistant') continue;
      for (const block of item.blocks) {
        if (block.kind !== 'tool') continue;
        // 提问工具在等用户作答，不是执行中：不计时长、不进状态条
        if (block.tool.name === QUESTION_TOOL_NAME) continue;
        if (block.tool.status !== 'running' || block.tool.startedAt === undefined) continue;
        // 缺 `callId` 时退化为「名字 + 起始时刻」，仍能拦住同源的两张卡
        const key = block.tool.callId || `${block.tool.name}@${block.tool.startedAt}`;
        const kept = picked.get(key);
        if (!kept || (kept.history && !item.history)) {
          picked.set(key, { tool: block.tool, history: item.history });
        }
      }
    }
    return [...picked.values()].map((entry) => entry.tool);
  });

  /** 超过 1 分钟仍未结束的工具：状态条标题按数量展示，浮层逐条列出。 */
  const longTools = createMemo(() =>
    // 子智能体有自己的面板（含逐行计时与结束入口），不再挤进工具状态条
    runningTools().filter((tool) => tool.name !== SUBAGENT_TOOL_NAME && elapsedOf(tool) >= LONG_TOOL_MS),
  );

  /**
   * 本轮派发的子智能体（按派发时间倒序，最新的在最上面）。
   *
   * 标题取 TaskSubAgent 的 `description`（模型给的短标题），缺失时退到 prompt 首行；
   * 角色取 `agentType`，仅用于弹窗副标题——面板行按约定的信息密度只显示标题与耗时。
   * 已结束的行同样保留：本轮仍有子智能体在跑时面板在，用户需要能回看先完成的那几个。
   */
  const subAgentRows = createMemo<SubAgentRow[]>(() => {
    // 只取本轮：最后一条非历史的助手消息。历史消息与本轮之前的 TaskSubAgent 卡都是 `history`/已完成，
    // 混进来会让底部的「N 个子智能体」把上一轮的也算上。
    let blocks: AssistantBlock[] = [];
    for (const item of chat.items()) {
      if (item.kind === 'assistant' && !item.history) blocks = item.blocks;
    }

    const rows: SubAgentRow[] = [];
    for (const block of blocks) {
      if (block.kind !== 'tool' || block.tool.name !== SUBAGENT_TOOL_NAME) continue;
      const args = parseToolArguments(block.tool.argumentsText);
      rows.push({
        tool: block.tool,
        title: subAgentTitle(args),
        agentType: String(args.agentType ?? ''),
        prompt: String(args.prompt ?? ''),
        modelName: String(args.modelName ?? ''),
      });
    }
    // 倒序：刚派发/最近活动的排在最上面；缺 startedAt 的（旧快照）沉到末尾，保持稳定
    return rows
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {
        const left = a.row.tool.startedAt;
        const right = b.row.tool.startedAt;
        if (left === undefined && right === undefined) return a.index - b.index;
        if (left === undefined) return 1;
        if (right === undefined) return -1;
        return right - left || a.index - b.index;
      })
      .map((entry) => entry.row);
  });

  /**
   * 本轮派发过子智能体就保留面板：全部结束后不再自动收起。
   *
   * 收起后「查看」就点不到了，而刚结束的那几个恰是最想回看的；面板随本轮助手消息走，
   * 下一轮派发时自然换成新一轮的列表，刷新页面后历史消息不进列表，不会长期滞留。
   */
  const subAgentsVisible = createMemo(() => subAgentRows().length > 0);

  /** 仍有子智能体在跑：只驱动面板的呼吸动效，不再决定显隐。 */
  const subAgentsRunning = createMemo(() => subAgentRows().some((row) => row.tool.status === 'running'));

  /**
   * 本轮是否正在压缩上下文：压缩是长时间静默动作，不报出来会被当成卡死。
   * 只看最后一条非历史助手消息——历史消息里的压缩分隔条都是已完成的。
   */
  const compacting = createMemo(() => {
    const items = chat.items();
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const item = items[index];
      if (item.kind !== 'assistant' || item.history) continue;
      return item.blocks.some((block) => block.kind === 'divider' && block.state === 'running');
    }
    return false;
  });

  /** 面板默认收起，只显示「N 个子智能体」；底部计数行负责展开/收起。 */
  const [subAgentsOpen, setSubAgentsOpen] = createSignal(false);
  /** 正在弹窗查看明细的子智能体；同一时刻只看一个。 */
  const [viewingSubAgent, setViewingSubAgent] = createSignal<SubAgentRow | null>(null);
  /** 长耗时工具面板：默认收起，只显示「N 个工具」；底部计数行负责展开/收起。 */
  const [longToolsOpen, setLongToolsOpen] = createSignal(false);
  /** 当前展开明细的长耗时工具；同一时刻只展开一行。 */
  const [openLongTool, setOpenLongTool] = createSignal<string | null>(null);

  // 切换会话时关掉子智能体弹窗，避免旧会话的活动流套到新会话上
  createEffect(on(() => props.sessionId, () => setViewingSubAgent(null), { defer: true }));

  const toggleLongTool = (callId: string): void => {
    setOpenLongTool((current) => (current === callId ? null : callId));
  };

  let toolTicker = 0;
  createEffect(() => {
    const active = runningTools().length > 0;
    if (active && toolTicker === 0) {
      toolTicker = window.setInterval(() => setToolClock(Date.now()), 1000);
    } else if (!active && toolTicker !== 0) {
      window.clearInterval(toolTicker);
      toolTicker = 0;
    }
  });
  onCleanup(() => {
    if (toolTicker !== 0) window.clearInterval(toolTicker);
  });

  let scrollEl!: HTMLDivElement;
  let threadEl!: HTMLDivElement;
  let composerApi: ComposerEditorHandle | undefined;
  /** 打开文件选择器前捕获的插入点：对话框期间焦点不在输入区，选完仍按该处追加。 */
  let filePickerAnchor: ComposerAnchor | undefined;
  /**
   * ↑/↓ 历史召回状态：`-1` 表示未在浏览历史。
   * 进入浏览前的草稿只在 ↓ 越过最新一条时恢复，误按 ↑ 不会丢掉正在写的内容。
   */
  let historyCursor = -1;
  let historyDraft = '';
  /** 历史写入触发的 onInput 不算用户编辑，否则一召回就退出浏览状态。 */
  let historyApplying = false;
  let fileInputEl!: HTMLInputElement;
  let searchSlotEl!: HTMLDivElement;
  let searchInputEl!: HTMLInputElement;
  let searchPanelEl: HTMLDivElement | undefined;

  /** 放弃当前命中集：输入变化、重新提交、关闭搜索都走这里，保证高亮与计数同步清掉。 */
  function discardSearchResults(): void {
    setSearchQuery('');
    setSearchMatches([]);
    setSearchIndex(-1);
    setSearchTruncated(false);
    setSearchPanelOpen(false);
    clearChatSearchHighlight();
  }

  function openChatSearch(): void {
    setSearchOpen(true);
    requestAnimationFrame(() => {
      searchInputEl?.focus();
      searchInputEl?.select();
    });
  }

  function closeChatSearch(): void {
    setSearchOpen(false);
    setSearchDraft('');
    discardSearchResults();
  }

  /** 退出搜索后把焦点还给图标，键盘用户不会停在被隐藏的输入框里。 */
  function focusSearchToggle(): void {
    searchSlotEl?.querySelector<HTMLButtonElement>('.chat-search-toggle')?.focus({ preventScroll: true });
  }

  /** 命中可能在视口外：按滚动容器的中心线定位，不依赖 scrollIntoView 的祖先链。 */
  function scrollToSearchMatch(match: ChatSearchMatch): void {
    const rect = match.range.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const box = scrollEl.getBoundingClientRect();
    const top = scrollEl.scrollTop + rect.top - box.top - scrollEl.clientHeight / 2 + rect.height / 2;
    scrollEl.scrollTo({ top, behavior: 'smooth' });
  }

  function runChatSearch(raw: string): void {
    const query = raw.trim();
    if (!query) {
      discardSearchResults();
      return;
    }

    const result = collectChatSearchMatches(threadEl, query);
    setSearchQuery(query);
    setSearchMatches(result.matches);
    setSearchTruncated(result.truncated);
    setSearchPanelOpen(result.matches.length > 0);

    const index = result.matches.length > 0 ? 0 : -1;
    setSearchIndex(index);
    applyChatSearchHighlight(result.matches, index);
    if (index >= 0) scrollToSearchMatch(result.matches[index]);
  }

  function stepChatSearch(direction: 1 | -1): void {
    const matches = searchMatches();
    if (matches.length === 0) return;
    const index = (searchIndex() + direction + matches.length) % matches.length;
    setSearchIndex(index);
    applyChatSearchHighlight(matches, index);
    scrollToSearchMatch(matches[index]);
  }

  /** 上/下按钮也承担「首次提交」：输入后不按回车、直接点箭头也能开始搜索。 */
  function onSearchStep(direction: 1 | -1): void {
    const draft = searchDraft().trim();
    if (!draft) return;
    if (searchQuery() !== draft || searchMatches().length === 0) runChatSearch(draft);
    else stepChatSearch(direction);
    searchInputEl.focus();
  }

  function jumpToSearchMatch(index: number): void {
    const matches = searchMatches();
    if (!matches[index]) return;
    setSearchIndex(index);
    applyChatSearchHighlight(matches, index);
    scrollToSearchMatch(matches[index]);
    // 点结果行后把焦点还给输入框，Enter 可以继续下一处，不用再点回搜索框
    searchInputEl.focus({ preventScroll: true });
  }

  function onSearchInput(event: InputEvent & { currentTarget: HTMLInputElement }): void {
    const value = event.currentTarget.value;
    setSearchDraft(value);
    // 已提交关键词被改动：旧命中立即失效，等下一次回车重新搜
    if (value.trim() !== searchQuery()) discardSearchResults();
  }

  function onSearchKeyDown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
    // 中文输入法组词期间的回车只用于选词，不能当搜索提交
    if (event.isComposing || event.keyCode === 229) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      const draft = searchDraft().trim();
      if (!draft) return;
      if (searchQuery() === draft && searchMatches().length > 0) {
        stepChatSearch(event.shiftKey ? -1 : 1);
      } else {
        runChatSearch(draft);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeChatSearch();
      focusSearchToggle();
      return;
    }

    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && searchQuery() === searchDraft().trim()) {
      event.preventDefault();
      stepChatSearch(event.key === 'ArrowDown' ? 1 : -1);
    }
  }

  // 换会话时旧搜索没有意义：关掉并清空，避免高亮落在新消息上
  createEffect(on(() => props.sessionId, () => closeChatSearch(), { defer: true }));

  // 流式输出与加载更早历史都会重写线程 DOM：结束后重算一次，尽量保持当前序号
  createEffect(on(
    () => [chat.streaming(), chat.items().length, chat.loadingEarlier()] as const,
    ([streaming, , loadingEarlier]) => {
      const query = searchQuery();
      if (!searchOpen() || !query || streaming || loadingEarlier) return;
      const previous = searchIndex();
      requestAnimationFrame(() => {
        if (!searchOpen() || searchQuery() !== query) return;
        const result = collectChatSearchMatches(threadEl, query);
        setSearchMatches(result.matches);
        setSearchTruncated(result.truncated);
        const next = result.matches.length === 0
          ? -1
          : previous < 0
            ? 0
            : Math.min(previous, result.matches.length - 1);
        setSearchIndex(next);
        setSearchPanelOpen((open) => open && result.matches.length > 0);
        applyChatSearchHighlight(result.matches, next);
      });
    },
    { defer: true },
  ));

  // 点结果面板外只收面板，保留已提交的高亮
  createEffect(() => {
    if (!searchPanelOpen()) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && searchSlotEl?.contains(target)) return;
      setSearchPanelOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    onCleanup(() => document.removeEventListener('pointerdown', onPointerDown, true));
  });

  // 当前命中换行/换段时，把结果列表里的对应行滚进视野
  createEffect(() => {
    const index = searchIndex();
    if (!searchPanelOpen() || index < 0) return;
    searchPanelEl?.querySelector<HTMLElement>(`[data-search-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
  });

  onMount(() => {
    const onFindShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (event.key.toLowerCase() !== 'f') return;
      // 预览里的代码编辑器保留自己的查找；会话页其它位置一律接管
      const target = event.target as HTMLElement | null;
      if (target?.closest('.cm-editor')) return;
      event.preventDefault();
      openChatSearch();
    };
    window.addEventListener('keydown', onFindShortcut);
    onCleanup(() => window.removeEventListener('keydown', onFindShortcut));
  });

  // Esc 停止本轮：与停止按钮同一入口，先弹确认，避免误按掐断在跑的回合。
  // 内层控件（菜单 / 搜索框 / 弹窗 / 图片查看器 / 截图）本来就用 Esc 关自己，这里只在没人接手时兜底。
  onMount(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing || event.keyCode === 229) return;
      if (event.defaultPrevented || hasOpenModal()) return;
      if (!chat.streaming()) return;
      if (document.querySelector('.menu, .command-menu, .overlay, .image-viewer, .vws-root')) return;
      // 焦点在原生输入框（左栏搜索、表单）上时，Esc 属于那个控件
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      event.preventDefault();
      requestStop();
    };
    window.addEventListener('keydown', onEscape);
    onCleanup(() => window.removeEventListener('keydown', onEscape));
  });

  onCleanup(() => clearChatSearchHighlight());

  /** 距底部容差：滚轮惯性与小数像素下，这个距离内仍按「贴底」处理。 */
  const FOLLOW_THRESHOLD = 32;
  /**
   * 跟随状态：滚动位置进入底部容差即上锁，用户上滚离开底部容差才解锁。
   * 用普通变量而非 signal——它只被事件与渲染读取，进响应式图会让滚动反过来触发 effect。
   */
  let pinned = true;
  /** 跟随写入的 rAF 句柄：同一帧内多次 items 变更只写一次 scrollTop。 */
  let followRaf = 0;
  /** 上一帧跟随的投递时刻：rAF 不执行时用来判定「这帧已经等太久」。 */
  let followAt = 0;
  /** 上一次 scroll 的 scrollTop：用来识别滚动方向（滚动条拖动、键盘没有 wheel 事件）。 */
  let lastScrollTop = 0;
  /** 滚动停止后的校验定时器（`scrollend` 的跨平台等价做法）。 */
  let scrollSettleTimer = 0;
  /**
   * 用户上滚手势的截止时刻：手势进行中（哪怕还在容差带内）先不跟随。
   * 否则触控板每帧十几像素的上滚会被逐帧拉回底部，位移永远攒不到容差之外。
   */
  let followHoldUntil = 0;

  /** 用户手势保持跟随暂停的时长（毫秒）；滚动停止校验的 160ms 之内必然到期。 */
  const FOLLOW_HOLD_MS = 200;

  const [canScroll, setCanScroll] = createSignal(false);
  const [atBottom, setAtBottom] = createSignal(true);
  const [atTop, setAtTop] = createSignal(true);
  const [hasNew, setHasNew] = createSignal(false);

  const session = createMemo<SessionSummary | null>(() => {
    const found = sessions().find((item) => item.sessionId === props.sessionId) ?? null;
    if (found) return found;
    // 调度会话不在普通会话列表里：读 /session/get 兜底缓存（不写入 sessions()）
    fallbackRevision();
    const fallback = isDraftSessionId(props.sessionId) ? null : getCachedSessionSummary(props.sessionId);
    if (fallback) return fallback;
    const workspaceId = draftWorkspace();
    if (!workspaceId) return null;
    // 草稿会话服务端尚未创建：用本地占位会话承载工作区归属与界面展示
    return {
      sessionId: props.sessionId,
      title: null,
      createdAt: new Date().toISOString(),
      messageCount: 0,
      totalTokens: 0,
      workspaceId,
    };
  });
  const title = () => session()?.title || t('chat.untitledSession');
  const totalTokens = () => session()?.totalTokens ?? 0;
  /** 未归属项目的旧会话：没有工作区根，只能看历史与删除，不能发消息或加附件。 */
  const unassigned = createMemo(() => !!session() && !session()!.workspaceId);

  /** 他人公共知识库会话：只读检索问答，不支持附件与目录面板。 */
  const readonlyWikiSession = createMemo(() =>
    readonlyWikiWorkspaceIds().has(session()?.workspaceId ?? ''),
  );

  /** 本会话生效的生成参数；尚未拉取时为 null，按「跟随模型」处理。 */
  const generation = createMemo(() => sessionGeneration(props.sessionId));
  /** 当前会话模型是否接受图片：仅明确登记为 false 才拦截；未知（null / undefined）乐观放行（与后端 SupportsVision 一致）。 */
  const supportsImage = () => (generation()?.supportsImage ?? bootstrap()?.supportsImage) !== false;
  /** 草稿会话尚无服务端设置：本地暂存思考强度与上下文档位，首次建会话时一并落库。 */
  const [draftGeneration, setDraftGeneration] = createSignal<{ effort?: string; tier?: number | null }>({});

  /**
   * 圆环分母：模型上下文窗口优先；窗口未知时取上下文预算档位的最大值兜底
   * （档位本身也由窗口派生，两者都没有时不画圆环，只保留数字）。
   */
  const tokenLimit = createMemo(() => {
    // 圆环 100% = 触发上下文压缩。优先用「已按窗口留白收敛」的生效阈值；
    // 模型窗口通常大于触发阈值，直接用窗口会让圆环永远到不了 100%。
    const threshold = generation()?.contextTier;
    if (threshold && threshold > 0) return threshold;
    const windowSize = generation()?.contextWindow;
    if (windowSize && windowSize > 0) return windowSize;
    const tiers = generation()?.contextTiers ?? bootstrap()?.contextTiers ?? [];
    return tiers.length > 0 ? Math.max(...tiers) : 0;
  });
  /**
   * 当前上下文占用 = 最近一次 LLM 请求的输入 token。
   * 会话累计 token 是一轮内所有工具往返的合计，不能当上下文用；旧会话未采集时保持 null。
   */
  const contextTokens = createMemo(() => session()?.lastInputTokens ?? null);
  /** 圆环比例 = 当前上下文占用 ÷ 触发阈值；上下文未知或窗口未知时为 0（不画环）。 */
  const tokenRatio = createMemo(() => {
    const used = contextTokens();
    const limit = tokenLimit();
    return used != null && limit > 0 ? Math.min(1, Math.max(0, used / limit)) : 0;
  });
  /** 悬停提示：当前上下文 / 阈值与百分比，并附会话累计值；窗口来自预算档位时标注为估算。 */
  const tokenUsageTitle = () => {
    const total = formatNumber(totalTokens());
    const used = contextTokens();
    const limit = tokenLimit();
    if (used == null) return t('chat.tokenContextUnknown', { total });
    if (limit <= 0) return t('chat.tokenContextOnly', { used: formatNumber(used), total });
    const percent = (tokenRatio() * 100).toFixed(1);
    const fromWindow = (generation()?.contextWindow ?? 0) > 0;
    const window = formatNumber(limit);
    return t('chat.tokenWindowUsage', {
      used: formatNumber(used),
      window,
      percent,
      total,
      estimated: fromWindow ? '' : t('chat.windowEstimated'),
    });
  };

  /**
   * 「正在思考」的具体内容：本轮最后一条非历史助手消息最后一个内容块的末尾非空行。
   * 刚发出请求还没有内容块、或最后一块是工具（等待下一段生成）时为空。
   */
  const thinkingContent = createMemo(() => {
    const items = chat.items();
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const item = items[index];
      if (item.kind !== 'assistant' || item.history) continue;
      return thinkingDetail(item.blocks);
    }
    return '';
  });

  /**
   * 生成中指示的内容，按「需要用户动作 → 具体活动 → 兜底」排优先级：
   * 等确认 / 等回答 → 子智能体 → 压缩上下文 → 最近一次启动的工具 → 思考。
   * 每档都带具体内容（完整原文，可为空）；展示截断与悬停全文见 LiveStatusLine。
   * 放在 tokenLimit / contextTokens 之后定义：压缩上下文一档要读取上下文用量。
   */
  const liveStatus = createMemo<LiveStatusHint & { detail: string }>(() => {
    // 这两类状态下工具都停着，报「正在执行」会让人误以为卡死
    const confirm = chat.confirmation();
    if (confirm) {
      const desc = describeToolCall(confirm.toolName, confirmArgumentsText(confirm.arguments));
      return { icon: 'shield', labelKey: 'chat.liveWaitingConfirm', detail: desc.subjectFull || desc.rawName };
    }
    const pendingQuestion = chat.pendingQuestion();
    if (pendingQuestion) {
      return {
        icon: 'message',
        labelKey: 'chat.liveWaitingAnswer',
        detail: questionDetail(pendingQuestion.questions),
      };
    }

    const runningSubAgent = subAgentRows().find((row) => row.tool.status === 'running');
    if (runningSubAgent) {
      return {
        icon: 'bolt',
        labelKey: 'chat.liveSubAgent',
        separator: ' · ',
        detail: runningSubAgent.title,
      };
    }

    if (compacting()) {
      const used = contextTokens();
      const limit = tokenLimit();
      const detail = used != null && limit > 0 ? `${formatTokenCompact(used)} / ${formatTokenCompact(limit)}` : '';
      return { icon: 'compress', labelKey: 'chat.liveCompacting', detail };
    }

    // 并发调用取最后一个：最新启动的那个才代表此刻在做的事
    const tools = runningTools().filter((tool) => tool.name !== SUBAGENT_TOOL_NAME);
    const tool = tools[tools.length - 1];
    if (!tool) return { icon: 'brain', labelKey: 'chat.liveThinking', detail: thinkingContent() };

    // 动作与对象统一走 toolDescribe（与明细组头、工具卡同一口径），实时帧与历史参数同构；
    // 无对象工具（如 BashOutput）退化为原始工具名，保证指示语后总有内容
    const desc = describeToolCall(tool.name, tool.argumentsText);
    return { icon: desc.icon, labelKey: desc.liveKey, detail: desc.subjectFull || desc.rawName };
  });

  /** 当前思考档位（枚举名）；空串即跟随模型。 */
  const currentEffort = () => (isDraft() ? (draftGeneration().effort ?? '') : (generation()?.reasoningEffort ?? ''));
  /** 权限模式选项：首屏数据下发，服务端按枚举顺序给出。 */
  const permissionModes = () => bootstrap()?.permissionModes ?? [];
  /** 思考档位选项：会话模型档案优先，未拉到时退回首屏数据。 */
  const effortOptions = () => generation()?.reasoningEfforts ?? bootstrap()?.reasoningEfforts ?? [];

  /** 上下文预算档位选项：会话模型优先，未拉到时退回首屏数据；空表示不显示控件。 */
  const tierOptions = () => generation()?.contextTiers ?? bootstrap()?.contextTiers ?? [];
  /** 菜单里展示的模型窗口：会话参数已拉到时以它为准（null 即未知），未拉到时退回首屏数据；0 表示未知。 */
  const tierWindow = () => {
    const current = generation();
    return current ? (current.contextWindow ?? 0) : (bootstrap()?.contextWindow ?? 0);
  };
  /** 末档即模型窗口：界面语义是「跟随模型」，不是提前压缩档。 */
  const followTier = () => {
    const tiers = tierOptions();
    return tiers.length > 0 ? Math.max(...tiers) : null;
  };
  /**
   * 选中的档位：服务端 `contextBudget` 是用户挑的原始档位；
   * 它缺失时按后端默认（末档，即窗口本身）勾选——`contextTier` 是留白后的触发点，不能直接比对。
   */
  const currentTier = () => {
    if (isDraft()) {
      const pending = draftGeneration().tier;
      return pending !== undefined ? pending : followTier();
    }
    const selected = generation()?.contextBudget;
    if (selected != null) return selected;
    return followTier();
  };

  /** 保存思考强度/上下文档位：草稿会话先本地暂存，首次建会话后再落库。 */
  function applySessionGeneration(effort: string, tier: number | null): void {
    if (isDraft()) {
      setDraftGeneration({ effort, tier });
      return;
    }
    void saveSessionGeneration(props.sessionId, effort, tier);
  }
  /** 一体舱上下文窗口：直接展示窗口大小，不混用「跟随模型」预算文案。 */
  const cabinWindowLabel = () => {
    const win = tierWindow();
    if (win > 0) return formatTier(win);
    const tiers = tierOptions();
    return tiers.length > 0 ? formatTier(Math.max(...tiers)) : '';
  };

  /** 思考档位对应的递增信号格数（1..3）。 */
  const effortBarCount = (value: string, options: string[]) => {
    const index = options.indexOf(value);
    if (index < 0 || options.length === 0) return 1;
    return Math.max(1, Math.ceil(((index + 1) / options.length) * 3));
  };

  /** 预算档位菜单项：末档（跟随模型）置顶，其余升序，按格式化标签去重。 */
  const ctxMenuTiers = () => {
    const tiers = tierOptions();
    const follow = followTier();
    if (follow == null) return [];
    const seen = new Set<string>();
    const items: number[] = [];
    for (const tier of [follow, ...tiers.filter((value) => value !== follow)]) {
      const label = formatTier(tier);
      if (seen.has(label)) continue;
      seen.add(label);
      items.push(tier);
    }
    return items;
  };

  function closeModelPopover(): void {
    window.clearTimeout(hoverPanelTimer);
    setModelMenu(null);
    setHoverModel(null);
    setPanelModelProfile(null);
    setBudgetOpen(false);
    modelMenuClosedAt = Date.now();
  }

  function schedulePanelClose(): void {
    window.clearTimeout(hoverPanelTimer);
    hoverPanelTimer = window.setTimeout(() => {
      setHoverModel(null);
      setPanelModelProfile(null);
      setBudgetOpen(false);
      layoutModelMenu(false);
    }, 180);
  }

  /** 按右侧是否展开计算弹层宽度与位置：右缘越出视口时整体左移，不压缩面板。 */
  function layoutModelMenu(expanded: boolean, anchorRect?: DOMRect): void {
    const rect = anchorRect ?? modelMenuAnchor;
    if (!rect) return;
    const width = Math.min(expanded ? 555 : 288, window.innerWidth - 16);
    const pos = menuAt(rect, { width, height: 420, gap: 6, align: 'start' });
    setModelMenu((prev) => (prev && prev.x === pos.x && prev.y === pos.y ? prev : pos));
  }

  /** 光标进入（或键盘上下移动高亮）某个模型行：右侧展开该模型的参数面板。 */
  function activatePanelModel(target: { providerId: string; modelId: string; providerName: string }): void {
    window.clearTimeout(hoverPanelTimer);
    const prev = hoverModel();
    setHoverModel(target);
    if (prev?.providerId !== target.providerId || prev?.modelId !== target.modelId) {
      setPanelModelProfile(null);
      setBudgetOpen(false);
      void settingsApi.getModelProfile(target.providerId, target.modelId).then((profile) => {
        const current = hoverModel();
        if (current?.providerId === target.providerId && current?.modelId === target.modelId) {
          setPanelModelProfile(profile);
        }
      }).catch(() => {
        /* 档案暂读不到时窗口预设仍可选，保存时会重读 */
      });
    }
    layoutModelMenu(true);
  }

  const panelIsSessionModel = () => {
    const target = hoverModel();
    const current = sessionModel(props.sessionId);
    return !!target && current?.providerId === target.providerId && current?.modelId === target.modelId;
  };

  /** 思考档位候选：当前会话模型读生效档位；预览其他模型读其档案登记（未登记时回退当前列表）。 */
  const panelEffortOptions = () => {
    if (panelIsSessionModel()) return effortOptions();
    const efforts = panelModelProfile()?.reasoningEfforts;
    return efforts && efforts.length > 0 ? efforts : effortWindowOptionsFallback();
  };
  const effortWindowOptionsFallback = () => (effortOptions().length > 0 ? effortOptions() : []);

  const panelEffortValue = () => (panelIsSessionModel() ? currentEffort() : '');

  async function applyPanelEffort(option: string): Promise<void> {
    const target = hoverModel();
    if (!target) return;
    if (!panelIsSessionModel()) {
      await switchSessionModel(target.providerId, target.modelId, { silentEffortFallback: true });
      // 确认已切到目标模型后再写档位；预算不沿用旧模型的 tier，按新模型窗口收敛
      if (panelIsSessionModel()) applySessionGeneration(option, followTier());
      return;
    }
    applySessionGeneration(option, currentTier());
  }

  const panelWindowSize = () => (panelIsSessionModel() ? tierWindow() : (panelModelProfile()?.contextWindow ?? 0));

  async function savePanelWindow(value: number | null): Promise<void> {
    const target = hoverModel();
    if (!target) {
      showToast(t('app.modelUnselected'), 'error');
      return;
    }
    if (windowBusy()) return;

    setWindowBusy(true);
    try {
      const cached = panelModelProfile();
      const profile =
        cached && cached.providerId === target.providerId && cached.modelId === target.modelId
          ? cached
          : await settingsApi.getModelProfile(target.providerId, target.modelId);
      const saved = await settingsApi.saveModelProfile({
        providerId: target.providerId,
        modelId: target.modelId,
        reasoningEfforts: profile.reasoningEfforts ?? null,
        contextWindow: value,
      });
      setPanelModelProfile(saved);
      await resetAgent();
      await reloadSessionGenerations();
      await refreshProviders();
      showToast(t('model.profileSaved'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setWindowBusy(false);
    }
  }

  function applyPanelTier(tier: number | null): void {
    if (panelIsSessionModel()) applySessionGeneration(currentEffort(), tier);
  }

  function promptPanelWindow(): void {
    const current = panelWindowSize();
    const input = window.prompt(t('model.windowSection'), current > 0 ? String(current) : '');
    if (input === null) return;
    const value = Number(input.trim());
    if (!Number.isInteger(value) || value <= 0) {
      showToast(t('model.windowInvalid'), 'error');
      return;
    }
    void savePanelWindow(value);
  }

  const commandQuery = createMemo(() => {
    const value = input();
    if (!value.startsWith('/') || /\s/.test(value)) return null;
    return value.slice(1).toLowerCase();
  });

  const matchedCommands = createMemo<WebCommand[]>(() => {
    const query = commandQuery();
    if (query === null) return [];
    return commands().filter((command) => {
      if (command.name.slice(1).toLowerCase().startsWith(query)) return true;
      return command.aliases.some((alias) => alias.slice(1).toLowerCase().startsWith(query));
    });
  });

  /**
   * `@` 技能候选匹配：id / 名称 / 描述 / 分类任一包含输入即命中，
   * id 或名称以输入开头的排前面（同档保持原有顺序）。
   * 与桌面端 / CLI 的 `SkillMentionMatcher` 同口径，改这里须三端同步。
   */
  function matchSkills(skills: AvailableSkill[], token: string): AvailableSkill[] {
    const query = token.trim().toLowerCase();
    const ranked: Array<{ skill: AvailableSkill; rank: number }> = [];
    for (const skill of skills) {
      const id = skill.id.toLowerCase();
      const name = skill.name.toLowerCase();
      const hit =
        id.includes(query) ||
        name.includes(query) ||
        (skill.description ?? '').toLowerCase().includes(query) ||
        (skill.category ?? '').toLowerCase().includes(query);
      if (!hit) continue;
      ranked.push({ skill, rank: id.startsWith(query) || name.startsWith(query) ? 0 : 1 });
    }
    // 同档保持入参顺序（现代引擎的 sort 为稳定排序）
    ranked.sort((left, right) => left.rank - right.rank);
    return ranked.slice(0, 10).map((entry) => entry.skill);
  }

  /**
   * `@` MCP 候选匹配：id / 名称 / 描述任一包含输入即命中，
   * id 或名称以输入开头的排前面（同档保持原有顺序）。口径与技能组对齐。
   */
  function matchMcps(mcps: AvailableMcp[], token: string): AvailableMcp[] {
    const query = token.trim().toLowerCase();
    const ranked: Array<{ mcp: AvailableMcp; rank: number }> = [];
    for (const mcp of mcps) {
      const id = mcp.id.toLowerCase();
      const name = mcp.name.toLowerCase();
      const hit = id.includes(query) || name.includes(query) || (mcp.description ?? '').toLowerCase().includes(query);
      if (!hit) continue;
      ranked.push({ mcp, rank: id.startsWith(query) || name.startsWith(query) ? 0 : 1 });
    }
    ranked.sort((left, right) => left.rank - right.rank);
    return ranked.slice(0, 10).map((entry) => entry.mcp);
  }

  /**
   * `@` 技能候选：只在单行、且光标前是「行首或空白 + @token」时命中。
   * 含路径分隔符的 token（`@D:\a.cs`、`@./src`）不当作技能，留给附件路径引用。
   */
  const matchedSkills = createMemo<AvailableSkill[]>(() => {
    if (!mentionOpen()) return [];
    return matchSkills(mentionSkills(), mentionQuery());
  });

  const matchedMcps = createMemo<AvailableMcp[]>(() => {
    if (!mentionOpen() || mentionGroup() !== 'mcp') return [];
    return matchMcps(mentionMcps(), mentionQuery());
  });

  /** 文件组在不可附加附件的会话里隐藏（未归属 / 只读知识库），与附件入口同口径。 */
  const mentionFilesAvailable = createMemo(() => !unassigned() && !readonlyWikiSession());

  /**
   * 文件组展示过滤：远端搜索结果直接信任后端（子序列匹配），不再二次包含过滤；
   * 本地累计列表才按名称 / 路径包含匹配。
   */
  const matchedFiles = createMemo<WorkspaceEntry[]>(() => {
    if (!mentionOpen() || mentionGroup() !== 'files') return [];
    const remote = fileRemote();
    if (remote) return remote;
    const query = mentionQuery().trim().toLowerCase();
    const list = fileEntries();
    if (!query) return list;
    return list.filter(
      (entry) => entry.name.toLowerCase().includes(query) || entry.path.toLowerCase().includes(query),
    );
  });

  /** 统一候选行：根分组 / 技能 / MCP / 文件四种行共用一套 ↑↓/Enter 导航。 */
  type MentionRow =
    | { kind: 'group'; group: Exclude<MentionGroup, 'root'> }
    | { kind: 'skill'; skill: AvailableSkill }
    | { kind: 'mcp'; mcp: AvailableMcp }
    | { kind: 'file'; file: WorkspaceEntry };

  /** 根分组行（渲染专用，便于 JSX 里收窄类型）。 */
  const mentionGroupRows = createMemo<Extract<MentionRow, { kind: 'group' }>[]>(() => {
    if (!mentionOpen()) return [];
    const rows: Extract<MentionRow, { kind: 'group' }>[] = [{ kind: 'group', group: 'skills' }];
    if (mentionFilesAvailable()) rows.push({ kind: 'group', group: 'files' });
    rows.push({ kind: 'group', group: 'mcp' });
    return rows;
  });

  const mentionRows = createMemo<MentionRow[]>(() => {
    if (!mentionOpen()) return [];
    if (mentionGroup() === 'root') return mentionGroupRows();
    if (mentionGroup() === 'skills') {
      return matchedSkills().map((skill) => ({ kind: 'skill', skill }) satisfies MentionRow);
    }
    if (mentionGroup() === 'mcp') {
      return matchedMcps().map((mcp) => ({ kind: 'mcp', mcp }) satisfies MentionRow);
    }
    return matchedFiles().map((file) => ({ kind: 'file', file }) satisfies MentionRow);
  });

  /** 清空文件组分页 / 远端搜索状态与会话外定时器（关闭面板或切会话时调用）。 */
  function clearMentionFiles(): void {
    window.clearTimeout(mentionFileTimer);
    mentionFileTimer = undefined;
    fileEpoch++;
    fileNextOffset = 0;
    setFileEntries([]);
    setFileTotal(0);
    setFileLoading(false);
    setFileRemote(null);
    setFileSearching(false);
  }

  /** 加载文件组下一页（offset 为 0 时重置累计列表）。 */
  async function loadMentionFiles(offset: number): Promise<void> {
    const context = currentWorkspace();
    if (!context || fileLoading()) return;
    setFileLoading(true);
    const epoch = fileEpoch;
    try {
      const page = await listWorkspaceFiles(context.workspaceId, offset, MENTION_FILE_PAGE_SIZE, false);
      if (epoch !== fileEpoch) return;
      setFileEntries((prev) => (offset === 0 ? page.entries : [...prev, ...page.entries]));
      setFileTotal(page.total);
      fileNextOffset = offset + page.entries.length;
    } catch (error) {
      if (epoch !== fileEpoch) return;
      showToast(error instanceof Error ? error.message : t('chat.filesLoadFailed'), 'error');
    } finally {
      if (epoch === fileEpoch) setFileLoading(false);
    }
  }

  /** 触发文件组远端搜索：输入停顿满防抖时长后才发请求；query 清空即回累计列表。 */
  function scheduleMentionFileSearch(): void {
    window.clearTimeout(mentionFileTimer);
    mentionFileTimer = undefined;
    const query = mentionQuery().trim();
    if (!query) {
      setFileRemote(null);
      setFileSearching(false);
      return;
    }
    mentionFileTimer = window.setTimeout(() => {
      mentionFileTimer = undefined;
      if (!mentionOpen() || mentionGroup() !== 'files') return;
      void runMentionFileSearch(query);
    }, MENTION_FILE_SEARCH_DEBOUNCE_MS);
  }

  async function runMentionFileSearch(query: string): Promise<void> {
    const context = currentWorkspace();
    if (!context) return;
    setFileSearching(true);
    const epoch = fileEpoch;
    try {
      const result = await searchWorkspaceFiles(context.workspaceId, query, false);
      if (epoch !== fileEpoch) return;
      setFileRemote(flattenSearchFiles(result.roots));
    } catch {
      if (epoch !== fileEpoch) return;
      // 远端失败：保留现有累计列表，不清空
    } finally {
      if (epoch === fileEpoch) setFileSearching(false);
    }
  }

  /** 进入某个分组：重置键盘选中项；文件组首次进入拉第一页，已有输入词则排队远端搜索。 */
  function enterMentionGroup(group: Exclude<MentionGroup, 'root'>): void {
    setMentionGroup(group);
    setMentionIndex(0);
    if (group === 'files') {
      if (fileEntries().length === 0 && !fileLoading()) {
        void loadMentionFiles(0);
      }
      scheduleMentionFileSearch();
    }
    if (group === 'mcp') void ensureMcps();
  }

  /** 选中当前行：分组行进入分组；技能行落胶囊；文件行加入附件队列。 */
  function applyMentionRow(row: MentionRow): void {
    if (row.kind === 'group') {
      enterMentionGroup(row.group);
      return;
    }
    const token = mentionToken();
    closeMention();
    if (!token) return;
    if (row.kind === 'skill') {
      composerApi?.applyToken(token, { id: row.skill.id, label: row.skill.name || row.skill.id, kind: 'skill' });
      return;
    }
    if (row.kind === 'mcp') {
      composerApi?.applyToken(token, { id: row.mcp.id, label: row.mcp.name || row.mcp.id, kind: 'mcp' });
      return;
    }
    composerApi?.removeToken(token);
    attachWorkspaceEntries([
      {
        workspaceId: currentWorkspace()?.workspaceId ?? '',
        path: row.file.path,
        name: row.file.name,
        type: 'file',
        size: row.file.size,
      },
    ]);
  }

  /** 菜单滚动接近底部：文件组（非远端搜索结果）翻页加载下一批。 */
  function onMentionMenuScroll(event: Event): void {
    if (mentionGroup() !== 'files' || fileRemote() !== null || fileLoading()) return;
    const el = event.currentTarget as HTMLElement;
    if (fileEntries().length >= fileTotal()) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 40) void loadMentionFiles(fileNextOffset);
  }

  let skillsLoading = false;
  let skillsLoaded = false;
  let skillsFailed = false;
  let skillsFailureNotified = false;
  /** 在途 / 已完成的技能请求：草稿回填等需要等技能表就位。 */
  let skillsPromise: Promise<void> | null = null;
  /** 技能请求代次：会话切换时自增，用于丢弃上一个会话的迟到响应。 */
  let skillsEpoch = 0;

  let mcpsLoading = false;
  let mcpsLoaded = false;
  let mcpsFailed = false;
  /** MCP 请求代次：会话切换时自增，用于丢弃上一个会话的迟到响应。 */
  let mcpsEpoch = 0;
  let mcpsPromise: Promise<void> | null = null;

  /** 技能加载失败提示只弹一次。 */
  function notifySkillsFailure(error?: unknown): void {
    if (skillsFailureNotified) return;
    skillsFailureNotified = true;
    showToast(error instanceof Error ? error.message : t('chat.skillsLoadFailed'), 'error');
  }

  // 会话切换：可用技能 / MCP 按会话绑定的工作区解析，需重新拉取（否则会展示上一个工作区的条目）
  createEffect(() => {
    void props.sessionId;
    skillsEpoch++;
    skillsLoading = false;
    skillsLoaded = false;
    skillsFailed = false;
    skillsFailureNotified = false;
    skillsPromise = null;
    mcpsEpoch++;
    mcpsLoading = false;
    mcpsLoaded = false;
    mcpsFailed = false;
    mcpsPromise = null;
    setMentionSkills([]);
    setMentionMcps([]);
    closeMention();
    // 历史消息气泡与草稿回填都要靠技能表把 `@id` 还原成胶囊，不等用户敲 `@` 才拉
    void ensureSkills(true);
    void ensureMcps(true);
  });

  /** 加载更早消息，并在插入后按高度差恢复滚动位置，避免视口跳到顶部。 */
  const loadEarlierHistory = async () => {
    const element = scrollEl;
    if (!element) return;
    const beforeHeight = element.scrollHeight;
    const beforeTop = element.scrollTop;
    await chat.loadEarlier();
    requestAnimationFrame(() => {
      element.scrollTop = beforeTop + (element.scrollHeight - beforeHeight);
    });
  };

  // 上传完成替换 src、失败回滚或外部删除后，对齐编辑器里的附件胶囊；
  // syncAttachments 只在确有变化时 emitInput，避免 onInput → draft → effect 循环
  createEffect(() => {
    const items = chat.pending();
    if (composerApi) composerApi.syncAttachments(items);
  });

  onMount(() => {
    // 会话实例常驻：离开对话页或切到别的会话再回来，把未发送草稿回填进编辑器
    const draft = chat.composerDraft();
    if (draft) {
      // 等技能 / MCP 目录就位再回填，草稿里的 `@id` 才能还原成胶囊；等待期间用户已开始输入则放弃回填
      void Promise.all([ensureSkills(true), ensureMcps(true)]).then(() => {
        if (!composerApi || composerApi.text() !== '' || input() !== draft) return;
        composerApi.setText(draft, true);
      });
    }
    void loadCommands();
    void ensurePetName();
    void (async () => {
      // 整表覆盖必须先在快照重建之前完成
      await chat.loadHistory();
      await chat.resume();
      // 探活结束才知道本轮是否仍在跑，右侧面板的默认页签到这里才允许冻结
      setHistorySettled(true);
      // 历史就位后一次性贴底（瞬时，不做动画）
      stickToBottom();
    })();
    if (sessions().length === 0) void refreshSessions();
    // 调度会话：store 找不到时补拉摘要（标题 / 工作区 / 附件依赖它）；结果由 fallbackRevision 触发重算
    if (!isDraftSessionId(props.sessionId) && !sessions().some((item) => item.sessionId === props.sessionId)) {
      void ensureSessionSummary(props.sessionId);
    }
    // 不在这里 abort：会话实例常驻，切换页面时流式回合继续在后台跑

    const element = scrollEl;
    lastScrollTop = element.scrollTop;
    const onScroll = () => {
      const top = element.scrollTop;
      const distance = element.scrollHeight - top - element.clientHeight;
      // 内容增长与跟随写入只会让 scrollTop 变大；scroll 事件又是异步派发的，迟到时读到的
      // 已经是写入后的位置与增长后的高度。所以只有「位置确实变小且已离开底部容差」
      // 才说明用户拖/点了滚动条或滚了滚轮——这里正是流式追加期间曾经误判停跟的地方。
      const movedUp = top < lastScrollTop - 1;
      lastScrollTop = top;
      // 位置变小只可能来自用户操作（拖/点滚动条、滚轮、键盘）或内容在上方收缩；
      // 两种情况都先暂停跟随，让位移落地，否则容差带内会被逐帧拉回底部
      if (movedUp) followHoldUntil = performance.now() + FOLLOW_HOLD_MS;

      if (distance <= FOLLOW_THRESHOLD) {
        // 触底（含容差）即锁住：之后内容继续追加也保持跟随
        pinned = true;
        setHasNew(false);
      } else if (movedUp) {
        // 位置真正离开底部：解锁跟随，由用户自己控制阅读位置
        pinned = false;
      }
      syncScrollState();
    };
    const onWheel = (event: WheelEvent) => {
      // 用户正在操作滚动：先撤销尚未落地的跟随写入，否则同一帧内会被拉回底部，
      // 上滚的位移也就读不到了
      if (followRaf) {
        cancelAnimationFrame(followRaf);
        followRaf = 0;
      }
      if (event.deltaY > 0 && isNearBottom()) {
        pinned = true;
        setHasNew(false);
        return;
      }
      // 上滚不在这里解锁：等这次滚动的 scroll 事件读到真实位移，
      // 只有滚动条真正离开底部容差才停跟，一像素抖动不会打断跟随；
      // 但手势期间必须暂停跟随，否则小步上滚会被逐帧拉回底部
      if (event.deltaY < 0) followHoldUntil = performance.now() + FOLLOW_HOLD_MS;
    };
    // 滚动停止后再校验一次：覆盖平滑跳转落点、滚动条拖动、惯性滚动等没有 wheel 事件的场景
    const onScrollSettled = () => {
      window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(() => {
        // 手势已停止：解除暂停，容差内的停手位置就是底部，补一次贴底
        followHoldUntil = 0;
        relockIfNearBottom();
        if (pinned) follow();
        else syncScrollState();
      }, 160);
    };
    // 视口变化会改变可视高度，按钮状态需要重算
    const onResize = () => {
      relockIfNearBottom();
      if (pinned) follow();
      else syncScrollState();
    };

    element.addEventListener('scroll', onScroll, { passive: true });
    element.addEventListener('scroll', onScrollSettled, { passive: true });
    element.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', onResize);

    /**
     * 输入区添加快捷键（整个会话页生效）：
     * Ctrl/Cmd+Shift+C 截图、Ctrl/Cmd+Shift+F 图片和文件、Ctrl/Cmd+Shift+/ 命令。
     * 三项都带 Ctrl+Shift，不影响普通输入；`KeyC` 在浏览器里是「检查元素」，必须拦默认行为。
     */
    const onComposerShortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.altKey) return;
      // 与「+」按钮同一套门禁：改写中或未归属工作区时不响应
      if (optimizing() || unassigned() || readonlyWikiSession()) return;

      if (event.code === 'KeyC') {
        if (!isCaptureSupported()) return;
        event.preventDefault();
        setPlusMenu(null);
        if (!supportsImage()) {
          showToast(t('chat.imageUnsupported'), 'info');
          return;
        }
        setScreenshotOpen(true);
        return;
      }
      if (event.code === 'KeyF') {
        event.preventDefault();
        setPlusMenu(null);
        openFilePicker();
        return;
      }
      // Shift+/ 的 key 是「?」，按物理键位判断更稳
      if (event.code === 'Slash') {
        event.preventDefault();
        setPlusMenu(null);
        composerApi?.setText('/', false);
        closeMention();
        composerApi?.focus();
      }
    };
    window.addEventListener('keydown', onComposerShortcut);

    // 后台标签页不执行 rAF 回调：回到前台时补一次贴底，避免停在中途
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      relockIfNearBottom();
      if (pinned) stickToBottom();
      else syncScrollState();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // 内容高度变化（流式追加、`<details>` 展开、图片加载）：贴底时继续跟随，否则只刷新按钮状态
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && threadEl) {
      observer = new ResizeObserver(() => {
        // 高度突变可能凭空拉开距离但没有 scroll 事件：仍在容差内就自己纠回来
        relockIfNearBottom();
        if (pinned) follow();
        else syncScrollState();
      });
      observer.observe(threadEl);
    }

    queueMicrotask(syncScrollState);

    onCleanup(() => {
      element.removeEventListener('scroll', onScroll);
      element.removeEventListener('scroll', onScrollSettled);
      element.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onComposerShortcut);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer?.disconnect();
      window.clearTimeout(scrollSettleTimer);
      if (followRaf) cancelAnimationFrame(followRaf);
    });
  });

  // 流式期间每条帧都会替换 items 数组：上锁时跟随到最新，解锁时只提示有新内容
  createEffect(() => {
    chat.items();
    if (!scrollEl) return;
    if (!pinned) {
      // 掉锁不一定伴随 scroll 事件（滚动锚定重选、节点替换）：仍在容差内就恢复跟随
      relockIfNearBottom();
      if (!pinned) {
        setHasNew(true);
        return;
      }
    }
    follow();
  });

  // 会话切换：重置跟随状态；历史就位后由 onMount / 上面这个 effect 兜底贴底
  createEffect(() => {
    void props.sessionId;
    pinned = true;
    followHoldUntil = 0;
    setHasNew(false);
  });

  // 会话切换 / 首次进入时拉取该会话生效的档位；读不到只影响控件展示
  createEffect(() => {
    if (isDraft()) return;
    void loadSessionGeneration(props.sessionId);
  });

  // 模型菜单每次打开（关闭 → 打开）时聚焦搜索框；展开右侧面板只改坐标，不触发本 effect
  createEffect(
    on(
      () => !!modelMenu(),
      (open) => {
        if (!open) return;
        queueMicrotask(() => modelSearchEl?.focus());
      },
    ),
  );

  createEffect(() => {
    const list = matchedCommands();
    if (commandIndex() >= list.length) setCommandIndex(0);
  });

  createEffect(() => {
    const list = mentionRows();
    if (mentionIndex() >= list.length) setMentionIndex(0);
  });

  /* ── 滚动跟随与悬浮跳转 ───────────────────────────────────────────── */

  /** 距底部容差内即视为贴底；内容不足一屏时天然算贴底。 */
  function isNearBottom(): boolean {
    if (!scrollEl) return true;
    return scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight <= FOLLOW_THRESHOLD;
  }

  /**
   * 消费点回锁：掉锁不总是伴随 scroll 事件（滚动锚定重选、节点替换、高度突变），
   * 只要位置又落回容差内，就恢复跟随。
   */
  function relockIfNearBottom(): void {
    if (pinned || !scrollEl) return;
    if (!isNearBottom()) return;
    pinned = true;
    setHasNew(false);
  }

  /** 把真实滚动位置回写为界面状态（是否可滚、按钮方向）。 */
  function syncScrollState(): void {
    if (!scrollEl) return;
    const scrollable = scrollEl.scrollHeight > scrollEl.clientHeight + 1;
    setCanScroll(scrollable);
    setAtTop(scrollEl.scrollTop <= 1);
    setAtBottom(!scrollable || isNearBottom());
    if (isNearBottom()) setHasNew(false);
  }

  /** 跟随到最新：仅在上锁状态生效，rAF 合并，回调内复检避免抢用户滚动。 */
  function follow(): void {
    if (!pinned || !scrollEl) return;
    // 用户上滚手势进行中：先让位移落地，容差带内的小步上滚不能逐帧拉回
    if (performance.now() < followHoldUntil) return;
    // 后台标签页里 rAF 不执行：直接写滚动位置，否则内容一直涨而视图停在中途
    if (document.visibilityState === 'hidden') {
      scrollEl.scrollTop = scrollEl.scrollHeight;
      return;
    }
    if (followRaf) {
      // 窗口被遮挡/最小化但 visibilityState 仍是 visible 时，rAF 可能长时间不回调；
      // 一直等下去会让 followRaf 永不清零、之后所有跟随都被这里挡掉（永久停更）。
      // 超过 200ms 还没落地就直接同步补一次，并把这一帧作废。
      if (performance.now() - followAt < 200) return;
      cancelAnimationFrame(followRaf);
      followRaf = 0;
      scrollEl.scrollTop = scrollEl.scrollHeight;
      syncScrollState();
      return;
    }
    followAt = performance.now();
    followRaf = requestAnimationFrame(() => {
      followRaf = 0;
      if (!pinned || !scrollEl) return;
      // 同一帧里用户刚开始上滚：这一帧让给用户
      if (performance.now() < followHoldUntil) return;
      scrollEl.scrollTop = scrollEl.scrollHeight;
      syncScrollState();
    });
  }

  /** 强制贴底：发送消息、历史加载完成、会话切换时使用。 */
  function stickToBottom(): void {
    pinned = true;
    followHoldUntil = 0;
    setHasNew(false);
    if (!scrollEl) return;
    if (followRaf) {
      cancelAnimationFrame(followRaf);
      followRaf = 0;
    }
    scrollEl.scrollTop = scrollEl.scrollHeight;
    syncScrollState();
  }

  /** 悬浮按钮跳转：单按钮按当前位置决定方向，只有这里用平滑滚动。 */
  function jumpTo(direction: 'top' | 'bottom'): void {
    if (!scrollEl) return;
    setHasNew(false);
    // 目标位置在动画开始时确定；方向/贴底状态由随后的 scroll 事件回写（到精确底部时自动重新上锁）
    scrollEl.scrollTo({
      top: direction === 'bottom' ? scrollEl.scrollHeight : 0,
      behavior: 'smooth',
    });
  }

  /* ── `@` 技能候选 ─────────────────────────────────────────────────── */

  /** 拉取当前会话可用技能（每次会话切换后一次；silent 用于后台预取，失败留到用户输入 `@` 时再提示）。 */
  function ensureSkills(silent = false): Promise<void> {
    if (skillsPromise) return skillsPromise;
    if (skillsLoaded || skillsFailed) return Promise.resolve();
    skillsLoading = true;
    const epoch = skillsEpoch;
    skillsPromise = (async () => {
      try {
        const items = await settingsApi.listAvailableSkills(
          isDraft() ? undefined : props.sessionId,
          draftWorkspace() ?? undefined,
        );
        // 会话已切换：丢弃上一个会话的迟到响应，避免弹层里混入别的工作区的技能
        if (epoch !== skillsEpoch) return;
        setMentionSkills(items);
        skillsLoaded = true;
      } catch (error) {
        if (epoch !== skillsEpoch) return;
        skillsFailed = true;
        if (!silent) notifySkillsFailure(error);
      } finally {
        if (epoch === skillsEpoch) skillsLoading = false;
      }
    })();
    return skillsPromise;
  }

  /** 拉取当前会话可手动引用的 MCP（每次会话切换后一次；silent 用于后台预取，失败留到用户输入 `@` 时再提示）。 */
  function ensureMcps(silent = false): Promise<void> {
    if (mcpsPromise) return mcpsPromise;
    if (mcpsLoaded || mcpsFailed) return Promise.resolve();
    mcpsLoading = true;
    const epoch = mcpsEpoch;
    mcpsPromise = (async () => {
      try {
        const items = await settingsApi.listAvailableMcp(
          isDraft() ? undefined : props.sessionId,
          draftWorkspace() ?? undefined,
        );
        // 会话已切换：丢弃上一个会话的迟到响应，避免弹层里混入别的工作区的 MCP
        if (epoch !== mcpsEpoch) return;
        setMentionMcps(items);
        mcpsLoaded = true;
      } catch (error) {
        if (epoch !== mcpsEpoch) return;
        mcpsFailed = true;
        if (!silent) notifySkillsFailure(error);
      } finally {
        if (epoch === mcpsEpoch) mcpsLoading = false;
      }
    })();
    return mcpsPromise;
  }

  /** 历史消息气泡用的引用索引：把文本里的 `@id` 映射回显示名（技能与 MCP 共用一套胶囊）。 */
  const skillChipMap = createMemo(() => {
    const map = new Map<string, SkillChipInfo>();
    for (const skill of mentionSkills()) {
      map.set(skill.id, { id: skill.id, label: skill.name || skill.id, kind: 'skill' });
    }
    for (const mcp of mentionMcps()) {
      map.set(mcp.id, { id: mcp.id, label: mcp.name || mcp.id, kind: 'mcp' });
    }
    return map;
  });

  /** 关闭 `@` 候选（不清空输入，也不影响斜杠菜单）。 */
  function closeMention(): void {
    setMentionOpen(false);
    setMentionQuery('');
    setMentionToken(null);
    setMentionIndex(0);
    setMentionGroup('root');
    clearMentionFiles();
  }

  /** 根据光标位置重算 `@` token；不满足条件即关闭候选。 */
  function updateMention(): void {
    const token = composerApi?.tokenAtCaret() ?? null;
    if (!token) {
      closeMention();
      return;
    }

    setMentionToken(token);
    setMentionQuery(token.query);
    setMentionIndex(0);
    setMentionOpen(true);
    if (mentionGroup() === 'files') scheduleMentionFileSearch();
    void ensureSkills().then(() => {
      if (skillsFailed) notifySkillsFailure();
    });
    void ensureMcps().then(() => {
      if (mcpsFailed) notifySkillsFailure();
    });
  }

  /* ── `#` Agent 候选 ───────────────────────────────────────────────── */

  /** Agent 列表与当前绑定共用的会话代次：切换会话时自增，丢弃上一个会话的迟到响应。 */
  let agentEpoch = 0;
  /** 草稿会话里选择的 Agent：服务端会话尚未创建，先记本地，建会话时再绑定。 */
  let draftAgent: AgentSummary | null = null;
  let agentsLoading = false;
  let agentsLoaded = false;
  let agentsFailed = false;
  /** 本次会话的加载错误只提示一次，避免当前绑定与列表同时失败时叠两条 toast。 */
  let agentErrorNotified = false;
  /** 知识库会话里输入 `#` 只提示一次，避免每个字符都弹。 */
  let agentUnsupportedNotified = false;

  /** 未归属会话与知识库会话不开放切换：后端同样拒绝，这里连菜单都不弹。 */
  function agentMenuAllowed(): boolean {
    if (unassigned()) return false;
    const workspaceId = session()?.workspaceId;
    return !workspaceId || !wikiWorkspaceIds().has(workspaceId);
  }

  /** 关闭 `#` 候选（不清空输入，也不影响 `@` 候选）。 */
  function closeAgentMenu(): void {
    setAgentMenuOpen(false);
    setAgentQuery('');
    setAgentToken(null);
    setAgentIndex(0);
  }

  /** 拉取会话当前绑定的 Agent；失败只影响指示器，静默处理，不打断输入。 */
  async function loadSessionAgent(): Promise<void> {
    const epoch = agentEpoch;
    if (isDraft()) {
      setActiveAgent(draftAgent);
      return;
    }
    try {
      const agent = await getSessionAgent(props.sessionId);
      if (epoch !== agentEpoch) return;
      setActiveAgent(agent);
    } catch {
      if (epoch !== agentEpoch) return;
      setActiveAgent(null);
      // 首次加载且用户已打开候选时才提示；其余场景静默，避免切会话刷屏
      if (agentMenuOpen() && !agentErrorNotified) {
        agentErrorNotified = true;
        showToast(t('chat.agentLoadFailed'), 'error');
      }
    }
  }

  /** 拉取 Agent 列表（每次会话切换后一次；失败只在用户正看着菜单时提示一次）。 */
  async function ensureAgents(): Promise<void> {
    if (agentsLoading || agentsLoaded || agentsFailed) return;
    agentsLoading = true;
    const epoch = agentEpoch;
    try {
      const items = await listAgents();
      if (epoch !== agentEpoch) return;
      setAgentOptions(items);
      agentsLoaded = true;
    } catch (error) {
      if (epoch !== agentEpoch) return;
      agentsFailed = true;
      if (agentMenuOpen() && !agentErrorNotified) {
        agentErrorNotified = true;
        showToast(error instanceof Error ? error.message : t('chat.agentLoadFailed'), 'error');
      }
    } finally {
      if (epoch === agentEpoch) agentsLoading = false;
    }
  }

  /** 过滤 Agent：名称 / 分组 / 作者任一包含输入即命中，最多展示 12 条。 */
  const matchedAgents = createMemo<AgentSummary[]>(() => {
    if (!agentMenuOpen()) return [];
    const query = agentQuery().trim().toLowerCase();
    const items = agentOptions();
    if (!query) return items.slice(0, 12);
    return items
      .filter((agent) => {
        const name = agent.name.toLowerCase();
        const group = (agent.groupName ?? '').toLowerCase();
        const owner = (agent.ownerName ?? '').toLowerCase();
        return name.includes(query) || group.includes(query) || owner.includes(query);
      })
      .slice(0, 12);
  });

  /** 菜单行：有绑定 Agent 时首行是「不使用 Agent」，便于一键清除。 */
  const agentRows = createMemo<AgentMenuRow[]>(() => {
    const rows: AgentMenuRow[] = [];
    if (activeAgent()) rows.push({ agent: null });
    for (const agent of matchedAgents()) rows.push({ agent });
    return rows;
  });

  /**
   * 选择 Agent / 清除绑定。
   *
   * 先抹掉 `#query`（不插入胶囊），再决定是否弹共享确认；共享 Agent 的定义会以
   * 当前用户的工具与凭据运行，必须让用户明确点过确认。
   */
  function selectAgent(agent: AgentSummary | null): void {
    if (!agentMenuAllowed()) {
      closeAgentMenu();
      return;
    }
    const token = agentToken();
    closeAgentMenu();
    if (token) composerApi?.removeToken(token);
    if (agent && !agent.isOwner) {
      setPendingSharedAgent(agent);
      return;
    }
    void applyAgent(agent);
  }

  /** 落库切换；失败保留原绑定，只提示错误。 */
  async function applyAgent(agent: AgentSummary | null): Promise<void> {
    if (switching()) return;
    if (isDraft()) {
      draftAgent = agent;
      setActiveAgent(agent);
      if (agent) showToast(t('chat.agentSwitched', { name: agent.name }), 'success');
      else showToast(t('chat.agentCleared'), 'info');
      return;
    }
    const epoch = agentEpoch;
    setSwitching(true);
    try {
      const confirmed = await attachSessionAgent(props.sessionId, agent?.agentId ?? null);
      // 会话已切换：这次结果属于上一个会话，不能写进当前指示器
      if (epoch !== agentEpoch) return;
      setActiveAgent(confirmed);
      if (confirmed) showToast(t('chat.agentSwitched', { name: confirmed.name }), 'success');
      else showToast(t('chat.agentCleared'), 'info');
    } catch (error) {
      if (epoch !== agentEpoch) return;
      showToast(
        t('chat.agentSwitchFailed', {
          message: error instanceof Error ? error.message : String(error),
        }),
        'error',
      );
    } finally {
      if (epoch === agentEpoch) setSwitching(false);
    }
  }

  /**
   * 光标变化：`#token` 成立就只开 Agent 菜单，否则收起它再走 `@` 技能逻辑。
   * 两组候选互斥，任一时刻最多只展示一组。
   */
  function onCaretChange(): void {
    const token = composerApi?.agentTokenAtCaret() ?? null;
    if (!token) {
      closeAgentMenu();
      updateMention();
      return;
    }
    if (!agentMenuAllowed()) {
      closeAgentMenu();
      closeMention();
      const workspaceId = session()?.workspaceId;
      if (!agentUnsupportedNotified && workspaceId && wikiWorkspaceIds().has(workspaceId)) {
        agentUnsupportedNotified = true;
        showToast(t('chat.agentUnsupported'), 'info');
      }
      return;
    }
    closeMention();
    setAgentToken(token);
    setAgentQuery(token.query);
    setAgentIndex(0);
    setAgentMenuOpen(true);
    void ensureAgents();
  }

  // 会话切换：清空上一个会话的 Agent 状态，再拉取新会话的绑定
  createEffect(on(
    () => props.sessionId,
    () => {
      agentEpoch++;
      agentsLoading = false;
      agentsLoaded = false;
      agentsFailed = false;
      agentErrorNotified = false;
      agentUnsupportedNotified = false;
      setAgentOptions([]);
      setActiveAgent(null);
      setSwitching(false);
      setPendingSharedAgent(null);
      closeAgentMenu();
      void loadSessionAgent();
    },
  ));

  createEffect(() => {
    const rows = agentRows();
    if (agentIndex() >= rows.length) setAgentIndex(0);
  });

  // 会话详情晚于输入到达时才知道是未归属 / 知识库：把已经弹出的候选收起来
  createEffect(() => {
    if (!agentMenuAllowed()) closeAgentMenu();
  });

  async function switchSessionModel(
    providerId: string,
    modelId: string,
    options?: { silentEffortFallback?: boolean },
  ): Promise<void> {
    if (isDraft()) {
      // 草稿会话尚无会话级设置：先切全局默认模型，建会话后按全局默认生效
      await selectModel(providerId, modelId);
      return;
    }
    const before = currentEffort();
    await selectSessionModel(props.sessionId, providerId, modelId);
    // 切换失败（会话模型未变）时不误判为「档位不支持」
    const now = sessionModel(props.sessionId);
    if (now?.providerId !== providerId || now.modelId !== modelId) return;
    const after = currentEffort();
    // 换模型可能把原有档位判为不支持；服务端已回落为「跟随模型」，这里明确告知而不是静默
    if (before && before !== after) {
      // 落库值对新模型无效：顺手清掉思考强度，档位保持不变（窗口会由后端按新模型收敛）
      await saveSessionGeneration(props.sessionId, '', currentTier());
      if (!options?.silentEffortFallback) showToast(t('chat.effortUnsupported'), 'info');
    }
  }

  /** 历史文本落到输入框：按 `@id` 还原胶囊，光标放到末尾方便接着改。 */
  function applyHistoryText(text: string): void {
    historyApplying = true;
    composerApi?.setText(text);
    historyApplying = false;
    composerApi?.focus();
  }

  /** 退出历史浏览并恢复进入前的草稿。 */
  function leaveHistory(): void {
    const draft = historyDraft;
    historyCursor = -1;
    historyDraft = '';
    applyHistoryText(draft);
  }

  /**
   * 召回历史输入；返回 true 表示已消费这次 ↑/↓。
   *
   * ↑ 只在光标位于首行时进入浏览（多行内容里的 ↑ 仍用于移动光标）；
   * 进入浏览后不再看光标位置，任何编辑都会退出浏览（见 onInput）。
   */
  function recallHistory(direction: 'older' | 'newer'): boolean {
    // 编辑器未挂载，或处于只读态（未归属会话 / 优化中）时不召回：否则会往不能发送的输入框里写内容
    if (!composerApi || optimizing() || unassigned()) return false;
    const entries = composerHistory();

    if (direction === 'older') {
      if (historyCursor === -1) {
        if (entries.length === 0) return false;
        // 空输入没有选区信息可用，直接按首行处理
        if (input().trim() && !composerApi?.caretAtFirstLine()) return false;
        historyDraft = input();
        historyCursor = 0;
      } else if (historyCursor + 1 < entries.length) {
        historyCursor += 1;
      } else {
        // 已到最早一条：不拦截，让 ↑ 照常移动光标
        return false;
      }
      applyHistoryText(entries[historyCursor] ?? '');
      return true;
    }

    if (historyCursor === -1) return false;
    if (historyCursor === 0) {
      leaveHistory();
      return true;
    }
    historyCursor -= 1;
    applyHistoryText(entries[historyCursor] ?? '');
    return true;
  }

  // 本地模型解析在途标记：避免等待期间重复回车触发多次解析
  let petParsing = false;

  /** 指令被桌宠消费后清空输入框；等待解析期间用户改了内容则保留新内容。 */
  function clearPetCommand(sent: string): void {
    if (input().trim() === sent.trim()) {
      composerApi?.clear();
      closeMention();
    }
  }

  // 回合自己跑完（或在别处已经停止）后确认框失去意义：直接收掉，避免点确认打在空处
  createEffect(() => {
    if (!chat.streaming()) setConfirmStop(false);
  });

  /** 「停止本轮」唯一入口：点击停止按钮与 Esc 都先弹确认，确认后才真正中断。 */
  function requestStop(): void {
    if (!chat.streaming()) return;
    setConfirmStop(true);
  }

  async function submit() {
    if (optimizing()) return;

    // 未归属会话只读：保留「停止本轮」这一个出口（历史遗留的运行中轮次），其余动作一律不执行
    if (unassigned()) {
      if (chat.streaming() && !input().trim()) {
        requestStop();
        return;
      }
      showToast(t('chat.unassignedReadonly'), 'info');
      return;
    }

    // 斜杠命令是本地动作；本轮运行期间不执行，避免清空/切换类命令打断正在写库的轮次
    if (commandQuery() !== null) {
      const list = matchedCommands();
      const command = list[commandIndex()] ?? list[0];
      if (command) {
        if (chat.streaming()) {
          showToast(t('chat.commandBusy'), 'info');
          return;
        }
        runCommand(command);
        return;
      }
    }

    // 先按编辑器里胶囊的 DOM 顺序重排 pending，再取序列化文本：
    // 这样 [[img:N]] 的 N 与 pending[N-1] 一一对应
    chat.reorderPending(composerApi?.attachmentIds() ?? []);
    const text = input();
    if (!text.trim()) {
      // 空内容时同一个按钮就是「取消」
      if (chat.streaming()) requestStop();
      return;
    }
    // 附件没传完就发不出去：和发送按钮同一判定，先拦住，不能清空输入或贴底
    if (chat.pending().some((item) => item.status === 'uploading')) {
      showToast(t('chat.attachmentsUploading'), 'info');
      return;
    }

    // 「宠物名 + 内容」本地指令：名字前缀是强门禁，先走精确词表（零延迟），
    // 未命中再交给本机嵌入模型；命中后只驱动宠物，不发送给模型。
    const name = petName();
    const split = splitPetCommand(text, name);
    if (split) {
      let intent = parsePetCommand(text, name);
      if (!intent) {
        if (petParsing) return;
        petParsing = true;
        try {
          intent = (await parsePetIntentRemote(split.rest)).intent;
        } finally {
          petParsing = false;
        }
      }

      if (intent && dispatchPetIntent(intent)) {
        clearPetCommand(text);
        return;
      }
      if (!intent && dispatchPetUnknown(name)) {
        clearPetCommand(text);
        return;
      }

      // 名字前缀已表明这是宠物对话：桌宠不在场时也不再交给模型，避免误发到服务端。
      // 输入框保留，用户把桌宠叫出来后可以直接重发。
      showToast(t('chat.petUnavailable'), 'info');
      return;
    }

    // 模型是普通对话的必需项：桌宠指令已在上面本地消费，其余消息没选模型就不要发到服务端。
    const model = sessionModel(props.sessionId);
    if (!model?.providerId || !model.modelId) {
      showToast(t('app.modelUnselected'), 'info');
      return;
    }

    // 草稿会话的真实会话创建已下沉到 chat store：runMessage 发送前会 ensureSessionId（单飞建会话 → 落库设置 → rebind → 迁移池键 → 替换路由），
    // 这里不再等待建会话，直接清空输入并交给 chat.send；创建失败时用户气泡会标记为失败，输入历史与气泡保留可重试。
    // 输入历史只存纯文本：附件不可恢复，剥离标记避免 ↑ 召回出现死胶囊
    rememberComposerInput(stripImageTokens(text));
    composerApi?.clear();
    closeMention();
    // 自己发的消息必须立刻可见：无论直接发出还是排队，都重新上锁并贴底
    stickToBottom();
    await chat.send(text, permissionModeKey(), currentEffort());
  }

  /**
   * 命令入口：会破坏数据的动作先弹确认，其余直接执行。
   * 命令菜单点击与手输 `/clear` 回车都走这里，拦一处即可全覆盖。
   */
  function runCommand(command: WebCommand) {
    if (DANGEROUS_COMMAND_ACTIONS.has(command.action)) {
      // 先不清输入框：取消后用户还能看见自己敲的命令
      setPendingCommand(command);
      return;
    }
    executeCommand(command);
  }

  /** 真正执行命令；命令文本只在这里丢弃。 */
  function executeCommand(command: WebCommand) {
    composerApi?.clear();
    closeMention();

    const action = command.action;
    if (action.startsWith('openSettings:')) {
      openSettings(action.slice('openSettings:'.length));
      return;
    }

    switch (action) {
      case 'action:clearMessages':
        if (isDraft()) return;
        void clearSessionMessages(props.sessionId);
        return;
      case 'action:cyclePermissionMode':
        cyclePermissionMode();
        showToast(t('chat.permissionModeToast', { mode: permissionModeLabel() }), 'info');
        return;
      case 'action:help':
        setHelpOpen(true);
        return;
      case 'action:showSessionStats':
        showToast(
          t('chat.sessionStats', {
            tokens: formatTokenCompact(totalTokens()),
            count: session()?.messageCount ?? 0,
          }),
          'info',
        );
        return;
      case 'action:openSessionList':
      case 'action:focusWorkspaces':
        openSessions();
        return;
      case 'action:openLlmWiki':
        openWiki();
        return;
      default:
        showToast(t('chat.unknownCommand', { name: command.name }), 'info');
    }
  }

  /** 危险命令的确认文案：与菜单清空同一套组合（buildClearWarning），单点维护。 */
  function commandWarning(command: WebCommand): string {
    if (command.action === 'action:clearMessages') {
      return buildClearWarning(session()?.messageCount ?? 0, chat.streaming());
    }
    return t('chat.commandIrreversible');
  }

  /** 输入区插胶囊的回调：store 写入 pending 项时同步触发；返回下一枚的插入锚点，同一批接续追加。 */
  const onPendingAdded = (item: ComposerAttachment, anchor?: ComposerAnchor): ComposerAnchor | undefined => {
    return composerApi?.insertAttachments([item], anchor);
  };

  async function addFiles(files: File[], anchor?: ComposerAnchor) {
    // 未归属会话没有工作区根，附件无处落盘：拖放 / 粘贴 / ＋菜单都从这里拦住
    if (unassigned()) {
      showToast(t('chat.unassignedReadonly'), 'info');
      return;
    }
    if (readonlyWikiSession()) {
      showToast(t('wiki.publicNoAttach'), 'info');
      return;
    }
    let accepted = files;
    // 当前模型明确不支持图片输入：图片附件一律拦下并提示，文本文件仍照常发送
    if (!supportsImage()) {
      const { images, others } = partitionImageFiles(files, bootstrap()?.attachments);
      if (images.length > 0) {
        showToast(t('chat.imageUnsupported'), 'info');
        accepted = others;
      }
      if (accepted.length === 0) return;
    }
    let next = anchor;
    await chat.addFiles(accepted, (item) => {
      next = onPendingAdded(item, next);
    });
  }

  /** 打开系统文件选择器：先记住输入区插入点，避免点击按钮后失焦导致落点丢失。 */
  function openFilePicker(): void {
    filePickerAnchor = composerApi?.captureAnchor() ?? undefined;
    fileInputEl?.click();
  }

  /** 当前会话的工作区：输入框要拿 rootPath 拼绝对路径，拿 workspaceId 做跨工作区校验。 */
  function currentWorkspace(): { workspaceId: string; rootPath: string } | null {
    const workspaceId = session()?.workspaceId;
    if (!workspaceId) return null;
    const workspace = (bootstrap()?.workspaces ?? []).find((item) => item.workspaceId === workspaceId);
    return workspace ? { workspaceId, rootPath: workspace.rootPath } : null;
  }

  function attachWorkspaceEntries(entries: WorkspaceDropEntry[]): void {
    const context = currentWorkspace();
    if (!context) {
      showToast(t('chat.unassignedReadonly'), 'info');
      return;
    }
    let accepted = entries;
    if (!supportsImage()) {
      const policy = bootstrap()?.attachments;
      // 目录条目不走图片判定（store 会给出「目录不能作为附件」的专门提示）
      const fileEntries = accepted.filter((entry) => entry.type === 'file');
      if (hasImageEntry(policy, fileEntries)) {
        showToast(t('chat.imageUnsupported'), 'info');
        const images = new Set(partitionImageFiles(fileEntries, policy).images);
        accepted = accepted.filter((entry) => !images.has(entry));
        if (accepted.length === 0) return;
      }
    }
    let anchor: ComposerAnchor | undefined;
    chat.addWorkspaceEntries(accepted, context, (item) => {
      anchor = onPendingAdded(item, anchor);
    });
    // 插入时已把光标落在最后一张胶囊之后，这里不能再 focus()，否则光标会被推到整段末尾
  }

  /**
   * 点输入区缩略图：把队列里的图片一起交给全屏查看器，从点中的那张开始。
   *
   * 队列里既有本地 blob（上传中或压缩重编码过的）也有工作区图片的 `/file/read` 直链，
   * 两种地址 `<img>` 都能直接放。已落盘（有 `webPath`）的图片仍可给出下载地址，
   * 尚未落盘的标 `local`，查看器据此隐藏下载。
   */
  function openPendingImages(itemId: string): void {
    const items: ImageViewerItem[] = [];
    let index = 0;
    for (const entry of chat.pending()) {
      const url = entry.previewUrl ?? entry.previewSrc;
      if (!url || !isImageMediaType(entry.mediaType)) continue;
      if (entry.id === itemId) index = items.length;
      items.push({
        name: entry.fileName,
        path: entry.webPath ?? '',
        url,
        workspaceId: currentWorkspace()?.workspaceId,
        bytes: entry.size,
        local: !entry.webPath,
      });
    }
    openImageViewer(items, index);
  }

  /** 模型 pill 点击：未选择模型时直接去供应商页配置，已有模型才展开模型菜单。 */
  function onModelPillClick(event: MouseEvent) {
    const current = sessionModel(props.sessionId);
    if (!current?.providerId || !current.modelId) {
      openProfile('provider');
      return;
    }
    openModelMenu(event);
  }

  /** 展开模型下拉：缓存为空时按供应商补齐一次列表（有 API Key 才会真正请求远端）。 */
  function openModelMenu(event: MouseEvent) {
    // PopMenu 在 window 捕获阶段监听 mousedown：外部点击会先触发 onClose，紧接着按钮 onClick 又执行。
    // 400ms 内刚关闭过说明本次点击就是「再点一次关闭」，不再重开。
    if (Date.now() - modelMenuClosedAt < 400) return;

    setModelQuery('');
    setHoverModel(null);
    setPanelModelProfile(null);
    setBudgetOpen(false);
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    modelMenuAnchor = rect;
    const pos = menuAt(rect, { width: Math.min(288, window.innerWidth - 16), height: 420, gap: 6, align: 'start' });
    const aboveY = rect.top - 420 - 6;
    if (aboveY >= 8) pos.y = aboveY;
    setModelMenu(pos);
    void refreshModelListOnce();
  }

  function refreshModelListOnce() {
    const pending = (bootstrap()?.providers ?? []).filter((provider) => provider.models.length === 0);
    if (pending.length === 0) return Promise.resolve();
    setModelsLoading(true);
    return Promise.all(pending.map((provider) => refreshProviderModels(provider.id))).finally(() =>
      setModelsLoading(false),
    );
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const entry = readWorkspaceDrag(event.dataTransfer);
    if (entry) {
      attachWorkspaceEntries([entry]);
      return;
    }
    const files = Array.from(event.dataTransfer?.files ?? []);
    void addFiles(files);
  }

  function onPaste(event: ClipboardEvent, anchor?: ComposerAnchor) {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length === 0) return;
    event.preventDefault();
    void addFiles(files, anchor);
  }

  /**
   * 把输入框里的内容改写成需求表述。
   * 只替换文字，不动已附的文件；结果直接覆盖、不提供撤销。
   */
  async function optimizeInput() {
    const text = input();
    if (!text.trim() || optimizing() || chat.pending().length > 0) return;
    setOptimizing(true);
    try {
      const result = await post<{ text: string }>(
        '/agent/optimize',
        {
          prompt: text,
          sessionId: props.sessionId,
        },
        { timeoutMs: 0 },
      );
      if (result.text) {
        // 改写结果用纯文本整段回填：能解析到的 `@id` 会重新变成胶囊
        composerApi?.setText(result.text);
        closeMention();
      }
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setOptimizing(false);
    }
  }

  const plusMenuHeight = 140;
  /** 抓屏依赖安全上下文：内网 http 下浏览器不提供 getDisplayMedia，菜单项直接置灰 */
  const captureSupported = isCaptureSupported();

  /** 后退：知识库会话回知识库页，其余回会话列表。 */
  const goBack = () => {
    const workspaceId = session()?.workspaceId;
    if (workspaceId && wikiWorkspaceIds().has(workspaceId)) openWiki();
    else openSessions();
  };

  /** 点标题栏项目名：选中并展开该项目、回到会话列表；知识库会话走知识库页。 */
  const goToProject = () => {
    const workspaceId = session()?.workspaceId;
    if (!workspaceId) {
      openSessions();
      return;
    }
    if (wikiWorkspaceIds().has(workspaceId)) {
      openWiki();
      return;
    }
    revealProjectSessions(workspaceId);
    openSessions();
  };

  const narrow = useNarrowViewport();
  /** 知识库会话不启用 todo 工具，别给它常驻一个永远空态的页签。 */
  const todoPanelEnabled = () => !wikiWorkspaceIds().has(session()?.workspaceId ?? '');
  // 窄屏左栏变横排 chip（见 styles.css 的 760px 断点），那时栏宽由 CSS 接管，拖拽条要隐掉
  const draggable = () => !narrow() && !sidebarCollapsed();

  // 进入会话先按本会话记住的开合恢复；未记录再沿用全局持久化值
  applyRememberedPanelOpen(props.sessionId);
  // 工作区面板一旦打开过就保持挂载：开合交给 CSS 收放，重开时目录树与预览仍在，不用重新拉一遍
  const [workspacePainted, setWorkspacePainted] = createSignal(workspaceOpen());
  // 公共知识库会话不提供作者目录浏览：切到这类会话时收起可能已打开的面板。
  createEffect(() => {
    if (readonlyWikiSession() && workspaceOpen()) toggleWorkspacePanel();
  });
  createEffect(() => {
    if (workspaceOpen()) setWorkspacePainted(true);
  });
  // 换会话时关着就卸掉：常驻会让关闭态也替新会话预拉一遍目录
  createEffect(on(() => props.sessionId, () => {
    if (!workspaceOpen()) setWorkspacePainted(false);
  }, { defer: true }));

  /** 右侧工作区面板的拖拽目标：接缝在面板左边，指针左移才是变宽（`invert`）。 */
  const workspaceResizeTarget: ResizeTarget = {
    width: workspaceWidth,
    setWidth: setWorkspaceWidth,
    minWidth: WORKSPACE_MIN_WIDTH,
    maxWidth: maxWorkspaceWidth,
    dragging: workspaceDragging,
    setDragging: setWorkspaceDragging,
    persist: persistWorkspaceWidth,
    reset: resetWorkspaceWidth,
  };

  /**
   * 会话页保持左栏选中态跟随当前会话所属项目：从顶栏标签或多开标签切过来时，
   * 左栏高亮与「新建会话落到哪个项目」才不会停在旧项目上。
   *
   * 写入包在 `untrack` 里：否则 effect 会跟踪 `selectedProjectId`，用户在会话页
   * 点别的项目时又会被立刻拉回当前会话的项目。会话未加载（`session()` 为空）时不动。
   */
  createEffect(() => {
    const current = session();
    if (!current) return;
    const workspaceId = current.workspaceId;
    if (workspaceId) {
      // 知识库会话不进项目树，归属项目已删除的旧会话也不选中一个不存在的项目
      if (wikiWorkspaceIds().has(workspaceId)) return;
      if (!(bootstrap()?.workspaces ?? []).some((item) => item.workspaceId === workspaceId)) return;
    }
    untrack(() => selectProject(workspaceId ?? UNASSIGNED_PROJECT));
  });

  return (
    <>
      <div class="chat-body">
        <ProjectSidebar />
        <Show when={draggable()}>
          <SideResizer label={t('chat.resizeProjectBar')} />
        </Show>

        <div class="chat-main">
          <div class="chat-head">
            <button class="icon-btn" title={t('chat.backToList')} onClick={goBack}>
          <Icon name="arrow-left" size={18} />
        </button>
        <span
          class="ws-badge sm"
          style={{ background: workspaceColor(session()?.workspaceId) }}
          title={workspaceName(session()?.workspaceId) || t('chat.unknownProject')}
        >
          {workspaceInitial(workspaceName(session()?.workspaceId))}
        </span>
        <span class="chat-title" title={`${workspaceName(session()?.workspaceId)} / ${title()}`}>
          <Show when={workspaceName(session()?.workspaceId)}>
            <>
              <button class="chat-title-project" title={t('chat.backToList')} onClick={goToProject}>
                <span class="faint">{workspaceName(session()?.workspaceId)} /</span>
              </button>
              {' '}
            </>
          </Show>
          {title()}
        </span>
        <div
          class="chat-search"
          classList={{ open: searchOpen(), nomatch: searchQuery() !== '' && searchMatches().length === 0 }}
          ref={searchSlotEl}
        >
          <button
            class="icon-btn chat-search-toggle"
            title={t('chat.search')}
            aria-label={t('chat.search')}
            aria-expanded={searchOpen()}
            onClick={openChatSearch}
          >
            <Icon name="search" size={18} />
          </button>
          <div class="chat-search-field">
            <Icon name="search" size={15} class="chat-search-icon" />
            <input
              ref={searchInputEl}
              class="chat-search-input"
              type="text"
              value={searchDraft()}
              placeholder={t('chat.search')}
              aria-label={t('chat.search')}
              autocomplete="off"
              spellcheck={false}
              tabIndex={searchOpen() ? 0 : -1}
              onInput={onSearchInput}
              onKeyDown={onSearchKeyDown}
              onFocus={() => {
                if (searchMatches().length > 0) setSearchPanelOpen(true);
              }}
            />
            <Show when={searchQuery()}>
              <span
                class="chat-search-count"
                classList={{ empty: searchMatches().length === 0 }}
                aria-live="polite"
              >
                {searchMatches().length > 0
                  ? `${searchIndex() + 1}/${searchMatches().length}`
                  : t('chat.searchNoMatch')}
              </span>
            </Show>
            <button
              type="button"
              class="chat-search-step"
              title={t('chat.searchPrev')}
              aria-label={t('chat.searchPrev')}
              disabled={searchMatches().length === 0}
              onClick={() => onSearchStep(-1)}
            >
              <Icon name="arrow-up" size={13} />
            </button>
            <button
              type="button"
              class="chat-search-step"
              title={t('chat.searchNext')}
              aria-label={t('chat.searchNext')}
              disabled={searchMatches().length === 0}
              onClick={() => onSearchStep(1)}
            >
              <Icon name="arrow-down" size={13} />
            </button>
            <button
              type="button"
              class="chat-search-step chat-search-close"
              title={t('chat.searchClose')}
              aria-label={t('chat.searchClose')}
              onClick={() => {
                closeChatSearch();
                focusSearchToggle();
              }}
            >
              <Icon name="close" size={13} />
            </button>
          </div>
          <Show when={searchPanelOpen() && searchMatches().length > 0}>
            <div class="chat-search-panel" ref={searchPanelEl}>
              <div class="chat-search-panel-head">
                <span class="chat-search-panel-count">
                  {t('chat.searchResults', { count: searchMatches().length })}
                </span>
                <Show when={chat.hasMoreHistory()}>
                  <span class="chat-search-loaded-only">{t('chat.searchLoadedOnly')}</span>
                </Show>
                <span class="chat-search-panel-hint">{t('chat.searchHint')}</span>
              </div>
              <div class="chat-search-results">
                <For each={searchMatches()}>
                  {(match, index) => {
                    const meta = [
                      searchRoleLabel(match.role),
                      match.time ? formatMessageTime(match.time) : '',
                    ].filter(Boolean).join(' · ');
                    return (
                      <button
                        type="button"
                        class="chat-search-result"
                        classList={{ current: index() === searchIndex() }}
                        data-search-index={index()}
                        onClick={() => jumpToSearchMatch(index())}
                      >
                        <span class="chat-search-result-index">{index() + 1}</span>
                        <span class="chat-search-result-main">
                          <Show when={meta}>
                            <span class="chat-search-result-meta">{meta}</span>
                          </Show>
                          <span class="chat-search-result-snippet">
                            {match.lead ? '…' : ''}
                            {match.before}
                            <b>{searchQuery()}</b>
                            {match.after}
                            {match.tail ? '…' : ''}
                          </span>
                        </span>
                      </button>
                    );
                  }}
                </For>
              </div>
              <Show when={searchTruncated()}>
                <div class="chat-search-panel-foot">
                  {t('chat.searchTruncated', { limit: CHAT_SEARCH_MATCH_LIMIT })}
                </div>
              </Show>
            </div>
          </Show>
        </div>
        <div class="spacer" />
        <button
          class="token-usage"
          title={`${tokenUsageTitle()} · ${t('usage.openHint')}`}
          aria-label={t('usage.openHint')}
          onClick={requestUsageTab}
        >
          <span class="token-ring" aria-hidden="true">
            <span class="token-ring-value" style={{ '--p': tokenRatio() }} />
          </span>
          <span class="token-usage-text">
            {formatTokenCompact(contextTokens() ?? 0)}
          </span>
        </button>
        <Show when={!readonlyWikiSession()}>
          <button
            class="icon-btn"
            classList={{ active: workspaceOpen() }}
            title={t('chat.viewWorkspace')}
            aria-pressed={workspaceOpen()}
            onClick={() => toggleWorkspacePanel(props.sessionId)}
          >
            <Icon name="panel-right" size={18} />
          </button>
        </Show>
        <Show when={!isDraft()}>
          <button
            class="icon-btn"
            title={t('chat.more')}
            onClick={(event) =>
              sessionActions.openMenu(event, {
                sessionId: props.sessionId,
                title: session()?.title ?? '',
                messageCount: session()?.messageCount ?? null,
              })
            }
          >
            <Icon name="more" size={18} />
          </button>
        </Show>
      </div>

      <div class="chat-scroll-wrap">
        <div class="chat-scroll" ref={(element) => (scrollEl = element)}>
          <div class="thread" ref={(element) => (threadEl = element)}>
            <Show when={!chat.loadingHistory()} fallback={<div class="loading-line">{t('chat.loadingMessages')}</div>}>
              <AsyncState
                error={chat.historyError()}
                onRetry={() => void chat.loadHistory(true)}
                mask={false}
                variant="press"
              />

              <Show when={chat.items().length === 0 && !chat.historyError()}>
                <div class="empty">
                  <Icon name="chat-bubbles" size={28} />
                  <h2>{t('chat.startTitle')}</h2>
                  <p>{t('chat.startHint')}</p>
                </div>
              </Show>

              <Show when={chat.hasMoreHistory()}>
                <div class="load-earlier">
                  <button
                    class="btn ghost sm"
                    disabled={chat.loadingEarlier()}
                    onClick={() => void loadEarlierHistory()}
                  >
                    {chat.loadingEarlier() ? t('chat.loadingEarlier') : t('chat.loadEarlier')}
                  </button>
                </div>
              </Show>

              {/* 会话没绑工作区时传 undefined（不改写相对链接）：文件接口要求 workspaceId，链接会按「缺少工作区」提示，不会读到别的项目的同名文件 */}
              <Index each={chat.items()}>{(item) => <ChatRow
                item={item}
                skills={skillChipMap()}
                workspaceId={session()?.workspaceId ?? undefined}
                onRetry={(id) => {
                  // 重试会把失败的那条重新发出去，未归属会话同样要拦住
                  if (unassigned()) {
                    showToast(t('chat.unassignedReadonly'), 'info');
                    return;
                  }
                  chat.retryQueued(id);
                }}
                onCancel={(id) => chat.removeQueued(id)}
              />}</Index>

              <Show when={chat.plans().length > 0}>
                <div class="plan-strip">
                  <span class="section-label">{t('chat.plan')}</span>
                  <For each={chat.plans()}>
                    {(entry, index) => (
                      <div class="plan-item">
                        <span class="idx">{index() + 1}.</span>
                        <span class="mono">{entry.toolName}</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>

              <Show when={chat.progress().length > 0}>
                <div class="plan-strip">
                  <span class="section-label">{t('chat.subagentProgress')}</span>
                  <For each={chat.progress()}>{(text) => <div class="plan-item">{text}</div>}</For>
                </div>
              </Show>
            </Show>
          </div>
        </div>

        <Show when={canScroll() && (!atBottom() || !atTop())}>
          <button
            class="chat-fab"
            title={atBottom() ? t('chat.toTop') : t('chat.toBottom')}
            onClick={() => jumpTo(atBottom() ? 'top' : 'bottom')}
          >
            <Icon name={atBottom() ? 'arrow-up' : 'arrow-down'} size={18} />
            <Show when={hasNew() && !atBottom()}>
              <span class="chat-fab-dot" />
            </Show>
          </button>
        </Show>

        <AnchorDock items={() => chat.items()} scroller={() => scrollEl} />
      </div>

      <div class="composer-wrap">
          <Show when={unassigned()}>
            <div class="composer-notice">
              <Icon name="info" size={15} />
              <span>{t('chat.unassignedNotice')}</span>
            </div>
          </Show>
          {/* 生成中指示贴在输入框上方的悬浮层里，不跟对话内容走位：
              跟着正文末尾时，每帧新文字都会把它往下推，视觉上就是不停闪烁。
              指示行放在悬浮层最后一位（独占末行），位于子智能体 / 长工具面板之下，紧贴输入框上边缘。 */}
          <Show when={chat.streaming() || subAgentsVisible() || longTools().length > 0}>
            <div class="composer-float">
              <Show when={subAgentsVisible()}>
                <section
                  class="task-panel is-subagents"
                  classList={{
                    'is-open': subAgentsOpen(),
                    'is-live': subAgentsRunning(),
                  }}
                >
                  <Show when={subAgentsOpen()}>
                    <div class="task-list">
                      <For each={subAgentRows()}>
                        {(row, index) => (
                          <div
                            class="task-row"
                            classList={{
                              even: index() % 2 === 1,
                              failed: row.tool.status === 'failed' || row.tool.status === 'cancelled',
                              'is-running': row.tool.status === 'running',
                            }}
                          >
                            <span class="task-dot" classList={{ running: row.tool.status === 'running' }} />
                            <span class="task-title">{row.title}</span>
                            <span class="task-time">
                              {row.tool.status === 'running'
                                ? formatDuration(elapsedOf(row.tool))
                                : formatDuration(row.tool.durationMs)}
                            </span>
                            <button
                              type="button"
                              class="task-view"
                              title={t('chat.viewSubAgentHint')}
                              aria-label={t('chat.viewSubAgent')}
                              onClick={() => setViewingSubAgent(row)}
                            >
                              <Icon name="eye" size={11} />
                              <span>{t('chat.viewSubAgent')}</span>
                            </button>
                            <Show when={row.tool.status === 'running'}>
                              <button
                                class="task-close"
                                title={row.tool.stopRequested ? t('chat.toolStopping') : t('chat.subAgentStopHint')}
                                disabled={row.tool.stopRequested}
                                onClick={() => void chat.cancelTool(row.tool.callId)}
                              >
                                <Icon name={row.tool.stopRequested ? 'stop' : 'close'} size={12} />
                              </button>
                            </Show>
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>
                  <button
                    class="task-foot"
                    onClick={() => setSubAgentsOpen(!subAgentsOpen())}
                  >
                    <Icon name={subAgentsOpen() ? 'chevron-down' : 'chevron-right'} size={13} />
                    <span>{t('chat.subAgentsCount', { count: subAgentRows().length })}</span>
                  </button>
                </section>
              </Show>

              <Show when={longTools().length > 0}>
                <section
                  class="task-panel is-tools"
                  classList={{
                    'is-open': longToolsOpen(),
                    'is-detail': openLongTool() !== null,
                    'is-live': longTools().length > 0,
                  }}
                >
                  <Show when={longToolsOpen()}>
                    <div class="task-list">
                      <For each={longTools()}>
                        {(tool, index) => (
                          <>
                            <div
                              class="task-row"
                              classList={{
                                even: index() % 2 === 1,
                                expanded: openLongTool() === tool.callId,
                                'is-running': tool.status === 'running',
                              }}
                              role="button"
                              tabIndex={0}
                              aria-expanded={openLongTool() === tool.callId}
                              onClick={() => toggleLongTool(tool.callId)}
                              onKeyDown={(event) => {
                                if (event.key !== 'Enter' && event.key !== ' ') return;
                                event.preventDefault();
                                toggleLongTool(tool.callId);
                              }}
                            >
                              <span class="task-dot running" />
                              <span class="task-title">{tool.name}</span>
                              <span class="task-time">{formatDuration(elapsedOf(tool))}</span>
                            </div>
                            <Show when={openLongTool() === tool.callId}>
                              <div class="task-detail">
                                <div class="tool-status-meta">
                                  <span>
                                    {t('chat.toolStartedAt')}{' '}
                                    {tool.startedAt === undefined
                                      ? '—'
                                      : formatMessageTime(new Date(tool.startedAt).toISOString())}
                                  </span>
                                  <span>
                                    {tool.pausedAt === undefined
                                      ? t('chat.statusRunning')
                                      : t('chat.toolWaitingConfirm')}
                                  </span>
                                  <Show when={tool.stopRequested}>
                                    <span class="stopping">{t('chat.toolStopping')}</span>
                                  </Show>
                                </div>
                                <pre class="tool-status-args">{tool.argumentsText || t('chat.noArguments')}</pre>
                                <button
                                  class="tool-status-stop"
                                  disabled={tool.stopRequested}
                                  onClick={() => void chat.cancelTool(tool.callId)}
                                >
                                  <Icon name="stop" size={13} />
                                  {tool.stopRequested ? t('chat.toolStopping') : t('chat.stopTool')}
                                </button>
                              </div>
                            </Show>
                          </>
                        )}
                      </For>
                    </div>
                  </Show>
                  <button
                    class="task-foot"
                    title={t('chat.longToolTitle', { count: longTools().length })}
                    onClick={() => {
                      const next = !longToolsOpen();
                      setLongToolsOpen(next);
                      // 收起时同时关掉明细，与子智能体面板一致，重新展开回到列表态
                      if (!next) setOpenLongTool(null);
                    }}
                  >
                    <Icon name={longToolsOpen() ? 'chevron-down' : 'chevron-right'} size={13} />
                    <span>{t('chat.longToolCount', { count: longTools().length })}</span>
                  </button>
                </section>
              </Show>
              <Show when={chat.streaming()}>
                <LiveStatusLine status={liveStatus()} />
              </Show>
            </div>
          </Show>
          <Show when={activeAgent()}>
            {(agent) => (
              <div class="composer-agent-chip">
                <span
                  class="composer-agent-chip-avatar"
                  style={{ background: workspaceColor(agent().agentId) }}
                >
                  {workspaceInitial(agent().name)}
                </span>
                <span class="composer-agent-chip-name" title={t('chat.agentLabel')}>
                  {switching() ? t('chat.agentSwitching') : agent().name}
                </span>
                <button
                  type="button"
                  class="composer-agent-chip-clear"
                  title={t('chat.agentClear')}
                  aria-label={t('chat.agentClear')}
                  disabled={switching()}
                  onClick={() => void applyAgent(null)}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
            )}
          </Show>
          <div
            class="composer"
            classList={{ focused: focused(), dragging: dragging() }}
            onDragOver={(event) => {
              if (event.dataTransfer && (hasWorkspaceDrag(event.dataTransfer) || Array.from(event.dataTransfer.types).includes('Files'))) {
                event.preventDefault();
                setDragging(true);
                event.dataTransfer.dropEffect = 'copy';
              }
            }}
            onDragLeave={(event) => {
              if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
              setDragging(false);
            }}
            onDrop={onDrop}
          >
            <button
              class="composer-optimize"
              title={t('chat.optimizeTitle')}
              disabled={!input().trim() || optimizing() || chat.streaming() || unassigned() || chat.pending().length > 0}
              onClick={() => void optimizeInput()}
            >
              <Icon name="sparkles" size={17} />
            </button>

            <Show when={optimizing()}>
              <div class="composer-busy">
                <span class="busy-dot" />
                {t('chat.optimizing')}
              </div>
            </Show>

            <ComposerEditor
              api={(handle) => (composerApi = handle)}
              placeholder={`${t('chat.composerPlaceholder', { count: bootstrap()?.attachments.maxCount ?? 5 })} · ${t('chat.composerShortcuts')}`}
              disabled={optimizing() || unassigned()}
              resolveSkill={(id) => {
                const skill = mentionSkills().find((item) => item.id === id);
                if (skill) return { id: skill.id, label: skill.name || skill.id, kind: 'skill' };
                const mcp = mentionMcps().find((item) => item.id === id);
                return mcp ? { id: mcp.id, label: mcp.name || mcp.id, kind: 'mcp' } : null;
              }}
              attachmentsEnabled={!unassigned() && !readonlyWikiSession()}
              resolveAttachment={(index) => {
                const item = chat.pending()[index - 1];
                return item && item.status !== 'error' ? item : null;
              }}
              isAttachmentValid={(id) => chat.pending().some((item) => item.id === id && item.status !== 'error')}
              onRemoveAttachment={(id) => chat.removePending(id)}
              onOpenAttachment={(id) => openPendingImages(id)}
              onInput={(text) => {
                setInput(text);
                chat.setComposerDraft(text);
                setCommandIndex(0);
                // 历史写入不算用户编辑：否则一召回就退出浏览状态，↑ 只能回填一条
                if (historyApplying) return;
                historyCursor = -1;
                historyDraft = '';
              }}
              onCaret={() => onCaretChange()}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                closeMention();
                closeAgentMenu();
              }}
              onPaste={onPaste}
              onKeyDown={(event) => {
                if (event.isComposing) return;

                // `#` Agent 候选优先：它成立时 `@` 与命令菜单都已关闭，只处理这一组
                if (agentMenuOpen() && agentMenuAllowed()) {
                  const rows = agentRows();
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeAgentMenu();
                    return;
                  }
                  if (rows.length > 0) {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setAgentIndex((index) => (index + 1) % rows.length);
                      return;
                    }
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setAgentIndex((index) => (index - 1 + rows.length) % rows.length);
                      return;
                    }
                    if (event.key === 'Enter' || event.key === 'Tab') {
                      event.preventDefault();
                      selectAgent(rows[agentIndex()]?.agent ?? rows[0].agent);
                      return;
                    }
                  }
                }

                // `@` 候选优先于斜杠菜单：两者不会同时展示（`@` 不满足斜杠的整串前缀条件）
                const mentionRowsList = mentionRows();
                if (mentionOpen()) {
                  if (mentionRowsList.length > 0) {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setMentionIndex((index) => (index + 1) % mentionRowsList.length);
                      return;
                    }
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setMentionIndex((index) => (index - 1 + mentionRowsList.length) % mentionRowsList.length);
                      return;
                    }
                    if (event.key === 'Enter' || event.key === 'Tab') {
                      event.preventDefault();
                      applyMentionRow(mentionRowsList[mentionIndex()] ?? mentionRowsList[0]);
                      return;
                    }
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeMention();
                    return;
                  }
                }

                const list = matchedCommands();
                if (list.length > 0) {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setCommandIndex((index) => (index + 1) % list.length);
                    return;
                  }
                  if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setCommandIndex((index) => (index - 1 + list.length) % list.length);
                    return;
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    composerApi?.clear();
                    return;
                  }
                }

                // ↑/↓ 召回历史输入：带 Shift/Ctrl/Alt 的组合仍交给编辑器（如 Shift+↑ 选区）
                if (!event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
                  if (event.key === 'ArrowUp' && recallHistory('older')) {
                    event.preventDefault();
                    return;
                  }
                  if (event.key === 'ArrowDown' && recallHistory('newer')) {
                    event.preventDefault();
                    return;
                  }
                }

                if (event.key === 'Escape' && historyCursor !== -1) {
                  event.preventDefault();
                  leaveHistory();
                  return;
                }

                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void submit();
                }
              }}
            />

            <div class="composer-bar">
              <button
                class="pill-btn"
                title={readonlyWikiSession() ? t('wiki.publicNoAttach') : t('chat.addFilesTitle')}
                disabled={optimizing() || unassigned() || readonlyWikiSession()}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setPlusMenu(menuAt(rect, { width: 214, height: plusMenuHeight, gap: 6, align: 'start' }));
                }}
              >
                <Icon name="plus" size={17} />
              </button>

              <button
                class="model-cabin"
                classList={{ open: !!modelMenu() }}
                title={t('chat.switchModel')}
                aria-haspopup="dialog"
                aria-expanded={!!modelMenu()}
                disabled={optimizing() || unassigned()}
                onClick={onModelPillClick}
              >
                <span class="model-cabin-name model-name">{sessionModelLabel(props.sessionId)}</span>
                <Show when={currentEffort() && effortLabel(currentEffort())}>
                  {(label) => (
                    <>
                      <span class="model-cabin-sep" aria-hidden="true" />
                      <span class="model-cabin-signal" aria-hidden="true">
                        {[1, 2, 3].map((level) => (
                          <i
                            style={{ height: `${4 + level * 3}px` }}
                            classList={{ on: level <= effortBarCount(currentEffort(), effortOptions()) }}
                          />
                        ))}
                      </span>
                      <span class="model-cabin-effort">{label()}</span>
                    </>
                  )}
                </Show>
                <Show when={cabinWindowLabel()}>
                  {(win) => (
                    <>
                      <span class="model-cabin-sep" aria-hidden="true" />
                      <span class="model-cabin-win">{win()}</span>
                    </>
                  )}
                </Show>
                <Icon name="chevron-down" size={12} />
              </button>

              <button
                class="pill-btn value"
                title={t('chat.switchPermission')}
                disabled={optimizing() || unassigned()}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setPermissionMenu(
                    menuAt(rect, { width: 230, height: 12 + permissionModes().length * 34, gap: 6, align: 'start' }),
                  );
                }}
              >
                <Icon name="shield" size={14} />
                {permissionModeLabel()}
                <Icon name="chevron-down" size={13} />
              </button>

              <div class="spacer" />

              <button
                class="send-btn"
                classList={{ stop: chat.streaming() && !input().trim() }}
                title={
                  chat.streaming()
                    ? input().trim()
                      ? t('chat.sendQueued')
                      : t('chat.stopRound')
                    : t('chat.send')
                }
                disabled={
                  optimizing() ||
                  (!input().trim() && !chat.streaming()) ||
                  (!!input().trim() && unassigned()) ||
                  (!!input().trim() && chat.pending().some((item) => item.status === 'uploading'))
                }
                onClick={() => void submit()}
              >
                <Icon name={chat.streaming() && !input().trim() ? 'stop' : 'arrow-up'} size={17} />
              </button>
            </div>

            <Show when={agentMenuOpen() && agentMenuAllowed()}>
              <div class="command-menu">
                <Show
                  when={agentRows().length > 0}
                  fallback={<div class="agent-menu-empty">{t('chat.agentEmpty')}</div>}
                >
                  <For each={agentRows()}>
                    {(row, index) => (
                      <button
                        class="command-row"
                        classList={{ active: index() === agentIndex() }}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setAgentIndex(index())}
                        onClick={() => selectAgent(row.agent)}
                      >
                        <Show
                          when={row.agent}
                          fallback={<span class="command-name">{t('chat.agentNone')}</span>}
                        >
                          {(agent) => (
                            <>
                              <span class="command-name">{agent().name}</span>
                              <span class="command-desc">
                                {agent().groupName || t('agents.ungrouped')}
                                <Show when={!agent().isOwner && agent().ownerName}>
                                  <span> · {agent().ownerName}</span>
                                </Show>
                              </span>
                              <span class="command-tag" title={t('agents.stat.turns')}>
                                {formatNumber(agent().usage.turns)}
                              </span>
                            </>
                          )}
                        </Show>
                      </button>
                    )}
                  </For>
                </Show>
              </div>
            </Show>

            <Show when={mentionOpen()}>
              <div class="command-menu" onScroll={onMentionMenuScroll}>
                <Switch>
                  <Match when={mentionGroup() === 'root'}>
                    <For each={mentionGroupRows()}>
                      {(row, index) => (
                        <button
                          class="command-row mention-group-row"
                          classList={{ active: index() === mentionIndex() }}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setMentionIndex(index())}
                          onClick={() => applyMentionRow(row)}
                        >
                          <Icon
                            name={row.group === 'skills' ? 'sparkles' : row.group === 'files' ? 'folder' : 'mcp'}
                            size={15}
                            class="command-row-icon"
                          />
                          <span class="command-name">
                            {row.group === 'skills'
                              ? t('chat.mentionGroupSkills')
                              : row.group === 'files'
                                ? t('chat.mentionGroupFiles')
                                : t('chat.mentionGroupMcp')}
                          </span>
                          <span class="command-tag">›</span>
                        </button>
                      )}
                    </For>
                  </Match>

                  <Match when={mentionGroup() === 'skills'}>
                    <For each={matchedSkills()}>
                      {(skill, index) => (
                        <button
                          class="command-row"
                          classList={{ active: index() === mentionIndex() }}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setMentionIndex(index())}
                          onClick={() => applyMentionRow({ kind: 'skill', skill })}
                        >
                          <span class="command-name">@{skill.id}</span>
                          <span class="command-desc">{skill.description || skill.name}</span>
                          <span class="command-tag">
                            {skill.isBuiltin ? t('chat.builtinSkill') : skill.category}
                          </span>
                        </button>
                      )}
                    </For>
                    <Show when={matchedSkills().length === 0}>
                      <div class="agent-menu-empty">{t('chat.mentionSkillsEmpty')}</div>
                    </Show>
                  </Match>

                  <Match when={mentionGroup() === 'mcp'}>
                    <For each={matchedMcps()}>
                      {(mcp, index) => (
                        <button
                          class="command-row"
                          classList={{ active: index() === mentionIndex() }}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setMentionIndex(index())}
                          onClick={() => applyMentionRow({ kind: 'mcp', mcp })}
                        >
                          <span class="command-name">@{mcp.id}</span>
                          <span class="command-desc">{mcp.description || mcp.name}</span>
                          <Show when={mcp.connected === false}>
                            <span class="command-tag">{t('agents.cap.disconnected')}</span>
                          </Show>
                          <Show when={mcp.isBuiltin}>
                            <span class="command-tag">{t('chat.builtinSkill')}</span>
                          </Show>
                        </button>
                      )}
                    </For>
                    <Show when={matchedMcps().length === 0}>
                      <div class="agent-menu-empty">{t('chat.mentionMcpEmpty')}</div>
                    </Show>
                  </Match>

                  <Match when={mentionGroup() === 'files'}>
                    <Show when={fileLoading()}>
                      <div class="agent-menu-empty">{t('chat.mentionFilesLoading')}</div>
                    </Show>
                    <Show when={fileSearching()}>
                      <div class="agent-menu-empty">{t('chat.mentionFilesSearching')}</div>
                    </Show>
                    <For each={matchedFiles()}>
                      {(file, index) => (
                        <button
                          class="command-row"
                          classList={{ active: index() === mentionIndex() }}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setMentionIndex(index())}
                          onClick={() => applyMentionRow({ kind: 'file', file })}
                        >
                          <span class={`ws-glyph ${fileKindClass(file.name)}`}>{fileGlyph(file.name)}</span>
                          <span class="command-name">{file.name}</span>
                          <span class="command-desc">{file.path}</span>
                        </button>
                      )}
                    </For>
                    <Show when={!fileLoading() && !fileSearching() && matchedFiles().length === 0}>
                      <div class="agent-menu-empty">{t('chat.mentionFilesEmpty')}</div>
                    </Show>
                  </Match>
                </Switch>
              </div>
            </Show>

            <Show when={matchedCommands().length > 0}>
              <div class="command-menu">
                <For each={matchedCommands()}>
                  {(command, index) => (
                    <button
                      class="command-row"
                      classList={{ active: index() === commandIndex() }}
                      onMouseEnter={() => setCommandIndex(index())}
                      onClick={() => runCommand(command)}
                    >
                      <span class="command-name">{command.name}</span>
                      <span class="command-desc">{command.description}</span>
                      <span class="faint mono">{command.usage}</span>
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </div>
        </div>

        <Show when={workspaceOpen() && !narrow()}>
          <SideResizer label={t('chat.resizeWorkspace')} target={workspaceResizeTarget} invert />
        </Show>
        {/* 外层只管占位宽度，内层负责横向位移：两者同步才是「抽屉滑出」而不是「被压扁」 */}
        <div
          class="ws-dock"
          classList={{ 'is-open': workspaceOpen() }}
          style={{ '--ws-width': `${workspaceWidth()}px` }}
          inert={!workspaceOpen()}
          aria-hidden={!workspaceOpen()}
        >
          <Show when={workspacePainted()}>
            <WorkspacePanel
              sessionId={props.sessionId}
              workspaceId={session()?.workspaceId ?? null}
              width={workspaceWidth()}
              todos={todoPanelEnabled() ? chat.todos() : undefined}
              running={chat.streaming()}
              ready={historySettled() && !chat.loadingHistory()}
            />
          </Show>
        </div>
      </div>

      <input
        ref={fileInputEl}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          const anchor = filePickerAnchor;
          filePickerAnchor = undefined;
          void addFiles(files, anchor);
        }}
      />

      <Show when={plusMenu()}>
        {(menu) => (
          <PopMenu style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '214px' }} onClose={() => setPlusMenu(null)}>
            <button
              class="menu-item"
              disabled={!captureSupported || !supportsImage()}
              title={
                !supportsImage()
                  ? t('chat.imageUnsupported')
                  : captureSupported
                    ? t('chat.screenshotTitle')
                    : t('chat.screenshotUnsupported')
              }
              onClick={() => {
                setPlusMenu(null);
                if (!supportsImage()) {
                  showToast(t('chat.imageUnsupported'), 'info');
                  return;
                }
                setScreenshotOpen(true);
              }}
            >
              <Icon name="camera" size={16} />
              {t('chat.screenshot')}
              <div class="spacer" />
              <Show when={supportsImage()} fallback={null}>
                <Show when={captureSupported} fallback={<span class="sub">{t('chat.needsHttps')}</span>}>
                  <span class="sub">Ctrl+Shift+C</span>
                </Show>
              </Show>
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setPlusMenu(null);
                openFilePicker();
              }}
            >
              <Icon name="image" size={16} />
              {t('chat.imagesAndFiles')}
              <div class="spacer" />
              <span class="sub">Ctrl+Shift+F</span>
            </button>
            <button
              class="menu-item"
              onClick={() => {
                setPlusMenu(null);
                composerApi?.setText('/', false);
                closeMention();
                composerApi?.focus();
              }}
            >
              <Icon name="terminal" size={16} />
              {t('chat.commands')}
              <div class="spacer" />
              <span class="sub">Ctrl+Shift+/</span>
            </button>
          </PopMenu>
        )}
      </Show>

      <Show when={modelMenu()}>
        {(menu) => {
          const target = () => hoverModel();
          const currentWindow = () => panelWindowSize();
          const effortOpts = () => panelEffortOptions();
          const activeEffort = () => panelEffortValue();
          /** 当前选中窗口是否为「跟随模型」（未登记用户自定义窗口） */
          const isFollowWindow = () => {
            const target = hoverModel();
            if (!target) return false;
            const profile = panelModelProfile();
            if (profile && profile.providerId === target.providerId && profile.modelId === target.modelId) {
              return profile.contextWindow == null;
            }
            return false;
          };
          const winItems = () => {
            const list: Array<{ value: number; label: string }> = [];
            for (const preset of WINDOW_PRESETS) {
              if (!list.some((item) => item.value === preset.value)) {
                list.push({ value: preset.value, label: preset.label });
              }
            }
            return list;
          };
          return (
            <PopMenu
              style={{
                left: `${menu().x}px`,
                top: `${menu().y}px`,
                width: target() ? 'min(555px, calc(100vw - 16px))' : 'min(288px, calc(100vw - 16px))',
                padding: '0',
                'max-height': '420px',
                display: 'flex',
                'flex-direction': 'row',
                overflow: 'hidden',
              }}
              onClose={() => closeModelPopover()}
            >
              <div
                class="model-col-left"
                onMouseEnter={() => window.clearTimeout(hoverPanelTimer)}
                onMouseLeave={() => schedulePanelClose()}
              >
                <div class="menu-search">
                  <Icon name="search" size={14} />
                  <input
                    ref={modelSearchEl}
                    type="search"
                    value={modelQuery()}
                    placeholder={t('model.searchPlaceholder')}
                    aria-label={t('model.searchPlaceholder')}
                    autocomplete="off"
                    spellcheck={false}
                    onInput={(event) => {
                      setModelQuery(event.currentTarget.value);
                      setHoverModel(null);
                      setPanelModelProfile(null);
                      layoutModelMenu(false);
                    }}
                    onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.stopPropagation();
                    closeModelPopover();
                    return;
                  }
                  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  const options = filteredModelGroups().flatMap((provider) =>
                    provider.models.map((model) => ({ providerId: provider.id, providerName: provider.displayName, modelId: model })),
                  );
                  if (options.length === 0) return;
                  event.preventDefault();
                  const current = hoverModel();
                  const index = current
                    ? options.findIndex((item) => item.providerId === current.providerId && item.modelId === current.modelId)
                    : -1;
                  const nextIndex =
                    index < 0
                      ? event.key === 'ArrowDown'
                        ? 0
                        : options.length - 1
                      : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
                  const next = options[nextIndex];
                  activatePanelModel(next);
                  const rows = document.querySelectorAll('.model-panel-list .menu-row');
                  rows[nextIndex]?.scrollIntoView({ block: 'nearest' });
                }}
                  />
                  <Show when={modelQuery()}>
                    <button
                      class="icon-btn menu-search-clear"
                      title={t('sessionList.searchClear')}
                      onClick={() => {
                        setModelQuery('');
                        setHoverModel(null);
                        setPanelModelProfile(null);
                        layoutModelMenu(false);
                        modelSearchEl?.focus();
                      }}
                    >
                      <Icon name="close" size={13} />
                    </button>
                  </Show>
                </div>
                <div class="menu-scroll model-panel-list" role="listbox" aria-label={t('chat.switchModel')}>
                  <For each={filteredModelGroups()}>
                    {(provider) => (
                      <>
                        <div class="menu-section">{provider.displayName}</div>
                        <For each={provider.models}>
                          {(model) => {
                            const active = () =>
                              sessionModel(props.sessionId)?.providerId === provider.id &&
                              sessionModel(props.sessionId)?.modelId === model;
                            const hovered = () =>
                              hoverModel()?.providerId === provider.id && hoverModel()?.modelId === model;
                            const enterRow = () =>
                              activatePanelModel({ providerId: provider.id, modelId: model, providerName: provider.displayName });
                            return (
                              <div
                                class="menu-row"
                                classList={{ active: active(), 'panel-hover': hovered() }}
                                role="option"
                                aria-selected={active()}
                                onMouseEnter={enterRow}
                              >
                                <button
                                  class="menu-row-pick"
                                  onClick={() => {
                                    activatePanelModel({
                                      providerId: provider.id,
                                      modelId: model,
                                      providerName: provider.displayName,
                                    });
                                    void switchSessionModel(provider.id, model);
                                  }}
                                >
                                  <span class="mono">{model}</span>
                                  <div class="spacer" />
                                  <Show when={active()}>
                                    <Icon name="check" size={15} />
                                  </Show>
                                </button>
                              </div>
                            );
                          }}
                        </For>
                      </>
                    )}
                  </For>
                  <Show when={(bootstrap()?.providers ?? []).length === 0}>
                    <div class="menu-item faint">{t('chat.noProviders')}</div>
                  </Show>
                  <Show when={modelsLoading()}>
                    <div class="menu-item faint">{t('chat.loadingModels')}</div>
                  </Show>
                  <Show when={!modelsLoading() && hasAnyModel() && filteredModelGroups().length === 0}>
                    <div class="menu-item faint">{t('model.searchEmpty')}</div>
                  </Show>
                </div>
              </div>

              <Show when={target()}>
                {(hovered) => (
                  <div
                    class="model-col-right"
                    onMouseEnter={() => window.clearTimeout(hoverPanelTimer)}
                    onMouseLeave={() => schedulePanelClose()}
                  >
                    <div class="model-panel-head">
                      <div class="model-panel-head-text">
                        <div class="model-panel-title">{hovered().modelId}</div>
                        <div class="model-panel-sub">{hovered().providerName}</div>
                      </div>
                      <button
                        type="button"
                        class="model-panel-gear"
                        title={t('model.profileTitle')}
                        aria-label={`${t('model.profileTitle')} ${hovered().modelId}`}
                        onClick={() => {
                          closeModelPopover();
                          // 管理员进个人中心前先锁定本人视角，否则模型页会停在「请选择用户」空态
                          const user = currentUser();
                          if (user?.isAdmin) setProfileViewUserId(user.userId);
                          requestModelProfile(hovered().providerId, hovered().modelId);
                          openProfile('model');
                        }}
                      >
                        <Icon name="settings" size={15} />
                      </button>
                    </div>
                    <Show when={!panelIsSessionModel()}>
                      <div class="model-preview-banner">
                        {t('model.previewEffortHint', { model: hovered().modelId })}
                      </div>
                    </Show>
                    <div class="model-panel-scroll">
                      <div class="model-panel-sec">
                        <span>{t('model.effortsSection')}</span>
                        <span class="model-panel-tag">{t('model.scopeSession')}</span>
                      </div>
                      <div class="model-efforts" role="radiogroup" aria-label={t('model.effortsSection')}>
                        <button
                          type="button"
                          class="model-effort-btn"
                          classList={{ on: !activeEffort() }}
                          role="radio"
                          aria-checked={!activeEffort()}
                          onClick={() => void applyPanelEffort('')}
                        >
                          {t('effort.followModel')}
                        </button>
                        <For each={effortOpts()}>
                          {(option) => (
                            <button
                              type="button"
                              class="model-effort-btn"
                              classList={{ on: activeEffort() === option }}
                              role="radio"
                              aria-checked={activeEffort() === option}
                              onClick={() => void applyPanelEffort(option)}
                            >
                              {effortLabel(option)}
                            </button>
                          )}
                        </For>
                      </div>
                      <div class="model-panel-sec">
                        <span>{t('model.windowSection')}</span>
                        <span class="model-panel-tag">{t('model.profileTitle')}</span>
                      </div>
                      <div class="model-panel-note">{t('model.sharedNote')}</div>
                      <div class="model-win-list">
                        <Show when={panelModelProfile()?.builtinContextWindow}>
                          {(builtin) => (
                            <button
                              type="button"
                              class="model-win-item"
                              classList={{ on: isFollowWindow() }}
                              disabled={windowBusy()}
                              onClick={() => void savePanelWindow(null)}
                            >
                              <span class="wk">{t('model.windowFollow')}</span>
                              <div class="spacer" />
                              <span class="model-budget-hint">{formatTier(builtin())}</span>
                              <Show when={isFollowWindow()}>
                                <Icon name="check" size={13} />
                              </Show>
                            </button>
                          )}
                        </Show>
                        <For each={winItems()}>
                          {(item) => (
                            <button
                              type="button"
                              class="model-win-item"
                              classList={{ on: !isFollowWindow() && currentWindow() === item.value }}
                              disabled={windowBusy()}
                              onClick={() => void savePanelWindow(item.value)}
                            >
                              <span class="wk">{item.label}</span>
                              <div class="spacer" />
                              <Show when={!isFollowWindow() && currentWindow() === item.value}>
                                <Icon name="check" size={13} />
                              </Show>
                            </button>
                          )}
                        </For>
                        <button type="button" class="model-win-item" disabled={windowBusy()} onClick={promptPanelWindow}>
                          <span class="wk">{t('model.custom')}</span>
                          <div class="spacer" />
                          <Icon name="chevron-right" size={13} />
                        </button>
                      </div>
                      <Show when={panelIsSessionModel() && ctxMenuTiers().length > 0}>
                        <div class="model-budget-box">
                          <button
                            type="button"
                            class="model-budget-toggle"
                            aria-expanded={budgetOpen()}
                            onClick={() => setBudgetOpen(!budgetOpen())}
                          >
                            <span>{t('chat.ctxMenuTitle')}</span>
                            <span class="model-budget-val">
                              {currentTier() != null && currentTier() === followTier()
                                ? t('chat.ctxFollowWindow', { window: formatTier(followTier() ?? 0) })
                                : formatTier(currentTier() ?? 0)}
                            </span>
                            <Icon name={budgetOpen() ? 'chevron-down' : 'chevron-right'} size={13} />
                          </button>
                          <Show when={budgetOpen()}>
                            <div class="model-budget-list">
                              <For each={ctxMenuTiers()}>
                                {(tier) => {
                                  const isFollow = tier === followTier();
                                  return (
                                    <button
                                      type="button"
                                      class="model-win-item"
                                      classList={{ on: currentTier() === tier }}
                                      onClick={() => {
                                        void applyPanelTier(tier);
                                      }}
                                    >
                                      <span class="wk">
                                        {isFollow ? t('chat.ctxFollowWindow', { window: formatTier(tier) }) : formatTier(tier)}
                                      </span>
                                      <span class="model-budget-hint">
                                        {isFollow ? t('chat.tierDefault') : t('chat.tierEarly')}
                                      </span>
                                      <div class="spacer" />
                                      <Show when={currentTier() === tier}>
                                        <Icon name="check" size={13} />
                                      </Show>
                                    </button>
                                  );
                                }}
                              </For>
                            </div>
                          </Show>
                        </div>
                      </Show>
                    </div>
                  </div>
                )}
              </Show>
            </PopMenu>
          );
        }}
      </Show>


      <Show when={permissionMenu()}>
        {(menu) => (
          <PopMenu style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '230px' }} onClose={() => setPermissionMenu(null)}>
            <For each={permissionModes()}>
              {(mode) => (
                <button
                  class="menu-item"
                  classList={{ active: permissionModeKey() === mode.key }}
                  onClick={() => {
                    setPermissionMenu(null);
                    setPermissionModeKey(mode.key);
                  }}
                >
                  {permissionModeLabelFor(mode)}
                  <div class="spacer" />
                  <Show when={permissionModeKey() === mode.key}>
                    <Icon name="check" size={15} />
                  </Show>
                </button>
              )}
            </For>
          </PopMenu>
        )}
      </Show>

      {sessionActions.render()}

      <Show when={chat.confirmation()}>
        {(request) => (
          <ToolConfirmDialog request={request()} onResolve={(result) => void chat.resolveConfirm(result)} />
        )}
      </Show>

      <Show when={chat.pendingQuestion()}>
        {(request) => (
          <QuestionDialog
            request={request()}
            submitting={chat.questionSubmitting()}
            subtitle={
              workspaceName(session()?.workspaceId)
                ? `${title()} / ${workspaceName(session()?.workspaceId)}`
                : title()
            }
            onSubmit={(answers) => void chat.resolveQuestion(answers)}
            onCancel={() => void chat.cancelQuestion()}
          />
        )}
      </Show>

      <Show when={helpOpen()}>
        <HelpDialog onClose={() => setHelpOpen(false)} />
      </Show>

      <Show when={pendingCommand()}>
        {(command) => (
          <ConfirmActionDialog
            title={t('chat.runCommandTitle', { name: command().name })}
            message={commandWarning(command())}
            confirmText={
              command().action === 'action:clearMessages' ? t('chat.clearMessages') : t('chat.continue')
            }
            onClose={() => setPendingCommand(null)}
            onConfirm={() => {
              const target = command();
              setPendingCommand(null);
              executeCommand(target);
            }}
          />
        )}
      </Show>

      <Show when={confirmStop()}>
        <ConfirmActionDialog
          title={t('chat.stopConfirmTitle')}
          message={t('chat.stopConfirmMessage')}
          confirmText={t('chat.stopRound')}
          onClose={() => setConfirmStop(false)}
          onConfirm={() => {
            setConfirmStop(false);
            void chat.stop();
          }}
        />
      </Show>

      <Show when={pendingSharedAgent()}>
        {(agent) => (
          <ConfirmActionDialog
            title={t('chat.agentSharedTitle')}
            message={t('chat.agentSharedMessage', {
              name: agent().name,
              owner: agent().ownerName || '—',
            })}
            confirmText={t('common.confirm')}
            onClose={() => setPendingSharedAgent(null)}
            onConfirm={() => {
              const target = agent();
              setPendingSharedAgent(null);
              void applyAgent(target);
            }}
          />
        )}
      </Show>

      <Show when={viewingSubAgent()}>
        {(row) => (
          <SubAgentActivityDialog
            sessionId={props.sessionId}
            subAgent={{
              callId: row().tool.callId,
              status: row().tool.status,
              title: row().title,
              agentType: row().agentType,
              prompt: row().prompt,
              modelName: row().modelName,
            }}
            onClose={() => setViewingSubAgent(null)}
          />
        )}
      </Show>

      <ScreenshotOverlay
        open={screenshotOpen()}
        onCapture={(file) => void addFiles([file])}
        onClose={() => setScreenshotOpen(false)}
        onError={(message) => showToast(message, 'error')}
      />
    </>
  );
}

/** 中断原因块的结构化载荷（`kind === 'interrupt'` 时有值）。 */
interface InterruptPayload {
  code: string;
  reason: string;
  detail?: string | null;
  completedCount: number;
  totalCount: number;
  remainingTodos: string[];
}

/** 助手气泡的渲染组：思考 / 正文各自一块，相邻工具调用合成一组。 */
interface AssistantGroup {
  kind: 'thinking' | 'text' | 'tools' | 'subagent' | 'divider' | 'interrupt' | 'qa';
  text: string;
  tools: ToolCard[];
  /** 派发子智能体的那次调用（`kind === 'subagent'` 时有值）：只用来拼一句播报。 */
  tool?: ToolCard;
  /** 思考段的耗时（毫秒）；进行中或历史缺数据时为空。 */
  durationMs?: number;
  /** 压缩分隔条状态（`kind === 'divider'` 时有值）。 */
  divider?: 'running' | 'done' | 'failed';
  /** 中断原因块（`kind === 'interrupt'` 时有值）。 */
  interrupt?: InterruptPayload;
  /** 问答留痕段（`kind === 'qa'` 时有值）。 */
  qa?: QaBlock;
}

/**
 * 助手气泡的顶层段落：正文按原顺序照常显示，一段连续的思考与工具调用压成一行汇总。
 *
 * 长任务里思考与工具会来回交替几十次，逐条铺开会把回答挤出屏幕，
 * 也让长会话白白渲染上百个折叠块；汇总成一行后只留次数与累计用时。
 */
interface AssistantSection {
  kind: 'text' | 'activity' | 'subagent' | 'divider' | 'interrupt' | 'qa';
  text: string;
  groups: AssistantGroup[];
  /** 派发子智能体的调用（`kind === 'subagent'` 时有值）。 */
  tool?: ToolCard;
  /** 压缩分隔条状态（`kind === 'divider'` 时有值）。 */
  divider?: 'running' | 'done' | 'failed';
  /** 中断原因块（`kind === 'interrupt'` 时有值）。 */
  interrupt?: InterruptPayload;
  /** 问答留痕段（`kind === 'qa'` 时有值）。 */
  qa?: QaBlock;
}

/** 题型角标文案。 */
function qaKindLabel(kind: QaQuestionKind): string {
  if (kind === 'multi') return t('chat.qaKindMulti');
  if (kind === 'text') return t('chat.qaKindText');
  return t('chat.qaKindSingle');
}

/**
 * 问答留痕卡片：Agent 的提问与用户的作答聚在同一张卡片内。
 *
 * 既作为助手气泡内的段落（吸附在发起提问的工具调用处），也作为没有归属时的顶层卡片。
 */
function QaCard(props: { cancelled: boolean; questions: QaAnswerItem[]; time: string }) {
  return (
    <div class="qa-card">
      <div class="qa-card-head">
        <span class="qa-card-icon">
          <Icon name="help" size={14} />
        </span>
        <span class="qa-card-name">{t('chat.qaCardTitle', { count: props.questions.length })}</span>
        <Show when={props.cancelled}>
          <span class="qa-card-status skipped">{t('chat.qaSkipped')}</span>
        </Show>
        <span class="qa-card-time">{formatMessageTime(props.time)}</span>
      </div>
      <div class="qa-card-body">
        <Index each={props.questions}>
          {(question) => (
            <div class="qa-q-item">
              <div class="qa-q-head">
                <span class={`qa-q-type q-type ${question().kind}`}>{qaKindLabel(question().kind)}</span>
                <Show when={question().header?.trim()}>
                  <span class="qa-q-header">{question().header}</span>
                </Show>
                <span class="qa-q-text">{question().question}</span>
              </div>
              <div class="qa-q-ans">
                <Switch fallback={null}>
                  <Match when={props.cancelled}>
                    <span class="qa-ans-skipped">{t('chat.qaSkipped')}</span>
                  </Match>
                  <Match when={true}>
                    <Show when={question().labels.length > 0}>
                      <div class="qa-ans-inline">
                        <Index each={question().labels}>
                          {(label) => <span class="qa-ans-chip">✓ {label()}</span>}
                        </Index>
                      </div>
                    </Show>
                    <Show when={question().freeText?.trim()}>
                      <div class="qa-ans-text">{question().freeText}</div>
                    </Show>
                  </Match>
                </Switch>
              </div>
            </div>
          )}
        </Index>
      </div>
    </div>
  );
}

/**
 * 上下文压缩分隔条：一条横贯对话流的细线，文案居中。
 *
 * 压缩是对话的分界而不是一条提示，所以不用 `.notice` 的边框与图标；
 * 结果不落库，位置由压缩事件（守卫）或工具完成（主动调用）决定，历史加载时由 `summary` 消息重建。
 */
function CompactionDivider(props: { state: 'running' | 'done' | 'failed' }) {
  const label = () =>
    props.state === 'running'
      ? t('chat.ctxCompacting')
      : props.state === 'failed'
        ? t('chat.ctxCompactFailed')
        : t('chat.ctxCompacted');

  return (
    <div
      class="ctx-divider"
      classList={{ 'is-running': props.state === 'running', 'is-failed': props.state === 'failed' }}
      role="separator"
      aria-label={label()}
    >
      <span class="ctx-divider-text">{label()}</span>
    </div>
  );
}

/**
 * 中断原因块：轮次被手动停止 / 熔断 / 出错 / 抢占 / 关闭时，把“为什么停、做到哪、还剩什么”
 * 直接展示在对话流里；历史回放从落库的中断段落重建，不依赖实时帧。
 */
function InterruptNotice(props: { payload: InterruptPayload }) {
  const p = props.payload;
  const tone = p.code === 'failed' ? 'error' : 'warn';
  const labels: Record<string, string> = {
    'run-limit': t('chat.interruptKind.runLimit'),
    'user-cancel': t('chat.interruptKind.userCancel'),
    failed: t('chat.interruptKind.failed'),
    preempted: t('chat.interruptKind.preempted'),
    'host-shutdown': t('chat.interruptKind.hostShutdown'),
  };
  const label = labels[p.code] ?? t('chat.interruptKind.unknown');

  return (
    <div class={`notice ${tone} interrupt-notice`}>
      <span class="notice-icon">
        <Icon name="alert" size={15} />
      </span>
      <span class="notice-body">
        <span class="interrupt-head">
          <span class="interrupt-label">{label}</span>
          <span class="interrupt-reason">{p.reason}</span>
        </span>
        <Show when={p.detail}>
          <span class="interrupt-detail">{p.detail}</span>
        </Show>
        <Show when={p.totalCount > 0}>
          <span class="interrupt-progress">
            {t('chat.interruptProgress', { done: p.completedCount, total: p.totalCount })}
          </span>
        </Show>
        <Show when={p.remainingTodos.length > 0}>
          <ul class="interrupt-todos">
            <For each={p.remainingTodos}>{(todo) => <li>{todo}</li>}</For>
          </ul>
        </Show>
      </span>
    </div>
  );
}

function ChatRow(props: {
  item: () => ChatItem;
  /** 技能 id → 展示信息，用于把用户消息里的 `@id` 渲染成胶囊。 */
  skills: Map<string, SkillChipInfo>;
  workspaceId?: string;
  /** 重试一条发送失败的消息。 */
  onRetry: (id: string) => void;
  /** 取消一条排队中 / 发送失败的消息。 */
  onCancel: (id: string) => void;
}) {
  const notice = () => {
    const value = props.item();
    return value.kind === 'notice' ? value : null;
  };
  const user = () => {
    const value = props.item();
    return value.kind === 'user' ? value : null;
  };
  const assistant = () => {
    const value = props.item();
    return value.kind === 'assistant' ? value : null;
  };
  const divider = () => {
    const value = props.item();
    return value.kind === 'divider' ? value : null;
  };
  const qa = () => {
    const value = props.item();
    return value.kind === 'qa' ? value : null;
  };
  const skillLoaded = () => {
    const value = props.item();
    return value.kind === 'skill-loaded' ? value : null;
  };

  /** 用户消息文本 → 文本 / 技能胶囊 / 附件胶囊片段；技能表异步到位后会重新切分。 */
  const userSegments = createMemo<InlineSegment[]>(() => {
    const value = user();
    if (!value) return [];
    return splitInlineContent(
      value.text,
      (id) => props.skills.get(id) ?? null,
      (index) => index > 0 && index <= value.attachments.length,
    );
  });

  /** 旧消息没有 `[[img:N]]` 标记但带附件：在气泡末尾补齐，避免历史附件消失。 */
  const trailingAttachments = createMemo(() => {
    const value = user();
    if (!value || value.attachments.length === 0) return [];
    const referenced = userSegments().some((segment) => segment.kind === 'image');
    return referenced ? [] : value.attachments.map((attachment, index) => ({ attachment, index }));
  });

  /** 相邻连续的工具调用合成一组，其余段落各自成块：保持发生顺序。 */
  const assistantGroups = createMemo<AssistantGroup[]>(() => {
    const groups: AssistantGroup[] = [];
    for (const block of assistant()?.blocks ?? []) {
      if (block.kind === 'tool') {
        // 提问工具只在弹窗里交互：它的参数是一整段 JSON，留在时间线里既重复又占位
        if (block.tool.name === QUESTION_TOOL_NAME) continue;
        // 派发子智能体同理不铺卡片：TaskSubAgent 的参数就是一整段 prompt，明细已经在底部面板与弹窗里
        if (block.tool.name === SUBAGENT_TOOL_NAME) {
          groups.push({ kind: 'subagent', text: '', tools: [], tool: block.tool });
          continue;
        }
        const last = groups[groups.length - 1];
        if (last && last.kind === 'tools') last.tools.push(block.tool);
        else groups.push({ kind: 'tools', text: '', tools: [block.tool] });
        continue;
      }
      // 问答留痕自成一段：卡片位置就是发起提问的调用位置，不并入活动汇总
      if (block.kind === 'qa') {
        groups.push({ kind: 'qa', text: '', tools: [], qa: block });
        continue;
      }
      // 压缩分隔条自成一段，不与前后正文/工具并组
      if (block.kind === 'divider') {
        groups.push({ kind: 'divider', text: '', tools: [], divider: block.state });
        continue;
      }
      // 中断原因块自成一段：原因、待办进度与未完成项单独成块，不并入活动汇总
      if (block.kind === 'interrupt') {
        groups.push({
          kind: 'interrupt',
          text: '',
          tools: [],
          interrupt: {
            code: block.code,
            reason: block.reason,
            detail: block.detail ?? null,
            completedCount: block.completedCount,
            totalCount: block.totalCount,
            remainingTodos: block.remainingTodos,
          },
        });
        continue;
      }
      groups.push({ kind: block.kind, text: block.text, tools: [], durationMs: block.kind === 'thinking' ? block.durationMs : undefined });
    }
    return groups;
  });

  /** 顶层段落：正文各自成段，相邻的思考 / 工具调用全部并入同一行汇总。 */
  const assistantSections = createMemo<AssistantSection[]>(() => {
    const sections: AssistantSection[] = [];
    for (const group of assistantGroups()) {
      if (group.kind === 'text') {
        sections.push({ kind: 'text', text: group.text, groups: [] });
        continue;
      }
      if (group.kind === 'divider') {
        sections.push({ kind: 'divider', text: '', groups: [], divider: group.divider });
        continue;
      }
      if (group.kind === 'qa') {
        sections.push({ kind: 'qa', text: '', groups: [], qa: group.qa });
        continue;
      }
      if (group.kind === 'interrupt') {
        sections.push({ kind: 'interrupt', text: '', groups: [], interrupt: group.interrupt });
        continue;
      }
      // 派发子智能体是独立一句播报，不并进上方/下方的活动汇总
      if (group.kind === 'subagent') {
        sections.push({ kind: 'subagent', text: '', groups: [], tool: group.tool });
        continue;
      }
      const last = sections[sections.length - 1];
      if (last && last.kind === 'activity') last.groups.push(group);
      else sections.push({ kind: 'activity', text: '', groups: [group] });
    }
    return sections;
  });

  return (
    <>
      <Show when={notice()}>
        {(item) => (
          <div class={`notice ${item().tone}`}>
            <span class="notice-icon">
              <Icon name={item().tone === 'error' || item().tone === 'warn' ? 'alert' : 'help'} size={15} />
            </span>
            <span>{item().text}</span>
          </div>
        )}
      </Show>

      <Show when={qa()}>
        {(item) => (
          <div class="msg msg-qa" data-msg-role="qa" data-msg-id={item().id} data-msg-time={item().time}>
            <QaCard cancelled={item().cancelled} questions={item().questions} time={item().time} />
          </div>
        )}
      </Show>

      <Show when={divider()}>{(item) => <CompactionDivider state={item().state} />}</Show>

      <Show when={user()}>
        {(item) => (
          <div class="msg msg-user" data-msg-role="user" data-msg-id={item().id} data-msg-time={item().time}>
            <div class="bubble">
              <Index each={userSegments()}>
                {(segment) => (
                  <Switch fallback={segment().text}>
                    <Match when={segment().kind === 'skill' && segment().skill}>
                      {(skill) => <SkillChip skill={skill()} />}
                    </Match>
                    <Match when={segment().kind === 'image' ? segment() : undefined}>
                      {(image) => (
                        <AttachmentChip
                          attachment={item().attachments[image().attachmentIndex! - 1]}
                          workspaceId={props.workspaceId}
                          onOpenImage={() =>
                            openMessageImages(item().attachments, image().attachmentIndex! - 1, props.workspaceId)
                          }
                        />
                      )}
                    </Match>
                  </Switch>
                )}
              </Index>
              <Index each={trailingAttachments()}>
                {(entry) => (
                  <AttachmentChip
                    attachment={entry().attachment}
                    workspaceId={props.workspaceId}
                    onOpenImage={() => openMessageImages(item().attachments, entry().index, props.workspaceId)}
                  />
                )}
              </Index>
            </div>
            <Show when={item().state}>
              {(state) => (
                <div class={`msg-state ${state()}`}>
                  <Switch fallback={<span>{t('chat.queueNote')}</span>}>
                    <Match when={state() === 'sending'}>
                      <span>{t('chat.sending')}</span>
                    </Match>
                    <Match when={state() === 'failed'}>
                      <span>{t('chat.notSent')}</span>
                    </Match>
                  </Switch>
                  <Show when={state() === 'failed'}>
                    <button class="msg-state-btn" onClick={() => props.onRetry(item().id)}>
                      {t('common.retry')}
                    </button>
                  </Show>
                  <Show when={state() !== 'sending'}>
                    <button class="msg-state-btn" onClick={() => props.onCancel(item().id)}>
                      {t('common.cancel')}
                    </button>
                  </Show>
                </div>
              )}
            </Show>
            <div class="msg-meta" style={{ 'justify-content': 'flex-end' }}>
              {formatMessageTime(item().time)}
            </div>
          </div>
        )}
      </Show>

      <Show when={skillLoaded()}>
        {(item) => (
          <div
            class="skill-loaded"
            data-msg-role="skill-loaded"
            data-msg-id={item().id}
            data-msg-time={item().time}
          >
            <SkillChip
              skill={props.skills.get(item().skillId) ?? { id: item().skillId, label: item().name }}
            />
            <span class="skill-loaded-text">{t('chat.skillLoaded')}</span>
          </div>
        )}
      </Show>

      <Show when={assistant()}>
        {(item) => (
          <Show when={assistantSections().length > 0}>
            <div class="msg msg-assistant" data-msg-role="assistant" data-msg-time={item().time}>
              <Index each={assistantSections()}>
                {(section, index) => (
                  <div class="assistant-section" classList={{ 'has-brand-mark': index === 0 }}>
                    <Show when={index === 0}>
                      <img class="assistant-brand-mark" src={lubanAgentMarkUrl} alt="" aria-hidden="true" />
                    </Show>
                    <div class="assistant-section-content">
                      <Switch>
                    <Match when={section().kind === 'text'}>
                      <div class="assistant-text">
                        {/* 流式正文同样会被上游按帧补空行，渲染前收拢（历史干净数据经该函数原样返回） */}
                        <Markdown text={collapseFragmentedText(section().text)} workspaceId={props.workspaceId} />
                      </div>
                    </Match>

                    <Match when={section().kind === 'divider'}>
                      <CompactionDivider state={section().divider ?? 'done'} />
                    </Match>

                    <Match when={section().kind === 'interrupt' && section().interrupt}>
                      {(interrupt) => <InterruptNotice payload={interrupt()} />}
                    </Match>

                    <Match when={section().kind === 'subagent' && section().tool}>
                      {(tool) => <SubAgentDispatchLine tool={tool} />}
                    </Match>

                    <Match when={section().kind === 'qa' && section().qa}>
                      {(qa) => (
                        <QaCard cancelled={qa().cancelled} questions={qa().questions} time={qa().time} />
                      )}
                    </Match>

                    <Match when={section().kind === 'activity'}>
                      <ActivitySummaryView
                        groups={() => section().groups}
                        live={item().streaming && index === assistantSections().length - 1}
                      />
                    </Match>
                      </Switch>
                    </div>
                  </div>
                )}
              </Index>

              <div class="msg-meta">
                <Show when={item().interrupted}>
                  <span class="status interrupted" title={t('chat.interrupted')}>{t('chat.interrupted')}</span>
                </Show>
                <span>{formatMessageTime(item().time)}</span>
                <Show when={formatDuration(item().durationMs)}>
                  <span class="metric" title={t('chat.replyDuration')}>
                    {t('chat.messageDuration', { duration: formatDuration(item().durationMs) })}
                  </span>
                </Show>
                <Show when={item().tokens}>
                  <span
                    class="metric"
                    title={`${t('chat.tokenUsage')} · ${t('chat.messageTokens', {
                      tokens: formatNumber(item().tokens!),
                    })}`}
                  >
                    {t('chat.messageTokens', { tokens: formatTokenCompact(item().tokens!) })}
                  </span>
                </Show>
              </div>
            </div>
          </Show>
        )}
      </Show>
    </>
  );
}

/** 把一条用户消息里的图片附件交给全屏查看器，从第 `start` 个附件开始左右翻。 */
function openMessageImages(
  attachments: StoredAttachment[],
  start: number,
  workspaceId?: string,
): void {
  const items: ImageViewerItem[] = [];
  let index = 0;
  for (let i = 0; i < attachments.length; i += 1) {
    const attachment = attachments[i];
    const url = attachmentImageUrl(attachment, workspaceId);
    if (!url) continue;
    if (i === start) index = items.length;
    items.push({
      name: attachment.FileName || t('chat.attachment'),
      path: attachment.WebPath ?? '',
      url,
      workspaceId,
      bytes: attachment.FileSize,
    });
  }
  openImageViewer(items, index);
}

/** 语言包里的 `{count}` 占位符替换成哨兵，用来把「前缀 {count} 后缀」拆成三段渲染，不必新增词条。 */
const COUNT_MARKER = '\u0001';

/** 计数文案：数字交给 RollingDigits，前缀与单位按当前语言包原样输出。 */
function CountWithRoll(props: { labelKey: MessageKey; count: number }) {
  const parts = createMemo(() => {
    const [before, after = ''] = t(props.labelKey, { count: COUNT_MARKER }).split(COUNT_MARKER);
    return { before, after };
  });
  return (
    <>
      {parts().before}
      <RollingDigits value={props.count} />
      {parts().after}
    </>
  );
}

/**
 * 活动汇总：一段连续的思考与工具调用压成一行，只显示次数与累计用时，默认收起。
 *
 * 点开才渲染该段详情（思考 / 工具各自的折叠块），收起时详情不占 DOM；
 * 因此这里不做高度过渡，展开瞬时出现——长会话里省下的渲染量比动画更值。
 * 次数每次收到帧都会重算，流式中可以直接看到条数往上走。
 */
function ActivitySummaryView(props: { groups: () => AssistantGroup[]; live: boolean }) {
  const [open, setOpen] = createSignal(false);

  const thinkingCount = createMemo(() => props.groups().filter((group) => group.kind === 'thinking').length);

  /**
   * 工具按动作类别分项计数（读取 / 编辑 / 浏览目录 / 搜索 / 运行 / …）。
   * 只统计已进入活动汇总的工具：提问与派发子智能体自成段落，不归到任何一类。
   */
  const facts = createMemo<ActivityFactCount[]>(() =>
    summarizeActivityFacts(
      props.groups().flatMap((group) => (group.kind === 'tools' ? group.tools.map((tool) => tool.name) : [])),
    ),
  );

  /**
   * 某一类的当前计数。按 `ACTIVITY_FACTS` 常量表遍历渲染（项引用稳定），
   * 计数从 0 变 1 时才挂载该块，之后只改数字，RollingDigits 的上翻动画不会被打断。
   */
  const countOf = (key: ActivityFactKey) =>
    createMemo(() => facts().find((item) => item.fact.key === key)?.count ?? 0);

  /**
   * 累计用时：各思考段与各次调用耗时之和。
   * 求和而不是取首末墙钟跨度——历史回放只有单块耗时、没有起止时刻，两种口径混用会让同一条消息前后不一致。
   */
  const durationMs = createMemo(() =>
    props.groups().reduce((sum, group) => {
      if (group.kind !== 'tools') return sum + (group.durationMs ?? 0);
      return sum + group.tools.reduce((acc, tool) => acc + (tool.durationMs ?? 0), 0);
    }, 0),
  );

  return (
    <div class="activity" classList={{ 'is-live': props.live }}>
      <button
        type="button"
        class="fold-head"
        aria-expanded={open()}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open() ? 'triangle-up' : 'triangle-down'} size={12} />
        <span class="fold-label activity-label">
          <Show when={thinkingCount() > 0}>
            <span class="count-label">
              <CountWithRoll labelKey="chat.activityThinking" count={thinkingCount()} />
            </span>
          </Show>
          <Show when={thinkingCount() > 0 && facts().length > 0}>
            <span class="activity-sep">·</span>
          </Show>
          <For each={ACTIVITY_FACTS}>
            {(fact) => {
              const count = countOf(fact.key);
              return (
                <Show when={count() > 0}>
                  <>
                    <Show when={facts()[0]?.fact.key !== fact.key}>
                      <span class="activity-sep">·</span>
                    </Show>
                    <span class="count-label activity-fact" title={fact.tools.join(' / ')}>
                      <Icon name={fact.icon} size={13} class="activity-fact-icon" />
                      <CountWithRoll labelKey={fact.labelKey} count={count()} />
                    </span>
                  </>
                </Show>
              );
            }}
          </For>
        </span>
        <Show when={formatCompactDuration(durationMs())}>
          <span class="summary-time" title={t('chat.activityDuration')}>
            {formatCompactDuration(durationMs())}
          </span>
        </Show>
      </button>
      <Show when={open()}>
        <div class="activity-body">
          <Index each={props.groups()}>
            {(group, index) => (
              <Switch>
                <Match when={group().kind === 'thinking'}>
                  <ThinkingBlockView
                    text={group().text}
                    durationMs={group().durationMs}
                    live={props.live && index === props.groups().length - 1}
                  />
                </Match>
                <Match when={group().kind === 'tools'}>
                  <ToolGroupView tools={() => group().tools} />
                </Match>
              </Switch>
            )}
          </Index>
        </div>
      </Show>
    </div>
  );
}

/**
 * 思考过程折叠块：默认收起，展开后显示本次思考正文。
 * 由汇总条打开时才挂载，收起不占 DOM（与汇总一致，不做高度过渡）。
 */
function ThinkingBlockView(props: { text: string; durationMs?: number; live: boolean }) {
  const [open, setOpen] = createSignal(false);
  // 思考过程按纯文本铺开（pre-wrap），上游按帧补出的空行会原样显示成碎行，渲染前先收拢
  const body = createMemo(() => collapseFragmentedText(props.text));

  return (
    <div class="thinking" classList={{ 'is-live': props.live }}>
      <button
        type="button"
        class="fold-head"
        aria-expanded={open()}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open() ? 'triangle-up' : 'triangle-down'} size={12} />
        <span class="fold-label">{t('chat.thinking')}</span>
        <Show when={formatCompactDuration(props.durationMs)}>
          <span class="summary-time" title={t('chat.thinkingDuration')}>
            {formatCompactDuration(props.durationMs)}
          </span>
        </Show>
      </button>
      <Show when={open()}>
        <div class="thinking-body">{body()}</div>
      </Show>
    </div>
  );
}

/** 生成中指示的翻滚时长（毫秒），须与 styles.css 的 live-roll-in / live-roll-out 一致。 */
const LIVE_ROLL_MS = 260;

/** 思考内容的节流取样间隔（毫秒）：流式逐字增长时避免翻滚动画每个增量都重播。 */
const LIVE_THINKING_SAMPLE_MS = 500;

/**
 * 生成中指示：图标 + 流光文案，占位与正文行同高，切换文案不改变消息间距。
 *
 * 读屏只播报动作类别（`sr-only` 那段），对象名对屏幕阅读器隐藏：
 * 工具一切换对象就变，逐条播报会连续打断正在听的回答。
 *
 * 指示语后的内容展示时最多 30 字（超出以 … 收尾），完整内容放在整行 title 上供悬停查看，
 * 单行化与截断口径来自 lib/liveStatus.ts。
 *
 * 文案变更时向上翻滚：窗口高度固定（1.5em），旧文案上移淡出、新文案自下滚入，
 * 因此换文案不会让对话区抖动。旧文案靠定时器在动画结束后卸载，避免叠在下面。
 * 思考档位的内容随流式逐字增长，按 LIVE_THINKING_SAMPLE_MS 节流取样后再触发翻滚。
 */
function LiveStatusLine(props: { status: LiveStatusHint & { detail: string } }) {
  const label = createMemo(() => t(props.status.labelKey));
  const texts = createMemo(() => buildLiveStatusTexts(label(), props.status.detail, props.status.separator));

  /** 当前展示文案：思考档位对内容变化节流，其余档位实时跟随。 */
  const [text, setText] = createSignal(texts().display);
  let lastSampleAt = 0;
  let sampleTimer: number | undefined;

  createEffect(() => {
    const next = texts().display;
    const throttled = props.status.labelKey === 'chat.liveThinking' && props.status.detail !== '';
    if (!throttled) {
      if (sampleTimer !== undefined) {
        window.clearTimeout(sampleTimer);
        sampleTimer = undefined;
      }
      lastSampleAt = Date.now();
      setText(next);
      return;
    }
    const elapsed = Date.now() - lastSampleAt;
    if (elapsed >= LIVE_THINKING_SAMPLE_MS) {
      lastSampleAt = Date.now();
      setText(next);
      return;
    }
    if (sampleTimer === undefined) {
      sampleTimer = window.setTimeout(() => {
        sampleTimer = undefined;
        lastSampleAt = Date.now();
        setText(texts().display);
      }, LIVE_THINKING_SAMPLE_MS - elapsed);
    }
  });

  /** 上一版文案：只用于播放退场动画，空串表示没有正在退场的文案。 */
  const [leaving, setLeaving] = createSignal('');
  let shown = '';
  let leaveTimer: number | undefined;

  createEffect(() => {
    const value = text();
    if (value === shown) return;
    const before = shown;
    shown = value;
    setLeaving(before);
    if (leaveTimer !== undefined) window.clearTimeout(leaveTimer);
    // 退场动画与 CSS 的 live-roll-out 时长一致（260ms），结束后卸载旧节点
    leaveTimer = before
      ? window.setTimeout(() => {
          setLeaving('');
          leaveTimer = undefined;
        }, LIVE_ROLL_MS)
      : undefined;
  });

  onCleanup(() => {
    if (leaveTimer !== undefined) window.clearTimeout(leaveTimer);
    if (sampleTimer !== undefined) window.clearTimeout(sampleTimer);
  });

  return (
    <div class="live-status">
      <Icon name={props.status.icon} size={15} class="live-status-icon" />
      <span class="sr-only" role="status">{label()}</span>
      <span class="live-roll" aria-hidden="true" title={texts().title}>
        {/* keyed：退场节点每次重建，连续切换状态时上翻动画能重播 */}
        <Show when={leaving()} keyed>
          {(value) => <span class="live-roll-item leave">{value}</span>}
        </Show>
        {/* keyed：文案一变就重建节点，进场动画因此每次都从头播放 */}
        <Show when={text()} keyed>
          {(value) => <span class="live-status-text live-roll-item enter">{value}</span>}
        </Show>
      </span>
    </div>
  );
}

/**
 * 工具调用整组折叠：与「思考过程」同款样式，默认收起。
 * 状态只用标题栏右侧的脉动点表示（`is-live`），不额外加文字徽标——与思考过程一致。
 */
function ToolGroupView(props: { tools: () => ToolCard[] }) {
  const [open, setOpen] = createSignal(false);
  const running = createMemo(() => props.tools().some((tool) => tool.status === 'running'));

  /**
   * 整组耗时：各次调用耗时之和；运行中的调用还没有耗时，不计入。
   * 单次耗时是墙钟时间（工具开始到返回），含等待人工确认的时间——确认发生在工具方法内部，
   * 因此需要确认的工具会比实际执行时间明显更长；组耗时与实时帧按 `at` 做差的口径一致。
   */
  const durationMs = createMemo(() => props.tools().reduce((sum, tool) => sum + (tool.durationMs ?? 0), 0));

  /** 组头摘要只取工具名与参数：具体动作/对象由 ToolGroupPreview 统一描述。 */
  const previewTools = createMemo(() =>
    props.tools().map((tool) => ({ name: tool.name, argsText: tool.argumentsText })),
  );

  return (
    <div class="tool-group" classList={{ 'is-live': running() }}>
      <button
        type="button"
        class="fold-head"
        aria-expanded={open()}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open() ? 'triangle-up' : 'triangle-down'} size={12} />
        <ToolGroupPreview tools={previewTools()} />
        <Show when={formatCompactDuration(durationMs())}>
          <span class="summary-time" title={t('chat.toolDuration')}>
            {formatCompactDuration(durationMs())}
          </span>
        </Show>
      </button>
      <Show when={open()}>
        <div class="tool-group-body">
          <Index each={props.tools()}>{(tool) => <ToolCardView tool={tool} />}</Index>
        </div>
      </Show>
    </div>
  );
}

function ToolCardView(props: { tool: () => ToolCard }) {
  const [open, setOpen] = createSignal(false);

  const label = createMemo(() => {
    switch (props.tool().status) {
      case 'running':
        return t('chat.statusRunning');
      case 'done':
        return t('chat.statusDone');
      case 'failed':
        return t('chat.statusFailed');
      case 'denied':
        return t('chat.statusDenied');
      case 'cancelled':
        return t('chat.statusCancelled');
      default:
        return t('chat.history');
    }
  });

  return (
    <div class="tool-card" classList={{ 'is-running': props.tool().status === 'running' }}>
      <button class="tool-head" onClick={() => setOpen((value) => !value)}>
        <Icon name={open() ? 'triangle-up' : 'triangle-down'} size={12} />
        <ToolActionLine
          tool={{ name: props.tool().name, argsText: props.tool().argumentsText }}
          showRawName
        />
        <span class={`status ${props.tool().status}`}>{label()}</span>
      </button>
      <Show when={open()}>
        <div class="tool-body">
          <div>
            <div class="tool-label">{t('chat.arguments')}</div>
            <pre class="tool-pre">{props.tool().argumentsText || t('chat.noArguments')}</pre>
          </div>
          <Show when={props.tool().resultSummary}>
            <div>
              <div class="tool-label">{t('chat.resultSummary')}</div>
              <pre class="tool-pre">{props.tool().resultSummary}</pre>
            </div>
          </Show>
          <Show when={props.tool().error}>
            <div>
              <div class="tool-label">{t('common.error')}</div>
              <pre class="tool-pre">{props.tool().error}</pre>
            </div>
          </Show>
          <Show when={props.tool().status === 'history'}>
            <div class="faint">{t('chat.historyReplayNote')}</div>
          </Show>
        </div>
      </Show>
    </div>
  );
}

/**
 * 派发子智能体只播报一句话。
 *
 * TaskSubAgent 的参数本身是一整段 prompt，铺成工具卡既长又与底部面板、「查看」弹窗完全重复：
 * 时间线里只留「已派发… / 已结束」，正在跑时行首带脉动点，明细仍从面板进弹窗。
 */
function SubAgentDispatchLine(props: { tool: () => ToolCard }) {
  const running = () => props.tool().status === 'running';
  const name = createMemo(() => subAgentTitle(parseToolArguments(props.tool().argumentsText)));
  const text = createMemo(() =>
    running()
      ? t('chat.subAgentDispatchLine', { name: name() })
      : t('chat.subAgentFinishLine', { name: name() }),
  );

  return (
    <div class="subagent-line" classList={{ 'is-running': running() }}>
      {text()}
    </div>
  );
}

/** 格式化确认/提问来源：任务子智能体（TaskSubAgent）用专用模板，编排节点复用原有模板；主智能体为空。 */
function formatOrigin(
  origin?: { nodeId?: string | null; role?: string | null; description?: string | null; kind?: string | null } | null,
): string | null {
  if (!origin) return null;
  const node = origin.nodeId?.trim();
  const role = origin.role?.trim() ?? '';
  const desc = origin.description?.trim() ?? '';
  if (!node && !role && !desc) return null;
  const roleText = role ? t('chat.roleSuffix', { role }) : '';
  const descText = desc ? t('chat.descSuffix', { desc }) : '';
  if (origin.kind === 'subagent') {
    return t('chat.subAgentOrigin', { role: roleText, desc: descText });
  }
  return t('chat.origin', { name: node || t('chat.unnamed'), role: roleText, desc: descText });
}

function ToolConfirmDialog(props: {
  request: {
    confirmationId: string;
    toolName: string;
    arguments: unknown;
    /** 等待上限（秒）；0 表示永久等待，弹窗不倒数、不自动关闭。 */
    timeoutSeconds: number;
    /** 确认来源（编排子智能体节点或任务子智能体（TaskSubAgent））；主智能体发起时为空。 */
    origin?: { nodeId?: string | null; role?: string | null; description?: string | null; kind?: string | null } | null;
    /** 弹框前的安全审查告警；无告警时为空。 */
    alert?: { reason: string } | null;
    /** 安全审查不确定时的中性提示；与 alert 互斥。 */
    notice?: { reason: string } | null;
  };
  onResolve: (result: 'allow' | 'deny' | 'allowAll' | 'allowSession') => void;
}) {
  // 参数常显会把弹窗撑得很高、还要滚动才能看到按钮，默认折叠；点「参数」后的箭头再展开
  const [argsOpen, setArgsOpen] = createSignal(false);

  const argsText = createMemo(() => {
    const value = props.request.arguments;
    if (value === null || value === undefined) return t('chat.noArguments');
    if (typeof value === 'string') return value;
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  });

  // 来源标注：编排子智能体/任务子智能体发起时显示来源，主智能体发起时为空（不占行）
  const originText = createMemo(() => formatOrigin(props.request.origin));
  // 安全审查告警原因：有值时显示告警条，主按钮改为「仍要执行」
  const alertReason = createMemo(() => props.request.alert?.reason?.trim() ?? '');
  // 安全审查中性提示（判为不确定但给出原因）：仅中性展示，不改变按钮语义；与告警互斥
  const noticeReason = createMemo(() =>
    alertReason() ? '' : (props.request.notice?.reason?.trim() ?? ''),
  );

  return (
    <div class="overlay">
      <div class="dialog" role="dialog" aria-modal="true">
        <div class="dialog-head">
          <div>
            <div class="dialog-title">{t('chat.confirmToolTitle', { name: props.request.toolName })}</div>
            <div class="dialog-sub">{t('chat.confirmToolSub')}</div>
            <Show when={originText()}>
              {(text) => <div class="dialog-sub">{text()}</div>}
            </Show>
          </div>
        </div>
        <Show when={alertReason()}>
          {(reason) => (
            <div class="confirm-alert" role="alert">
              <div class="confirm-alert-title">
                <Icon name="alert" size={15} /> {t('chat.securityAlertTitle')}
              </div>
              <div class="confirm-alert-reason">{reason()}</div>
              <div class="confirm-alert-desc">{t('chat.securityAlertDesc')}</div>
            </div>
          )}
        </Show>
        <Show when={noticeReason()}>
          {(reason) => (
            <div class="confirm-notice" role="status">
              <div class="confirm-notice-title">
                <Icon name="info" size={15} /> {t('chat.securityNoticeTitle')}
              </div>
              <div class="confirm-notice-reason">{reason()}</div>
              <div class="confirm-notice-desc">{t('chat.securityNoticeDesc')}</div>
            </div>
          )}
        </Show>
        <div class="dialog-body">
          <button
            type="button"
            class="tool-label tool-toggle"
            aria-expanded={argsOpen()}
            onClick={() => setArgsOpen((open) => !open)}
          >
            {t('chat.arguments')}
            <Icon name={argsOpen() ? 'triangle-up' : 'triangle-down'} size={12} />
          </button>
          <Show when={argsOpen()}>
            <pre class="tool-pre">{argsText()}</pre>
          </Show>
        </div>
        <div class="dialog-foot">
          <button class="btn ghost" onClick={() => props.onResolve('deny')}>
            {t('chat.deny')}
          </button>
          <button class="btn" onClick={() => props.onResolve('allowSession')}>
            {t('chat.allowSession')}
          </button>
          <button class="btn" onClick={() => props.onResolve('allowAll')}>
            {t('chat.allowAll')}
          </button>
          <button class="btn primary" onClick={() => props.onResolve('allow')}>
            {alertReason() ? t('chat.proceedAnyway') : t('chat.allow')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 题目正文里的反引号片段渲染为行内代码；其余按纯文本节点输出，不引入 HTML 注入面。 */
function renderQuestionText(text: string) {
  const parts = text.split(/(`[^`\n]+`)/g);
  return parts.map((part) =>
    part.length > 2 && part.startsWith('`') && part.endsWith('`') ? (
      <code class="q-inline-code">{part.slice(1, -1)}</code>
    ) : (
      <span>{part}</span>
    ),
  );
}

function QuestionDialog(props: {
  request: PendingQuestionRequest;
  /** 答案提交中：保持挂载，按钮禁用，避免失败后已填内容被重置。 */
  submitting: boolean;
  /** 副标题：会话名 / 项目名。 */
  subtitle: string;
  onSubmit: (answers: UserQuestionAnswer[]) => void;
  /** 显式放弃作答（底部「跳过」按钮，唯一出口；Esc 与右上角关闭不再生效）。 */
  onCancel: () => void;
}) {
  const questions = props.request.questions;
  if (questions.length === 0) return null;
  const total = questions.length;
  // 题号导航用的静态下标：一次提问的题目固定，不随作答变化
  const spots = questions.map((_, index) => index);
  // 分步向导：一次只呈现一题，各题答案按题号留存，来回切题不丢已填内容
  const [step, setStep] = createSignal(0);
  const [selected, setSelected] = createSignal<string[][]>(questions.map(() => []));
  const [other, setOther] = createSignal<string[]>(questions.map(() => ''));
  // 「其它」自由输入默认折叠成一行加号按钮，点过才展开，不占常显行高
  const [otherOpen, setOtherOpen] = createSignal<boolean[]>(questions.map(() => false));

  let bodyEl!: HTMLDivElement;
  let dialogEl!: HTMLDivElement;

  onMount(() => {
    // 打开即聚焦弹窗：数字快捷键无需先点一下即可生效
    dialogEl?.focus();
  });

  // 来源标注：编排子智能体/任务子智能体发起时显示来源，主智能体发起时为空（不占行）
  const originText = createMemo(() => formatOrigin(props.request.origin));

  const current = createMemo(() => questions[step()]);
  const isLast = createMemo(() => step() === total - 1);
  const headerText = createMemo(() => current().header?.trim() ?? '');
  const isMulti = createMemo(() => current().multiSelect === true);
  /** 选项数 ≤9 时显示数字角标并支持 1–9 快捷选择；超过 9 项不展示，避免误导。 */
  const showKbd = createMemo(() => current().options.length <= 9);
  const selectedCount = createMemo(() => selected()[step()].length);

  /** 弹窗内键盘操作：非输入态下 1–9 快速选择当前题选项；Esc 不再跳过作答（只能点底部「跳过」）。 */
  function onDialogKeyDown(event: KeyboardEvent): void {
    // 带 Ctrl/Cmd/Alt 的组合键（如 Ctrl+1 切标签页）不拦截，避免抢走浏览器快捷键
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }
    const digit = /^[1-9]$/.test(event.key) ? Number(event.key) : 0;
    if (digit > 0 && digit <= current().options.length) {
      event.preventDefault();
      choose(step(), current().options[digit - 1].label);
    }
  }

  /** 单选替换该项、多选切换该项。 */
  function choose(index: number, label: string): void {
    const multi = questions[index].multiSelect === true;
    const picked = selected()[index];
    // 重复点选已选中的单选项目前没有变化，直接返回，免得点一下就被推到下一题
    if (!multi && picked.length === 1 && picked[0] === label) return;
    setSelected((list) =>
      list.map((labels, i) => {
        if (i !== index) return labels;
        if (multi) {
          return labels.includes(label) ? labels.filter((item) => item !== label) : [...labels, label];
        }
        return [label];
      }),
    );
    // 单选视为答完本题：自动进下一题；多选可能要勾几项，最后一题要留在这里复核，都交给按钮
    if (!multi && index === step() && !isLast()) setStep(index + 1);
  }

  function changeOther(index: number, value: string): void {
    setOther((list) => list.map((text, i) => (i === index ? value : text)));
  }

  function openOther(index: number): void {
    setOtherOpen((list) => list.map((open, i) => (i === index ? true : open)));
  }

  /** 收起「其它」同时清空：折叠态不能留一段还在参与提交校验的隐藏文本。 */
  function clearOther(index: number): void {
    setOther((list) => list.map((text, i) => (i === index ? '' : text)));
    setOtherOpen((list) => list.map((open, i) => (i === index ? false : open)));
  }

  /** 本题是否已作答：选项与自由输入任一即可。 */
  function answered(index: number): boolean {
    return selected()[index].length > 0 || other()[index].trim().length > 0;
  }

  /** 未作答的题号（0 基）：既用来禁用提交，也用来告诉用户到底缺哪题。 */
  const missing = createMemo(() => spots.filter((index) => !answered(index)));

  const missingText = createMemo(() => {
    const list = missing();
    if (list.length === 0) return '';
    if (total === 1) return t('chat.unansweredOne');
    return t('chat.unansweredMany', {
      list: list.map((index) => index + 1).join(t('chat.questionListSeparator')),
    });
  });

  /** 每题至少有一个选项或一段自由输入；自由输入与选项可并存，自由输入走独立字段回传。 */
  const answers = createMemo<UserQuestionAnswer[] | null>(() => {
    if (missing().length > 0) return null;
    const picked = selected();
    const free = other();
    return questions.map((question, i) => ({
      question: question.question,
      labels: [...picked[i]],
      freeText: free[i].trim() || null,
    }));
  });

  function goPrev(): void {
    if (step() > 0) setStep(step() - 1);
  }

  function goNext(): void {
    if (!isLast() && answered(step())) setStep(step() + 1);
  }

  function submit(): void {
    const result = answers();
    if (result && !props.submitting) props.onSubmit(result);
  }

  // 换题后把正文滚回顶部：上一题滚到一半的位置会盖住新题的选项
  createEffect(on(step, () => {
    if (bodyEl) bodyEl.scrollTop = 0;
  }));

  return (
    <div class="overlay">
      <div
        class="dialog q-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="q-dialog-title"
        tabindex={-1}
        ref={(element) => (dialogEl = element)}
        onKeyDown={onDialogKeyDown}
      >
        <div class="dialog-head q-head">
          <div class="q-head-icon" aria-hidden="true">
            <Icon name="help" size={17} />
          </div>
          <div class="q-head-text">
            <div class="dialog-title" id="q-dialog-title">
              {total > 1 ? t('chat.agentQuestions', { count: total }) : t('chat.agentConfirm')}
            </div>
            <div class="dialog-sub">{props.subtitle || t('chat.answerHint')}</div>
            <Show when={originText()}>{(text) => <div class="dialog-sub">{text()}</div>}</Show>
          </div>
        </div>
        <div class="dialog-body q-body" ref={(element) => (bodyEl = element)}>
          <Show when={total > 1 || isMulti()}>
            <div class="q-steps">
              <Show when={total > 1}>
                <div class="q-dots">
                  <For each={spots}>
                    {(index) => (
                      <button
                        type="button"
                        class={`q-dot${answered(index) ? ' done' : ''}${step() === index ? ' now' : ''}`}
                        aria-label={t('chat.questionNo', { index: index + 1 })}
                        title={
                          answered(index)
                            ? t('chat.questionNoAnswered', { index: index + 1 })
                            : t('chat.questionNoUnanswered', { index: index + 1 })
                        }
                        onClick={() => setStep(index)}
                      />
                    )}
                  </For>
                </div>
                <span class="q-counter">
                  {t('chat.questionCounter', { current: step() + 1, total })}
                </span>
              </Show>
              <Show when={isMulti()}>
                <span class="q-flag">
                  {t('chat.multiSelect')}
                  <Show when={selectedCount() > 0}>
                    <span class="q-flag-count">{selectedCount()}</span>
                  </Show>
                </span>
              </Show>
            </div>
            <Show when={total > 1}>
              <div class="q-progress" aria-hidden="true">
                <div
                  class="q-progress-fill"
                  style={{ width: `${((step() + 1) / total) * 100}%` }}
                />
              </div>
            </Show>
          </Show>
          <div class="q-main">
            <Show when={headerText()}>
              <div class="q-tag">{headerText()}</div>
            </Show>
            <div class="q-text">{renderQuestionText(current().question)}</div>
          </div>
          <div class={isMulti() ? 'q-opts is-multi' : 'q-opts'} role={isMulti() ? 'group' : 'radiogroup'}>
            <For each={current().options}>
              {(option, optionIndex) => {
                const active = () => selected()[step()].includes(option.label);
                return (
                  <button
                    type="button"
                    class={active() ? 'q-opt on' : 'q-opt'}
                    role={isMulti() ? 'checkbox' : 'radio'}
                    aria-checked={active()}
                    onClick={() => choose(step(), option.label)}
                  >
                    <span class="q-mark" />
                    <span class="q-opt-body">
                      <span class="q-opt-label">{option.label}</span>
                      <Show when={option.description}>
                        <span class="q-opt-desc">{option.description}</span>
                      </Show>
                    </span>
                    <Show when={showKbd()}>
                      <kbd class="q-kbd" aria-hidden="true">
                        {optionIndex() + 1}
                      </kbd>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
          <Show
            when={otherOpen()[step()]}
            fallback={
              <button type="button" class="q-other-toggle" onClick={() => openOther(step())}>
                <Icon name="plus" size={13} /> {t('chat.otherAnswer')}
              </button>
            }
          >
            <div class="q-other">
              <input
                class="text-input q-other-input"
                placeholder={t('chat.customAnswerPlaceholder')}
                value={other()[step()]}
                autofocus
                onInput={(event) => changeOther(step(), event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  if (isLast()) submit();
                  else goNext();
                }}
              />
              <button
                type="button"
                class="btn sm primary q-other-confirm"
                disabled={props.submitting || !answered(step())}
                onClick={() => {
                  if (isLast()) submit();
                  else goNext();
                }}
              >
                {isLast() ? t('chat.submit') : t('chat.next')}
              </button>
              <button
                type="button"
                class="btn sm ghost q-other-clear"
                onClick={() => clearOther(step())}
                title={t('chat.clearOtherTitle')}
                aria-label={t('chat.clearOtherTitle')}
              >
                <Icon name="close" size={13} />
                {t('chat.clear')}
              </button>
            </div>
          </Show>
        </div>
        <div class="dialog-foot q-foot">
          <div class="q-foot-status">
            <Show when={missing().length > 0}>
              <button
                type="button"
                class="btn q-jump"
                disabled={props.submitting || missing()[0] === step()}
                onClick={() => setStep(missing()[0])}
              >
                {missingText()}
              </button>
            </Show>
          </div>
          <div class="q-foot-actions">
            <button class="btn ghost" disabled={props.submitting} onClick={() => props.onCancel()}>
              {t('chat.skip')}
            </button>
            <Show when={step() > 0}>
              <button class="btn" disabled={props.submitting} onClick={goPrev}>
                {t('chat.previous')}
              </button>
            </Show>
            <Show
              when={!isLast()}
              fallback={
                <button class="btn primary" disabled={props.submitting || missing().length > 0} onClick={submit}>
                  <Show when={props.submitting}>
                    <span class="q-spinner" aria-hidden="true" />
                  </Show>
                  {props.submitting ? t('chat.submitting') : t('chat.submit')}
                </button>
              }
            >
              <button class="btn primary" disabled={props.submitting || !answered(step())} onClick={goNext}>
                {t('chat.next')}
              </button>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}

function HelpDialog(props: { onClose: () => void }) {
  return (
    <div
      class="overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose();
      }}
    >
      <div class="dialog" role="dialog" aria-modal="true">
        <div class="dialog-head">
          <div class="dialog-title">{t('chat.helpTitle')}</div>
          <div class="spacer" />
          <button class="icon-btn" onClick={props.onClose} title={t('common.close')}>
            <Icon name="close" size={17} />
          </button>
        </div>
        <div class="dialog-body">
          <For each={commands()}>
            {(command) => (
              <div class="command-row" style={{ cursor: 'default' }}>
                <span class="command-name">{command.name}</span>
                <span class="command-desc">{command.description}</span>
              </div>
            )}
          </For>
        </div>
        <div class="dialog-foot">
          <button class="btn primary" onClick={props.onClose}>
            {t('chat.gotIt')}
          </button>
        </div>
      </div>
    </div>
  );
}
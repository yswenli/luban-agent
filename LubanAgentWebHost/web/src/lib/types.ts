/** 后端响应壳（`ApiEnvelope`）。 */
export interface ApiEnvelope<T> {
  success: boolean;
  code: number;
  message?: string | null;
  data?: T | null;
}

export interface Workspace {
  workspaceId: string;
  name: string;
  rootPath: string;
  type: string;
  userId?: string | null;
  configPath?: string | null;
  lastActiveAt?: string | null;
  isAuthorized: boolean;
  /** 工作区根目录下是否存在 `.git`（Git 仓库）；后端未返回时按无处理。 */
  hasGit?: boolean;
  /** 可见性：private / public（普通工作区来自 ai_workspace，知识库来自元数据）。 */
  visibility?: 'private' | 'public';
  /** 本次读取是否为他人共享/公共的只读工作区（运行期标记，不持久化）。 */
  isReadOnly?: boolean;
}

export interface ProviderSummary {
  id: string;
  displayName: string;
  models: string[];
}

export interface PermissionMode {
  key: string;
  displayName: string;
}

export interface AttachmentPolicy {
  extensions: string[];
  maxCount: number;
  undecodableExtensions: string[];
  /** 按图片处理的扩展名（与后端判定同源，MIME 缺失时也能正确分流）。 */
  imageExtensions: string[];
  maxTextBytes: number;
  maxImageBytes: number;
  maxImageEdge: number;
  /** 图片上传硬上限：超过直接拒绝，不进入解码流程。 */
  maxImageUploadBytes: number;
  /** 图片像素总数上限：超过直接拒绝，浏览器端据此避免整幅解码。 */
  maxImagePixels: number;
}

/** 宿主运行信息（「关于」弹窗展示）。 */
export interface HostRuntime {
  frameworkVersion: string;
  dotnetVersion: string;
  osDescription: string;
  dataDirectory: string;
  port: number;
  useHttps: boolean;
}

export interface Bootstrap {
  userId: string;
  version?: string | null;
  workspaces: Workspace[];
  providers: ProviderSummary[];
  selection?: { providerId?: string | null; modelId?: string | null } | null;
  permissionModes: PermissionMode[];
  /** 当前（全局）模型可选的思考档位；空串表示跟随模型，空数组表示不显示控件。 */
  reasoningEfforts: string[];
  /** 当前（全局）模型可选的上下文预算档位（token）；空数组表示不显示控件。 */
  contextTiers: number[];
  /** 当前（全局）模型上下文窗口（token）。 */
  contextWindow?: number | null;
  /** 当前（全局）选中模型是否支持图片输入；`null` 表示未知（未登记，乐观放行）。 */
  supportsImage?: boolean | null;
  attachments: AttachmentPolicy;
  confirmation: { timeoutSeconds: number };
  /** 宿主运行信息；旧宿主未返回时不显示相关行。 */
  runtime?: HostRuntime | null;
}

/** 模型能力档案（服务端 `model/profile`）。 */
export interface ModelProfile {
  providerId: string;
  modelId: string;
  /** 可发档位；`null` 表示未知，空数组表示明确不支持。 */
  reasoningEfforts?: string[] | null;
  /** 上下文窗口（token）；`null` 表示未知。 */
  contextWindow?: number | null;
  /** 内置表登记的窗口（token）；`null` 表示该模型没有内置值。 */
  builtinContextWindow?: number | null;
  /** 按窗口派生的上下文预算档位。 */
  contextTiers: number[];
  /** 是否已有用户登记（决定「恢复内置默认」是否可用）。 */
  hasOverride: boolean;
  /** 是否支持图片输入；`null` 表示未知（未登记，乐观放行）。 */
  supportsImage?: boolean | null;
}

/** 会话生效的生成参数（服务端 `agent/sessionSettings`）。 */
export interface SessionGenerationSettings {
  /** 生效的思考档位（枚举名）；`null` 表示跟随模型。 */
  reasoningEffort?: string | null;
  /** 生效的上下文触发阈值（token，已按窗口留白收敛）；`null` 表示未知或未设。 */
  contextTier?: number | null;
  /** 用户选中的上下文预算档位（token，未过窗口留白）；用于菜单勾选，`null` 表示未知。 */
  contextBudget?: number | null;
  /** 该会话模型可选的思考档位；空串表示跟随模型，空数组表示不显示控件。 */
  reasoningEfforts: string[];
  /** 该会话模型可选的上下文预算档位（token）；空数组表示不显示控件。 */
  contextTiers: number[];
  /** 该会话模型上下文窗口（token）。 */
  contextWindow?: number | null;
  /** 该会话模型是否支持图片输入；`null` 表示未知（未登记，乐观放行）。 */
  supportsImage?: boolean | null;
}

export interface SessionSummary {
  sessionId: string;
  title?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  messageCount: number;
  totalTokens: number;
  workspaceId?: string | null;
  provider?: string | null;
  modelName?: string | null;
  /** 自动命名（标题生成）消耗的 Token；未触发或未采集到时为空。 */
  titleTokens?: number | null;
  /** 当前上下文占用（最近一次请求的输入 Token；手动压缩后为压缩估算，下一轮请求后覆盖）；未采集到时为空。 */
  lastInputTokens?: number | null;
  /** 已压缩次数（历史 `summary` 消息条数）；未压缩过为 0。 */
  compactionCount?: number;
}

/** 会话搜索中的一条消息片段。 */
export interface SessionSearchSnippet {
  messageId: number;
  role: string;
  /** 带省略号的上下文片段。 */
  content: string;
  createdAt: string;
}

/** 会话搜索命中的一个会话。 */
export interface SessionSearchSession {
  sessionId: string;
  title?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  messageCount: number;
  totalTokens: number;
  workspaceId?: string | null;
  titleMatched: boolean;
  /** 标题命中记 1，内容按出现次数累计。 */
  matchCount: number;
  snippets: SessionSearchSnippet[];
}

/** 会话搜索结果。 */
export interface SessionSearchResult {
  query: string;
  totalSessions: number;
  totalMatches: number;
  truncated: boolean;
  sessions: SessionSearchSession[];
}

/** 会话摘要分页结果（对应服务端 LuBan.Common.Data.PagedList，JSON 走 camelCase）。 */
export interface PagedSessionSummaries {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  items: SessionSummary[];
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface SessionMessage {
  id: number;
  sessionId: string;
  role: string;
  /** Web 投影下 assistant 有 segments 时不再下发正文，读取方需回退到 segments。 */
  content?: string | null;
  thinking?: string | null;
  /** 序列化的 `AttachmentRecord[]`（PascalCase）。 */
  attachments?: string | null;
  /** 序列化的 `[{ name, callId, arguments }]`，`arguments` 是 JSON 字符串。 */
  toolCalls?: string | null;
  /** 序列化的 `[{ kind, text, name, callId, arguments }]`（camelCase），按发生顺序排列。 */
  segments?: string | null;
  tokens?: number | null;
  /** 本轮助手回复耗时（毫秒）。 */
  durationMs?: number | null;
  /** 消息状态：`interrupted` 表示轮次被中断时落库的部分输出（仅回放，不进上下文）；空表示正常完成。 */
  status?: string | null;
  createdAt: string;
}

/** 单个子智能体任务在本轮内的 Token 用量。 */
export interface SessionTurnSubAgentUsage {
  /** 派发该子智能体的 TaskSubAgent 调用标识（编排子智能体为节点标识）。 */
  callId?: string | null;
  /** 子智能体任务名称（TaskSubAgent 的 description）。 */
  name?: string | null;
  inputTokens?: number | null;
  cachedInputTokens?: number | null;
  reasoningTokens?: number | null;
  outputTokens?: number | null;
  totalTokens?: number | null;
  requestCount?: number | null;
}

/** 单轮（一次用户输入到最终回复）的 Token 用量。 */
export interface SessionTurnUsage {
  /** 用户输入前 20 字。 */
  name: string;
  /** 输入合计（含子智能体）；未采集到明细时为空。 */
  inputTokens?: number | null;
  /** 输入命中缓存（含子智能体）；未采集到时为空。 */
  cachedInputTokens?: number | null;
  /** 思考 Token（含子智能体）；未采集到时为空。 */
  reasoningTokens?: number | null;
  /** 输出合计（含子智能体）；未采集到时为空。 */
  outputTokens?: number | null;
  /** 输出命中缓存；供应商不提供时为空。 */
  cachedOutputTokens?: number | null;
  /** 本轮合计用量（含子智能体）。 */
  totalTokens: number;
  /** 本轮最近一次主智能体请求的输入（当前上下文占用）；未采集到时为空。 */
  lastInputTokens?: number | null;
  /** 本轮 LLM 请求次数（主智能体与子智能体合计）；未采集到时为空。 */
  requestCount?: number | null;
  /** 本轮单次请求的输入峰值（上下文贴顶信号）；未采集到时为空。 */
  peakInputTokens?: number | null;
  /** 本轮触发工具结果裁剪的请求次数（上下文前缀被改写的信号）；未采集到时为空。 */
  trimRequests?: number | null;
  /** 轮次开始时间（ISO）。 */
  startedAt: string;
  /** 本轮各子智能体的用量明细（已并入上方合计）；无子智能体或旧数据时为空。 */
  subAgents?: SessionTurnSubAgentUsage[] | null;
}

/** 单个会话的用量（/session/usage）。 */
export interface SessionUsage {
  sessionId: string;
  title?: string | null;
  /** 自动命名消耗；未触发或未采集到时为空。 */
  titleTokens?: number | null;
  totalTokens: number;
  updatedAt?: string | null;
  workspaceId?: string | null;
  /** 当前上下文占用（最近一次真实请求的输入 Token；手动压缩后为压缩估算，下一轮请求后覆盖）；未采集到时为空。 */
  lastInputTokens?: number | null;
  turns: SessionTurnUsage[];
}

/** 项目级辅助调用用量：不绑定会话的模型调用（如提交信息生成）按项目汇总。 */
export interface WorkspaceAuxUsage {
  workspaceId?: string | null;
  totalTokens: number;
  inputTokens: number;
  cachedInputTokens: number;
  reasoningTokens: number;
  outputTokens: number;
  requestCount: number;
}

/** 全部会话的用量总览（/session/usageOverview）。 */
export interface SessionUsageOverview {
  totalSessions: number;
  totalTurns: number;
  inputTokens: number;
  cachedInputTokens: number;
  reasoningTokens: number;
  outputTokens: number;
  totalTokens: number;
  sessions: SessionUsage[];
  /** 按项目汇总的辅助调用用量；无记录时为空。 */
  auxUsages?: WorkspaceAuxUsage[] | null;
  /** 统计区间（today|7d|30d|all）；未传 range 时为 null。 */
  range?: string | null;
}

/** 会话详情（`/session/get`，服务端 `SessionInfo`）。 */
export interface SessionInfo {
  sessionId: string;
  userId?: string | null;
  title?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  messageCount: number;
  totalTokens: number;
  titleTokens?: number | null;
  lastInputTokens?: number | null;
}

/* ── 定时任务 ─────────────────────────────────────────────────────────── */

/** 定时任务列表行（`/schedule/list`）。 */
export interface ScheduleTaskSummary {
  taskId: string;
  name: string;
  agentId: string;
  agentName?: string | null;
  workspaceId: string;
  workspaceName?: string | null;
  /** `Cron` / `Once`。 */
  triggerType: string;
  cron?: string | null;
  runAt?: string | null;
  enabled: boolean;
  completed: boolean;
  newSessionEachRun: boolean;
  timeoutMinutes: number;
  nextRunAt?: string | null;
  lastRunAt?: string | null;
  lastRunStatus?: string | null;
  lastRunId?: string | null;
  lastRunSessionId?: string | null;
}

/** 定时任务详情（`/schedule/detail`）。 */
export interface ScheduleTaskDetail extends ScheduleTaskSummary {
  prompt: string;
  overlapPolicy?: string | null;
  toolPolicy?: string | null;
}

/** 一条执行记录（`/schedule/runs`）。 */
export interface ScheduleRunItem {
  runId: string;
  taskId: string;
  sessionId?: string | null;
  /** `Scheduled` / `Manual` / `CatchUp`。 */
  triggerKind: string;
  /** `Running` / `Success` / `Failed` / `Skipped`。 */
  status: string;
  startedAt: string;
  endedAt?: string | null;
  durationMs?: number | null;
  totalTokens: number;
  summary?: string | null;
  error?: string | null;
}

/** 执行记录与统计（`/schedule/runs`）。 */
export interface ScheduleRunsResponse {
  items: ScheduleRunItem[];
  total: number;
  success: number;
  failed: number;
  avgDurationMs: number;
}

/** 定时任务列表响应（`/schedule/list`）。 */
export interface ScheduleListResponse {
  items: ScheduleTaskSummary[];
  /** 服务器时区偏移（分钟），`0` 表示未取到。 */
  serverUtcOffsetMinutes: number;
}

/** 对话创建草稿。 */
export interface ScheduleDraft {
  name?: string | null;
  agentId?: string | null;
  workspaceId?: string | null;
  prompt?: string | null;
  /** `Cron` / `Once`。 */
  triggerType?: string | null;
  cron?: string | null;
  runAt?: string | null;
  newSessionEachRun?: boolean | null;
}

/** 保存定时任务请求体。 */
export interface ScheduleSaveBody {
  taskId?: string | null;
  name: string;
  agentId: string;
  workspaceId: string;
  triggerType: string;
  cron?: string | null;
  runAt?: string | null;
  prompt: string;
  enabled: boolean;
  newSessionEachRun: boolean;
  timeoutMinutes?: number | null;
}

/** 对话创建历史消息。 */
export interface ScheduleChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** 对话创建请求体。 */
export interface ScheduleParseBody {
  message: string;
  previous?: ScheduleDraft | null;
  history?: ScheduleChatTurn[];
}

/** 对话创建响应。 */
export interface ScheduleParseResponse {
  reply: string;
  draft: ScheduleDraft;
  warnings: string[];
}

/** 输入构成单个类别（内容构成维度；P0 为审计字符份额估算，P1 起可由逐轮落库提供）。 */
export interface InputBreakdownItem {
  /** system=系统与指令；toolDefinition=工具定义；history=历史消息；toolResult=工具结果（含技能正文）。 */
  key: 'system' | 'toolDefinition' | 'history' | 'toolResult' | 'skill' | 'lastUser';
  /** 该类输入 Token；分项之和锚定 inputTotal。 */
  inputTokens: number;
  /** 该类缓存命中 Token；无缓存权威值时为 null。 */
  cachedTokens?: number | null;
  /** true=字符估算/份额分配；P0 恒为 true。 */
  estimated: boolean;
  /** 来源说明（审计字段名），仅用于展示与排查。 */
  source?: string | null;
}

/** 会话输入构成明细（/session/usageBreakdown，P0 审计字符估算）。 */
export interface InputBreakdown {
  items: InputBreakdownItem[];
  /** 权威输入总量（会话各轮求和）。 */
  inputTotal: number;
  /** 权威缓存总量。 */
  cachedTotal: number;
  /** 缓存分项是否为估算；P0 恒为 true。 */
  cachedEstimated: boolean;
  /** 数据来源：audit-chars / turn-metrics / provider。 */
  basis: 'audit-chars' | 'turn-metrics' | 'provider';
  /** 是否取到可用审计构成；false 时前端不展示明细卡。 */
  available: boolean;
}

/** 能力类别：规则 / 技能 / MCP。 */
export type CapabilityKind = 'rule' | 'skill' | 'mcp';

/** 可见性取值；`system` 是系统内置，按公开处理。 */
export type CapabilityVisibilityValue = 'private' | 'public' | 'system';

/** 归属用户（管理员切换视角用）。 */
export interface CapabilityOwner {
  userId: string;
  displayName: string;
}

/**
 * 能力条目。
 *
 * `extra` 的键随类别不同（规则是 priority、技能是 category、MCP 是 transport），
 * 故不展开成联合类型——展开会让三类表格互相污染。
 * `canWrite` 由服务端判定：公开非本人为 false，界面据此隐藏编辑入口。
 */
export interface CapabilityItem {
  id: number;
  kind: CapabilityKind;
  name: string;
  description?: string | null;
  ownerUserId: string;
  ownerUserName?: string | null;
  visibility: CapabilityVisibilityValue;
  enabled: boolean;
  canWrite: boolean;
  updateTime?: string | null;
  extra: Record<string, unknown>;
}

/** 能力条目保存请求。 */
export interface CapabilitySaveRequest {
  id: number;
  name: string;
  description?: string | null;
  visibility: CapabilityVisibilityValue;
  enabled: boolean;
  /** 管理员代管时指定归属用户；留空表示归属当前用户。 */
  ownerUserId?: string | null;
  extra: Record<string, string | null>;
}

/** 单日 Token 用量点（/session/usageDaily）。 */
export interface DailyUsagePoint {
  /** 日期，格式 yyyy-MM-dd。 */
  date: string;
  inputTokens: number;
  cachedInputTokens: number;
  reasoningTokens: number;
  outputTokens: number;
  totalTokens: number;
}

/** 按模型汇总的用量切片。 */
export interface ModelUsageSlice {
  model: string;
  totalTokens: number;
}

/** 按天聚合的用量趋势（/session/usageDaily）。 */
export interface UsageDaily {
  /** 统计天数。 */
  days: number;
  /** 逐日用量点，日期升序、无缺口。 */
  points: DailyUsagePoint[];
  /** 按模型汇总，用量降序。 */
  models: ModelUsageSlice[];
  /** 统计区间（today|7d|30d|all）；未传 range 时为 null。 */
  range?: string | null;
}

/** 会话待办项（`/session/history` 首屏随附的权威快照条目）。 */
export interface SessionTodoItem {
  id?: string;
  content?: string;
  status?: string;
  activeForm?: string | null;
}

/** 会话历史分页（/session/history）。 */
export interface SessionHistoryPage {
  /** 时间正序。 */
  items: SessionMessage[];
  /** 是否还有更早消息。 */
  hasMore: boolean;
  /** 下一页游标（本页最早消息 id）；没有更早消息时为 null。 */
  nextBeforeId?: number | null;
  /** 会话当前待办清单（仅首屏下发；从未建立待办时为 null/缺省）。 */
  todos?: SessionTodoItem[] | null;
  /** 待办清单单调版本号（仅首屏下发；从未建立待办时为 null/缺省）。 */
  todoRevision?: number | null;
  /** 待办清单最近更新时间（Unix 毫秒，仅首屏下发）。 */
  todoUpdatedAt?: number | null;
}

export interface WebCommand {
  name: string;
  aliases: string[];
  description: string;
  category: string;
  usage: string;
  action: string;
}

export interface AcceptedAttachment {
  path: string;
  fileName: string;
  mediaType: string;
  size: number;
  /** 相对工作区根的路径，供 `/file/read` 预览；落在工作区外时为空串。 */
  webPath: string;
}

export interface RejectedAttachment {
  fileName: string;
  reason: string;
}

export interface AttachmentUploadResult {
  accepted: AcceptedAttachment[];
  rejected: RejectedAttachment[];
}

/** 历史消息里 `Attachments` 字段的元素（框架 `AttachmentRecord`，PascalCase）。 */
export interface StoredAttachment {
  FileName?: string;
  MediaType?: string;
  FileSize?: number;
  SourcePath?: string;
  Kind?: string;
  /** 宿主补上的相对工作区根路径；缺省表示不可在页内预览。 */
  WebPath?: string;
  TextPayload?: string | null;
  ProcessedPath?: string | null;
  IsLargeText?: boolean;
}

/** 历史消息里 `ToolCalls` 字段的元素。 */
export interface StoredToolCall {
  name: string;
  callId: string;
  arguments: string;
}

/** 中断段落携带的结构化原因（`kind === 'interrupt'` 时挂在 `interrupt` 字段）。 */
export interface InterruptSegment {
  /** 分类枚举名（UserCancel / RunLimit / Failed / Preempted / HostShutdown / Unknown）。 */
  kind?: string | null;
  /** 稳定分类码（run-limit / user-cancel / failed / preempted / host-shutdown / unknown）。 */
  kindCode?: string | null;
  /** 面向用户的中断原因。 */
  reason?: string | null;
  /** 可选技术细节，仅留痕。 */
  detail?: string | null;
  /** 已完成待办数。 */
  completedCount?: number | null;
  /** 待办总数。 */
  totalCount?: number | null;
  /** 未完成待办正文。 */
  remainingTodos?: string[] | null;
}

/** 会话消息里的一段有序内容（`SessionMessage.segments` 的元素）。 */
export interface StoredSegment {
  kind?: string;
  text?: string | null;
  name?: string | null;
  callId?: string | null;
  arguments?: string | null;
  /** 段落耗时（毫秒）：思考段为区间时长，tool 段为一次调用时长；旧数据为空。 */
  durationMs?: number | null;
  /** 中断段落的结构化原因；仅 `kind === 'interrupt'` 时有值。 */
  interrupt?: InterruptSegment | null;
}

/** 待发送附件（本地队列项）。 */
export interface PendingAttachment {
  id: string;
  fileName: string;
  mediaType: string;
  size: number;
  /** 服务端落盘后的绝对路径；上传完成前为空。 */
  path?: string;
  /** 服务端给出的相对工作区根路径；上传完成前为空。 */
  webPath?: string;
  status: 'uploading' | 'ready' | 'error';
  error?: string;
  previewUrl?: string;
  /** 工作区图片的预览地址（`/file/read` 相对路径 URL）；上传得到的批次仍用 `previewUrl`。 */
  previewSrc?: string;
}

/* ── 设置页（文件型条目与供应商 / 模型） ─────────────────────────────── */

/** 技能列表项：`id` 是目录名（稳定键），`name` 是 frontmatter 里的显示名。 */
export interface SkillSummary {
  id: string;
  name: string;
  category: string;
}

/** 输入 `@` 时可选的技能（当前会话可用技能，只含启用项）。 */
export interface AvailableSkill {
  /** 技能标识：选中后插入输入框的文本。 */
  id: string;
  name: string;
  description: string;
  category: string;
  isBuiltin: boolean;
}

/** 输入 `@` 时可选的 MCP 服务器（当前会话可见且已启用；未连接项带 connected=false）。 */
export interface AvailableMcp {
  /** MCP 标识：选中后插入输入框的文本。 */
  id: string;
  name: string;
  description: string;
  isBuiltin: boolean;
  /** 当前会话作用域内是否已连接；未连接仍可选中（仅作文本提及）。 */
  connected?: boolean;
}

export interface SkillFile {
  /** 目录名；新建时为占位空串。 */
  id: string;
  name: string;
  description: string;
  category: string;
  triggers: string;
  body: string;
}

export interface RuleFile {
  id: string;
  name: string;
  description: string;
  actionTypePattern: string;
  targetPattern: string;
  action: string;
  priority: number;
  enabled: boolean;
  content: string;
}

export interface McpFile {
  name: string;
  description: string;
  transport: string;
  target: string;
  args: string[];
  enabled: boolean;
  headers: Record<string, string>;
  environment: Record<string, string>;
}

export interface ProviderListItem {
  name: string;
  displayName: string;
  baseUrl?: string | null;
  apiKeyMask: string;
  networkTimeoutSeconds?: number | null;
  customModels: string[];
  isSelected: boolean;
}

/** 内置供应商预设（后端 `/provider/presets`）。 */
export interface ProviderPreset {
  name: string;
  displayName: string;
  baseUrl: string;
  /** 基址是否仍需用户填写（自定义端点项，以及无预设地址的项）。 */
  editableBaseUrl: boolean;
  /** 是否为「自定义」项；true 时标识与基址均可编辑。 */
  isCustom: boolean;
  /** 添加时的风险提示（如 Claude 需经代理），无则为 null。 */
  warning?: string | null;
}

export interface ModelItem {
  modelId: string;
  isCustom: boolean;
  isSelected: boolean;
}

export interface ProviderModels {
  providerId: string;
  displayName: string;
  models: ModelItem[];
}

/* ── 工作区 AGENTS.md 初始化 ─────────────────────────────────────────── */

export interface AgentsMdInfo {
  workspaceId: string;
  workspaceName: string;
  rootPath: string;
  fileName: string;
  targetPath: string;
  exists: boolean;
  existingLength: number;
}

export interface AgentsMdResult {
  targetPath: string;
  markdown: string;
  verificationPrompt: string;
  sessionId?: string | null;
}

/* ── 全局用量 ─────────────────────────────────────────────────────────── */

export interface GlobalSessionStats {
  totalSessions: number;
  totalMessages: number;
  totalTokens: number;
  days: number;
  averageDailyTokens: number;
}

/** 按项目汇总的词元用量（/session/workspaceTokens）。 */
export interface WorkspaceTokenUsage {
  workspaceId: string;
  /** 该项目下会话的累计 Token。 */
  sessionTokens: number;
  /** 该项目下不绑定会话的辅助调用 Token。 */
  auxTokens: number;
  totalTokens: number;
}

/** 逐项目词元用量结果。 */
export interface WorkspaceTokens {
  totalTokens: number;
  items: WorkspaceTokenUsage[];
  range?: string | null;
}

/* ── 工作区缓存 ───────────────────────────────────────────────────────── */

/** 单个工作区 .luban-agent/temp 的占用。 */
export interface WorkspaceCacheItem {
  workspaceId: string;
  name: string;
  rootPath: string;
  type: string;
  tempPath: string;
  exists: boolean;
  error?: string | null;
  tempBytes: number;
  tempFiles: number;
  uploadBytes: number;
  uploadFiles: number;
  referencedBytes: number;
  referencedFiles: number;
  reclaimableBytes: number;
  reclaimableFiles: number;
}

/** 工作区缓存扫描结果。 */
export interface WorkspaceCacheScan {
  keepDays: number;
  items: WorkspaceCacheItem[];
  totalBytes: number;
  reclaimableBytes: number;
}

/** 工作区缓存清理结果。 */
export interface WorkspaceCacheClean {
  freedBytes: number;
  freedFiles: number;
  failedFiles: number;
  workspaces: number;
}

/* ── LLM Wiki 知识库 ─────────────────────────────────────────────────── */

export interface WikiStatus {
  pageCount: number;
  lastRebuildSummary?: string | null;
  indexedFiles: number;
  indexedChunks: number;
}

export interface WikiFileInfo {
  filePath: string;
  language?: string | null;
  chunkCount: number;
  indexedTime: string;
}

/** wiki 页面卡片：来自 wiki 目录与页面 frontmatter。 */
export interface WikiPageInfo {
  /** 相对 wiki 根，`/` 分隔。 */
  relativePath: string;
  title: string;
  /** overview | index | entity | concept | query | source */
  type: string;
  summary: string;
  updated: string;
  /** 该页面的索引切块数；0 表示未索引。 */
  chunkCount: number;
}

/** 知识库列表行（本人 + 他人公共）。 */
export interface LlmWikiBase {
  workspaceId: string;
  name: string;
  groupName: string;
  visibility: 'private' | 'public' | string;
  isOwner: boolean;
  ownerName?: string | null;
  /** 非作者为 null，不暴露宿主目录。 */
  rootPath?: string | null;
  isAuthorized: boolean;
  publishedAt?: string | null;
  lastActiveAt?: string | null;
}

export interface RetrievalHit {
  chunkId: number;
  filePath: string;
  startLine: number;
  endLine: number;
  chunkType: string;
  symbolName?: string | null;
  language: string;
  content: string;
  score: number;
}

export interface IndexReport {
  scannedFiles: number;
  newFiles: number;
  updatedFiles: number;
  skippedFiles: number;
  deletedFiles: number;
  totalChunks: number;
  embeddedChunks: number;
  reusedChunks: number;
  errors: string[];
  warnings: string[];
}

export interface LintFinding {
  kind: string;
  path: string;
  detail: string;
}

export interface WikiLintReport {
  findings: LintFinding[];
  pageCount: number;
}

/* ── 插件（Web 插件根，与桌面端隔离） ────────────────────────────────── */

export interface PluginSkillInfo {
  id: string;
  name: string;
  description?: string | null;
}

export interface PluginMcpInfo {
  name: string;
  transport?: string | null;
}

/** 插件的页面入口；`url` 指向当前镜像，插件未启用或镜像失败时为空串。 */
export interface PluginPageInfo {
  entryId: string;
  label: string;
  icon?: string | null;
  webPage: string;
  url: string;
}

export type PluginState = 'installed' | 'enabled' | 'disabled' | 'error';

export interface PluginItem {
  id: string;
  name: string;
  version: string;
  author?: string | null;
  description?: string | null;
  state: PluginState;
  isBuiltin: boolean;
  requiresRestart: boolean;
  lastError?: string | null;
  skills: PluginSkillInfo[];
  mcpServers: PluginMcpInfo[];
  pages: PluginPageInfo[];
  /** 页面镜像失败原因；成功或无需镜像时为 null。 */
  pageError?: string | null;
}

export interface PluginList {
  rootPath: string;
  items: PluginItem[];
}

export interface PluginChangeResult {
  id: string;
  state: string;
  warnings: string[];
  plugin?: PluginItem | null;
}

/* ── Agent 管理 ───────────────────────────────────────────────────────── */

/** Agent 用量摘要（服务端 `AgentUsage`）。 */
export interface AgentUsage {
  /** 使用次数：关联会话中用户消息的条数。 */
  turns: number;
  /** 关联且未删除的会话数。 */
  sessions: number;
  /** 累计 Token。 */
  tokens: number;
}

/**
 * Agent 能力状态。
 *
 * `enabled` 可用、`disabled` 已停用、`disconnected` 已启用但当前未连接（如未连接的 MCP）、
 * `missing` 作者环境缺失、`author-only` 仅在作者环境可用。
 */
export type AgentCapabilityState = 'enabled' | 'disabled' | 'disconnected' | 'missing' | 'author-only';

/** Agent 可见性：`private` 仅作者可见，`shared` 全站可见（他人只读）。 */
export type AgentVisibility = 'private' | 'shared';

/** Agent 引用的一项能力。 */
export interface AgentCapability {
  key: string;
  name: string;
  state: AgentCapabilityState;
}

/** Agent 列表行。 */
export interface AgentSummary {
  agentId: string;
  name: string;
  /** 分组名；空串表示未分组。 */
  groupName: string;
  description: string;
  /** `private` 或 `shared`（见 `AgentVisibility`）。 */
  visibility: AgentVisibility;
  isOwner: boolean;
  /** 作者显示名；仅他人共享的 Agent 有值。 */
  ownerName?: string | null;
  usage: AgentUsage;
}

/** Agent 详情里的最近会话。 */
export interface AgentSessionRef {
  sessionId: string;
  title: string;
  updatedAt?: string | null;
  totalTokens: number;
}

/** Agent 详情。 */
export interface AgentDetail {
  summary: AgentSummary;
  definition: string;
  /** 默认模型供应商；非作者开会话时不套用。 */
  provider?: string | null;
  /** 默认模型名；非作者开会话时不套用。 */
  modelName?: string | null;
  /** 默认项目；非作者开会话时不套用。 */
  defaultWorkspaceId?: string | null;
  skills: AgentCapability[];
  mcps: AgentCapability[];
  connectors: AgentCapability[];
  /** 当前查看者自己的最近会话。 */
  recentSessions: AgentSessionRef[];
}

/** 新建或更新 Agent 的请求体。 */
export interface AgentSaveBody {
  /** 为空表示新建；非空表示更新。 */
  agentId?: string | null;
  name: string;
  groupName: string;
  description: string;
  definition: string;
  provider?: string | null;
  modelName?: string | null;
  defaultWorkspaceId?: string | null;
  skillKeys: string[];
  mcpKeys: string[];
  connectorKeys: string[];
}

/** 保存结果。 */
export interface AgentSaveResult {
  agentId: string;
  /** 校验中丢弃或清空内容时的提示。 */
  warnings: string[];
}

/** 复制结果。 */
export interface AgentCopyResult {
  agent: AgentSummary;
  warnings: string[];
}

/** 当前项目作用域下可关联的能力目录。 */
export interface AgentCatalog {
  skills: AgentCapability[];
  mcps: AgentCapability[];
  connectors: AgentCapability[];
}

/** 从 Agent 发起会话的结果。 */
export interface AgentStartSessionResult {
  sessionId: string;
}

/** 草稿字段与保存结构同构，便于草稿卡直接回填。 */
export interface AgentDraftData {
  name: string;
  groupName: string;
  description: string;
  definition: string;
  provider?: string | null;
  modelName?: string | null;
  defaultWorkspaceId?: string | null;
  skillKeys: string[];
  mcpKeys: string[];
  connectorKeys: string[];
}

/** 开始草稿对话的结果。 */
export interface AgentDraftStart {
  draftId: string;
  /** 固定开场白。 */
  reply: string;
  draft: AgentDraftData;
}

/** 草稿对话的一轮结果。 */
export interface AgentDraftChat {
  reply: string;
  /** 与上一版合并后的草稿。 */
  draft: AgentDraftData;
  /** 解析与校验中的降级提示。 */
  warnings: string[];
}

/** 结束草稿对话的结果。 */
export interface AgentDraftFinish {
  agentId: string;
  warnings: string[];
}

/* ── 连接器实例 ─────────────────────────────────────────────────────── */

/** 连接器已保存的凭据键（只回键名与掩码，不含明文）。 */
export interface ConnectorCredentialInfo {
  key: string;
  masked: string;
}

/** 连接器实例列表项（/connector/list）。 */
export interface ConnectorItem {
  id: number;
  name: string;
  provider: string;
  providerDisplayName: string;
  description?: string | null;
  enabled: boolean;
  visibility: CapabilityVisibilityValue;
  ownerUserId: string;
  ownerUserName?: string | null;
  canWrite: boolean;
  settings: Record<string, string | null>;
  credentialKeys: ConnectorCredentialInfo[];
}

/** 连接器提供方选项（/connector/providers）。 */
export interface ConnectorProviderOption {
  key: string;
  displayName: string;
}

/** 保存连接器实例请求（/connector/save）。 */
export interface ConnectorSaveRequest {
  id: number;
  name: string;
  provider: string;
  description?: string | null;
  enabled: boolean;
  visibility: CapabilityVisibilityValue;
  ownerUserId?: string | null;
  settings?: Record<string, string | null> | null;
  credentials?: Record<string, string | null> | null;
}

/** 测试连接请求（/connector/test）：id 优先，草稿模式仅在资产行已存在时可用。 */
export interface ConnectorTestRequest {
  id?: number;
  name?: string | null;
  provider?: string | null;
  ownerUserId?: string | null;
  settings?: Record<string, string | null> | null;
}

/** 测试连接结果。 */
export interface ConnectorTestResult {
  ok: boolean;
  mcpCount: number;
  message: string;
}
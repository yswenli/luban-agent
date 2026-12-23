import type { JSX } from 'solid-js';
import { createSignal, For, onMount, Show } from 'solid-js';

import type { MessageKey } from '../../i18n';
import { t } from '../../i18n';
import { get, post } from '../../lib/api';
import { showToast } from '../../stores/app';
import { FieldHelp } from './FieldHelp';

/**
 * 智能体配置页（仅管理员）：编辑 `LuBanAgent` 配置节的运行参数。
 *
 * 两种编辑方式同屏共存：
 * 1. 分组表单（主）—— 5 个分组 40 个字段，覆盖高频可调项；
 * 2. 「高级配置（JSON）」折叠块 —— 表单未覆盖的键在此补充。
 *
 * 状态口径：整份配置节对象是唯一数据源（信号 `doc`），表单字段按「冒号分隔的配置键路径」
 * 读写它，未渲染的键原样保留（读-改-写，不做整体替换）；JSON 文本域是同一份对象的文本视图，
 * 只有文本域内的编辑会反向灌回对象，表单改动则把对象重新序列化进文本域。
 *
 * 取值类型：库里 seed 的值来自 `IConfiguration` 展平结果，数字 / 布尔都是字符串形态，
 * 故读取端一律按「字符串或原生类型都认」，写入端写原生类型（JSON 配置提供程序会再转成字符串）。
 */

/** 配置节对象（不含外层 `LuBanAgent` 包装）。 */
type JsonObject = Record<string, unknown>;

/** 下拉选项：标签优先取词表键，语言无关的刻度（如 300K）直接用字面量。 */
interface SelectOption {
  value: string;
  labelKey?: MessageKey;
  label?: string;
}

/** 字段控件类型。 */
type FieldKind =
  | 'text'
  | 'number'
  | 'area'
  | 'check'
  | 'select'
  /** 「永久等待」勾选：勾上写 -1，取消勾选写回原有正值或既定缺省。 */
  | 'wait'
  /** 逗号分隔的字符串数组。 */
  | 'list'
  /** 逐任务映射：`task=value` 清单。 */
  | 'tasks';

interface FieldDef {
  /** 字段标识：同时用作 DOM id 与词表键前缀（`agentConfig.f.<id>.*`）。 */
  id: string;
  /** 配置键路径（冒号分隔，对应 `LuBanAgent` 节内的层级）。 */
  path: string;
  labelKey: MessageKey;
  tipKey: MessageKey;
  hintKey?: MessageKey;
  kind: FieldKind;
  wide?: boolean;
  options?: SelectOption[];
  placeholderKey?: MessageKey;
  /** 下拉值按数字写回（上下文档位是数字）。 */
  numeric?: boolean;
  /** 下拉选中空值时删除该键（可空枚举用「缺键」表达跟随默认）。 */
  removeWhenEmpty?: boolean;
  /** 「永久等待」取消勾选时写回的缺省秒数。 */
  idleValue?: number;
}

interface GroupDef {
  titleKey: MessageKey;
  fields: FieldDef[];
}

const EFFORT_OPTIONS: SelectOption[] = [
  { value: '', labelKey: 'agentConfig.option.followModel' },
  { value: 'None', labelKey: 'agentConfig.option.effortNone' },
  { value: 'low', labelKey: 'agentConfig.option.effortLow' },
  { value: 'medium', labelKey: 'agentConfig.option.effortMedium' },
  { value: 'high', labelKey: 'agentConfig.option.effortHigh' },
];

const PRESET_OPTIONS: SelectOption[] = [
  { value: 'full', labelKey: 'agentConfig.option.presetFull' },
  { value: 'balanced', labelKey: 'agentConfig.option.presetBalanced' },
  { value: 'coding', labelKey: 'agentConfig.option.presetCoding' },
  { value: 'office', labelKey: 'agentConfig.option.presetOffice' },
  { value: 'minimal', labelKey: 'agentConfig.option.presetMinimal' },
];

/**
 * 上下文档位：与代码 `ContextTiers` 的预设档（300K / 600K / 1M）一致，
 * 0 表示跟随模型窗口末档；库里的档位落在刻度外时按临时选项展示，不会被静默改写。
 */
const TIER_OPTIONS: SelectOption[] = [
  { value: '0', labelKey: 'agentConfig.option.tierFollow' },
  { value: '300000', label: '300K' },
  { value: '600000', label: '600K' },
  { value: '1048576', label: '1M' },
];

const BACKEND_OPTIONS: SelectOption[] = [
  { value: 'auto', labelKey: 'agentConfig.option.backendAuto' },
  { value: 'llm', labelKey: 'agentConfig.option.backendLlm' },
  { value: 'local', labelKey: 'agentConfig.option.backendLocal' },
];

/** 5 个分组、40 个字段；顺序与字段说明均取自已批准的 mockup。 */
const GROUPS: GroupDef[] = [
  {
    titleKey: 'agentConfig.group.model',
    fields: [
      {
        id: 'defaultModel',
        path: 'DefaultModel',
        kind: 'text',
        labelKey: 'agentConfig.f.defaultModel.label',
        tipKey: 'agentConfig.f.defaultModel.tip',
        hintKey: 'agentConfig.f.defaultModel.hint',
      },
      {
        id: 'reasoningEffort',
        path: 'TokenBudget:DefaultReasoningEffort',
        kind: 'select',
        options: EFFORT_OPTIONS,
        labelKey: 'agentConfig.f.reasoningEffort.label',
        tipKey: 'agentConfig.f.reasoningEffort.tip',
        hintKey: 'agentConfig.f.reasoningEffort.hint',
      },
      {
        id: 'maxToolLoops',
        path: 'MaxToolLoopIterations',
        kind: 'number',
        labelKey: 'agentConfig.f.maxToolLoops.label',
        tipKey: 'agentConfig.f.maxToolLoops.tip',
        hintKey: 'agentConfig.f.maxToolLoops.hint',
      },
      {
        id: 'appName',
        path: 'Description',
        kind: 'text',
        labelKey: 'agentConfig.f.appName.label',
        tipKey: 'agentConfig.f.appName.tip',
        hintKey: 'agentConfig.f.appName.hint',
      },
      {
        id: 'systemPrompt',
        path: 'SystemPrompt',
        kind: 'area',
        wide: true,
        labelKey: 'agentConfig.f.systemPrompt.label',
        tipKey: 'agentConfig.f.systemPrompt.tip',
        hintKey: 'agentConfig.f.systemPrompt.hint',
      },
      {
        id: 'concurrentTools',
        path: 'ConcurrentToolInvocation',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.concurrentTools.label',
        tipKey: 'agentConfig.f.concurrentTools.tip',
        hintKey: 'agentConfig.f.concurrentTools.hint',
      },
      {
        id: 'apiRetryMaxAttempts',
        path: 'ApiRetry:MaxAttempts',
        kind: 'number',
        labelKey: 'agentConfig.f.apiRetryMaxAttempts.label',
        tipKey: 'agentConfig.f.apiRetryMaxAttempts.tip',
        hintKey: 'agentConfig.f.apiRetryMaxAttempts.hint',
      },
      {
        id: 'apiRetryMaxDelay',
        path: 'ApiRetry:MaxDelayMs',
        kind: 'number',
        labelKey: 'agentConfig.f.apiRetryMaxDelay.label',
        tipKey: 'agentConfig.f.apiRetryMaxDelay.tip',
        hintKey: 'agentConfig.f.apiRetryMaxDelay.hint',
      },
      {
        id: 'debugMode',
        path: 'DebugMode',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.debugMode.label',
        tipKey: 'agentConfig.f.debugMode.tip',
      },
    ],
  },
  {
    titleKey: 'agentConfig.group.session',
    fields: [
      {
        id: 'idleUnload',
        path: 'Session:IdleUnloadMinutes',
        kind: 'number',
        labelKey: 'agentConfig.f.idleUnload.label',
        tipKey: 'agentConfig.f.idleUnload.tip',
        hintKey: 'agentConfig.f.idleUnload.hint',
      },
      {
        id: 'compactTarget',
        path: 'Session:CompactTargetMessages',
        kind: 'number',
        labelKey: 'agentConfig.f.compactTarget.label',
        tipKey: 'agentConfig.f.compactTarget.tip',
        hintKey: 'agentConfig.f.compactTarget.hint',
      },
      {
        id: 'compactKeepTokens',
        path: 'Compaction:KeepTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.compactKeepTokens.label',
        tipKey: 'agentConfig.f.compactKeepTokens.tip',
        hintKey: 'agentConfig.f.compactKeepTokens.hint',
      },
      {
        id: 'compactBufferPercent',
        path: 'Compaction:BufferPercent',
        kind: 'number',
        labelKey: 'agentConfig.f.compactBufferPercent.label',
        tipKey: 'agentConfig.f.compactBufferPercent.tip',
        hintKey: 'agentConfig.f.compactBufferPercent.hint',
      },
      {
        id: 'compactMinBuffer',
        path: 'Compaction:MinBufferTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.compactMinBuffer.label',
        tipKey: 'agentConfig.f.compactMinBuffer.tip',
        hintKey: 'agentConfig.f.compactMinBuffer.hint',
      },
      {
        id: 'summarizeMaxTokens',
        path: 'Compaction:SummarizeMaxTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.summarizeMaxTokens.label',
        tipKey: 'agentConfig.f.summarizeMaxTokens.tip',
        hintKey: 'agentConfig.f.summarizeMaxTokens.hint',
      },
      {
        id: 'summarizerModel',
        path: 'Compaction:SummarizerModel',
        kind: 'text',
        wide: true,
        placeholderKey: 'agentConfig.placeholder.summarizerModel',
        labelKey: 'agentConfig.f.summarizerModel.label',
        tipKey: 'agentConfig.f.summarizerModel.tip',
        hintKey: 'agentConfig.f.summarizerModel.hint',
      },
      {
        id: 'compactThreshold',
        path: 'Session:CompactThreshold',
        kind: 'number',
        labelKey: 'agentConfig.f.compactThreshold.label',
        tipKey: 'agentConfig.f.compactThreshold.tip',
        hintKey: 'agentConfig.f.compactThreshold.hint',
      },
    ],
  },
  {
    titleKey: 'agentConfig.group.context',
    fields: [
      {
        id: 'toolPreset',
        path: 'TokenBudget:ToolPreset',
        kind: 'select',
        options: PRESET_OPTIONS,
        labelKey: 'agentConfig.f.toolPreset.label',
        tipKey: 'agentConfig.f.toolPreset.tip',
        hintKey: 'agentConfig.f.toolPreset.hint',
      },
      {
        id: 'defaultContextTier',
        path: 'TokenBudget:DefaultContextTier',
        kind: 'select',
        options: TIER_OPTIONS,
        numeric: true,
        labelKey: 'agentConfig.f.defaultContextTier.label',
        tipKey: 'agentConfig.f.defaultContextTier.tip',
        hintKey: 'agentConfig.f.defaultContextTier.hint',
      },
      {
        id: 'toolResultMax',
        path: 'TokenBudget:ToolResultMaxTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultMax.label',
        tipKey: 'agentConfig.f.toolResultMax.tip',
        hintKey: 'agentConfig.f.toolResultMax.hint',
      },
      {
        id: 'toolResultSpill',
        path: 'TokenBudget:ToolResultSpillThresholdTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultSpill.label',
        tipKey: 'agentConfig.f.toolResultSpill.tip',
        hintKey: 'agentConfig.f.toolResultSpill.hint',
      },
      {
        id: 'toolResultTriggerPercent',
        path: 'TokenBudget:ToolResultTriggerPercent',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultTriggerPercent.label',
        tipKey: 'agentConfig.f.toolResultTriggerPercent.tip',
        hintKey: 'agentConfig.f.toolResultTriggerPercent.hint',
      },
      {
        id: 'toolResultCurrentTurnPercent',
        path: 'TokenBudget:ToolResultCurrentTurnPercent',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultCurrentTurnPercent.label',
        tipKey: 'agentConfig.f.toolResultCurrentTurnPercent.tip',
        hintKey: 'agentConfig.f.toolResultCurrentTurnPercent.hint',
      },
      {
        id: 'toolResultKeepCurrentTurn',
        path: 'TokenBudget:ToolResultKeepCurrentTurn',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultKeepCurrentTurn.label',
        tipKey: 'agentConfig.f.toolResultKeepCurrentTurn.tip',
        hintKey: 'agentConfig.f.toolResultKeepCurrentTurn.hint',
      },
      {
        id: 'toolResultUnknownWindow',
        path: 'TokenBudget:ToolResultUnknownBudgetWindowTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultUnknownWindow.label',
        tipKey: 'agentConfig.f.toolResultUnknownWindow.tip',
        hintKey: 'agentConfig.f.toolResultUnknownWindow.hint',
      },
      {
        id: 'auditEnabled',
        path: 'TokenBudget:AuditEnabled',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.auditEnabled.label',
        tipKey: 'agentConfig.f.auditEnabled.tip',
        hintKey: 'agentConfig.f.auditEnabled.hint',
      },
      {
        id: 'readDedup',
        path: 'TokenBudget:ReadDedupEnabled',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.readDedup.label',
        tipKey: 'agentConfig.f.readDedup.tip',
      },
    ],
  },
  {
    titleKey: 'agentConfig.group.tools',
    fields: [
      {
        id: 'confirmPermanentWait',
        path: 'Confirmation:TimeoutSeconds',
        kind: 'wait',
        wide: true,
        idleValue: 60,
        labelKey: 'agentConfig.f.confirmPermanentWait.label',
        tipKey: 'agentConfig.f.confirmPermanentWait.tip',
        hintKey: 'agentConfig.f.confirmPermanentWait.hint',
      },
      {
        id: 'interactionPermanentWait',
        path: 'Interaction:TimeoutSeconds',
        kind: 'wait',
        wide: true,
        idleValue: 0,
        labelKey: 'agentConfig.f.interactionPermanentWait.label',
        tipKey: 'agentConfig.f.interactionPermanentWait.tip',
        hintKey: 'agentConfig.f.interactionPermanentWait.hint',
      },
      {
        id: 'securityReviewEnabled',
        path: 'ToolSecurityReview:Enabled',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.securityReviewEnabled.label',
        tipKey: 'agentConfig.f.securityReviewEnabled.tip',
        hintKey: 'agentConfig.f.securityReviewEnabled.hint',
      },
      {
        id: 'securityReviewTimeout',
        path: 'ToolSecurityReview:TimeoutSeconds',
        kind: 'number',
        labelKey: 'agentConfig.f.securityReviewTimeout.label',
        tipKey: 'agentConfig.f.securityReviewTimeout.tip',
      },
      {
        id: 'deferredToolsEnabled',
        path: 'DeferredTools:Enabled',
        kind: 'check',
        wide: true,
        labelKey: 'agentConfig.f.deferredToolsEnabled.label',
        tipKey: 'agentConfig.f.deferredToolsEnabled.tip',
        hintKey: 'agentConfig.f.deferredToolsEnabled.hint',
      },
      {
        id: 'deferredToolsMaxResults',
        path: 'DeferredTools:MaxSearchResults',
        kind: 'number',
        labelKey: 'agentConfig.f.deferredToolsMaxResults.label',
        tipKey: 'agentConfig.f.deferredToolsMaxResults.tip',
      },
      {
        id: 'autoConfirmTools',
        path: 'Confirmation:AutoConfirmTools',
        kind: 'list',
        wide: true,
        labelKey: 'agentConfig.f.autoConfirmTools.label',
        tipKey: 'agentConfig.f.autoConfirmTools.tip',
        hintKey: 'agentConfig.f.autoConfirmTools.hint',
      },
    ],
  },
  {
    titleKey: 'agentConfig.group.orchestration',
    fields: [
      {
        id: 'maxParallelism',
        path: 'Orchestration:MaxParallelism',
        kind: 'number',
        labelKey: 'agentConfig.f.maxParallelism.label',
        tipKey: 'agentConfig.f.maxParallelism.tip',
        hintKey: 'agentConfig.f.maxParallelism.hint',
      },
      {
        id: 'autoNameMaxChars',
        path: 'TokenBudget:AutoNameMaxChars',
        kind: 'number',
        labelKey: 'agentConfig.f.autoNameMaxChars.label',
        tipKey: 'agentConfig.f.autoNameMaxChars.tip',
        hintKey: 'agentConfig.f.autoNameMaxChars.hint',
      },
      {
        id: 'auxMaxOutputTokens',
        path: 'Auxiliary:Tasks',
        kind: 'tasks',
        wide: true,
        labelKey: 'agentConfig.f.auxMaxOutputTokens.label',
        tipKey: 'agentConfig.f.auxMaxOutputTokens.tip',
        hintKey: 'agentConfig.f.auxMaxOutputTokens.hint',
      },
      {
        id: 'plannerReasoningEffort',
        path: 'Orchestration:PlannerReasoningEffort',
        kind: 'select',
        options: EFFORT_OPTIONS,
        removeWhenEmpty: true,
        labelKey: 'agentConfig.f.plannerReasoningEffort.label',
        tipKey: 'agentConfig.f.plannerReasoningEffort.tip',
        hintKey: 'agentConfig.f.plannerReasoningEffort.hint',
      },
      {
        id: 'orchestrationMaxNodes',
        path: 'Orchestration:MaxNodes',
        kind: 'number',
        labelKey: 'agentConfig.f.orchestrationMaxNodes.label',
        tipKey: 'agentConfig.f.orchestrationMaxNodes.tip',
        hintKey: 'agentConfig.f.orchestrationMaxNodes.hint',
      },
      {
        id: 'auxiliaryDefaultBackend',
        path: 'Auxiliary:DefaultBackend',
        kind: 'select',
        options: BACKEND_OPTIONS,
        labelKey: 'agentConfig.f.auxiliaryDefaultBackend.label',
        tipKey: 'agentConfig.f.auxiliaryDefaultBackend.tip',
        hintKey: 'agentConfig.f.auxiliaryDefaultBackend.hint',
      },
    ],
  },
];

/** 是否为普通对象（非 null、非数组）。 */
const isObject = (value: unknown): value is JsonObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** 按冒号路径读配置值。 */
function getPath(source: JsonObject, path: string): unknown {
  let node: unknown = source;
  for (const segment of path.split(':')) {
    if (!isObject(node)) return undefined;
    node = node[segment];
  }
  return node;
}

/**
 * 按冒号路径写配置值；`value` 为 `undefined` 表示删掉该键。
 *
 * 逐层克隆（不可变写入），未触及的键原样带回，因此表单改动不会丢弃未渲染的配置项。
 */
function setPath(source: JsonObject, path: string, value: unknown): JsonObject {
  const segments = path.split(':');
  const write = (node: JsonObject, index: number): JsonObject => {
    const key = segments[index];
    const next: JsonObject = { ...node };
    if (index === segments.length - 1) {
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    }
    next[key] = write(isObject(node[key]) ? node[key] : {}, index + 1);
    return next;
  };
  return write(source, 0);
}

/** 脱掉外层 `LuBanAgent` 包装；不是单一包装键时原样返回。 */
function unwrapSection(root: JsonObject): JsonObject {
  const keys = Object.keys(root);
  if (keys.length === 1 && keys[0] === 'LuBanAgent' && isObject(root.LuBanAgent)) return root.LuBanAgent;
  return root;
}

/** 解析配置节文本；根不是对象或语法错误时返回失败与原因。 */
function parseSection(text: string): { ok: true; value: JsonObject } | { ok: false; message: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
  if (!isObject(parsed)) return { ok: false, message: 'root must be a JSON object' };
  return { ok: true, value: unwrapSection(parsed) };
}

/** 逗号 / 换行分隔的字符串数组文本转数组。 */
const splitList = (raw: string): string[] =>
  raw
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter((item) => item !== '');

/**
 * 智能体配置页（仅管理员）。
 */
export function AgentConfigTab(): JSX.Element {
  /** 表单状态：整份配置节对象。 */
  const [doc, setDoc] = createSignal<JsonObject>({});
  /** 高级配置文本域的原文。 */
  const [jsonText, setJsonText] = createSignal('');
  /** 文本域的语法错误（原文消息，展示时套 `agentConfig.jsonInvalid`）。 */
  const [jsonError, setJsonError] = createSignal<string | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  /** 设置表里还没有 `agent.config` 记录。 */
  const [empty, setEmpty] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  /** 表单改动：同步把整份对象重新序列化进文本域，并清掉旧的语法错误。 */
  const applyDoc = (next: JsonObject): void => {
    setDoc(next);
    setJsonText(JSON.stringify(next, null, 2));
    setJsonError(null);
  };

  const applyValue = (field: FieldDef, value: unknown): void => {
    applyDoc(setPath(doc(), field.path, value));
  };

  // ── 读值：库里的数字 / 布尔可能是字符串形态，两种都认 ──
  const readText = (path: string): string => {
    const value = getPath(doc(), path);
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return '';
  };

  const readNumber = (path: string): string => {
    const value = getPath(doc(), path);
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    return '';
  };

  const readBool = (path: string): boolean => {
    const value = getPath(doc(), path);
    if (typeof value === 'boolean') return value;
    return typeof value === 'string' && value.trim().toLowerCase() === 'true';
  };

  /** 永久等待即 `TimeoutSeconds = -1`。 */
  const readPermanent = (path: string): boolean => readNumber(path) === '-1';

  const readList = (path: string): string => {
    const value = getPath(doc(), path);
    if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
    return typeof value === 'string' ? value : '';
  };

  /** 逐任务的输出上限：`task=value` 清单（配置里没有统一的辅助任务上限键，只能按任务列出）。 */
  const readTaskPairs = (): string => {
    const tasks = getPath(doc(), 'Auxiliary:Tasks');
    if (!isObject(tasks)) return '';
    const pairs: string[] = [];
    for (const [name, task] of Object.entries(tasks)) {
      if (!isObject(task)) continue;
      const raw = task.MaxOutputTokens;
      const text = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw.trim() : '';
      if (text !== '') pairs.push(`${name}=${text}`);
    }
    return pairs.sort().join(', ');
  };

  /** 写回逐任务的输出上限：清单里给出的任务写 `MaxOutputTokens`，清单里没有的删掉该键。 */
  const writeTaskPairs = (raw: string): void => {
    const wanted = new Map<string, number>();
    for (const pair of splitList(raw)) {
      const at = pair.lastIndexOf('=');
      if (at <= 0) continue;
      const name = pair.slice(0, at).trim();
      const value = Number.parseInt(pair.slice(at + 1).trim(), 10);
      if (name === '' || Number.isNaN(value)) continue;
      wanted.set(name, value);
    }

    let next = doc();
    const tasks = getPath(next, 'Auxiliary:Tasks');
    const names = new Set([...Object.keys(isObject(tasks) ? tasks : {}), ...wanted.keys()]);
    for (const name of names) {
      next = setPath(next, `Auxiliary:Tasks:${name}:MaxOutputTokens`, wanted.get(name));
    }
    applyDoc(next);
  };

  const selectOptions = (field: FieldDef): { value: string; label: string }[] => {
    const current = readText(field.path);
    const base = (field.options ?? []).map((option) => ({
      value: option.value,
      label: option.labelKey ? t(option.labelKey) : (option.label ?? option.value),
    }));
    // 库里的值不在预设刻度里时保留成一个临时选项，避免下拉静默回落到首项
    if (base.some((option) => option.value === current)) return base;
    return [...base, { value: current, label: current }];
  };

  const reload = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await get<{ json: string | null }>('/setting/agent-config');
      const raw = (data?.json ?? '').trim();
      if (raw === '') {
        setEmpty(true);
        setDoc({});
        setJsonText('');
        setJsonError(null);
        return;
      }

      const parsed = parseSection(raw);
      if (!parsed.ok) {
        // 库里的原文不是合法 JSON 对象：原文交给文本域让人工修，表单按空对象渲染
        setEmpty(false);
        setDoc({});
        setJsonText(raw);
        setJsonError(parsed.message);
        showToast(t('agentConfig.jsonInvalid', { message: parsed.message }), 'error');
        return;
      }

      setEmpty(false);
      setDoc(parsed.value);
      setJsonText(JSON.stringify(parsed.value, null, 2));
      setJsonError(null);
    } catch (error) {
      setLoadError((error as Error).message || t('agentConfig.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  onMount(() => void reload());

  /** 文本域输入：文本永远留在域里，能解析成对象时同步灌回表单。 */
  const onJsonInput = (event: Event & { currentTarget: HTMLTextAreaElement }): void => {
    const text = event.currentTarget.value;
    setJsonText(text);
    const parsed = parseSection(text);
    if (parsed.ok) {
      setDoc(parsed.value);
      setJsonError(null);
    } else {
      setJsonError(parsed.message);
    }
  };

  const formatJson = (): void => {
    if (jsonText().trim() === '') {
      setJsonText(JSON.stringify(doc(), null, 2));
      setJsonError(null);
      return;
    }
    const parsed = parseSection(jsonText());
    if (!parsed.ok) {
      showToast(t('agentConfig.jsonInvalid', { message: parsed.message }), 'error');
      return;
    }
    setDoc(parsed.value);
    setJsonText(JSON.stringify(parsed.value, null, 2));
    setJsonError(null);
  };

  const save = async (): Promise<void> => {
    if (jsonError()) {
      showToast(t('agentConfig.jsonFixFirst'), 'error');
      return;
    }

    setBusy(true);
    try {
      // 请求体走 api.post 的 `payload` 包装：传整份配置节对象，服务端拿到的 payload 即配置 JSON 原文
      await post<{ saved: boolean }>('/setting/agent-config/save', doc());
      showToast(t('agentConfig.saved'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const renderField = (field: FieldDef): JSX.Element => {
    const id = `f-${field.id}`;
    const label = t(field.labelKey);
    const tip = t(field.tipKey);
    const hint = field.hintKey ? t(field.hintKey) : '';

    if (field.kind === 'check' || field.kind === 'wait') {
      const checked = field.kind === 'wait' ? readPermanent(field.path) : readBool(field.path);
      const toggle = (next: boolean): void => {
        if (field.kind === 'check') {
          applyValue(field, next);
          return;
        }
        // 永久等待：勾上写 -1；取消勾选时原有正值超时原样保留，未配置过则写回既定缺省
        if (next) {
          applyValue(field, -1);
          return;
        }
        const current = Number.parseInt(readNumber(field.path), 10);
        applyValue(field, Number.isFinite(current) && current > 0 ? current : (field.idleValue ?? 0));
      };

      return (
        <div class="field" classList={{ wide: field.wide === true }}>
          <div class="check-field">
            <input
              type="checkbox"
              id={id}
              checked={checked}
              onChange={(event) => toggle(event.currentTarget.checked)}
            />
            <label for={id}>{label}</label>
            <FieldHelp label={label} text={tip} code={field.path} />
          </div>
          <Show when={hint !== ''}>
            <div class="field-hint check-field-hint">{hint}</div>
          </Show>
        </div>
      );
    }

    let control: JSX.Element;
    if (field.kind === 'number') {
      control = (
        <input
          class="text-input"
          id={id}
          type="number"
          value={readNumber(field.path)}
          onInput={(event) => {
            const raw = event.currentTarget.value.trim();
            const parsed = Number.parseInt(raw, 10);
            // 留空或非法即删键，让代码缺省值生效
            applyValue(field, raw === '' || Number.isNaN(parsed) ? undefined : parsed);
          }}
        />
      );
    } else if (field.kind === 'area') {
      control = (
        <textarea
          class="text-area"
          id={id}
          rows={3}
          value={readText(field.path)}
          onInput={(event) => applyValue(field, event.currentTarget.value)}
        />
      );
    } else if (field.kind === 'select') {
      control = (
        <select
          class="text-input"
          id={id}
          value={readText(field.path)}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (value === '' && field.removeWhenEmpty) {
              applyValue(field, undefined);
              return;
            }
            applyValue(field, field.numeric ? Number.parseInt(value, 10) : value);
          }}
        >
          <For each={selectOptions(field)}>
            {(option) => <option value={option.value}>{option.label}</option>}
          </For>
        </select>
      );
    } else if (field.kind === 'list') {
      control = (
        <input
          class="text-input"
          id={id}
          type="text"
          value={readList(field.path)}
          // 用 change 而非 input：逐键回写会把正在输入的逗号与空格重新拼接掉
          onChange={(event) => applyValue(field, splitList(event.currentTarget.value))}
        />
      );
    } else if (field.kind === 'tasks') {
      control = (
        <input
          class="text-input"
          id={id}
          type="text"
          value={readTaskPairs()}
          onChange={(event) => writeTaskPairs(event.currentTarget.value)}
        />
      );
    } else {
      control = (
        <input
          class="text-input"
          id={id}
          type="text"
          value={readText(field.path)}
          placeholder={field.placeholderKey ? t(field.placeholderKey) : undefined}
          onInput={(event) => applyValue(field, event.currentTarget.value)}
        />
      );
    }

    return (
      <div class="field" classList={{ wide: field.wide === true }}>
        <div class="field-label-row">
          <label class="field-label" for={id}>
            {label}
          </label>
          <FieldHelp label={label} text={tip} code={field.path} />
        </div>
        {control}
        <Show when={hint !== ''}>
          <div class="field-hint">{hint}</div>
        </Show>
      </div>
    );
  };

  return (
    <div class="settings-form agent-config-page">
      <Show when={!loading()} fallback={<div class="field-hint">{t('common.loading')}</div>}>
        <Show
          when={!loadError()}
          fallback={
            <>
              <div class="notice error">{loadError()}</div>
              <div class="settings-actions">
                <button class="btn" onClick={() => void reload()} disabled={busy()}>
                  {t('common.retry')}
                </button>
              </div>
            </>
          }
        >
          <Show when={empty()}>
            <div class="notice" style={{ 'margin-bottom': '12px' }}>
              {t('agentConfig.emptyConfig')}
            </div>
          </Show>

          <For each={GROUPS}>
            {(group) => (
              <div class="section-block">
                <div class="section-head">
                  <div class="section-title">{t(group.titleKey)}</div>
                  <div class="group-count">{t('agentConfig.groupCount', { count: group.fields.length })}</div>
                </div>
                <div class="field-grid">
                  <For each={group.fields}>{(field) => renderField(field)}</For>
                </div>
              </div>
            )}
          </For>

          <div class="settings-actions">
            <button class="btn primary" onClick={() => void save()} disabled={busy()}>
              {t('common.save')}
            </button>
            <button class="btn" onClick={() => void reload()} disabled={busy()}>
              {t('agentConfig.revert')}
            </button>
          </div>

          <details class="adv-config">
            <summary>{t('agentConfig.advancedTitle')}</summary>
            <div class="adv-body">
              <div class="field-hint">{t('agentConfig.advancedHint')}</div>
              <textarea
                class="text-area mono"
                rows={12}
                spellcheck={false}
                value={jsonText()}
                onInput={onJsonInput}
              />
              <Show when={jsonError()}>
                {(message) => (
                  <div class="notice error" style={{ 'margin-top': '8px' }}>
                    {t('agentConfig.jsonInvalid', { message: message() })}
                  </div>
                )}
              </Show>
              <div class="adv-tools">
                <button class="btn" onClick={formatJson}>
                  {t('agentConfig.format')}
                </button>
              </div>
            </div>
          </details>
        </Show>
      </Show>
    </div>
  );
}

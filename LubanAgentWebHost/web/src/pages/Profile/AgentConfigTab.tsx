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
 * 1. 行式表单（主）—— 4 张顶层卡片、5 个分组共 53 个字段，每行「左说明 / 右控件」；
 *    「Token 消耗档位」大卡片包含档位徽章与「会话与压缩」「上下文与预算」两个子卡片；
 * 2. 「高级配置（JSON）」折叠块 —— 表单未覆盖的键在此补充。
 *
 * 状态口径：整份配置节对象是唯一数据源（信号 `doc`），表单字段按「冒号分隔的配置键路径」
 * 读写它，未渲染的键原样保留（读-改-写，不做整体替换）；JSON 文本域是同一份对象的文本视图，
 * 只有文本域内的编辑会反向灌回对象，表单改动则把对象重新序列化进文本域。
 * 档位徽章同样只写既有的 Session / Compaction / TokenBudget 键，不引入档位配置键；加载页面时按当前值反推档位，
 * 不匹配任何档位则显示「自定义」，因此进入页面不会自动改写任何配置。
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
  | 'list';

interface FieldDef {
  /** 字段标识：同时用作 DOM id 与词表键前缀（`agentConfig.f.<id>.*`）。 */
  id: string;
  /** 配置键路径（冒号分隔，对应 `LuBanAgent` 节内的层级）。 */
  path: string;
  labelKey: MessageKey;
  tipKey: MessageKey;
  hintKey?: MessageKey;
  kind: FieldKind;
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

/** 消耗档位：选档即把下列完整键路径一次性写入配置节，不新增档位配置键。 */
interface ConsumptionLevel {
  id: string;
  labelKey: MessageKey;
  tipKey: MessageKey;
  hintKey: MessageKey;
  values: Record<string, number | boolean>;
}

/**
 * 六档消耗预算，按「单细胞 → 终极智体」从最省到最充裕；每档都保证单条上限不小于落盘阈值，
 * 避免被代码里的 min 约束静默压低。同时联动「会话与压缩」和「上下文与预算」共 15 个完整键路径；
 * 单回合熔断与 Grep 宽模式检索守卫随档位开启：前者由常规阈值 + 软阈值收口 + 自动续跑兜底，后者与框架提示词
 * 的 Grep 范围收敛规则配套（无 rootPath/filePattern 的全库检索才被拒绝），两者都不打断合法任务。
 * 影响缓存清理粒度的键（如 ToolResultTrimMinReleasePercent）与审计、空闲卸载、摘要模型不纳入档位。
 */
const CONSUMPTION_LEVELS: ConsumptionLevel[] = [
  {
    id: '0',
    labelKey: 'agentConfig.level.0.label',
    tipKey: 'agentConfig.level.0.tip',
    hintKey: 'agentConfig.level.0.hint',
    values: {
      'Session:CompactTargetMessages': 6,
      'Session:CompactThreshold': 4,
      'Compaction:KeepTokens': 12_000,
      'Compaction:BufferPercent': 20,
      'Compaction:MinBufferTokens': 20_000,
      'Compaction:SummarizeMaxTokens': 24_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 1000,
      'TokenBudget:ToolResultMaxTokens': 2500,
      'TokenBudget:ToolResultSpillHeadChars': 1000,
      'TokenBudget:ToolResultSpillTailChars': 400,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 40,
      'TokenBudget:RunMaxInputTokens': 2_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
  {
    id: '1',
    labelKey: 'agentConfig.level.1.label',
    tipKey: 'agentConfig.level.1.tip',
    hintKey: 'agentConfig.level.1.hint',
    values: {
      'Session:CompactTargetMessages': 8,
      'Session:CompactThreshold': 6,
      'Compaction:KeepTokens': 20_000,
      'Compaction:BufferPercent': 18,
      'Compaction:MinBufferTokens': 18_000,
      'Compaction:SummarizeMaxTokens': 40_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 1500,
      'TokenBudget:ToolResultMaxTokens': 4000,
      'TokenBudget:ToolResultSpillHeadChars': 1500,
      'TokenBudget:ToolResultSpillTailChars': 500,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 60,
      'TokenBudget:RunMaxInputTokens': 3_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
  {
    id: '2',
    labelKey: 'agentConfig.level.2.label',
    tipKey: 'agentConfig.level.2.tip',
    hintKey: 'agentConfig.level.2.hint',
    values: {
      'Session:CompactTargetMessages': 10,
      'Session:CompactThreshold': 8,
      'Compaction:KeepTokens': 26_000,
      'Compaction:BufferPercent': 16,
      'Compaction:MinBufferTokens': 16_000,
      'Compaction:SummarizeMaxTokens': 50_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 3000,
      'TokenBudget:ToolResultMaxTokens': 6000,
      'TokenBudget:ToolResultSpillHeadChars': 3000,
      'TokenBudget:ToolResultSpillTailChars': 1000,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 100,
      'TokenBudget:RunMaxInputTokens': 6_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
  {
    id: '3',
    labelKey: 'agentConfig.level.3.label',
    tipKey: 'agentConfig.level.3.tip',
    hintKey: 'agentConfig.level.3.hint',
    values: {
      'Session:CompactTargetMessages': 10,
      'Session:CompactThreshold': 10,
      'Compaction:KeepTokens': 30_000,
      'Compaction:BufferPercent': 15,
      'Compaction:MinBufferTokens': 16_000,
      'Compaction:SummarizeMaxTokens': 60_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 6000,
      'TokenBudget:ToolResultMaxTokens': 12000,
      'TokenBudget:ToolResultSpillHeadChars': 4000,
      'TokenBudget:ToolResultSpillTailChars': 1000,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 120,
      'TokenBudget:RunMaxInputTokens': 8_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
  {
    id: '4',
    labelKey: 'agentConfig.level.4.label',
    tipKey: 'agentConfig.level.4.tip',
    hintKey: 'agentConfig.level.4.hint',
    values: {
      'Session:CompactTargetMessages': 14,
      'Session:CompactThreshold': 12,
      'Compaction:KeepTokens': 40_000,
      'Compaction:BufferPercent': 15,
      'Compaction:MinBufferTokens': 16_000,
      'Compaction:SummarizeMaxTokens': 80_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 12000,
      'TokenBudget:ToolResultMaxTokens': 24000,
      'TokenBudget:ToolResultSpillHeadChars': 4000,
      'TokenBudget:ToolResultSpillTailChars': 1000,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 200,
      'TokenBudget:RunMaxInputTokens': 15_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
  {
    id: '5',
    labelKey: 'agentConfig.level.5.label',
    tipKey: 'agentConfig.level.5.tip',
    hintKey: 'agentConfig.level.5.hint',
    values: {
      'Session:CompactTargetMessages': 20,
      'Session:CompactThreshold': 16,
      'Compaction:KeepTokens': 60_000,
      'Compaction:BufferPercent': 12,
      'Compaction:MinBufferTokens': 12_000,
      'Compaction:SummarizeMaxTokens': 120_000,
      'TokenBudget:ToolResultSpillEnabled': true,
      'TokenBudget:ToolResultSpillThresholdTokens': 24000,
      'TokenBudget:ToolResultMaxTokens': 48000,
      'TokenBudget:ToolResultSpillHeadChars': 4000,
      'TokenBudget:ToolResultSpillTailChars': 1000,
      'TokenBudget:RunLimitEnabled': true,
      'TokenBudget:RunMaxRequests': 300,
      'TokenBudget:RunMaxInputTokens': 30_000_000,
      'TokenBudget:GrepGuardEnabled': true,
    },
  },
];

/** 参与档位匹配与套用的完整键路径集合（六档一致，跨 Session / Compaction / TokenBudget）。 */
const LEVEL_KEYS = Object.keys(CONSUMPTION_LEVELS[0].values);

/** 六档进化意象的配色与形状，圆盘内嵌矢量，无外部图片依赖。 */
const LEVEL_AVATAR_PALETTES: [string, string][] = [
  ['#8be9c8', '#2bb39a'],
  ['#d9a06a', '#7b4525'],
  ['#9fd0ff', '#2b4d7a'],
  ['#7ee8ff', '#1d5f8a'],
  ['#c8a6ff', '#442487'],
  ['#a9c4dd', '#243447'],
];

/** 消耗档位头像：单细胞 → 直立人 → 现代智人 → 赛博格 → 硅基先驱 → 终极智体。 */
function ConsumptionAvatar(props: { index: number; label: string }): JSX.Element {
  const gradientId = `acfg-level-avatar-${props.index}`;
  const [from, to] = LEVEL_AVATAR_PALETTES[props.index];
  const shapes: JSX.Element[] = [
    <>
      <circle cx="32" cy="32" r="13" fill="#eafff7" opacity="0.88" />
      <circle cx="28" cy="28" r="4" fill="#2bb39a" />
      <circle cx="37" cy="35" r="3" fill="#2bb39a" />
      <path d="M20 18 L12 10 M44 18 L53 10 M18 44 L10 52 M46 45 L54 53" stroke="#eafff7" stroke-width="2.4" stroke-linecap="round" />
    </>,
    <>
      <ellipse cx="32" cy="27" rx="10" ry="13" fill="#f2d3b3" />
      <path d="M18 56 Q32 41 46 56 Z" fill="#4a2817" />
      <path d="M22 25 Q32 12 42 25 L40 19 Q32 12 24 19 Z" fill="#3a2012" />
    </>,
    <>
      <rect x="20" y="16" width="24" height="31" rx="10" fill="#dce9f7" />
      <rect x="23" y="26" width="18" height="8" rx="4" fill="#18304d" />
      <circle cx="27.5" cy="30" r="2.2" fill="#69d2ff" />
      <circle cx="36.5" cy="30" r="2.2" fill="#69d2ff" />
      <path d="M29 40 H35" stroke="#18304d" stroke-width="2" stroke-linecap="round" />
    </>,
    <>
      <path d="M20 18 Q32 10 44 18 L44 42 Q32 56 20 42 Z" fill="#d9f6ff" />
      <rect x="22" y="26" width="20" height="8" rx="4" fill="#0e3c5c" />
      <path d="M22 30 H42" stroke="#5be3ff" stroke-width="2.4" />
      <path d="M44 24 L52 28 L44 34" fill="none" stroke="#5be3ff" stroke-width="2.4" />
    </>,
    <>
      <rect x="21" y="21" width="22" height="22" rx="4" fill="#efe6ff" />
      <rect x="26" y="26" width="12" height="12" rx="2" fill="#5a2fb0" />
      <path d="M25 15 V21 M32 15 V21 M39 15 V21 M25 43 V49 M32 43 V49 M39 43 V49 M15 25 H21 M15 32 H21 M15 39 H21 M43 25 H49 M43 32 H49 M43 39 H49" stroke="#efe6ff" stroke-width="2.2" stroke-linecap="round" />
    </>,
    <>
      <circle cx="32" cy="32" r="18" fill="#d9e8f8" opacity="0.92" />
      <circle cx="32" cy="32" r="10" fill="#1b2d42" />
      <circle cx="32" cy="32" r="5" fill="#5be3ff" />
      <path d="M32 10 V16 M32 48 V54 M10 32 H16 M48 32 H54 M17 17 L21 21 M43 43 L47 47 M47 17 L43 21 M21 43 L17 47" stroke="#8ed8ff" stroke-width="2.4" stroke-linecap="round" />
    </>,
  ];

  return (
    <svg class="acfg-b-avatar" viewBox="0 0 64 64" role="img" aria-label={props.label}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color={from} />
          <stop offset="1" stop-color={to} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${gradientId})`} />
      {shapes[props.index]}
    </svg>
  );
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
 * 上下文档位：与代码 `ContextTiers` 的预设档（180K / 300K / 600K / 1M）一致，
 * 0 表示跟随模型窗口末档；库里的档位落在刻度外时按临时选项展示，不会被静默改写。
 */
const TIER_OPTIONS: SelectOption[] = [
  { value: '0', labelKey: 'agentConfig.option.tierFollow' },
  { value: '180000', label: '180K' },
  { value: '300000', label: '300K' },
  { value: '600000', label: '600K' },
  { value: '1048576', label: '1M' },
];

const BACKEND_OPTIONS: SelectOption[] = [
  { value: 'auto', labelKey: 'agentConfig.option.backendAuto' },
  { value: 'llm', labelKey: 'agentConfig.option.backendLlm' },
  { value: 'local', labelKey: 'agentConfig.option.backendLocal' },
];

/** 5 个分组、53 个字段；顺序与分组结构沿用既有配置页布局。 */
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
        labelKey: 'agentConfig.f.systemPrompt.label',
        tipKey: 'agentConfig.f.systemPrompt.tip',
        hintKey: 'agentConfig.f.systemPrompt.hint',
      },
      {
        id: 'concurrentTools',
        path: 'ConcurrentToolInvocation',
        kind: 'check',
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
        id: 'toolResultSpillEnabled',
        path: 'TokenBudget:ToolResultSpillEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.toolResultSpillEnabled.label',
        tipKey: 'agentConfig.f.toolResultSpillEnabled.tip',
        hintKey: 'agentConfig.f.toolResultSpillEnabled.hint',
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
        id: 'toolResultSpillHeadChars',
        path: 'TokenBudget:ToolResultSpillHeadChars',
        kind: 'number',
        labelKey: 'agentConfig.f.toolResultSpillHeadChars.label',
        tipKey: 'agentConfig.f.toolResultSpillHeadChars.tip',
        hintKey: 'agentConfig.f.toolResultSpillHeadChars.hint',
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
        labelKey: 'agentConfig.f.auditEnabled.label',
        tipKey: 'agentConfig.f.auditEnabled.tip',
        hintKey: 'agentConfig.f.auditEnabled.hint',
      },
      {
        id: 'readDedup',
        path: 'TokenBudget:ReadDedupEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.readDedup.label',
        tipKey: 'agentConfig.f.readDedup.tip',
      },
      {
        id: 'runLimitEnabled',
        path: 'TokenBudget:RunLimitEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.runLimitEnabled.label',
        tipKey: 'agentConfig.f.runLimitEnabled.tip',
        hintKey: 'agentConfig.f.runLimitEnabled.hint',
      },
      {
        id: 'runMaxRequests',
        path: 'TokenBudget:RunMaxRequests',
        kind: 'number',
        labelKey: 'agentConfig.f.runMaxRequests.label',
        tipKey: 'agentConfig.f.runMaxRequests.tip',
        hintKey: 'agentConfig.f.runMaxRequests.hint',
      },
      {
        id: 'runMaxInputTokens',
        path: 'TokenBudget:RunMaxInputTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.runMaxInputTokens.label',
        tipKey: 'agentConfig.f.runMaxInputTokens.tip',
        hintKey: 'agentConfig.f.runMaxInputTokens.hint',
      },
      {
        id: 'runSoftBudgetEnabled',
        path: 'TokenBudget:RunSoftBudgetEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.runSoftBudgetEnabled.label',
        tipKey: 'agentConfig.f.runSoftBudgetEnabled.tip',
      },
      {
        id: 'runSoftThresholdPercent',
        path: 'TokenBudget:RunSoftThresholdPercent',
        kind: 'number',
        labelKey: 'agentConfig.f.runSoftThresholdPercent.label',
        tipKey: 'agentConfig.f.runSoftThresholdPercent.tip',
      },
      {
        id: 'runHardLimitEnabled',
        path: 'TokenBudget:RunHardLimitEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.runHardLimitEnabled.label',
        tipKey: 'agentConfig.f.runHardLimitEnabled.tip',
      },
      {
        id: 'runHardLimitMultiplier',
        path: 'TokenBudget:RunHardLimitMultiplier',
        kind: 'number',
        labelKey: 'agentConfig.f.runHardLimitMultiplier.label',
        tipKey: 'agentConfig.f.runHardLimitMultiplier.tip',
      },
      {
        id: 'grepGuardEnabled',
        path: 'TokenBudget:GrepGuardEnabled',
        kind: 'check',
        labelKey: 'agentConfig.f.grepGuardEnabled.label',
        tipKey: 'agentConfig.f.grepGuardEnabled.tip',
        hintKey: 'agentConfig.f.grepGuardEnabled.hint',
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
        idleValue: 60,
        labelKey: 'agentConfig.f.confirmPermanentWait.label',
        tipKey: 'agentConfig.f.confirmPermanentWait.tip',
        hintKey: 'agentConfig.f.confirmPermanentWait.hint',
      },
      {
        id: 'interactionPermanentWait',
        path: 'Interaction:TimeoutSeconds',
        kind: 'wait',
        idleValue: 0,
        labelKey: 'agentConfig.f.interactionPermanentWait.label',
        tipKey: 'agentConfig.f.interactionPermanentWait.tip',
        hintKey: 'agentConfig.f.interactionPermanentWait.hint',
      },
      {
        id: 'securityReviewEnabled',
        path: 'ToolSecurityReview:Enabled',
        kind: 'check',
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
        id: 'auxGitCommitMaxTokens',
        path: 'Auxiliary:Tasks:git_commit_message:MaxOutputTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.auxGitCommitMaxTokens.label',
        tipKey: 'agentConfig.f.auxGitCommitMaxTokens.tip',
        hintKey: 'agentConfig.f.auxGitCommitMaxTokens.hint',
      },
      {
        id: 'auxIterationTestCasesMaxTokens',
        path: 'Auxiliary:Tasks:iteration_test_cases:MaxOutputTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.auxIterationTestCasesMaxTokens.label',
        tipKey: 'agentConfig.f.auxIterationTestCasesMaxTokens.tip',
        hintKey: 'agentConfig.f.auxIterationTestCasesMaxTokens.hint',
      },
      {
        id: 'auxPrdSplitMaxTokens',
        path: 'Auxiliary:Tasks:prd_split:MaxOutputTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.auxPrdSplitMaxTokens.label',
        tipKey: 'agentConfig.f.auxPrdSplitMaxTokens.tip',
        hintKey: 'agentConfig.f.auxPrdSplitMaxTokens.hint',
      },
      {
        id: 'auxSecurityReviewMaxTokens',
        path: 'Auxiliary:Tasks:tool_security_review:MaxOutputTokens',
        kind: 'number',
        labelKey: 'agentConfig.f.auxSecurityReviewMaxTokens.label',
        tipKey: 'agentConfig.f.auxSecurityReviewMaxTokens.tip',
        hintKey: 'agentConfig.f.auxSecurityReviewMaxTokens.hint',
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

/** 顶层卡片：普通分组直接渲染字段，父卡片把若干分组收进子卡片。 */
interface CardDef {
  titleKey: MessageKey;
  /** 卡片头部是否放消耗档位徽章与说明。 */
  levelSlider?: boolean;
  /** 有子卡片时忽略 fields。 */
  children?: GroupDef[];
  fields?: FieldDef[];
}

/**
 * 页面顶层卡片顺序：模型与提示词 → Token 消耗档位（含会话与压缩、上下文与预算两个子卡片）
 * → 工具与安全 → 编排与辅助。
 */
const CARDS: CardDef[] = [
  { titleKey: GROUPS[0].titleKey, fields: GROUPS[0].fields },
  {
    titleKey: 'agentConfig.level.title',
    levelSlider: true,
    children: [GROUPS[1], GROUPS[2]],
  },
  { titleKey: GROUPS[3].titleKey, fields: GROUPS[3].fields },
  { titleKey: GROUPS[4].titleKey, fields: GROUPS[4].fields },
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

  /** 档位字段的值比较：与表单读值口径一致，兼容字符串形态的布尔与数字。 */
  const sameLevelValue = (path: string, expected: number | boolean): boolean => {
    if (typeof expected === 'boolean') return readBool(path) === expected;
    const raw = readNumber(path);
    return raw !== '' && Number(raw) === expected;
  };

  /** 当前配置完全命中某一档时才返回该档；否则返回 null（自定义）。 */
  const activeLevel = (): ConsumptionLevel | null =>
    CONSUMPTION_LEVELS.find((level) =>
      LEVEL_KEYS.every((key) => sameLevelValue(key, level.values[key])),
    ) ?? null;

  /** 自定义状态下让徽章连线停在落盘阈值最接近的档位，仅作位置参考，不代表已套用。 */
  const sliderValue = (): string => {
    const active = activeLevel();
    if (active) return active.id;
    const raw = readNumber('TokenBudget:ToolResultSpillThresholdTokens');
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value)) return '2';
    let best = CONSUMPTION_LEVELS[0];
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const level of CONSUMPTION_LEVELS) {
      const distance = Math.abs(Number(level.values.ToolResultSpillThresholdTokens) - value);
      if (distance < bestDistance) {
        best = level;
        bestDistance = distance;
      }
    }
    return best.id;
  };

  /** 套用档位：按完整键路径写入档位表内的 15 个键，其余配置原样保留。 */
  const applyLevel = (level: ConsumptionLevel): void => {
    let next = doc();
    for (const [key, value] of Object.entries(level.values)) {
      next = setPath(next, key, value);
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

  /** 整行堆叠的控件：多行文本 / 长清单塞进行尾会挤压说明，改为独占一行。 */
  const isStacked = (field: FieldDef): boolean => field.kind === 'area' || field.kind === 'list';

  /** 选中档位左侧连线的填充比例：从首节点中心到当前档位中心。 */
  const lineFillWidth = (): string =>
    `${(Number(sliderValue()) / (CONSUMPTION_LEVELS.length - 1)) * 100}%`;

  /** 消耗档位徽章：六档头像排在粗连线上，左段主题深绿、右段深灰；点击即套用。 */
  const renderConsumptionLevel = (): JSX.Element => (
    <div class="acfg-level">
      <div class="acfg-b-rail" role="group" aria-label={t('agentConfig.level.title')}>
        <div class="acfg-b-line" aria-hidden="true">
          <div class="acfg-b-line-fill" style={{ width: lineFillWidth() }} />
        </div>
        <For each={CONSUMPTION_LEVELS}>
          {(level, index) => (
            <button
              type="button"
              class="acfg-b-item"
              classList={{ 'is-active': activeLevel()?.id === level.id }}
              title={`${t(level.labelKey)}：${t(level.hintKey)}`}
              onClick={() => applyLevel(level)}
            >
              <ConsumptionAvatar index={index()} label={t(level.labelKey)} />
              <span class="acfg-b-name">{t(level.labelKey)}</span>
            </button>
          )}
        </For>
      </div>
      <Show when={!activeLevel()}>
        <div class="acfg-level-custom">{t('agentConfig.level.customHint')}</div>
      </Show>
    </div>
  );

  const renderRow = (field: FieldDef): JSX.Element => {
    const id = `f-${field.id}`;
    const label = t(field.labelKey);
    const tip = t(field.tipKey);
    const hint = field.hintKey ? t(field.hintKey) : '';

    /** 行左侧：字段名 + 说明图标 + 单行提示。 */
    const meta = (
      <div class="acfg-meta">
        <div class="acfg-label">
          <label for={id}>{label}</label>
          <FieldHelp label={label} text={tip} code={field.path} />
        </div>
        <Show when={hint !== ''}>
          <div class="acfg-hint">{hint}</div>
        </Show>
      </div>
    );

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
        <div class="acfg-row">
          {meta}
          <div class="acfg-control">
            {/* 开关用原生 checkbox 承载：键盘可切换，读屏按勾选态朗读 */}
            <input
              class="acfg-switch"
              type="checkbox"
              id={id}
              checked={checked}
              onChange={(event) => toggle(event.currentTarget.checked)}
            />
          </div>
        </div>
      );
    }

    let control: JSX.Element;
    if (field.kind === 'number') {
      control = (
        <input
          class="text-input acfg-num"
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
          class="text-input acfg-select"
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
    } else {
      control = (
        <input
          class="text-input acfg-text"
          id={id}
          type="text"
          value={readText(field.path)}
          placeholder={field.placeholderKey ? t(field.placeholderKey) : undefined}
          onInput={(event) => applyValue(field, event.currentTarget.value)}
        />
      );
    }

    return (
      <div class="acfg-row" classList={{ 'is-stacked': isStacked(field) }}>
        {meta}
        <div class="acfg-control">{control}</div>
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

          <For each={CARDS}>
            {(card) => (
              <div class="acfg-card" classList={{ 'is-parent': !!card.children }}>
                <div class="acfg-card-head">
                  <span class="acfg-card-title">
                    {t(card.titleKey)}
                    <Show when={card.levelSlider}>
                      <FieldHelp
                        label={t('agentConfig.level.title')}
                        text={t('agentConfig.level.tip')}
                        code="TokenBudget / Session / Compaction"
                      />
                    </Show>
                  </span>
                  <Show when={card.levelSlider}>
                    <Show
                      when={activeLevel()}
                      fallback={
                        <span class="acfg-level-active is-custom">{t('agentConfig.level.custom')}</span>
                      }
                    >
                      {(level) => <span class="acfg-level-active">{t(level().labelKey)}</span>}
                    </Show>
                  </Show>
                </div>
                <Show when={card.levelSlider}>{renderConsumptionLevel()}</Show>
                <Show
                  when={card.children}
                  fallback={<For each={card.fields ?? []}>{(field) => renderRow(field)}</For>}
                >
                  {(children) => (
                    <div class="acfg-subcards">
                      <For each={children()}>
                        {(group) => (
                          <div class="acfg-subcard">
                            <div class="acfg-subcard-head">{t(group.titleKey)}</div>
                            <For each={group.fields}>{(field) => renderRow(field)}</For>
                          </div>
                        )}
                      </For>
                    </div>
                  )}
                </Show>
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

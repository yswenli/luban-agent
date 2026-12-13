import { createEffect, createSignal, For, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { getAgentCatalog } from '../../lib/agents';
import type {
  AgentCapability,
  AgentCapabilityState,
  AgentCatalog,
  AgentDetail,
  AgentSaveBody,
  Workspace,
} from '../../lib/types';
import { bootstrap, LLM_WIKI_TYPE } from '../../stores/app';
import { t } from '../../i18n';

/** 表单与草稿共用的字段值；与 `AgentDraftData` / `AgentSaveBody` 同构（不含 agentId）。 */
export interface AgentFieldValue {
  name: string;
  groupName: string;
  description: string;
  definition: string;
  provider: string | null;
  modelName: string | null;
  defaultWorkspaceId: string | null;
  skillKeys: string[];
  mcpKeys: string[];
  connectorKeys: string[];
}

/** 空字段值：新建草稿与详情编辑共用同一份默认。 */
export function emptyAgentFields(): AgentFieldValue {
  return {
    name: '',
    groupName: '',
    description: '',
    definition: '',
    provider: null,
    modelName: null,
    defaultWorkspaceId: null,
    skillKeys: [],
    mcpKeys: [],
    connectorKeys: [],
  };
}

type CapabilityKind = 'skills' | 'mcps' | 'connectors';

/** 详情 → 表单值；编辑表单从这里回填，避免逐字段拷贝散落各处。 */
export function fieldsFromDetail(detail: AgentDetail): AgentFieldValue {
  return {
    name: detail.summary.name,
    groupName: detail.summary.groupName ?? '',
    description: detail.summary.description ?? '',
    definition: detail.definition ?? '',
    provider: detail.provider ?? null,
    modelName: detail.modelName ?? null,
    defaultWorkspaceId: detail.defaultWorkspaceId ?? null,
    skillKeys: detail.skills.map((item) => item.key),
    mcpKeys: detail.mcps.map((item) => item.key),
    connectorKeys: detail.connectors.map((item) => item.key),
  };
}

/** 表单值 → 保存请求体；`agentId` 为空表示新建。 */
export function saveBodyFromFields(value: AgentFieldValue, agentId?: string): AgentSaveBody {
  return {
    agentId: agentId ?? null,
    name: value.name,
    groupName: value.groupName,
    description: value.description,
    definition: value.definition,
    provider: value.provider,
    modelName: value.modelName,
    defaultWorkspaceId: value.defaultWorkspaceId,
    skillKeys: value.skillKeys,
    mcpKeys: value.mcpKeys,
    connectorKeys: value.connectorKeys,
  };
}

/** 两份字段值是否完全一致；数组按元素顺序比较（chips 顺序即保存顺序）。 */
export function agentFieldsEqual(left: AgentFieldValue, right: AgentFieldValue): boolean {
  const sameKeys = (a: string[], b: string[]): boolean =>
    a.length === b.length && a.every((key, index) => key === b[index]);
  return left.name === right.name
    && left.groupName === right.groupName
    && left.description === right.description
    && left.definition === right.definition
    && left.provider === right.provider
    && left.modelName === right.modelName
    && left.defaultWorkspaceId === right.defaultWorkspaceId
    && sameKeys(left.skillKeys, right.skillKeys)
    && sameKeys(left.mcpKeys, right.mcpKeys)
    && sameKeys(left.connectorKeys, right.connectorKeys);
}

/** datalist 的 id 必须全局唯一：详情编辑与草稿卡都可能各挂一份。 */
let groupListSeed = 0;

/** 能力状态文案；`enabled` 不额外标注，避免 chip 噪声。 */
export function capabilityStateLabel(state: AgentCapabilityState): string {
  if (state === 'author-only') return t('agents.cap.authorOnly');
  if (state === 'disabled') return t('agents.cap.disabled');
  if (state === 'disconnected') return t('agents.cap.disconnected');
  if (state === 'missing') return t('agents.cap.missing');
  return '';
}

/**
 * Agent 字段表单。
 *
 * 详情「编辑」与新建草稿卡共用：字段、校验红框与能力 chips 只有这一处实现，
 * 避免两条路径各写一套后行为漂移。能力目录随默认项目重算（草稿里换项目即换目录）。
 */
export function AgentFields(props: {
  value: AgentFieldValue;
  /** 详情编辑时把当前 Agent 已有的能力带进来，目录里没有的也能显示。 */
  fallback?: AgentCatalog | null;
  /** 分组名建议（datalist）。 */
  groups: string[];
  disabled?: boolean;
  errors?: { name?: boolean; definition?: boolean };
  onChange: (patch: Partial<AgentFieldValue>) => void;
}) {
  const groupListId = `agents-groups-${++groupListSeed}`;
  const [catalog, setCatalog] = createSignal<AgentCatalog | null>(null);
  const [catalogBusy, setCatalogBusy] = createSignal(true);
  const [catalogFailed, setCatalogFailed] = createSignal(false);
  let catalogRequest = 0;
  let lastWorkspace: string | null = null;

  const projects = (): Workspace[] =>
    (bootstrap()?.workspaces ?? []).filter((item) => item.type !== LLM_WIKI_TYPE);

  const hasWiki = (): boolean =>
    (bootstrap()?.workspaces ?? []).some((item) => item.type === LLM_WIKI_TYPE);

  const providers = () => bootstrap()?.providers ?? [];

  const models = (): string[] =>
    providers().find((item) => item.id === props.value.provider)?.models ?? [];

  // 默认项目变了就重算目录：换项目会带进 / 丢掉工作区范围内的技能与 MCP。
  // 表单对象的 identity 每次输入都会变，这里按项目值去重，避免逐键重拉目录。
  createEffect(() => {
    const workspaceId = props.value.defaultWorkspaceId ?? '';
    if (workspaceId === lastWorkspace) return;
    lastWorkspace = workspaceId;
    const seq = ++catalogRequest;
    setCatalogBusy(true);
    setCatalogFailed(false);
    void getAgentCatalog(workspaceId || undefined)
      .then((data) => {
        if (seq !== catalogRequest) return;
        setCatalog(data);
      })
      .catch(() => {
        if (seq !== catalogRequest) return;
        setCatalog(null);
        setCatalogFailed(true);
      })
      .finally(() => {
        if (seq === catalogRequest) setCatalogBusy(false);
      });
  });

  const keysOf = (kind: CapabilityKind): string[] => {
    if (kind === 'skills') return props.value.skillKeys;
    if (kind === 'mcps') return props.value.mcpKeys;
    return props.value.connectorKeys;
  };

  const patchKeys = (kind: CapabilityKind, keys: string[]): Partial<AgentFieldValue> => {
    if (kind === 'skills') return { skillKeys: keys };
    if (kind === 'mcps') return { mcpKeys: keys };
    return { connectorKeys: keys };
  };

  /**
   * 可显示的能力项：目录项 + 已选但目录里没有的项（作者环境能力 / 新人目录缺失）。
   * 后者用详情带回的名称补显示，避免只看到一串 key。
   */
  const capabilityEntries = (kind: CapabilityKind): AgentCapability[] => {
    const fromCatalog = catalog()?.[kind] ?? [];
    const fallback = props.fallback?.[kind] ?? [];
    const entries = [...fromCatalog];
    for (const key of keysOf(kind)) {
      if (entries.some((item) => item.key === key)) continue;
      const known = fallback.find((item) => item.key === key);
      entries.push(known ?? { key, name: key, state: 'missing' });
    }
    return entries;
  };

  const toggleCapability = (kind: CapabilityKind, entry: AgentCapability): void => {
    const keys = keysOf(kind);
    const selected = keys.includes(entry.key);
    // 不可用能力只能在已选状态下移除，不能新加：加了保存也会被服务端丢弃。
    // `disconnected`（已启用但未连接）允许选中：连接状态会随环境恢复，不该阻止作者引用它。
    const addable = entry.state === 'enabled' || entry.state === 'disconnected';
    if (!selected && !addable) return;
    const next = selected ? keys.filter((key) => key !== entry.key) : [...keys, entry.key];
    props.onChange(patchKeys(kind, next));
  };

  const setProvider = (value: string): void => {
    if (!value) {
      props.onChange({ provider: null, modelName: null });
      return;
    }
    const provider = providers().find((item) => item.id === value);
    const modelName = provider?.models[0] ?? null;
    props.onChange({ provider: value, modelName });
  };

  const capRow = (kind: CapabilityKind, label: string) => (
    <div class="agents-cap-row">
      <span class="agents-cap-label">{label}</span>
      <div class="agents-chips">
        <For each={capabilityEntries(kind)}>
          {(entry) => {
            const selected = () => keysOf(kind).includes(entry.key);
            const stateText = () => capabilityStateLabel(entry.state);
            return (
              <button
                type="button"
                class="agents-chip"
                classList={{
                  selected: selected(),
                  'state-disabled': entry.state === 'disabled',
                  'state-missing': entry.state === 'missing',
                  'state-author-only': entry.state === 'author-only',
                }}
                disabled={
                  props.disabled
                  || (!selected() && entry.state !== 'enabled' && entry.state !== 'disconnected')
                }
                title={stateText() || entry.name}
                onClick={() => toggleCapability(kind, entry)}
              >
                <Show when={selected()}>
                  <Icon name="check" size={12} />
                </Show>
                <span>{entry.name}</span>
                <Show when={stateText()}>
                  <span class="agents-chip-state">{stateText()}</span>
                </Show>
              </button>
            );
          }}
        </For>
        <Show when={capabilityEntries(kind).length === 0}>
          <span class="faint agents-cap-empty">{t('agents.cap.none')}</span>
        </Show>
      </div>
    </div>
  );

  return (
    <div class="agents-fields">
      <div class="agents-field-row two">
        <div class="field">
          <label class="field-label" for={`${groupListId}-name`}>
            {t('agents.field.name')}
          </label>
          <input
            id={`${groupListId}-name`}
            class="text-input"
            classList={{ invalid: props.errors?.name }}
            value={props.value.name}
            disabled={props.disabled}
            placeholder={t('agents.field.name')}
            onInput={(event) => props.onChange({ name: event.currentTarget.value })}
          />
          <Show when={props.errors?.name}>
            <span class="agents-field-error">{t('agents.field.nameRequired')}</span>
          </Show>
        </div>

        <div class="field">
          <label class="field-label" for={`${groupListId}-group`}>
            {t('agents.field.group')}
          </label>
          <input
            id={`${groupListId}-group`}
            class="text-input"
            list={groupListId}
            value={props.value.groupName}
            disabled={props.disabled}
            placeholder={t('agents.field.groupPlaceholder')}
            onInput={(event) => props.onChange({ groupName: event.currentTarget.value })}
          />
          <datalist id={groupListId}>
            <For each={props.groups}>{(group) => <option value={group} />}</For>
          </datalist>
        </div>
      </div>

      <div class="field">
        <label class="field-label" for={`${groupListId}-desc`}>
          {t('agents.field.description')}
        </label>
        <input
          id={`${groupListId}-desc`}
          class="text-input"
          value={props.value.description}
          disabled={props.disabled}
          placeholder={t('agents.field.descriptionPlaceholder')}
          onInput={(event) => props.onChange({ description: event.currentTarget.value })}
        />
      </div>

      <div class="agents-field-row three">
        <div class="field">
          <label class="field-label" for={`${groupListId}-project`}>
            {t('agents.defaultProject')}
          </label>
          <select
            id={`${groupListId}-project`}
            class="text-input agents-select"
            value={props.value.defaultWorkspaceId ?? ''}
            disabled={props.disabled}
            onChange={(event) => props.onChange({ defaultWorkspaceId: event.currentTarget.value || null })}
          >
            <option value="">{t('agents.defaultProjectNone')}</option>
            <For each={projects()}>
              {(project) => <option value={project.workspaceId}>{project.name || project.rootPath}</option>}
            </For>
            <Show
              when={
                props.value.defaultWorkspaceId
                && !projects().some((project) => project.workspaceId === props.value.defaultWorkspaceId)
              }
            >
              <option value={props.value.defaultWorkspaceId ?? ''}>{t('agents.defaultProjectMissing')}</option>
            </Show>
          </select>
          <Show when={hasWiki()}>
            <span class="field-hint">{t('agents.field.projectHint')}</span>
          </Show>
        </div>

        <div class="field">
          <label class="field-label" for={`${groupListId}-provider`}>
            {t('agents.field.provider')}
          </label>
          <select
            id={`${groupListId}-provider`}
            class="text-input agents-select"
            value={props.value.provider ?? ''}
            disabled={props.disabled}
            onChange={(event) => setProvider(event.currentTarget.value)}
          >
            <option value="">{t('agents.defaultModelNone')}</option>
            <For each={providers()}>
              {(provider) => <option value={provider.id}>{provider.displayName || provider.id}</option>}
            </For>
            <Show
              when={
                props.value.provider && !providers().some((provider) => provider.id === props.value.provider)
              }
            >
              <option value={props.value.provider ?? ''}>{props.value.provider}</option>
            </Show>
          </select>
        </div>

        <div class="field">
          <label class="field-label" for={`${groupListId}-model`}>
            {t('agents.defaultModel')}
          </label>
          <select
            id={`${groupListId}-model`}
            class="text-input agents-select"
            value={props.value.modelName ?? ''}
            disabled={props.disabled || !props.value.provider}
            onChange={(event) => props.onChange({ modelName: event.currentTarget.value || null })}
          >
            <Show when={!props.value.modelName}>
              <option value="">{t('agents.defaultModelNone')}</option>
            </Show>
            <For each={models()}>{(model) => <option value={model}>{model}</option>}</For>
            <Show when={props.value.modelName && !models().includes(props.value.modelName)}>
              <option value={props.value.modelName ?? ''}>{props.value.modelName}</option>
            </Show>
          </select>
        </div>
      </div>

      <div class="field">
        <label class="field-label" for={`${groupListId}-definition`}>
          {t('agents.field.definition')}
        </label>
        <textarea
          id={`${groupListId}-definition`}
          class="text-area agents-definition-input"
          classList={{ invalid: props.errors?.definition }}
          rows={7}
          maxLength={8000}
          value={props.value.definition}
          disabled={props.disabled}
          placeholder={t('agents.field.definitionPlaceholder')}
          onInput={(event) => props.onChange({ definition: event.currentTarget.value })}
        />
        <Show when={props.errors?.definition}>
          <span class="agents-field-error">{t('agents.field.definitionRequired')}</span>
        </Show>
      </div>

      <div class="agents-cap-block">
        <div class="agents-cap-head">
          <span class="field-label">{t('agents.capability')}</span>
          <Show when={catalogBusy()}>
            <span class="agents-spinner" aria-hidden="true" />
            <span class="field-hint">{t('agents.field.catalogLoading')}</span>
          </Show>
          <Show when={catalogFailed()}>
            <span class="agents-field-error">{t('agents.field.catalogFailed')}</span>
          </Show>
        </div>
        <Show when={!catalogBusy() && catalog() && catalog()!.skills.length === 0
          && catalog()!.mcps.length === 0 && catalog()!.connectors.length === 0}>
          <div class="field-hint">{t('agents.field.noCatalog')}</div>
        </Show>
        {capRow('skills', t('agents.cap.skills'))}
        {capRow('mcps', t('agents.cap.mcps'))}
        {capRow('connectors', t('agents.cap.connectors'))}
      </div>
    </div>
  );
}
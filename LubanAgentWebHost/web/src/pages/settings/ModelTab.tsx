import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js';

import { Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { consumeModelProfileRequest } from '../../lib/modelProfileRequest';
import { filterModels } from '../../lib/modelSearch';
import { profileViewUserId } from '../../lib/profileView';
import { resetAgent, settingsApi } from '../../lib/settings';
import type { ModelItem, ModelProfile, ProviderListItem } from '../../lib/types';
import { WINDOW_PRESETS } from '../../lib/modelWindow';
import { refreshProviders, reloadSessionGenerations, selectModel, showToast } from '../../stores/app';
import { currentUser } from '../../stores/auth';
import { FormActions, SettingsPane, TextField } from './Shared';
import { t, type MessageKey } from '../../i18n';

/** 标准链路能发出的思考档位，顺序即弹窗里的勾选顺序。 */
const SENDABLE_EFFORTS = ['None', 'Low', 'Medium', 'High', 'ExtraHigh'] as const;

/** 档位显示名；与对话页保持一致。 */
const EFFORT_LABELS: Record<string, MessageKey> = {
  None: 'effort.none',
  Low: 'effort.low',
  Medium: 'effort.medium',
  High: 'effort.high',
  ExtraHigh: 'effort.extraHigh',
};

/**
 * 模型页：按供应商维护自定义模型，并把某个模型设为「新会话默认模型」。
 *
 * 单个会话实际使用哪个模型在对话页切换；这里只决定没单独选过模型的会话跟随哪个默认。
 * 列表只读本机清单；「刷新」会向远端拉取（有 API Key 时才真正发请求）。
 */
export function ModelTab() {
  const [providers, setProviders] = createSignal<ProviderListItem[]>([]);
  const [active, setActive] = createSignal<string | null>(null);
  const [models, setModels] = createSignal<ModelItem[]>([]);
  /** 列表搜索关键词：即时筛选当前供应商的模型。 */
  const [modelQuery, setModelQuery] = createSignal('');
  /** 过滤后的模型行；空查询返回原列表。 */
  const filteredModels = createMemo(() => filterModels(models(), modelQuery()));
  const [newModel, setNewModel] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  // 拉供应商 + 拉模型链路上有两次往返（含远端清单），首屏与切供应商都需要加载态
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);

  const admin = () => currentUser()?.isAdmin === true;
  const owner = () => profileViewUserId();
  /** 管理员未选用户：不请求列表，显示统一空态。 */
  const awaitingSelection = () => admin() && owner() === null;
  /** 正在代管他人（管理员选中了非本人用户）：选择默认模型走 API，不污染全局 selection 信号。 */
  const viewingOther = () => !!owner() && owner() !== currentUser()?.userId;

  /** 能力档案弹窗：目标模型 + 服务端回读结果 + 编辑中的档位与窗口。 */
  const [profileTarget, setProfileTarget] = createSignal<ModelItem | null>(null);
  const [profile, setProfile] = createSignal<ModelProfile | null>(null);
  const [profileMode, setProfileMode] = createSignal<'unknown' | 'none' | 'some'>('unknown');
  const [profileEfforts, setProfileEfforts] = createSignal<string[]>([]);
  const [profileWindow, setProfileWindow] = createSignal('');
  /** 窗口编辑态：跟随内置 / 命中预设 / 自定义数值（自定义时才显示数字框）。 */
  const [profileWindowMode, setProfileWindowMode] = createSignal<'follow' | 'preset' | 'custom'>('follow');
  /** 是否允许在聊天时向该模型发送图片附件：`true` / 未知（null）均显示勾选。 */
  const [profileImage, setProfileImage] = createSignal(true);
  const [profileBusy, setProfileBusy] = createSignal(false);

  const providerLabel = (name: string) => providers().find((item) => item.name === name)?.displayName ?? name;

  // 切供应商与首次加载会并发发请求：只认最后一次，且迟到的响应不得写回已被切走的供应商。
  let loadSeq = 0;

  const loadModels = async (providerId: string) => {
    const seq = ++loadSeq;
    const stale = () => seq !== loadSeq || providerId !== active();

    const group = (await settingsApi.listModels(providerId, owner())).find((item) => item.providerId === providerId);
    if (stale()) return;
    if (group && group.models.length > 0) {
      setModels(group.models);
      return;
    }

    // 本机清单只有自定义模型；内置/远端模型来自进程内缓存，缓存未建立时先拉一次。
    const refreshed = await settingsApi.refreshModels(providerId, owner());
    if (stale()) return;
    const custom = new Set(providers().find((item) => item.name === providerId)?.customModels ?? []);
    // 选择态以服务端为准（按当前视角解析），不依赖本页 app-store 的 selection()
    const current = await settingsApi.getSelection(owner());
    if (stale()) return;
    setModels(
      (refreshed?.models ?? []).map((modelId) => ({
        modelId,
        isCustom: custom.has(modelId),
        isSelected: current?.providerId === providerId && current?.modelId === modelId,
      })),
    );
  };

  const reload = async (keep?: string | null) => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await settingsApi.listProviders(owner());
      setProviders(list);
      // 跨页请求指定的供应商优先（keep），其次才是已选中的供应商：
      // 首次加载期间的异步回填不能把用户刚点的供应商覆盖掉，也不能把齿轮请求的供应商盖掉。
      const preferred = keep ?? active() ?? null;
      const next =
        preferred && list.some((item) => item.name === preferred) ? preferred : (list[0]?.name ?? null);
      setActive(next);
      if (next) {
        await loadModels(next);
      } else {
        setModels([]);
      }
    } catch (error) {
      // 保留旧列表，只提示；重试入口由 SettingsPane 的错误块提供
      setLoadError((error as Error).message || t('common.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const resetView = () => {
    loadSeq += 1;
    setProviders([]);
    setActive(null);
    setModels([]);
    setModelQuery('');
    setNewModel('');
    setProfileTarget(null);
  };

  /** 重载列表后消费对话页模型菜单齿轮留下的「打开模型能力」请求（一次性）。 */
  const reloadAndOpenRequested = async () => {
    const requested = consumeModelProfileRequest();
    await reload(requested?.providerId ?? null);
    if (!requested) return;
    // 请求的供应商不在当前用户清单里（reload 回落到了别的供应商）：忽略请求，避免对错供应商写档案
    if (active() !== requested.providerId) return;
    const target =
      models().find((item) => item.modelId === requested.modelId) ?? {
        modelId: requested.modelId,
        isCustom: false,
        isSelected: false,
      };
    await openProfile(target);
  };

  // 管理员切换第二栏用户时按新视角重载；未选用户则清空并等选择
  createEffect(
    on(owner, (value) => {
      if (admin() && !value) {
        resetView();
        return;
      }
      void reloadAndOpenRequested();
    }),
  );

  const select = async (providerId: string) => {
    setModelQuery('');
    setActive(providerId);
    try {
      await loadModels(providerId);
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  const refresh = async () => {
    const providerId = active();
    if (!providerId) return;

    setBusy(true);
    try {
      await settingsApi.refreshModels(providerId, owner());
      await loadModels(providerId);
      showToast(t('model.refreshed'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const setCurrent = async (modelId: string) => {
    const providerId = active();
    if (!providerId) return;

    if (viewingOther()) {
      // 代管他人：只写目标用户的默认模型，不更新本页全局 selection 信号
      setBusy(true);
      try {
        await settingsApi.selectModel(providerId, modelId, owner());
        await loadModels(providerId);
      } catch (error) {
        showToast((error as Error).message, 'error');
      } finally {
        setBusy(false);
      }
      return;
    }

    await selectModel(providerId, modelId);
    try {
      await loadModels(providerId);
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  const add = async () => {
    const providerId = active();
    const modelId = newModel().trim();
    if (!providerId || !modelId) return;

    setBusy(true);
    try {
      await settingsApi.addModel(providerId, modelId, owner());
      setNewModel('');
      await loadModels(providerId);
      showToast(t('model.added'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const rename = async (model: ModelItem) => {
    const providerId = active();
    if (!providerId) return;

    const next = window.prompt(t('model.renamePrompt', { name: model.modelId }), model.modelId);
    if (!next || next.trim() === model.modelId) return;

    setBusy(true);
    try {
      await settingsApi.renameModel(providerId, model.modelId, next.trim(), owner());
      await loadModels(providerId);
      showToast(t('model.renamed'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (model: ModelItem) => {
    const providerId = active();
    if (!providerId) return;
    if (!window.confirm(t('model.deleteConfirm', { name: model.modelId }))) return;

    setBusy(true);
    try {
      await settingsApi.deleteModel(providerId, model.modelId, owner());
      await loadModels(providerId);
      showToast(t('model.deleted'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  /** 回读结果同步到编辑态：`null`=未知、空数组=明确不支持、非空=可选档位。 */
  const applyProfile = (info: ModelProfile) => {
    setProfile(info);
    const efforts = info.reasoningEfforts;
    setProfileMode(efforts == null ? 'unknown' : efforts.length === 0 ? 'none' : 'some');
    setProfileEfforts([...(efforts ?? [])]);
    // null（未知，未登记）与 true 都显示勾选；只有明确登记为 false 才不勾
    setProfileImage(info.supportsImage !== false);

    const windowText = info.contextWindow != null ? String(info.contextWindow) : '';
    const builtin = info.builtinContextWindow ?? null;
    setProfileWindow(windowText);
    // 用户档案整体覆盖内置：窗口为空时统一归一为跟随内置，避免「未知」下拉选不中或保存后被当成删除登记。
    if (windowText === '') {
      setProfileWindow(builtin != null ? String(builtin) : '');
      setProfileWindowMode('follow');
    } else if (builtin != null && Number(windowText) === builtin) {
      setProfileWindowMode('follow');
    } else if (WINDOW_PRESETS.some((item) => String(item.value) === windowText)) {
      setProfileWindowMode('preset');
    } else {
      setProfileWindowMode('custom');
    }
  };

  const openProfile = async (model: ModelItem) => {
    const providerId = active();
    if (!providerId) return;

    setProfileTarget(model);
    setProfile(null);
    setProfileMode('unknown');
    setProfileEfforts([]);
    setProfileWindow('');
    setProfileWindowMode('follow');
    setProfileImage(true);
    setProfileBusy(true);
    try {
      const info = await settingsApi.getModelProfile(providerId, model.modelId, owner());
      applyProfile(info);
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setProfileBusy(false);
    }
  };

  const toggleEffort = (name: string) => {
    setProfileEfforts((list) => (list.includes(name) ? list.filter((item) => item !== name) : [...list, name]));
  };

  /** 窗口下拉当前值：跟随内置 / 命中预设的数值 / 自定义。 */
  const windowSelectValue = () => {
    if (profileWindowMode() === 'follow') return 'follow';
    if (profileWindowMode() === 'preset' && WINDOW_PRESETS.some((item) => String(item.value) === profileWindow())) {
      return profileWindow();
    }
    return 'custom';
  };

  /** 切换窗口来源：跟随内置回填内置值、预设写具体 token、自定义保留当前值继续编辑。 */
  const selectWindow = (value: string) => {
    if (value === 'follow') {
      const builtin = profile()?.builtinContextWindow ?? null;
      setProfileWindowMode('follow');
      // 用户档案会整体覆盖内置，所以「跟随」必须落成显式值，否则窗口会变成未知。
      setProfileWindow(builtin != null ? String(builtin) : '');
      return;
    }
    if (value === 'custom') {
      setProfileWindowMode('custom');
      return;
    }
    setProfileWindowMode('preset');
    setProfileWindow(value);
  };

  /** 按三态把勾选结果翻译成请求字段：未知=null、明确不支持=[]、指定档位=勾选集合。 */
  const effortsForSave = (): string[] | null => {
    switch (profileMode()) {
      case 'unknown':
        return null;
      case 'none':
        return [];
      default:
        return profileEfforts();
    }
  };

  const saveProfile = async (reset: boolean) => {
    const providerId = active();
    const target = profileTarget();
    if (!providerId || !target) return;

    if (!reset && profileMode() === 'some' && profileEfforts().length === 0) {
      showToast(t('model.effortsNoneSelected'), 'error');
      return;
    }

    const windowText = profileWindow().trim();
    // 空值等价于「跟随模型」：有内置值就落成内置窗口，没有则保持未知；
    // 避免保存成 null 后界面又显示「跟随模型」、实际窗口却是未知。
    const window = windowText === '' ? (profile()?.builtinContextWindow ?? null) : Number(windowText);
    if (!reset) {
      if (window !== null && (!Number.isInteger(window) || window <= 0)) {
        showToast(t('model.windowInvalid'), 'error');
        return;
      }
    }

    // 只有用户真的改了「图片输入」才提交布尔值；没动就省略，保留后端的「未知（乐观放行）+ 自动探测」。
    // 恢复内置默认走 reset（由后端一并清除图片登记），不传 supportsImage。
    const initialImage = profile()?.supportsImage !== false;
    const changedImage = !reset && profileImage() !== initialImage;

    setProfileBusy(true);
    try {
      const info = await settingsApi.saveModelProfile({
        providerId,
        modelId: target.modelId,
        reasoningEfforts: reset ? undefined : effortsForSave(),
        contextWindow: reset ? undefined : window,
        supportsImage: changedImage ? profileImage() : undefined,
        reset,
      }, owner());
      applyProfile(info);
      // 配置已落盘；重建 Agent 让下一次对话立刻按新档位下发
      await resetAgent();
      // 对话页缓存的档位/窗口不会随重置自动刷新，重拉一次避免仍显示旧值
      await reloadSessionGenerations();
      // 草稿会话按 bootstrap 的当前模型能力判定图片输入：代管他人时不动自己的 bootstrap
      if (!viewingOther()) await refreshProviders();
      showToast(reset ? t('model.restored') : t('model.profileSaved'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setProfileBusy(false);
    }
  };

  return (
    <Show
      when={!awaitingSelection()}
      fallback={
        <div class="profile-empty">
          <div class="profile-empty-icon">
            <Icon name="brain" size={26} />
          </div>
          <div class="profile-empty-title">{t('profile.selectUser.title')}</div>
          <div class="profile-empty-sub">{t('profile.selectUser.sub')}</div>
        </div>
      }
    >
    <div class="model-page">
    <SettingsPane
      title={t('model.title')}
      items={providers().map((item) => item.name)}
      activeKey={active()}
      emptyText={t('model.empty')}
      busy={busy()}
      loading={loading()}
      errorText={loadError()}
      onRetry={() => void reload(null)}
      onSelect={(key) => void select(key)}
    >
      <Show
        when={active()}
        fallback={<div class="settings-list-empty">{t('model.selectProvider')}</div>}
      >
        <div class="settings-form-head">
          <span class="field-label">{providerLabel(active()!)}</span>
          <span class="spacer" />
          <button class="btn ghost" onClick={() => void refresh()} disabled={busy()}>
            <Icon name="refresh" size={14} />
            {t('common.refresh')}
          </button>
        </div>

        <div class="field-hint">
          {t('model.defaultModelHint')}
        </div>

        <Show when={models().length > 0} fallback={<div class="settings-list-empty">{t('model.noModels')}</div>}>
          <div class="model-toolbar">
            <div class="model-search">
              <Icon name="search" size={14} />
              <input
                type="search"
                value={modelQuery()}
                placeholder={t('model.searchPlaceholder')}
                aria-label={t('model.searchPlaceholder')}
                autocomplete="off"
                spellcheck={false}
                onInput={(event) => setModelQuery(event.currentTarget.value)}
              />
              <Show when={modelQuery()}>
                <button
                  class="icon-btn model-search-clear"
                  title={t('sessionList.searchClear')}
                  onClick={() => setModelQuery('')}
                >
                  <Icon name="close" size={13} />
                </button>
              </Show>
            </div>
          </div>
          <div class="model-list">
            <Show
              when={filteredModels().length > 0}
              fallback={<div class="settings-list-empty">{t('model.searchEmpty')}</div>}
            >
              <For each={filteredModels()}>
                {(model) => (
                  <div class="model-row" classList={{ current: model.isSelected }}>
                    <span class="model-row-name">{model.modelId}</span>
                    <Show when={model.isCustom}>
                      <span class="tag">{t('model.custom')}</span>
                    </Show>
                    <span class="spacer" />
                    <button class="btn ghost" onClick={() => void openProfile(model)} disabled={busy() || profileBusy()}>
                      <Icon name="settings" size={14} />
                      {t('model.capability')}
                    </button>
                    <Show
                      when={!model.isSelected}
                      fallback={<span class="tag current">{t('model.defaultForNew')}</span>}
                    >
                      <button class="btn ghost" onClick={() => void setCurrent(model.modelId)} disabled={busy()}>
                        <Icon name="check" size={14} />
                        {t('model.setDefault')}
                      </button>
                    </Show>
                    <Show when={model.isCustom}>
                      <button class="btn ghost" onClick={() => void rename(model)} disabled={busy()}>
                        <Icon name="pencil" size={14} />
                        {t('common.rename')}
                      </button>
                      <button class="btn ghost" onClick={() => void remove(model)} disabled={busy()}>
                        <Icon name="trash" size={14} />
                        {t('common.delete')}
                      </button>
                    </Show>
                  </div>
                )}
              </For>
            </Show>
          </div>
        </Show>

        <div class="field-grid model-add-block">
          <TextField
            label={t('model.addCustom')}
            value={newModel()}
            wide
            placeholder={t('model.addCustomPlaceholder')}
            onInput={setNewModel}
          />
        </div>
        <FormActions>
          <button class="btn primary" onClick={() => void add()} disabled={busy() || !newModel().trim()}>
            {t('common.add')}
          </button>
        </FormActions>
      </Show>

      <Show when={profileTarget()}>
        {(target) => (
          <Modal
            title={t('model.profileTitle')}
            subtitle={`${providerLabel(active() ?? '')} / ${target().modelId}`}
            onClose={() => setProfileTarget(null)}
            footer={
              <>
                <button
                  class="btn ghost"
                  disabled={profileBusy() || (!profile()?.hasOverride && profile()?.supportsImage == null)}
                  onClick={() => void saveProfile(true)}
                >
                  {t('model.restoreDefault')}
                </button>
                <span class="spacer" />
                <button class="btn ghost" onClick={() => setProfileTarget(null)}>
                  {t('common.close')}
                </button>
                <button class="btn primary" disabled={profileBusy() || !profile()} onClick={() => void saveProfile(false)}>
                  {profileBusy() ? t('common.saving') : t('common.save')}
                </button>
              </>
            }
          >
            <div class="form-stack">
              <div class="field">
                <div class="section-label">{t('model.effortsSection')}</div>
                <div class="field-hint">
                  {t('model.effortsHint')}
                </div>
                <div class="field-grid">
                  <label class="check-field">
                    <input
                      type="radio"
                      name="profile-mode"
                      checked={profileMode() === 'unknown'}
                      onChange={() => setProfileMode('unknown')}
                    />
                    <span>{t('model.modeUnknown')}</span>
                  </label>
                  <label class="check-field">
                    <input
                      type="radio"
                      name="profile-mode"
                      checked={profileMode() === 'none'}
                      onChange={() => setProfileMode('none')}
                    />
                    <span>{t('model.modeNone')}</span>
                  </label>
                  <label class="check-field">
                    <input
                      type="radio"
                      name="profile-mode"
                      checked={profileMode() === 'some'}
                      onChange={() => setProfileMode('some')}
                    />
                    <span>{t('model.modeSome')}</span>
                  </label>
                </div>

                <Show when={profileMode() === 'some'}>
                  <div class="field-grid">
                    <For each={SENDABLE_EFFORTS}>
                      {(name) => (
                        <label class="check-field">
                          <input
                            type="checkbox"
                            checked={profileEfforts().includes(name)}
                            onChange={() => toggleEffort(name)}
                          />
                          <span>{EFFORT_LABELS[name] ? t(EFFORT_LABELS[name]) : name}</span>
                          <span class="faint mono">{name}</span>
                        </label>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
              <div class="field">
                <div class="section-label">{t('model.imageSection')}</div>
                <label class="check-field model-image-check">
                  <input
                    type="checkbox"
                    checked={profileImage()}
                    onChange={(event) => setProfileImage(event.currentTarget.checked)}
                  />
                  <span>{t('model.imageHint')}</span>
                </label>
              </div>
              <div class="field">
                <div class="section-label">{t('model.windowSection')}</div>
                <select
                  class="text-input"
                  value={windowSelectValue()}
                  onChange={(event) => selectWindow(event.currentTarget.value)}
                >
                  <option value="follow">{t('model.windowFollow')}</option>
                  <For each={WINDOW_PRESETS}>
                    {(item) => <option value={String(item.value)}>{item.label}</option>}
                  </For>
                  <option value="custom">{t('model.custom')}</option>
                </select>
                <Show when={profileWindowMode() === 'custom'}>
                  <input
                    class="text-input mono"
                    type="number"
                    min="1"
                    placeholder={t('model.windowPlaceholder')}
                    value={profileWindow()}
                    onInput={(event) => setProfileWindow(event.currentTarget.value)}
                  />
                </Show>
                <div class="field-hint">
                  {profile()?.contextTiers?.length
                    ? t('model.windowTiers', { tiers: profile()!.contextTiers.join(' / ') })
                    : t('model.windowUnknownHint')}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </Show>
    </SettingsPane>
    </div>
    </Show>
  );
}
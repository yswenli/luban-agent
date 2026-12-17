import { createEffect, createSignal, on, Show } from 'solid-js';

import { copyText } from '../lib/copyText';
import { settingsApi } from '../lib/settings';
import type { AgentsMdInfo, AgentsMdResult } from '../lib/types';
import { AreaField, CheckField, FormActions, SelectField, TextField } from '../pages/settings/Shared';
import { bootstrap, LLM_WIKI_TYPE, refreshWorkspaces, showToast } from '../stores/app';
import { currentUser } from '../stores/auth';
import { t } from '../i18n';
import { ConfirmActionDialog } from './Dialog';
import { Icon } from './Icons';

interface AgentsMdForm {
  agentName: string;
  scene: string;
  capabilities: string;
  tools: string;
  outputMode: string;
  description: string;
}

const emptyForm = (name: string): AgentsMdForm => ({
  agentName: name,
  scene: '',
  capabilities: '',
  tools: '',
  outputMode: 'full',
  description: '',
});

/** 逗号 / 顿号 / 换行都算分隔符，避免用户为一个清单纠结格式。 */
const splitList = (value: string): string[] =>
  value
    .split(/[\n,，、]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

/**
 * 项目会话列表顶部的工作区信息与设置面板。
 *
 * 信息 chips 常驻展示授权状态、共享状态与只读提示；「工作区设置」默认收起，
 * 展开后提供授权、生成配置目录、共享开关与 AGENTS.md 初始化。
 * 共享只读工作区对非创建者隐藏全部管理操作，仅可查看信息与 AGENTS.md 状态；
 * 管理员可管理他人共享工作区（共享开关仅能取消、不能代为公开）。
 */
export function WorkspaceInfoPanel(props: { workspaceId: string }) {
  const workspaceId = () => props.workspaceId;
  const isAdmin = () => currentUser()?.isAdmin === true;

  const current = () => bootstrap()?.workspaces.find((item) => item.workspaceId === workspaceId()) ?? null;

  /** 共享给当前用户的只读工作区：非管理员不可做任何管理操作。 */
  const readOnly = () => current()?.isReadOnly === true && !isAdmin();
  const canManage = () => !readOnly();
  const isShared = () => current()?.visibility === 'public';
  /** 仅普通工作区可切换共享；知识库的可见性由知识库页管理。 */
  const isNormal = () => !!current() && current()!.type !== LLM_WIKI_TYPE;
  /** 创建者（非只读视角）可双向切换共享；管理员查看他人共享时仅可取消共享。 */
  const canToggleShare = () => isNormal() && current()!.isReadOnly !== true;
  const canUnshareOthers = () => isNormal() && current()!.isReadOnly === true && isAdmin() && isShared();

  const [expanded, setExpanded] = createSignal(false);
  const [info, setInfo] = createSignal<AgentsMdInfo | null>(null);
  const [form, setForm] = createSignal<AgentsMdForm>(emptyForm(''));
  const [markdown, setMarkdown] = createSignal('');
  const [verification, setVerification] = createSignal('');
  const [overwrite, setOverwrite] = createSignal(false);
  const [busy, setBusy] = createSignal<string | null>(null);
  const [shareOpen, setShareOpen] = createSignal(false);
  const [unshareOpen, setUnshareOpen] = createSignal(false);

  const loadInfo = async (id: string) => {
    try {
      const data = await settingsApi.agentsMdInfo(id);
      setInfo(data);
      if (!form().agentName) setForm(emptyForm(data.workspaceName));
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  // 只在工作区切换时重置表单：授权 / 生成配置目录会刷新工作区列表，不能因此清掉用户已填的内容
  createEffect(
    on(workspaceId, (id) => {
      setExpanded(false);
      setInfo(null);
      setMarkdown('');
      setVerification('');
      setOverwrite(false);
      setForm(emptyForm(current()?.name ?? ''));
      if (id) void loadInfo(id);
    }),
  );

  const run = async (key: string, action: () => Promise<void>) => {
    if (busy()) return;
    setBusy(key);
    try {
      await action();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const authorize = () =>
    run('authorize', async () => {
      const id = workspaceId();
      if (!id) return;
      await settingsApi.authorizeWorkspace(id);
      await refreshWorkspaces();
      showToast(t('workspace.authorizedToast'), 'success');
    });

  const ensureConfig = () =>
    run('config', async () => {
      const id = workspaceId();
      if (!id) return;
      await settingsApi.ensureWorkspaceConfig(id);
      await refreshWorkspaces();
      showToast(t('workspace.configReady'), 'success');
    });

  const applyResult = (result: AgentsMdResult) => {
    setMarkdown(result.markdown);
    setVerification(result.verificationPrompt);
    setOverwrite(true);
    showToast(t('workspace.written'), 'success');
    if (workspaceId()) void loadInfo(workspaceId());
  };

  const generate = () =>
    run('generate', async () => {
      const id = workspaceId();
      if (!id) return;
      const value = form();
      if (!value.agentName.trim() || !value.scene.trim()) {
        showToast(t('workspace.required'), 'error');
        return;
      }
      const result = await settingsApi.agentsMdGenerate({
        workspaceId: id,
        agentName: value.agentName.trim(),
        scene: value.scene.trim(),
        capabilities: splitList(value.capabilities),
        tools: splitList(value.tools),
        outputMode: value.outputMode,
        description: value.description.trim() || null,
        overwrite: overwrite(),
      });
      applyResult(result);
    });

  const save = () =>
    run('save', async () => {
      const id = workspaceId();
      if (!id || !markdown().trim()) return;
      const result = await settingsApi.agentsMdSave({
        workspaceId: id,
        markdown: markdown(),
        overwrite: overwrite(),
      });
      applyResult(result);
    });

  const copyVerification = async () => {
    if (!verification()) return;
    await copyText(verification(), 'workspace.verificationCopied', 'workspace.clipboardDenied');
  };

  const toggleVisibility = (isPublic: boolean) =>
    run('share', async () => {
      const id = workspaceId();
      if (!id) return;
      await settingsApi.setWorkspaceVisibility(id, isPublic);
      setShareOpen(false);
      setUnshareOpen(false);
      await refreshWorkspaces();
      showToast(t(isPublic ? 'workspace.panel.sharedToast' : 'workspace.panel.unsharedToast'), 'success');
    });

  return (
    <div class="ws-info-panel">
      <div class="ws-info-row">
        <span class="ws-info-title">
          <Icon name="folder" size={14} />
          {t('workspace.panel.title')}
        </span>
        <span class="ws-info-chip" classList={{ ok: current()?.isAuthorized === true }}>
          {current()?.isAuthorized ? t('workspace.panel.authorized') : t('workspace.panel.unauthorized')}
        </span>
        <span class="ws-info-chip" classList={{ accent: isShared() }}>
          {isShared() ? t('workspace.panel.shared') : t('workspace.panel.private')}
        </span>
        <Show when={current()?.isReadOnly}>
          <span class="ws-info-chip warn">{t('workspace.panel.readonly')}</span>
        </Show>
        <Show when={current()?.hasGit}>
          <span class="ws-info-chip" title={t('sidebar.gitRepo')}>
            <Icon name="git" size={12} />
          </span>
        </Show>
        <div class="spacer" />
        <button
          class="btn ghost"
          type="button"
          aria-expanded={expanded()}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded() ? t('workspace.panel.collapse') : t('workspace.panel.expand')}
          <Icon name={expanded() ? 'chevron-down' : 'chevron-right'} size={13} />
        </button>
      </div>

      <Show when={expanded()}>
        <div class="ws-info-body">
          <Show
            when={current()}
            fallback={<div class="field-hint">{t('workspace.panel.selectHint')}</div>}
          >
            {(ws) => (
              <>
                <Show when={readOnly()}>
                  <div class="notice" style={{ 'margin-bottom': '12px' }}>
                    <Icon name="shield" size={16} />
                    <span>{t('workspace.panel.readonlyHint')}</span>
                  </div>
                </Show>

                <div class="field-grid">
                  <TextField
                    label={t('workspace.rootPath')}
                    value={info()?.rootPath ?? ws().rootPath}
                    readOnly
                    wide
                    onInput={() => undefined}
                  />
                  <Show when={ws().isAuthorized} fallback={<div class="notice warn"><span>{t('workspace.unauthorized')}</span></div>}>
                    <div class="notice ok">
                      <span>{t('workspace.authorized')}</span>
                    </div>
                  </Show>
                  <TextField
                    label={t('workspace.configDir')}
                    value={ws().configPath ?? t('workspace.notGenerated')}
                    hint={t('workspace.configDirHint')}
                    readOnly
                    onInput={() => undefined}
                  />
                </div>

                <div class="ws-info-actions">
                  <Show when={canManage()}>
                    <button
                      class="btn"
                      disabled={!!busy() || !workspaceId() || !!ws().isAuthorized}
                      onClick={() => void authorize()}
                    >
                      {busy() === 'authorize' ? t('workspace.authorizing') : t('workspace.authorize')}
                    </button>
                    <button
                      class="btn ghost"
                      disabled={!!busy() || !workspaceId()}
                      onClick={() => void ensureConfig()}
                    >
                      {busy() === 'config' ? t('workspace.generating') : t('workspace.generateConfig')}
                    </button>
                  </Show>
                  <Show when={canToggleShare()}>
                    <Show
                      when={isShared()}
                      fallback={
                        <button class="btn ghost" disabled={!!busy()} onClick={() => setShareOpen(true)}>
                          {t('workspace.panel.share')}
                        </button>
                      }
                    >
                      <button class="btn ghost" disabled={!!busy()} onClick={() => setUnshareOpen(true)}>
                        {t('workspace.panel.unshare')}
                      </button>
                    </Show>
                  </Show>
                  <Show when={canUnshareOthers()}>
                    <button class="btn ghost" disabled={!!busy()} onClick={() => setUnshareOpen(true)}>
                      {t('workspace.panel.unshare')}
                    </button>
                  </Show>
                </div>

                <div class="settings-form-head" style={{ 'margin-top': '18px' }}>
                  <span class="field-label">{t('workspace.agentsInit')}</span>
                  <div class="spacer" />
                  <Show when={info()}>
                    {(data) => (
                      <span class="tag" classList={{ current: data().exists }}>
                        {data().exists ? t('workspace.existsChars', { count: data().existingLength }) : t('workspace.notCreated')}
                      </span>
                    )}
                  </Show>
                </div>

                <Show
                  when={!readOnly()}
                  fallback={
                    <>
                      <p class="field-hint">{t('workspace.panel.agentsMdReadonly')}</p>
                      <Show when={info()}>
                        {(data) => <div class="dialog-sub mono">{data().targetPath}</div>}
                      </Show>
                    </>
                  }
                >
                  <div class="field-grid">
                    <TextField
                      label={t('workspace.agentName')}
                      value={form().agentName}
                      placeholder={t('workspace.agentNamePlaceholder')}
                      onInput={(value) => setForm({ ...form(), agentName: value })}
                    />
                    <SelectField
                      label={t('workspace.outputMode')}
                      value={form().outputMode}
                      options={[
                        { value: 'full', label: t('workspace.full') },
                        { value: 'lite', label: t('workspace.lite') },
                      ]}
                      onChange={(value) => setForm({ ...form(), outputMode: value })}
                    />
                    <AreaField
                      label={t('workspace.scene')}
                      hint={t('workspace.sceneHint')}
                      rows={3}
                      wide
                      value={form().scene}
                      onInput={(value) => setForm({ ...form(), scene: value })}
                    />
                    <AreaField
                      label={t('workspace.capabilities')}
                      hint={t('workspace.capabilitiesHint')}
                      rows={3}
                      value={form().capabilities}
                      onInput={(value) => setForm({ ...form(), capabilities: value })}
                    />
                    <AreaField
                      label={t('workspace.tools')}
                      hint={t('workspace.toolsHint')}
                      rows={3}
                      value={form().tools}
                      onInput={(value) => setForm({ ...form(), tools: value })}
                    />
                    <AreaField
                      label={t('workspace.description')}
                      hint={t('workspace.descriptionHint')}
                      rows={3}
                      wide
                      value={form().description}
                      onInput={(value) => setForm({ ...form(), description: value })}
                    />
                  </div>

                  <Show when={info()?.exists}>
                    <div style={{ 'margin-top': '10px' }}>
                      <CheckField
                        label={t('workspace.overwrite')}
                        checked={overwrite()}
                        hint={t('workspace.overwriteHint')}
                        onChange={setOverwrite}
                      />
                    </div>
                  </Show>

                  <Show when={info()}>
                    {(data) => <div class="dialog-sub mono" style={{ 'margin-top': '10px' }}>{data().targetPath}</div>}
                  </Show>

                  <FormActions>
                    <button class="btn primary" disabled={!!busy() || !workspaceId()} onClick={() => void generate()}>
                      {busy() === 'generate' ? t('workspace.generating') : t('workspace.generateAndWrite')}
                    </button>
                    <button class="btn" disabled={!!busy() || !markdown().trim()} onClick={() => void save()}>
                      {busy() === 'save' ? t('common.saving') : t('workspace.saveEdits')}
                    </button>
                    <Show when={verification()}>
                      <button class="btn ghost" onClick={() => void copyVerification()}>
                        {t('workspace.copyVerification')}
                      </button>
                    </Show>
                  </FormActions>

                  <Show when={markdown()}>
                    <AreaField
                      label={t('workspace.result')}
                      rows={18}
                      wide
                      mono
                      value={markdown()}
                      onInput={setMarkdown}
                    />
                  </Show>
                </Show>
              </>
            )}
          </Show>
        </div>
      </Show>

      <Show when={shareOpen()}>
        <ConfirmActionDialog
          title={t('workspace.panel.share')}
          message={t('workspace.panel.shareConfirm')}
          confirmText={t('workspace.panel.share')}
          onConfirm={() => void toggleVisibility(true)}
          onClose={() => setShareOpen(false)}
        />
      </Show>

      <Show when={unshareOpen()}>
        <ConfirmActionDialog
          title={t('workspace.panel.unshare')}
          message={t('workspace.panel.unshareConfirm')}
          confirmText={t('workspace.panel.unshare')}
          onConfirm={() => void toggleVisibility(false)}
          onClose={() => setUnshareOpen(false)}
        />
      </Show>
    </div>
  );
}

import { createSignal, For, onMount, Show } from 'solid-js';

import { Icon } from './Icons';
import { t } from '../i18n';
import { browseWorkspace, type WorkspaceBrowse } from '../lib/workspaceGit';

/** 拼接根目录与相对子目录：分隔符跟随根目录（Windows 反斜杠 / Unix 斜杠）。 */
export function joinWorkspacePath(root: string, sub: string): string {
  const rawRoot = root.trim();
  const base = rawRoot.replace(/[\\/]+$/, '');
  const rest = sub.trim().replace(/^[\\/]+/, '');
  if (!base) return rest;
  if (!rest) return rawRoot;
  const separator = base.includes('\\') ? '\\' : '/';
  return `${base}${separator}${rest.replace(/[\\/]+/g, separator)}`;
}

/**
 * 位置选择器：白名单根目录下拉 + 相对子目录输入 + 内嵌目录浏览面板。
 *
 * `roots/root/subPath` 受控于父组件；浏览状态与 `/workspace/browse` 请求在组件内自管。
 * `allowEmpty` 为 false 时子目录必填：根级「选择此目录」置灰，避免把共享根目录本身登记为工作区。
 */
export function WorkspaceDirPicker(props: {
  roots: string[];
  root: string;
  subPath: string;
  disabled?: boolean;
  /** 是否允许子目录留空（即允许直接选中根目录本身）；默认 false */
  allowEmpty?: boolean;
  /** 挂载后立即展开根级目录列表 */
  openOnMount?: boolean;
  rootLabel?: string;
  subPathLabel?: string;
  subPathHint: string;
  subPathPlaceholder?: string;
  emptyRootsText?: string;
  onRootChange: (root: string) => void;
  onSubPathChange: (subPath: string) => void;
  onEnter?: () => void;
}) {
  const [browse, setBrowse] = createSignal<WorkspaceBrowse | null>(null);
  const [browseOpen, setBrowseOpen] = createSignal(false);
  const [browseBusy, setBrowseBusy] = createSignal(false);
  const [browseError, setBrowseError] = createSignal<string | null>(null);

  const targetPath = () => joinWorkspacePath(props.root, props.subPath);
  const rootPickBlocked = () => browse() !== null && browse()!.path === '' && props.allowEmpty !== true;

  const openBrowse = async (path: string) => {
    const currentRoot = props.root;
    if (!currentRoot) return;
    setBrowseOpen(true);
    setBrowseBusy(true);
    setBrowseError(null);
    try {
      setBrowse(await browseWorkspace(currentRoot, path));
    } catch (err) {
      setBrowseError((err as Error).message);
      setBrowse(null);
    } finally {
      setBrowseBusy(false);
    }
  };

  onMount(() => {
    if (props.openOnMount && props.root) void openBrowse('');
  });

  const changeRoot = (value: string) => {
    props.onRootChange(value);
    props.onSubPathChange('');
    setBrowse(null);
    setBrowseError(null);
    if (value && browseOpen()) {
      void openBrowse('');
    } else {
      setBrowseOpen(false);
    }
  };

  const pickDirectory = (path: string) => {
    if (!path && props.allowEmpty !== true) return;
    props.onSubPathChange(path);
    setBrowseOpen(false);
    setBrowseError(null);
  };

  const toggleBrowse = () => {
    if (browseOpen()) {
      setBrowseOpen(false);
      return;
    }
    void openBrowse('');
  };

  return (
    <>
      <div class="field">
        <div class="section-label">{props.rootLabel ?? t('common.rootPath')}</div>
        <select
          class="text-input"
          value={props.root}
          disabled={props.disabled || props.roots.length === 0}
          onChange={(event) => changeRoot(event.currentTarget.value)}
        >
          <Show when={props.roots.length === 0}>
            <option value="">{props.emptyRootsText ?? t('wizard.noRoots')}</option>
          </Show>
          <For each={props.roots}>{(item) => <option value={item}>{item}</option>}</For>
        </select>
        <div class="field-hint">{t('wizard.rootReadOnly')}</div>
      </div>

      <div class="field">
        <div class="section-label">{props.subPathLabel ?? t('wizard.subPath')}</div>
        <div class="inline-actions">
          <input
            class="text-input mono"
            placeholder={props.subPathPlaceholder ?? 'team/project'}
            value={props.subPath}
            disabled={props.disabled}
            onInput={(event) => props.onSubPathChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.isComposing || event.keyCode === 229) return;
              if (event.key === 'Enter') props.onEnter?.();
            }}
          />
          <button
            type="button"
            class="btn ghost"
            disabled={props.disabled || !props.root || browseBusy()}
            onClick={toggleBrowse}
          >
            <Icon name="folder" size={14} />
            {t('wizard.browse')}
          </button>
        </div>
        <div class="field-hint">
          {props.subPathHint}
          <Show when={props.root}>
            <span class="mono"> → {targetPath()}</span>
          </Show>
        </div>
      </div>

      <Show when={browseError()}>
        <div class="auth-error">
          <Icon name="alert" size={15} />
          <span>{browseError()}</span>
        </div>
      </Show>

      <Show when={browseOpen()}>
        <div class="browse-box">
          <div class="browse-head">
            <span class="mono">
              {browse() ? joinWorkspacePath(browse()!.root, browse()!.path) : props.root}
            </span>
            <div class="spacer" />
            <button class="btn ghost sm" type="button" onClick={() => setBrowseOpen(false)}>
              {t('common.close')}
            </button>
          </div>
          <Show when={browseBusy()}>
            <div class="browse-empty">{t('common.loading')}</div>
          </Show>
          <Show when={!browseBusy() && browse()}>
            <div class="browse-list">
              <Show when={browse()!.parent != null}>
                <button
                  type="button"
                  class="browse-item"
                  onClick={() => void openBrowse(browse()!.parent ?? '')}
                >
                  <Icon name="arrow-up" size={14} />
                  <span>{t('wizard.up')}</span>
                </button>
              </Show>
              <For each={browse()!.entries}>
                {(entry) => (
                  <div class="browse-item">
                    <button
                      type="button"
                      class="browse-name"
                      onClick={() => void openBrowse(entry.path)}
                    >
                      <Icon name={entry.hasGit ? 'git' : 'folder'} size={14} />
                      <span>{entry.name}</span>
                    </button>
                    <button
                      type="button"
                      class="btn ghost sm"
                      onClick={() => pickDirectory(entry.path)}
                    >
                      {t('wizard.selectThisDir')}
                    </button>
                  </div>
                )}
              </For>
              <Show when={browse()!.entries.length === 0}>
                <div class="browse-empty">{t('wizard.browseEmpty')}</div>
              </Show>
            </div>
            <div class="browse-foot">
              <Show when={rootPickBlocked()}>
                <span class="browse-foot-tip">{t('wizard.subPathRequired')}</span>
              </Show>
              <button
                type="button"
                class="btn ghost sm"
                disabled={rootPickBlocked()}
                onClick={() => pickDirectory(browse()?.path ?? '')}
              >
                {t('wizard.selectThisDir')}
              </button>
            </div>
          </Show>
        </div>
      </Show>
    </>
  );
}

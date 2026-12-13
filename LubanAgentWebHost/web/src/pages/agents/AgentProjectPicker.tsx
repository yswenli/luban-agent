import { createSignal, For, onMount, Show } from 'solid-js';

import { Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import type { Workspace } from '../../lib/types';
import { LLM_WIKI_TYPE } from '../../stores/app';
import { t } from '../../i18n';

/**
 * 「开始对话」缺项目时的极简选择器。
 *
 * 只列调用者自己的普通项目（知识库不能开 Agent 会话，直接过滤）；
 * 不复用新建项目向导：这里只做一次单选，带上新建流程反而把用户带离当前页。
 */
export function AgentProjectPicker(props: {
  workspaces: Workspace[];
  busy?: boolean;
  onClose: () => void;
  onPick: (workspaceId: string) => void;
}) {
  const projects = () => props.workspaces.filter((item) => item.type !== LLM_WIKI_TYPE);
  const [selected, setSelected] = createSignal(projects()[0]?.workspaceId ?? '');
  let listEl: HTMLDivElement | undefined;

  // 弹窗一开就把焦点放到第一个选项：键盘用户可直接方向键切换、回车确认
  onMount(() => {
    listEl?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
  });

  return (
    <Modal
      title={t('agents.picker.title')}
      subtitle={t('agents.picker.subtitle')}
      busy={props.busy}
      onClose={props.onClose}
      footer={
        <>
          <button class="btn ghost" disabled={props.busy} onClick={props.onClose}>
            {t('common.cancel')}
          </button>
          <button
            class="btn primary"
            disabled={props.busy || !selected()}
            onClick={() => props.onPick(selected())}
          >
            {props.busy ? t('agents.starting') : t('agents.startChat')}
          </button>
        </>
      }
    >
      <Show
        when={projects().length > 0}
        fallback={
          <div class="notice warn">
            <span class="notice-icon">
              <Icon name="alert" size={15} />
            </span>
            <span>{t('agents.picker.empty')}</span>
          </div>
        }
      >
        <div class="agents-picker-list" role="radiogroup" aria-label={t('agents.picker.title')} ref={listEl}>
          <For each={projects()}>
            {(project) => (
              <label class="agents-picker-item" classList={{ selected: selected() === project.workspaceId }}>
                <input
                  type="radio"
                  name="agents-project-picker"
                  checked={selected() === project.workspaceId}
                  disabled={props.busy}
                  onChange={() => setSelected(project.workspaceId)}
                />
                <span class="agents-picker-text">
                  <span class="agents-picker-name">{project.name || project.rootPath}</span>
                  <span class="agents-picker-path mono">{project.rootPath}</span>
                </span>
              </label>
            )}
          </For>
        </div>
      </Show>
    </Modal>
  );
}
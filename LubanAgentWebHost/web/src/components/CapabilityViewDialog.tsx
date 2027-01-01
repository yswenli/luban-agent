import { Show } from 'solid-js';
import { Modal } from './Dialog';
import { Icon } from './Icons';
import { t, type MessageKey } from '../i18n';
import type { CapabilityItem, CapabilityKind } from '../lib/types';
import { VisibilityBadge } from '../pages/settings/VisibilityBadge';

const TITLE_KEY: Record<CapabilityKind, MessageKey> = {
  rule: 'capability.rule.view',
  skill: 'capability.skill.view',
  mcp: 'capability.mcp.view',
};

function textOrDash(value: unknown): string {
  const text = String(value ?? '').trim();
  return text ? text : '—';
}

function preText(value: unknown): string {
  return String(value ?? '');
}

/**
 * 能力资产只读查看弹窗。
 *
 * 数据直接取列表接口已返回的 `CapabilityItem`（内置条目正文也在 `extra` 里），不发详情请求。
 * 字段顺序与编辑表单保持人工同步；`args/headers/environment` 在 extra 里以 JSON 字符串存放。
 */
export function CapabilityViewDialog(props: { kind: CapabilityKind; item: CapabilityItem; onClose: () => void }) {
  const item = () => props.item;
  const extra = () => item().extra;

  return (
    <Modal
      title={t(TITLE_KEY[props.kind])}
      subtitle={item().name}
      onClose={props.onClose}
      footer={
        <button class="btn ghost" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <div class="cap-form">
        <Show when={props.kind === 'rule'}>
          <div class="form-row">
            <label class="form-label">{t('capability.col.name')}</label>
            <div class="view-value">{item().name}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.rule.col.trigger')}</label>
            <div class="view-value">{textOrDash(extra().actionTypePattern)}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.rule.col.target')}</label>
            <div class="view-value">{textOrDash(extra().targetPattern)}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.rule.col.action')}</label>
            <div class="view-value">{textOrDash(extra().action)}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.rule.col.priority')}</label>
            <div class="view-value">{String(extra().priority ?? 0)}</div>
          </div>
          <Show when={preText(extra().content).trim()}>
            <div class="form-row">
              <label class="form-label">{t('capability.skill.col.content')}</label>
              <pre class="view-pre">{preText(extra().content)}</pre>
            </div>
          </Show>
        </Show>

        <Show when={props.kind === 'skill'}>
          <div class="form-row">
            <label class="form-label">{t('capability.col.name')}</label>
            <div class="view-value">{item().name}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.category')}</label>
            <div class="view-value">{textOrDash(extra().category)}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.triggerKeywords')}</label>
            <div class="view-value">{textOrDash(extra().triggerKeywords)}</div>
          </div>
          <Show when={preText(extra().promptTemplate).trim()}>
            <div class="form-row">
              <label class="form-label">{t('capability.skill.col.prompt')}</label>
              <pre class="view-pre">{preText(extra().promptTemplate)}</pre>
            </div>
          </Show>
          <Show when={preText(extra().content).trim()}>
            <div class="form-row">
              <label class="form-label">{t('capability.skill.col.content')}</label>
              <pre class="view-pre">{preText(extra().content)}</pre>
            </div>
          </Show>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.files')}</label>
            <div class="view-value">{Number(extra().fileCount ?? 0)}</div>
          </div>
        </Show>

        <Show when={props.kind === 'mcp'}>
          <div class="form-row">
            <label class="form-label">{t('capability.col.name')}</label>
            <div class="view-value">{item().name}</div>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.mcp.col.transport')}</label>
            <div class="view-value">{textOrDash(extra().transport)}</div>
          </div>
          <div class="form-row">
            <label class="form-label">
              {extra().transport === 'stdio' ? t('capability.mcp.col.command') : t('capability.mcp.col.url')}
            </label>
            <div class="view-value">
              {textOrDash(extra().transport === 'stdio' ? extra().command : extra().url)}
            </div>
          </div>
          <Show when={preText(extra().args).trim()}>
            <div class="form-row">
              <label class="form-label">{t('capability.mcp.col.args')}</label>
              <pre class="view-pre">{preText(extra().args)}</pre>
            </div>
          </Show>
          <div class="form-row">
            <label class="form-label">{t('capability.mcp.col.headers')}</label>
            <pre class="view-pre">{preText(extra().headers) || '—'}</pre>
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.mcp.col.environment')}</label>
            <pre class="view-pre">{preText(extra().environment) || '—'}</pre>
          </div>
        </Show>

        <div class="form-row">
          <label class="form-label">{t('common.description')}</label>
          <div class="view-value">{textOrDash(item().description)}</div>
        </div>
        <div class="form-row">
          <label class="form-label">{t('capability.col.visibility')}</label>
          <div class="view-value">
            <VisibilityBadge value={item().visibility} />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">{t('capability.col.owner')}</label>
          <div class="view-value">{textOrDash(item().ownerUserName ?? item().ownerUserId)}</div>
        </div>
        <div class="form-row">
          <label class="form-label">{t('capability.col.enabled')}</label>
          <div class="view-value">
            <Show when={item().enabled} fallback={<span class="muted">{t('common.off')}</span>}>
              <Icon name="check" size={14} />
            </Show>
          </div>
        </div>
      </div>
    </Modal>
  );
}

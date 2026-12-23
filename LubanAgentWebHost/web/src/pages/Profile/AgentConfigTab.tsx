import type { JSX } from 'solid-js';

import { t } from '../../i18n';

/**
 * 智能体配置页（仅管理员）：配置 LuBanAgent 段的运行参数。
 *
 * 目前只是占位：页签接线、副标题与字段说明图标（FieldHelp）先落地，
 * 完整的分组表单与 JSON 兜底视图在后续任务里替换掉这里的内容。
 * 文案一律走词表，不写死中文。
 */
export function AgentConfigTab(): JSX.Element {
  return (
    <div class="settings-form agent-config-page">
      <div class="section-head">
        <div class="section-title">{t('settings.tab.agentConfig')}</div>
      </div>
      <div class="field-hint">{t('profile.subtitle.agentConfig')}</div>
    </div>
  );
}

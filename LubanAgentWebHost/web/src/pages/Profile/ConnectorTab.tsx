import { Icon } from '../../components/Icons';
import { t } from '../../i18n';

/**
 * 连接器页。
 *
 * 连接器目前没有独立的 Web 管理接口：配置写在 `.luban-agent/connectors/`，
 * 由 framework 的连接器注册表加载，Web 侧只通过「Agent 可关联连接器」目录暴露选择项。
 * 这里不伪造一份数据列表，只说明现状与入口位置。
 */
export function ConnectorTab() {
  return (
    <div class="settings-section">
      <div class="notice">
        <Icon name="alert" size={16} />
        <span>{t('connector.readonlyHint')}</span>
      </div>

      <div class="section-head" style={{ 'margin-top': '16px' }}>
        <div>
          <div class="section-title">{t('connector.where.title')}</div>
          <div class="section-sub">{t('connector.where.sub')}</div>
        </div>
      </div>

      <dl class="kv">
        <dt>{t('connector.where.dir')}</dt>
        <dd>
          <code>.luban-agent/connectors/</code>
        </dd>
        <dt>{t('connector.where.entry')}</dt>
        <dd>{t('connector.where.entryValue')}</dd>
        <dt>{t('connector.where.credential')}</dt>
        <dd>{t('connector.where.credentialValue')}</dd>
      </dl>
    </div>
  );
}
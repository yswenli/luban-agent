import { t } from '../../i18n';
import type { CapabilityVisibilityValue } from '../../lib/types';

/**
 * 可见性徽章。
 *
 * 三类能力共用同一个徽章组件：归属与可见性是它们唯一完全一致的字段，
 * 表格主体仍各写各的，不共享列集合。
 */
export function VisibilityBadge(props: { value: CapabilityVisibilityValue }) {
  const label = () => {
    switch (props.value) {
      case 'public':
        return t('capability.visibility.public');
      case 'system':
        return t('capability.visibility.system');
      default:
        return t('capability.visibility.private');
    }
  };

  return <span class="badge" classList={{ 'badge-public': props.value !== 'private' }}>{label()}</span>;
}
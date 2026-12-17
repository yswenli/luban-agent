import { Show } from 'solid-js';

import { t } from '../../i18n';
import type { CapabilityItem } from '../../lib/types';

/**
 * 能力条目归属徽标。
 *
 * 内置条目（visibility === 'system'）显示「内置」；
 * 其余显示「用户」+ 归属显示名（缺省回落到归属用户标识）。
 */
export function OwnerBadge(props: {
  item: Pick<CapabilityItem, 'visibility' | 'ownerUserId' | 'ownerUserName'>;
}) {
  const name = () => props.item.ownerUserName || props.item.ownerUserId;

  return (
    <Show
      when={props.item.visibility === 'system'}
      fallback={
        <span class="tag-owner-user" title={name()}>
          {t('capability.owner.user')} · {name()}
        </span>
      }
    >
      <span class="tag-owner-builtin">{t('capability.owner.builtin')}</span>
    </Show>
  );
}

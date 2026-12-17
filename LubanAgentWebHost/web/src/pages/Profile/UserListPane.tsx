import { createMemo, createSignal, For, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { localeTag, t } from '../../i18n';
import { parseServerUtc } from '../../lib/format';
import type { AuthUser } from '../../stores/auth';

/** 每次展示的用户条数：默认 10 条，点「加载更多」再追加 10 条。 */
const PAGE_SIZE = 10;

/** 显示名优先，缺省回落登录名。 */
function userLabel(user: AuthUser): string {
  return user.displayName?.trim() || user.userName;
}

/** 最近登录只取月-日：列表行空间有限，完整时间在账号信息页展示。 */
function lastLoginText(user: AuthUser): string {
  const date = parseServerUtc(user.lastLoginAt);
  if (!date) return t('profile.account.neverLoggedIn');
  const text = date.toLocaleDateString(localeTag(), { month: '2-digit', day: '2-digit' });
  return t('profile.users.recentLogin', { date: text });
}

/** 高亮名称中命中的第一处片段（忽略大小写）。 */
function HighlightName(props: { text: string; query: string }) {
  const match = createMemo(() => {
    const keyword = props.query.trim();
    if (!keyword) return null;
    const index = props.text.toLowerCase().indexOf(keyword.toLowerCase());
    if (index < 0) return null;
    return {
      before: props.text.slice(0, index),
      hit: props.text.slice(index, index + keyword.length),
      after: props.text.slice(index + keyword.length),
    };
  });

  return (
    <Show when={match()} fallback={<>{props.text}</>}>
      {(parts) => (
        <>
          {parts().before}
          <mark class="profile-user-mark">{parts().hit}</mark>
          {parts().after}
        </>
      )}
    </Show>
  );
}

/**
 * 个人中心第二栏：管理员选人用的用户列表。
 *
 * 本人置顶，其余按最近登录倒序；搜索按显示名 / 登录名 / 用户 ID 即时过滤，
 * 默认只显示 10 条，底部「加载更多」每次追加 10 条。选中态由外部传回，
 * 切换选中只刷新第三栏，本栏的搜索词与滚动位置保持不变。
 */
export function UserListPane(props: {
  users: AuthUser[];
  loading: boolean;
  error: string | null;
  activeUserId: string | null;
  selfUserId: string | null;
  onSelect: (userId: string) => void;
  onRetry: () => void;
}) {
  const [query, setQuery] = createSignal('');
  const [visible, setVisible] = createSignal(PAGE_SIZE);

  const sorted = createMemo(() => {
    const selfId = props.selfUserId;
    const loginAt = (user: AuthUser) => parseServerUtc(user.lastLoginAt)?.getTime() ?? 0;
    return [...props.users].sort((left, right) => {
      if (left.userId === selfId) return -1;
      if (right.userId === selfId) return 1;
      const diff = loginAt(right) - loginAt(left);
      return diff !== 0 ? diff : left.userName.localeCompare(right.userName);
    });
  });

  const filtered = createMemo(() => {
    const keyword = query().trim().toLowerCase();
    if (!keyword) return sorted();
    return sorted().filter(
      (user) =>
        userLabel(user).toLowerCase().includes(keyword) ||
        user.userName.toLowerCase().includes(keyword) ||
        user.userId.toLowerCase().includes(keyword),
    );
  });

  const total = () => props.users.length;
  const matched = () => filtered().length;
  const shown = () => Math.min(visible(), matched());
  const visibleUsers = () => filtered().slice(0, visible());
  const searching = () => query().trim().length > 0;
  const initializing = () => props.loading && total() === 0;

  const onSearch = (value: string): void => {
    setQuery(value);
    setVisible(PAGE_SIZE);
  };

  return (
    <div class="profile-users-pane">
      <div class="profile-users-head">
        <div class="profile-users-title">
          <span>{t('profile.users.title')}</span>
          <span class="profile-users-total">{t('profile.users.count', { count: total() })}</span>
        </div>
        <div class="profile-users-search">
          <Icon name="search" size={14} />
          <input
            type="search"
            value={query()}
            placeholder={t('profile.users.searchPlaceholder')}
            aria-label={t('profile.users.searchPlaceholder')}
            autocomplete="off"
            spellcheck={false}
            onInput={(event) => onSearch(event.currentTarget.value)}
          />
        </div>
      </div>

      <Show
        when={!props.error}
        fallback={
          <div class="profile-users-state error">
            <span>{props.error || t('profile.users.loadError')}</span>
            <button class="btn" onClick={() => props.onRetry()}>
              {t('common.retry')}
            </button>
          </div>
        }
      >
        <Show when={initializing()}>
          <div class="profile-users-state">{t('common.loading')}</div>
        </Show>

        <Show when={!initializing() && matched() === 0}>
          <div class="profile-users-state">{t('profile.users.emptyMatch', { query: query().trim() })}</div>
        </Show>

        <Show when={matched() > 0}>
          <div class="profile-users-body">
            <For each={visibleUsers()}>
              {(user) => (
                <button
                  type="button"
                  class="profile-user-row"
                  classList={{ active: user.userId === props.activeUserId }}
                  aria-pressed={user.userId === props.activeUserId}
                  onClick={() => props.onSelect(user.userId)}
                >
                  <span class="profile-user-avatar">{userLabel(user).slice(0, 1).toUpperCase()}</span>
                  <span class="profile-user-main">
                    <span class="profile-user-name">
                      <span class="profile-user-name-text">
                        <HighlightName text={userLabel(user)} query={query()} />
                      </span>
                      <Show when={user.isAdmin}>
                        <span class="badge badge-admin">{t('account.roleAdmin')}</span>
                      </Show>
                      <Show when={user.userId === props.selfUserId}>
                        <span class="badge profile-user-me">{t('profile.users.meTag')}</span>
                      </Show>
                    </span>
                    <span class="profile-user-sub">
                      {user.userName} · {lastLoginText(user)}
                    </span>
                  </span>
                </button>
              )}
            </For>
          </div>
        </Show>

        <Show when={!initializing()}>
          <div class="profile-users-foot">
            <span class="profile-users-count">
              {searching()
                ? matched() === 0
                  ? t('profile.users.noMatchCount', { total: total() })
                  : t('profile.users.matchCount', { count: matched(), shown: shown() })
                : t('profile.users.shownCount', { shown: shown(), total: total() })}
            </span>
            <Show when={shown() < matched()}>
              <button class="profile-users-more" onClick={() => setVisible((value) => value + PAGE_SIZE)}>
                {t('profile.users.loadMore', { count: matched() - shown() })}
              </button>
            </Show>
          </div>
        </Show>
      </Show>
    </div>
  );
}

import { createSignal, Show } from 'solid-js';

import logoUrl from '../asserts/luban-logo.png';
import { locale, t } from '../i18n';

import { Icon } from './Icons';
import { LocaleMenu } from './LocaleMenu';
import { authStatus, login, register } from '../stores/auth';

/** 邀请链接携带的邀请码（`?invite=XXX`）；缺失或解析失败返回空串。 */
function readInviteParam(): string {
  try {
    return (new URLSearchParams(window.location.search).get('invite') ?? '').trim().toUpperCase();
  } catch {
    return '';
  }
}

/**
 * 登录 / 注册整页。
 *
 * 浏览器凭据是 HttpOnly Cookie，前端无法自检，只能先问 `/auth/status`；
 * 登录成功由宿主写 Cookie，随后整页重载重新走一遍状态查询与 bootstrap。
 */
export function LoginPage(props: { notice?: string | null }) {
  const linkedInvite = readInviteParam();
  const allowRegistration = () => authStatus()?.allowRegistration ?? false;

  // 邀请链接带码且服务端允许注册：直接落到注册页并回填邀请码
  const [mode, setMode] = createSignal<'login' | 'register'>(
    linkedInvite && allowRegistration() ? 'register' : 'login',
  );
  const [userName, setUserName] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [displayName, setDisplayName] = createSignal('');
  const [petName, setPetName] = createSignal('');
  const [inviteCode, setInviteCode] = createSignal(linkedInvite);
  // 勾选后签发长期令牌并写持久 Cookie：关闭页面/浏览器后仍可在会话窗口内免登录
  const [rememberMe, setRememberMe] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);

  const initialized = () => authStatus()?.initialized ?? true;

  const switchMode = (next: 'login' | 'register') => {
    if (busy() || mode() === next) return;
    setMode(next);
    setError(null);
  };

  const submit = async (event: Event) => {
    event.preventDefault();
    if (busy()) return;

    const name = userName().trim();
    if (!name || !password()) {
      setError(t('login.errorMissing'));
      return;
    }

    if (mode() === 'register') {
      if (password().length < 8) {
        setError(t('login.errorPasswordShort'));
        return;
      }

      // 桌宠名称可选；填了就要符合服务端的 2–10 字符规则，重名由服务端报错
      const pet = petName().trim();
      if (pet && (pet.length < 2 || pet.length > 10)) {
        setError(t('settings.deskPet.petNameInvalid'));
        return;
      }

      if (!inviteCode().trim()) {
        setError(t('login.errorInviteRequired'));
        return;
      }
    }

    setBusy(true);
    setError(null);
    const message =
      mode() === 'login'
        ? await login(name, password(), rememberMe())
        : await register({
            userName: name,
            password: password(),
            displayName: displayName().trim() || undefined,
            petName: petName().trim() || undefined,
            inviteCode: inviteCode().trim(),
            // 匿名阶段可能已经选过语言，注册时一并落库，免得登录后再选一次
            language: locale(),
            rememberMe: rememberMe(),
          });
    setBusy(false);

    if (message) {
      setError(message);
      return;
    }

    // 令牌已写进 HttpOnly Cookie，整页重载重新读状态与数据
    window.location.reload();
  };

  return (
    <div class="boot">
      <form class="auth-card" onSubmit={(event) => void submit(event)}>
        <div class="auth-locale">
          <LocaleMenu variant="text" />
        </div>

        <div class="auth-head">
          <img class="auth-logo" src={logoUrl} alt="" />
          <div>
            <h1>LuBan Agent</h1>
            <p>{mode() === 'login' ? t('login.subtitle') : t('login.registerSubtitle')}</p>
          </div>
        </div>

        <Show when={props.notice}>
          <div class="auth-note">
            <Icon name="alert" size={15} />
            <span>{props.notice}</span>
          </div>
        </Show>

        <Show when={!initialized()}>
          <div class="auth-note">
            <Icon name="info" size={15} />
            <span>{t('login.uninitialized')}</span>
          </div>
        </Show>

        <Show when={allowRegistration()}>
          <div class="auth-tabs" role="tablist">
            <button
              type="button"
              class="auth-tab"
              classList={{ active: mode() === 'login' }}
              onClick={() => switchMode('login')}
            >
              {t('login.tabLogin')}
            </button>
            <button
              type="button"
              class="auth-tab"
              classList={{ active: mode() === 'register' }}
              onClick={() => switchMode('register')}
            >
              {t('login.tabRegister')}
            </button>
          </div>
        </Show>

        <div class="form-stack">
          <div class="field">
            <div class="section-label">{t('login.userName')}</div>
            <input
              class="text-input"
              autocomplete="username"
              placeholder={t('login.userNamePlaceholder')}
              value={userName()}
              onInput={(event) => setUserName(event.currentTarget.value)}
            />
          </div>

          <div class="field">
            <div class="section-label">{t('login.password')}</div>
            <input
              class="text-input"
              type="password"
              autocomplete={mode() === 'login' ? 'current-password' : 'new-password'}
              placeholder={
                mode() === 'login'
                  ? t('login.passwordPlaceholder')
                  : t('login.passwordNewPlaceholder')
              }
              value={password()}
              onInput={(event) => setPassword(event.currentTarget.value)}
            />
          </div>

          <Show when={mode() === 'register'}>
            <div class="field">
              <div class="section-label">{t('login.displayName')}</div>
              <input
                class="text-input"
                placeholder={t('login.displayNamePlaceholder')}
                autocomplete="off"
                value={displayName()}
                onInput={(event) => setDisplayName(event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <div class="section-label">{t('login.petName')}</div>
              <input
                class="text-input"
                maxLength={10}
                placeholder={t('login.petNamePlaceholder')}
                autocomplete="off"
                value={petName()}
                onInput={(event) => setPetName(event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <div class="section-label">{t('login.inviteCode')}</div>
              <input
                class="text-input mono"
                placeholder={t('login.inviteCodePlaceholder')}
                value={inviteCode()}
                readonly={linkedInvite !== ''}
                onInput={(event) => setInviteCode(event.currentTarget.value.toUpperCase())}
              />
            </div>
          </Show>
        </div>

        <Show when={error()}>
          <div class="auth-error">
            <Icon name="alert" size={15} />
            <span>{error()}</span>
          </div>
        </Show>

        <label class="auth-remember">
          <input
            type="checkbox"
            checked={rememberMe()}
            onChange={(event) => setRememberMe(event.currentTarget.checked)}
          />
          <span>{t('login.rememberMe')}</span>
        </label>

        <button class="btn primary auth-submit" type="submit" disabled={busy()}>
          {busy() ? t('login.submitting') : mode() === 'login' ? t('login.submit') : t('login.submitRegister')}
        </button>
      </form>
    </div>
  );
}
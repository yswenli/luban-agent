import { createSignal, onMount, Show } from 'solid-js';

import { get } from '../lib/api';
import { bootstrap } from '../stores/app';
import { Modal } from './Dialog';
import { Icon } from './Icons';
import { Markdown } from './Markdown';
import { t } from '../i18n';

const REPO_URL = 'https://github.com/yswenli/luban-agent';
const AUTHOR_URL = 'https://github.com/yswenli';
const AUTHOR_EMAIL = 'yswenli@outlook.com';

/**
 * README 里的链接在弹窗内点击会改掉 hash 路由（SPA 的地址全在 hash 里），
 * 所以统一拦截：外部链接新窗口打开，仓库内相对路径转到 GitHub，页内锚点不跳。
 */
function onReadmeClick(event: MouseEvent) {
  const anchor = (event.target as HTMLElement | null)?.closest('a');
  if (!anchor) return;

  event.preventDefault();
  const href = anchor.getAttribute('href') ?? '';
  if (/^(https?:|mailto:)/i.test(href)) {
    window.open(href, '_blank', 'noopener,noreferrer');
  } else if (!href.startsWith('#') && href) {
    window.open(`${REPO_URL}/blob/main/${href.replace(/^\.\//, '')}`, '_blank', 'noopener,noreferrer');
  }
}

/**
 * 帮助弹窗：直接渲染仓库 README。
 *
 * 正文由宿主从程序集旁的 `README.md` 读回（`/system/readme`），前端不维护第二份帮助文档；
 * 读取失败只提示原因，不影响其它操作。
 */
export function HelpDialog(props: { onClose: () => void }) {
  const [markdown, setMarkdown] = createSignal<string | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  onMount(() => {
    void get<{ markdown: string }>('/system/readme')
      .then((data) => setMarkdown(data.markdown))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t('info.readmeFailed')));
  });

  return (
    <Modal
      title={t('app.help')}
      subtitle={t('info.readmeTitle')}
      wide
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <Show when={error()}>
        <div class="notice error">
          <Icon name="alert" size={16} />
          <span>{error()}</span>
        </div>
      </Show>
      <Show
        when={markdown()}
        fallback={
          <Show when={!error()}>
            <div class="loading-line">{t('info.readmeLoading')}</div>
          </Show>
        }
      >
        {(text) => (
          <div class="md-readme" onClick={onReadmeClick}>
            <Markdown text={text()} />
          </div>
        )}
      </Show>
    </Modal>
  );
}

/** 最新版本检查的响应（宿主 `/system/updateCheck`）。 */
type UpdateInfo = { current: string; latest: string | null; url: string; hasUpdate: boolean };

/** 关于弹窗：运行信息、仓库、作者与版本（数据来自首屏引导，连不上宿主时不显示）。 */
export function AboutDialog(props: { onClose: () => void }) {
  const version = () => bootstrap()?.version?.split('+')[0];
  const runtime = () => bootstrap()?.runtime;
  const [update, setUpdate] = createSignal<UpdateInfo | null>(null);

  /*
   * 只在打开弹窗时查一次；宿主侧有缓存与超时，查不到就静默——离网或 GitHub 不可达
   * 不应该在「关于」里出现红字，版本信息本身仍然可用。
   */
  onMount(() => {
    void get<UpdateInfo>('/system/updateCheck')
      .then((data) => setUpdate(data))
      .catch(() => undefined);
  });

  return (
    <Modal
      title={t('app.about')}
      subtitle="LuBan Agent"
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('info.ok')}
        </button>
      }
    >
      <figure class="about-qr">
        <img src="/system/entryQr" alt={t('info.qrTitle')} width="180" height="180" />
        <figcaption>{t('info.qrHint')}</figcaption>
      </figure>
      <p class="about-intro">{t('info.description')}</p>
      <Show when={update()?.hasUpdate && update()?.latest}>
        <div class="notice ok about-update">
          <span class="notice-icon">
            <Icon name="download" size={15} />
          </span>
          <span>{t('info.updateAvailable', { version: `v${update()!.latest}` })}</span>
          <a href={update()!.url} target="_blank" rel="noreferrer">
            {t('info.updateDownload')}
          </a>
        </div>
      </Show>
      <dl class="about-grid">
        <dt>{t('info.version')}</dt>
        <dd>{version() ? `v${version()}` : t('info.versionUnknown')}</dd>
        <Show when={runtime()}>
          {(info) => (
            <>
              <dt>{t('info.framework')}</dt>
              <dd>LuBan.AIAgent {info().frameworkVersion}</dd>
              <dt>{t('info.runtime')}</dt>
              <dd>{info().dotnetVersion}</dd>
              <dt>{t('info.os')}</dt>
              <dd>{info().osDescription}</dd>
              <dt>{t('info.listen')}</dt>
              <dd>{`${info().useHttps ? 'https' : 'http'}://*:${info().port}`}</dd>
              <dt>{t('info.dataDir')}</dt>
              <dd>{info().dataDirectory}</dd>
            </>
          )}
        </Show>
        <dt>{t('info.repo')}</dt>
        <dd>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            {REPO_URL.replace('https://', '')}
          </a>
        </dd>
        <dt>{t('info.author')}</dt>
        <dd>
          yswenli ·{' '}
          <a href={AUTHOR_URL} target="_blank" rel="noreferrer">
            @yswenli
          </a>{' '}
          · <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a>
        </dd>
        <dt>{t('info.license')}</dt>
        <dd>MIT License</dd>
      </dl>
    </Modal>
  );
}

/**
 * 连不上宿主时的帮助：此时读不到 README，只能给出本地可执行的排查步骤。
 */
export function ConnectionHelpDialog(props: { onClose: () => void }) {
  return (
    <Modal
      title={t('app.help')}
      subtitle={t('info.helpTitle')}
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('info.ok')}
        </button>
      }
    >
      <ul class="about-steps">
        <li>
          {t('info.help.tokenPrefix')} <code>?t=</code>
          {t('info.help.tokenBody')}
        </li>
        <li>
          {t('info.help.runInTerminal')} <code>LubanAgentWebHost --token</code>
          {t('info.help.rerun')}
        </li>
        <li>
          {t('info.help.restartPrefix')} <code>LubanAgentWebHost</code>
          {t('info.help.restartSuffix')}
        </li>
        <li>{t('info.help.forgotPassword')}</li>
        <li>
          {t('info.help.stopPrefix')} <code>LubanAgentWebHost --stop</code>
          {t('info.help.portPrefix')} <code>--port</code>
          {t('info.help.portSuffix')}
        </li>
        <li>{t('info.help.security')}</li>
      </ul>
    </Modal>
  );
}
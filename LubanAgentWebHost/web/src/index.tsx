import { render } from 'solid-js/web';

import { App } from './App';
import { initI18n } from './i18n';
import './styles.css';

/**
 * 启动顺序：先取语言清单与词表，再挂载界面。
 *
 * 词表在后端，晚于首帧到达就会先闪一遍键名，所以这里必须先 `await`。
 * 装载失败时先退避重试；仍然失败就停在提示页，而不是把一整屏键名交给用户。
 */
const RETRY_DELAYS = [400, 1200];

async function loadCatalog(): Promise<void> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      await initI18n();
      return;
    } catch (error) {
      if (attempt >= RETRY_DELAYS.length) {
        throw error;
      }

      console.error('[i18n] 词表装载失败，准备重试', error);
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_DELAYS[attempt]));
    }
  }
}

/** 词表始终拿不到时的提示页：此时没有任何词条可用，只能中英双语并列。 */
function showLoadFailure(root: HTMLElement, error: unknown): void {
  console.error('[i18n] 词表装载失败，界面无法启动', error);

  const box = document.createElement('div');
  box.setAttribute(
    'style',
    'min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'gap:16px;padding:32px;text-align:center;font:15px/1.6 system-ui,sans-serif;color:#cbd5e1;background:#0f172a;'
  );

  const title = document.createElement('p');
  title.textContent = '界面语言加载失败，无法继续。';

  const subtitle = document.createElement('p');
  subtitle.textContent = 'Failed to load the interface language.';
  subtitle.setAttribute('style', 'opacity:.7;font-size:13px');

  const retry = document.createElement('button');
  retry.textContent = '重新加载 / Reload';
  retry.setAttribute(
    'style',
    'padding:8px 18px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:inherit;cursor:pointer;'
  );
  retry.addEventListener('click', () => window.location.reload());

  box.append(title, subtitle, retry);
  root.replaceChildren(box);
}

async function bootstrap(): Promise<void> {
  const root = document.getElementById('root');
  if (!root) {
    return;
  }

  try {
    await loadCatalog();
  } catch (error) {
    showLoadFailure(root, error);
    return;
  }

  render(() => <App />, root);
}

void bootstrap();

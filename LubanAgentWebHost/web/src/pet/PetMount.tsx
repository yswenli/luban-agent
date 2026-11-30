import { createSignal, lazy, onCleanup, onMount, Show, Suspense } from 'solid-js';

import { loadSettings, saveSettings, type DeskPetSettings } from './storage';

/**
 * 桌宠组件懒加载：three.js 与 KuroCat 引擎体积较大（实测首屏 chunk 约 2.1MB），
 * 同步引入会拖慢登录后的首屏。这里拆成独立 chunk，页面先渲染，桌宠随后补上。
 */
const DeskPet = lazy(() => import('./DeskPet').then((mod) => ({ default: mod.DeskPet })));
import './pet.css';

/**
 * 桌宠挂载点。
 *
 * 单独一层的原因：设置页在浮层里改偏好后，桌宠需要在不刷新页面的前提下跟上。
 * 两者不在同一组件树，用自定义事件 `deskpetchange` 传递（见 `pages/settings/DeskPetTab.tsx`）。
 *
 * `sessionId` 为空时仍显示宠物，只是不订阅 Agent 事件（登录后未选会话也有宠物）。
 */
export function PetMount(props: { sessionId: string | null }) {
  const [settings, setSettings] = createSignal<DeskPetSettings>(loadSettings());
  /** 关闭开关时整体不渲染；默认显示。 */
  const [visible, setVisible] = createSignal(settings().visible);

  onMount(() => {
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<DeskPetSettings>).detail;
      if (!detail) return;
      setSettings(detail);
      setVisible(detail.visible);
    };
    window.addEventListener('deskpetchange', onChange);
    onCleanup(() => window.removeEventListener('deskpetchange', onChange));
  });

  return (
    <Show when={visible()}>
      <Suspense>
        <DeskPet
          settings={settings()}
          sessionId={props.sessionId}
          onChange={(next) => {
            setSettings(next);
            saveSettings(next);
            // 回广播一次：桌宠自身落盘（拖动/贴边）时，设置页要同步到最新值，
            // 否则它下一次合并设置会用旧的坐标覆盖回去
            window.dispatchEvent(new CustomEvent<DeskPetSettings>('deskpetchange', { detail: next }));
          }}
        />
      </Suspense>
    </Show>
  );
}
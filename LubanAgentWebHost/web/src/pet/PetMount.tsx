import { createSignal, lazy, onCleanup, onMount, Show, Suspense } from 'solid-js';

import { get } from '../lib/api';
import { applyPetName } from './petProfile';
import { hydrateDeskPetSettingsFromServer, loadSettings, saveSettings, type DeskPetSettings } from './storage';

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
 * 显隐语义（与右键「退出」一致，先退场再卸载）：
 * - 关闭显示：不在这里直接卸载，交给 `DeskPet` 播退场动画，`onExited` 回调后再卸载（省资源）。
 * - 再次显示：重新挂载 `DeskPet`，首帧播入场动画。
 * - 隐藏状态不挂载引擎（保持懒加载，避免空跑 WebGL）。
 *
 * `sessionId` 为空时仍显示宠物，只是不订阅 Agent 事件（登录后未选会话也有宠物）。
 */
export function PetMount(props: { sessionId: string | null }) {
  const [settings, setSettings] = createSignal<DeskPetSettings>(loadSettings());
  /** 是否挂载 DeskPet（含退场中）；与 `settings.visible` 解耦以支持「退场后再卸载」。 */
  const [mounted, setMounted] = createSignal(false);
  /** 是否已有宠物档案：`null` 确认中。未申请前不挂载桌宠。 */
  const [hasPet, setHasPet] = createSignal<boolean | null>(null);

  let disposed = false;
  let retryTimer: number | null = null;

  /**
   * 确认当前登录用户是否已申请宠物。
   *
   * 只有确认「有档案」且用户没关显示时才挂载；未申请时桌面上完全不出现宠物。
   * 读取失败重试两次，仍失败就保持隐藏（宁可晚一点出现，也不给未申请用户凭空放一只）。
   */
  async function checkProfile(attempt = 0): Promise<void> {
    try {
      const mine = await get<{ name: string } | null>('/pet/mine', undefined, { blockOnAuth: false });
      if (disposed) return;
      const name = mine?.name ?? '';
      // 同步给聊天页：输入「宠物名，动作」需要同一个名字
      applyPetName(name);
      const has = name.length > 0;
      setHasPet(has);
      if (has) {
        if (settings().visible) setMounted(true);
      } else {
        setMounted(false);
      }
    } catch {
      if (disposed) return;
      if (attempt < 2) {
        retryTimer = window.setTimeout(() => void checkProfile(attempt + 1), 2000);
      } else {
        setHasPet(false);
        setMounted(false);
      }
    }
  }

  onMount(() => {
    // 服务端偏好优先：拉到后覆盖本机缓存并刷新内存设置，再决定是否显示
    void hydrateDeskPetSettingsFromServer().finally(() => {
      if (disposed) return;
      setSettings(loadSettings());
      void checkProfile();
    });

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<DeskPetSettings>).detail;
      if (!detail) return;
      const wasVisible = settings().visible;
      setSettings(detail);
      // 隐藏→显示：只有确认有档案才重新挂载；未申请用户切换开关也不该出现宠物
      if (!wasVisible && detail.visible && hasPet() === true) setMounted(true);
    };
    // 设置页完成申请后通知：重新确认档案，成功则立即挂载
    const onProfileChanged = () => {
      void checkProfile();
    };

    window.addEventListener('deskpetchange', onChange);
    window.addEventListener('deskpet:profile-changed', onProfileChanged);
    onCleanup(() => {
      disposed = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      window.removeEventListener('deskpetchange', onChange);
      window.removeEventListener('deskpet:profile-changed', onProfileChanged);
    });
  });

  return (
    <Show when={mounted()}>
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
          onExited={() => {
            // 退场播完：确认仍是隐藏态才卸载（隐藏途中又被打开则不卸载）
            if (!settings().visible) setMounted(false);
          }}
        />
      </Suspense>
    </Show>
  );
}
import { createSignal } from 'solid-js';

import { get } from '../lib/api';

/**
 * 当前用户的宠物名共享缓存。
 *
 * 桌宠、挂载点与聊天页都要用同一个名字：桌宠用它填名牌，聊天页用它识别「名字，动作」指令。
 * 名字只在服务端档案里，这里做一层进程内缓存，避免每个入口各请求一次 `/pet/mine`。
 */

const [petName, setPetName] = createSignal('');

export { petName };

let loading: Promise<string> | null = null;

/** 写入宠物名；改名后由桌宠或挂载点再次调用。 */
export function applyPetName(name: string | null | undefined): void {
  setPetName((name ?? '').trim());
}

/** 取宠物名；为空时请求一次 `/pet/mine`，离线/未登录返回空串。 */
export function ensurePetName(): Promise<string> {
  const current = petName();
  if (current) return Promise.resolve(current);
  if (!loading) {
    loading = get<{ name: string } | null>('/pet/mine', undefined, { blockOnAuth: false })
      .then((mine) => {
        const name = mine?.name ?? '';
        applyPetName(name);
        return name;
      })
      .catch(() => '')
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

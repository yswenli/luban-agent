import { get, post } from '../lib/api';

/** 在线宠物（其它用户）。身份只以服务端签发的句柄给出。 */
export interface PetFriend {
  /**
   * 对外句柄。
   *
   * 由服务端按进程密钥派生：进程重启后会变，只用于列表展示与邀请路由，
   * 不能当持久身份用。
   */
  handle: string;
  /** 好友昵称；为空表示对方未设置昵称，列表里按空昵称过滤。 */
  name: string;
  species: string;
  /** 品种 id；用于渲染对方的完整 3D 模型（毛色由品种决定）。 */
  breed: string;
}

/** 访友查询结果。 */
export interface PetFriends {
  friends: PetFriend[];
  onlineCount: number;
}

/** 心跳上报内容。 */
export interface PresenceReport {
  species: string;
  scale: number;
  x: number;
  y: number;
  mood: string;
  action: string;
  /** 品种 id；让对方能渲染自己的完整模型。 */
  breed: string;
}

/**
 * 访友轮询间隔。
 *
 * 页面隐藏时会由外壳跳过调用，避免后台标签页持续打点。
 */
const POLL_MS = 8000;

/**
 * 访友通道。
 *
 * 只做两件事：上报自己在哪、拉取别人的名字/物种。渲染仍由引擎负责（同一套引擎实例）。
 * 任何网络失败都静默降级——访友是附加效果，不能因此影响本地桌宠。
 */
export class PetFriendship {
  private timer: number | null = null;
  private disposed = false;
  private lastSnapshot: PetFriends = { friends: [], onlineCount: 0 };
  private listeners = new Set<(friends: PetFriends) => void>();
  private readonly collect: () => PresenceReport | null;

  constructor(collect: () => PresenceReport | null) {
    this.collect = collect;
  }

  /** 订阅好友变化；返回退订函数。立即回调一次当前快照。 */
  subscribe(listener: (friends: PetFriends) => void): () => void {
    this.listeners.add(listener);
    listener(this.lastSnapshot);
    return () => this.listeners.delete(listener);
  }

  /**
   * 启动轮询。
   *
   * 无论上报还是查询失败都不抛错：桌宠本体必须能在离线状态下正常工作。
   */
  start(): void {
    if (this.timer !== null || this.disposed) return;
    void this.poll();
    this.timer = window.setInterval(() => {
      if (document.hidden) return;
      void this.poll();
    }, POLL_MS);
  }

  /** 停止轮询并主动下线。 */
  stop(): void {
    this.disposed = true;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.listeners.clear();
    void post<unknown>('/pet/presence/leave', {}, { blockOnAuth: false }).catch(() => {});
  }

  private async poll(): Promise<void> {
    if (this.disposed) return;
    const report = this.collect();
    if (!report) return;
    try {
      await post<unknown>('/pet/presence/report', report, { blockOnAuth: false });
      const next = await get<PetFriends>('/pet/presence/friends', undefined, { blockOnAuth: false });
      if (this.disposed) return;
      // 首次拿到数据的会话库可能还没有其它用户，此时不打搅订阅者
      this.lastSnapshot = next;
      for (const listener of this.listeners) listener(next);
    } catch {
      /* 离线/未登录：静默跳过本轮 */
    }
  }

  get snapshot(): PetFriends {
    return this.lastSnapshot;
  }
}
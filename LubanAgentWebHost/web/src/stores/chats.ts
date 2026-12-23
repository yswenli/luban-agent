import { createChat } from './chat';

export type ChatStore = ReturnType<typeof createChat>;

/**
 * 会话池容量上限。
 *
 * 实例在离开对话页后有意保留（后台流式继续），但长期浏览会累积整条时间线、
 * 待发送附件与预览 URL；超过上限时按「最久未访问」淘汰，调大即放宽常驻实例数。
 */
export const MAX_CHAT_POOL = 8;

/**
 * 全局会话池。
 *
 * 页面只是会话状态的渲染层：离开对话页不销毁实例、不中止 SSE，
 * 流式回合在后台继续，顶栏标签据此显示活动指示。
 *
 * 记录方式：Map 的迭代顺序即访问顺序（队首最久未用、队尾最近使用）；
 * 命中时重新插入以刷新到队尾。
 */
const pool = new Map<string, ChatStore>();

/** 按会话取实例；首次访问时创建，命中时刷新为最近使用。 */
export function getChat(sessionId: string): ChatStore {
  const existing = pool.get(sessionId);
  if (existing) {
    pool.delete(sessionId);
    pool.set(sessionId, existing);
    return existing;
  }
  const chat = createChat(sessionId, {
    // 草稿首次发送建出真实会话后，由 chat store 的 ensureSessionId 回调这里迁移池键：
    // 删除草稿键、把当前实例登记到真实会话标识下；同键若已有别的实例（异常场景）先释放再覆盖。
    migratePoolKey: (from, to, instance) => {
      if (from !== to && pool.get(from) === instance) pool.delete(from);
      const existing = pool.get(to);
      if (existing && existing !== instance) existing.dispose();
      pool.set(to, instance);
      trimPool(to);
    },
  });
  pool.set(sessionId, chat);
  // 只在新建实例后收敛容量，不做定时后台扫描，避免无谓开销
  trimPool(sessionId);
  return chat;
}

/** 只查不建：清空消息等场景要刷新已存活的实例，没有时不该为此创建一个。 */
export function peekChat(sessionId: string): ChatStore | undefined {
  return pool.get(sessionId);
}

/** 本地池当前存活的会话标识集合（批量播种状态时保留这些实例自管的条目）。 */
export function liveSessionIds(): Set<string> {
  return new Set(pool.keys());
}

/**
 * 从最久未访问的一端淘汰直到回到上限，被淘汰实例统一走 `dispose()`
 * （中止在途 SSE、回收预览 URL）。
 *
 * 仍有未完成回合或等待交互的实例一律跳过——中止它们会丢帧、让用户答不上确认或提问；
 * 全部在忙时宁可暂时超出上限，也不牺牲进行中的回合。
 */
function trimPool(keepId: string): void {
  if (pool.size <= MAX_CHAT_POOL) return;
  for (const [sessionId, chat] of pool) {
    if (pool.size <= MAX_CHAT_POOL) return;
    if (sessionId === keepId || chat.isBusy()) continue;
    pool.delete(sessionId);
    chat.dispose();
  }
}

/**
 * 草稿会话首次发送创建真实会话后，把会话池中的实例从草稿标识迁到真实会话标识。
 *
 * 实例本身保留（消息、待发附件、进行中的轮次都不丢），调用方随后把路由与标签切到新标识即可。
 */
export function rebindChat(fromSessionId: string, toSessionId: string): boolean {
  const chat = pool.get(fromSessionId);
  if (!chat) return false;
  pool.delete(fromSessionId);
  chat.rebind(toSessionId);
  pool.set(toSessionId, chat);
  return true;
}

/** 删除会话或主动清理时销毁实例（会中止在途流、回收预览 URL）。 */
export function dropChat(sessionId: string): void {
  const chat = pool.get(sessionId);
  if (!chat) return;
  pool.delete(sessionId);
  chat.dispose();
}
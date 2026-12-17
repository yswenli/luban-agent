/**
 * 草稿会话标识：点击「新建会话」时只落到本地草稿路由，首次发送消息才向服务端创建真实会话。
 *
 * 草稿标识同时编码所属工作区，聊天页在草稿态据此展示项目归属、上传附件与加载技能。
 */
const DRAFT_PREFIX = 'draft:';

let draftSeed = 0;

/** 生成一个新的草稿会话标识（同一工作区多次点击互不复用）。 */
export function createDraftSessionId(workspaceId: string): string {
  draftSeed += 1;
  return `${DRAFT_PREFIX}${encodeURIComponent(workspaceId)}:${Date.now().toString(36)}${draftSeed}`;
}

/** 是否为尚未创建的草稿会话。 */
export function isDraftSessionId(sessionId: string | null | undefined): boolean {
  return typeof sessionId === 'string' && sessionId.startsWith(DRAFT_PREFIX);
}

/** 草稿会话所属工作区；非草稿或解析失败时返回 null。 */
export function draftWorkspaceId(sessionId: string): string | null {
  if (!isDraftSessionId(sessionId)) return null;
  const rest = sessionId.slice(DRAFT_PREFIX.length);
  const sep = rest.lastIndexOf(':');
  if (sep <= 0) return null;
  try {
    return decodeURIComponent(rest.slice(0, sep));
  } catch {
    return null;
  }
}

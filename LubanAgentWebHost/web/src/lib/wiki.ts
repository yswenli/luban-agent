import { get, post } from './api';
import type {
  IndexReport,
  LlmWikiBase,
  RetrievalHit,
  WikiFileInfo,
  WikiLintReport,
  WikiPageInfo,
  WikiStatus,
  Workspace,
} from './types';
import { t } from '../i18n';

/**
 * LLM Wiki 知识库接口封装。
 *
 * 知识库本质是 `type=LlmWiki` 的工作区，列表直接筛工作区；其余动作走 `/llmwiki/*`。
 * 索引与重建属长耗时同步调用，受宿主 `LubanAgentWeb:TimeoutSeconds` 约束。
 */
export const wikiApi = {
  list: async (): Promise<LlmWikiBase[]> => (await get<LlmWikiBase[]>('/llmwiki/list')) ?? [],
  create: (
    rootPath: string,
    name?: string,
    groupName?: string,
    isPublic?: boolean,
  ): Promise<Workspace> =>
    post<Workspace>('/llmwiki/create', {
      rootPath,
      name: name?.trim() || null,
      groupName: groupName?.trim() || null,
      isPublic: isPublic === true ? true : null,
    }),
  publish: (workspaceId: string, isPublic: boolean): Promise<LlmWikiBase> =>
    post<LlmWikiBase>('/llmwiki/publish', { workspaceId, public: isPublic }),
  patchMeta: (
    workspaceId: string,
    name: string | null,
    groupName: string | null,
  ): Promise<LlmWikiBase> => post<LlmWikiBase>('/llmwiki/patchMeta', { workspaceId, name, groupName }),
  renameGroup: async (from: string, to: string): Promise<number> => {
    const data = await post<{ renamed: number }>('/llmwiki/renameGroup', { from, to });
    return data?.renamed ?? 0;
  },
  remove: (workspaceId: string): Promise<void> => post<void>('/llmwiki/delete', { workspaceId }),
  listFiles: async (workspaceId: string): Promise<WikiFileInfo[]> =>
    (await get<WikiFileInfo[]>('/llmwiki/listFiles', { workspaceId })) ?? [],
  listPages: async (workspaceId: string): Promise<WikiPageInfo[]> =>
    (await get<WikiPageInfo[]>('/llmwiki/listPages', { workspaceId })) ?? [],
  index: (workspaceId: string, glob?: string): Promise<IndexReport> =>
    post<IndexReport>('/llmwiki/index', { workspaceId, glob: glob?.trim() || null }, { timeoutMs: 0 }),
  search: (workspaceId: string, query: string, scope?: string): Promise<RetrievalHit[]> =>
    post<RetrievalHit[]>('/llmwiki/search', { workspaceId, query, scope: scope ?? null }),
  status: (workspaceId: string): Promise<WikiStatus> => get<WikiStatus>('/llmwiki/status', { workspaceId }),
  lint: (workspaceId: string): Promise<WikiLintReport> => post<WikiLintReport>('/llmwiki/lint', { workspaceId }),
  rebuild: (workspaceId: string): Promise<IndexReport> =>
    post<IndexReport>('/llmwiki/rebuild', { workspaceId }, { timeoutMs: 0 }),
  clear: (workspaceId: string): Promise<void> => post<void>('/llmwiki/clear', { workspaceId }),
};

/** 统计报告的一行摘要，索引与重建共用。 */
export function indexSummary(report: IndexReport | null | undefined): string {
  if (!report) return '';
  const parts = [
    t('wiki.summary.scanned', { count: report.scannedFiles }),
    t('wiki.summary.new', { count: report.newFiles }),
    t('wiki.summary.updated', { count: report.updatedFiles }),
    t('wiki.summary.skipped', { count: report.skippedFiles }),
    t('wiki.summary.deleted', { count: report.deletedFiles }),
    t('wiki.summary.chunks', { count: report.totalChunks }),
    t('wiki.summary.embedded', { count: report.embeddedChunks }),
  ];
  return parts.join(' · ');
}

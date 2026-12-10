import { createSignal, For, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { formatAbsoluteTime } from '../lib/format';
import { listGitLog, type GitCommitEntry } from '../lib/gitPanel';
import { Modal } from './Dialog';

export interface WorkspaceGitHistoryDialogProps {
  workspaceId: string;
  repo: string;
  path: string;
  onClose: () => void;
}

/** 单文件提交历史：只列最近 50 条，不提供逐提交 diff。 */
export function WorkspaceGitHistoryDialog(props: WorkspaceGitHistoryDialogProps): JSX.Element {
  const [commits, setCommits] = createSignal<GitCommitEntry[] | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  onMount(() => {
    void listGitLog(props.workspaceId, props.repo, props.path)
      .then((list) => setCommits(list))
      .catch((cause: unknown) =>
        setError(cause instanceof ApiError ? cause.message : String(cause)),
      );
  });

  return (
    <Modal
      title={t('workspaceGit.historyTitle')}
      subtitle={props.path}
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <Show when={error()}>
        {(message) => (
          <div class="ws-git-note is-error">
            {t('workspaceGit.historyFailed', { message: message() })}
          </div>
        )}
      </Show>
      <Show
        when={commits()}
        fallback={
          <Show when={!error()}>
            <div class="ws-git-note">{t('workspaceGit.loading')}</div>
          </Show>
        }
      >
        {(list) => (
          <Show
            when={list().length > 0}
            fallback={<div class="ws-git-note">{t('workspaceGit.historyEmpty')}</div>}
          >
            <ul class="ws-git-history">
              <For each={list()}>
                {(commit) => (
                  <li class="ws-git-history-row">
                    <span class="ws-git-history-hash" title={commit.hash}>
                      {commit.shortHash}
                    </span>
                    <span class="ws-git-history-subject" title={commit.subject}>
                      {commit.subject}
                    </span>
                    <span class="ws-git-history-meta">
                      {commit.author} · {formatAbsoluteTime(commit.date)}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        )}
      </Show>
    </Modal>
  );
}
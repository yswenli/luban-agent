import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';

import { copyText } from '../../lib/copyText';
import {
  environmentApi,
  type EnvironmentItem,
  type EnvironmentJob,
  type EnvironmentReport,
  type EnvironmentStatus,
} from '../../lib/environment';
import { showToast } from '../../stores/app';
import { ErrorBlock, LoadingMask } from '../../components/LoadingMask';
import { t, type MessageKey } from '../../i18n';

const STATUS_KEYS: Record<EnvironmentStatus, MessageKey> = {
  ok: 'environment.status.ok',
  warn: 'environment.status.warn',
  missing: 'environment.status.missing',
  error: 'environment.status.error',
  disabled: 'environment.status.disabled',
  unknown: 'environment.status.unknown',
};

const CATEGORY_KEYS: Record<string, MessageKey> = {
  host: 'environment.category.host',
  storage: 'environment.category.storage',
  inference: 'environment.category.storage',
  browser: 'environment.category.browser',
  toolchain: 'environment.category.toolchain',
};

const GROUP_ORDER = ['host', 'storage', 'browser', 'toolchain'];

/** 运行环境页：检测、展示与按需安装。 */
export function EnvironmentTab() {
  const [report, setReport] = createSignal<EnvironmentReport | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [job, setJob] = createSignal<EnvironmentJob | null>(null);
  const [installing, setInstalling] = createSignal<string | null>(null);
  let disposed = false;
  let pollTimer: ReturnType<typeof setTimeout> | null = null;

  const items = () => report()?.items ?? [];
  const running = () => job()?.state === 'running';
  const attention = () =>
    items().filter((item) => ['warn', 'missing', 'error'].includes(item.status)).length;

  const groups = createMemo(() => {
    const buckets = new Map<string, EnvironmentItem[]>();
    for (const item of items()) {
      const key = item.category === 'inference' ? 'storage' : item.category;
      const bucket = buckets.get(key) ?? [];
      bucket.push(item);
      buckets.set(key, bucket);
    }

    return GROUP_ORDER.filter((key) => buckets.has(key)).map((key) => ({
      key,
      label: t(CATEGORY_KEYS[key] ?? 'environment.category.storage'),
      items: buckets.get(key) ?? [],
    }));
  });

  const check = async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await environmentApi.check();
      if (!disposed) setReport(next);
    } catch (reason) {
      if (!disposed) setError((reason as Error).message || t('environment.error.load'));
    } finally {
      if (!disposed) setLoading(false);
    }
  };

  const waitForJob = (jobId: string): Promise<EnvironmentJob> =>
    new Promise((resolve, reject) => {
      const tick = async () => {
        try {
          const next = await environmentApi.job(jobId);
          if (disposed) return;
          setJob(next);
          if (next.state === 'running') {
            pollTimer = setTimeout(() => void tick(), 800);
          } else {
            resolve(next);
          }
        } catch (reason) {
          if (!disposed) reject(reason);
        }
      };
      pollTimer = setTimeout(() => void tick(), 400);
    });

  const installAndWait = async (component: string): Promise<EnvironmentJob> => {
    setInstalling(component);
    try {
      const { jobId } = await environmentApi.install(component);
      setJob({
        jobId,
        component,
        state: 'running',
        percent: null,
        phase: t('environment.job.queued'),
        message: null,
        error: null,
        startedAt: new Date().toISOString(),
        finishedAt: null,
      });
      const finished = await waitForJob(jobId);
      if (finished.state === 'succeeded') {
        showToast(t('environment.job.succeeded'), 'success');
      } else if (finished.state === 'failed') {
        showToast(finished.error || t('environment.job.failed'), 'error');
      }
      return finished;
    } finally {
      if (!disposed) {
        setInstalling(null);
        await check();
      }
    }
  };

  const startInstall = async (component: string) => {
    if (running() || installing()) {
      showToast(t('environment.error.busy'), 'error');
      return;
    }

    try {
      await installAndWait(component);
    } catch (reason) {
      showToast((reason as Error).message || t('environment.error.installFailed'), 'error');
    }
  };

  const repairAll = async () => {
    if (running() || installing()) {
      showToast(t('environment.error.busy'), 'error');
      return;
    }

    // 固定顺序：驱动必须先于浏览器；每次安装后 installAndWait 会刷新报告，
    // 因此驱动刚装好时，原本 unknown 的浏览器会重新出现安装动作。
    const order = ['playwright-driver', 'playwright-browser', 'embedding-model'];
    let repaired = 0;
    for (const component of order) {
      const item = items().find((entry) => entry.actionId === component && entry.actionEnabled);
      if (!item) continue;
      repaired++;
      try {
        const finished = await installAndWait(component);
        if (finished.state !== 'succeeded') break;
      } catch (reason) {
        showToast((reason as Error).message || t('environment.error.installFailed'), 'error');
        break;
      }
    }

    if (repaired === 0) showToast(t('environment.error.nothingToRepair'), 'info');
  };

  const cancel = async () => {
    const current = job();
    if (!current) return;
    try {
      await environmentApi.cancel(current.jobId);
      setJob({ ...current, state: 'canceled', finishedAt: new Date().toISOString() });
    } catch (reason) {
      showToast((reason as Error).message || t('environment.job.canceled'), 'error');
    }
  };

  const copyDiagnostics = async () => {
    const current = report();
    if (!current) return;
    const lines = [
      `LuBan Agent ${current.hostVersion} · ${current.osDescription} · ${current.processArchitecture}`,
      ...current.items.map(
        (item) =>
          `${item.title}: ${item.status}${item.version ? ` ${item.version}` : ''}${item.detail ? ` | ${item.detail}` : ''}${item.path ? ` | ${item.path}` : ''}`,
      ),
    ];
    await copyText(lines.join('\n'));
  };

  onMount(() => {
    void check();
  });

  onCleanup(() => {
    disposed = true;
    if (pollTimer) clearTimeout(pollTimer);
  });

  return (
    <div class="settings-form env-page">
      <div class="env-toolbar">
        <div class="spacer" />
        <button class="btn ghost" onClick={() => void check()} disabled={loading() || running() || !!installing()}>
          {loading() ? t('environment.rechecking') : t('environment.recheck')}
        </button>
        <button class="btn ghost" onClick={() => void copyDiagnostics()} disabled={!report()}>
          {t('environment.action.copyDiagnostics')}
        </button>
        <button class="btn primary" onClick={() => void repairAll()} disabled={loading() || running() || !!installing()}>
          {t('environment.repairAll')}
        </button>
      </div>

      <div class="has-loading-mask" classList={{ 'is-first-load': !report() }}>
        <Show when={report()}>
          <section class="env-summary">
            <span><b>{report()!.summary.total}</b> {t('environment.summary.total')}</span>
            <span class="env-sep">·</span>
            <span style={{ color: 'var(--ok)' }}>{report()!.summary.ok} {t('environment.status.ok')}</span>
            <span class="env-sep">·</span>
            <span style={{ color: attention() ? 'var(--warn)' : 'var(--text-dim)' }}>
              {attention()} {t('environment.summary.attention')}
            </span>
            <span class="env-time">
              {t('environment.lastChecked', { time: new Date(report()!.checkedAt).toLocaleTimeString() })}
            </span>
          </section>

          <Show when={items().some((item) => item.status === 'error')}>
            <div class="env-banner error">{t('environment.banner.error')}</div>
          </Show>
          <Show when={!items().some((item) => item.status === 'error') && attention() > 0}>
            <div class="env-banner">{t('environment.banner.attention')}</div>
          </Show>

          <For each={groups()}>
            {(group) => (
              <section class="env-group">
                <div class="env-group-head">
                  <h3>{group.label}</h3>
                  <span />
                </div>
                <For each={group.items}>
                  {(item) => (
                    <div class="env-row">
                      <span class={`env-dot ${item.status}`} />
                      <div class="env-main">
                        <div class="env-title">
                          <strong>{item.title}</strong>
                          <Show when={item.version}>
                            <span class="env-chip">{item.version}</span>
                          </Show>
                          <Show when={item.expectedVersion}>
                            <span class="env-chip">{t('environment.expected', { version: item.expectedVersion ?? '' })}</span>
                          </Show>
                        </div>
                        <div class="env-sub">{item.detail}</div>
                        <Show when={item.path}>
                          <details class="env-details">
                            <summary>{t('environment.action.details')}</summary>
                            <div class="env-path">{item.path}</div>
                          </details>
                        </Show>
                      </div>
                      <div class="env-meta">
                        <span class={`env-chip ${item.status}`}>
                          {t(STATUS_KEYS[item.status] ?? 'environment.status.unknown')}
                        </span>
                      </div>
                      <div class="env-action">
                        <Show when={item.actionId}>
                          <button
                            class="btn ghost sm"
                            disabled={!item.actionEnabled || running() || !!installing()}
                            onClick={() => void startInstall(item.actionId!)}
                          >
                            {installing() === item.actionId
                              ? t('environment.action.installing')
                              : item.actionLabel ?? t('environment.action.install')}
                          </button>
                        </Show>
                      </div>
                    </div>
                  )}
                </For>
              </section>
            )}
          </For>

          <Show when={job()}>
            <section class="env-job">
              <div class="env-job-head">
                <strong>{t('environment.job.title')}</strong>
                <span class={`env-chip ${job()!.state === 'succeeded' ? 'ok' : job()!.state === 'failed' ? 'error' : 'warn'}`}>
                  {t(
                    job()!.state === 'running'
                      ? 'environment.job.running'
                      : job()!.state === 'succeeded'
                        ? 'environment.job.succeeded'
                        : job()!.state === 'failed'
                          ? 'environment.job.failed'
                          : 'environment.job.canceled',
                  )}
                </span>
                <div class="spacer" />
                <Show when={job()!.state === 'running'}>
                  <button class="btn ghost sm" onClick={() => void cancel()}>
                    {t('environment.job.cancel')}
                  </button>
                </Show>
              </div>
              <div class={`env-progress ${job()!.percent == null ? 'indeterminate' : ''}`}>
                <i style={{ width: job()!.percent == null ? '38%' : `${job()!.percent}%` }} />
              </div>
              <div class="env-job-phase">{job()!.phase}</div>
              <Show when={job()!.message && job()!.message !== job()!.phase}>
                <div class="env-job-message">{job()!.message}</div>
              </Show>
              <Show when={job()!.error}>
                <div class="env-job-error">{job()!.error}</div>
              </Show>
            </section>
          </Show>
        </Show>

        <LoadingMask when={loading()} tone={report() ? 'refresh' : 'page'} />
      </div>

      <ErrorBlock
        when={!!error() && !loading()}
        message={error() ?? undefined}
        onRetry={() => void check()}
      />
    </div>
  );
}
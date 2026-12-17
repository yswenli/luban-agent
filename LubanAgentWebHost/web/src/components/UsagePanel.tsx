import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js';

import { t } from '../i18n';
import { formatAbsoluteTime, formatNumber, formatTokenCompact } from '../lib/format';
import { collectRunningSubAgents, type RunningSubAgent } from '../lib/subAgent';
import { effectiveCost, formatEffectiveCost } from '../lib/tokenCost';
import type { SessionTurnUsage, SessionUsage, SessionUsageOverview, WorkspaceAuxUsage } from '../lib/types';
import { compactSession, loadSessionUsage, loadUsageOverview } from '../lib/usage';
import { bootstrap, loadSessionGeneration, refreshSessions, sessionGeneration, showToast, workspaceName } from '../stores/app';
import { peekChat } from '../stores/chats';
import { Icon } from './Icons';
import { SubAgentActivityDialog } from './SubAgentActivityDialog';

/** 面板内的「当前会话 / 全部会话」Token 用量视图。 */
export function UsagePanel(props: {
  sessionId: string;
  /** session：对话页，只看当前会话；all：会话列表页，看全部会话。 */
  scope: 'session' | 'all';
  /** 页签是否处于激活状态；非激活时不拉数据。 */
  active: boolean;
  /** Agent 是否正在运行；回合结束后自动刷新。 */
  running?: boolean;
}) {
  const [single, setSingle] = createSignal<SessionUsage | null>(null);
  const [overview, setOverview] = createSignal<SessionUsageOverview | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [keyword, setKeyword] = createSignal('');
  const [collapsed, setCollapsed] = createSignal<ReadonlySet<string>>(new Set());
  const [compacting, setCompacting] = createSignal(false);
  const [refreshing, setRefreshing] = createSignal(false);
  /** 手动压缩后即时显示的上下文估算 token（服务端同时已落库，刷新后可回读）；下一次对话回合结束后改用最新一轮的 lastInputTokens。 */
  const [compactedTokens, setCompactedTokens] = createSignal<number | null>(null);
  /** 本轮已确认无可压缩内容或压缩未降低占用：阻止重复点击，等上下文真正变化后再放行。 */
  const [compressSettled, setCompressSettled] = createSignal<{
    sessionId: string;
    contextTokens: number | null;
  } | null>(null);
  let reloadToken = 0;

  async function reload(): Promise<void> {
    if (!props.active) return;
    const token = ++reloadToken;
    setLoading(true);
    setError(null);
    try {
      if (props.scope === 'all') {
        const data = await loadUsageOverview();
        if (token !== reloadToken) return;
        setOverview(data);
      } else {
        if (!props.sessionId) {
          setSingle(null);
          return;
        }
        const data = await loadSessionUsage(props.sessionId);
        if (token !== reloadToken) return;
        setSingle(data);
      }
    } catch (cause) {
      if (token !== reloadToken) return;
      setError((cause as Error).message || t('usage.loadFailed'));
    } finally {
      if (token === reloadToken) setLoading(false);
    }
  }

  createEffect(
    on(
      () => [props.active, props.scope, props.sessionId, props.running] as const,
      () => {
        if (
          props.active
          && props.scope === 'session'
          && props.sessionId
          && sessionGeneration(props.sessionId) === null
        ) {
          void loadSessionGeneration(props.sessionId);
        }
        void reload();
      },
    ),
  );

  // 切换会话时丢弃上一会话的压缩估算与防重复标记
  createEffect(
    on(
      () => props.sessionId,
      () => {
        setCompactedTokens(null);
        setCompressSettled(null);
      },
      { defer: true },
    ),
  );

  // 回合结束后用量会重新拉取，以新一轮的 lastInputTokens 为准
  createEffect(
    on(
      () => props.running,
      (running, previous) => {
        if (previous && !running) {
          setCompactedTokens(null);
          setCompressSettled(null);
        }
      },
      { defer: true },
    ),
  );

  /** 汇总：会话合计用会话累计口径，输入/缓存/思考/输出由逐轮累加。 */
  const summary = createMemo(() => {
    if (props.scope === 'all') {
      const data = overview();
      return {
        total: data?.totalTokens ?? 0,
        input: data?.inputTokens ?? 0,
        cached: data?.cachedInputTokens ?? 0,
        reasoning: data?.reasoningTokens ?? 0,
        output: data?.outputTokens ?? 0,
        cost: effectiveCost(data?.inputTokens, data?.cachedInputTokens, data?.outputTokens),
        turns: data?.totalTurns ?? 0,
        sessions: data?.totalSessions ?? 0,
      };
    }

    const data = single();
    const turns = data?.turns ?? [];
    const input = turns.reduce((sum, item) => sum + (item.inputTokens ?? 0), 0);
    const cached = turns.reduce((sum, item) => sum + (item.cachedInputTokens ?? 0), 0);
    const output = turns.reduce((sum, item) => sum + (item.outputTokens ?? 0), 0);
    return {
      total: data?.totalTokens ?? 0,
      input,
      cached,
      reasoning: turns.reduce((sum, item) => sum + (item.reasoningTokens ?? 0), 0),
      output,
      cost: effectiveCost(input, cached, output),
      turns: turns.length,
      sessions: 1,
    };
  });

  const cacheRate = () => (summary().input > 0 ? (summary().cached / summary().input) * 100 : 0);

  /** 当前上下文占用：优先取会话行（手动压缩后的估算也会落库），旧数据回退到最近一轮请求输入。 */
  const rawLatestContextTokens = () => {
    const sessionTokens = single()?.lastInputTokens;
    if (sessionTokens != null) return sessionTokens;
    const turns = single()?.turns ?? [];
    return turns.length > 0 ? turns[turns.length - 1].lastInputTokens ?? null : null;
  };

  /** 当前上下文 token：手动压缩后先用估算值，直到下一轮给出真实请求输入。 */
  const latestContextTokens = () => compactedTokens() ?? rawLatestContextTokens();

  /** 触发阈值：与顶栏上下文圆环同口径（contextTier → contextWindow → 最大档位）。 */
  const contextLimit = createMemo(() => {
    const generation = sessionGeneration(props.sessionId);
    const threshold = generation?.contextTier;
    if (threshold && threshold > 0) return threshold;
    const windowSize = generation?.contextWindow;
    if (windowSize && windowSize > 0) return windowSize;
    const tiers = generation?.contextTiers ?? bootstrap()?.contextTiers ?? [];
    return tiers.length > 0 ? Math.max(...tiers) : 0;
  });

  /** 当前上下文百分比；占用或阈值未知时为 null（界面显示 —）。 */
  const contextPercent = createMemo<number | null>(() => {
    const used = latestContextTokens();
    const limit = contextLimit();
    return used != null && limit > 0 ? Math.min(100, Math.max(0, (used / limit) * 100)) : null;
  });

  const contextTone = () => {
    const pct = contextPercent();
    if (pct == null) return '';
    return pct >= 85 ? 'danger' : pct >= 60 ? 'warn' : '';
  };

  const contextTitle = () => {
    const used = latestContextTokens();
    const limit = contextLimit();
    const total = formatNumber(single()?.totalTokens ?? 0);
    if (used == null) return t('chat.tokenContextUnknown', { total });
    if (limit <= 0) return t('chat.tokenContextOnly', { used: formatNumber(used), total });
    const percent = (contextPercent() ?? 0).toFixed(1);
    const fromWindow = (sessionGeneration(props.sessionId)?.contextWindow ?? 0) > 0;
    const window = formatNumber(limit);
    return t('chat.tokenWindowUsage', {
      used: formatNumber(used),
      window,
      percent,
      total,
      estimated: fromWindow ? '' : t('chat.windowEstimated'),
    });
  };

  /** 本次上下文已判无可压缩内容：新一轮对话前重复点击不会产生不同结果。 */
  const compressSettledHere = () => {
    const settled = compressSettled();
    return settled?.sessionId === props.sessionId
      && settled.contextTokens === latestContextTokens();
  };

  const canCompress = () =>
    !compacting()
    && props.running !== true
    && !compressSettledHere()
    && latestContextTokens() != null
    && contextLimit() > 0
    && (single()?.turns.length ?? 0) > 0;

  const compressTitle = () => {
    if (compacting()) return t('usage.compressing');
    if (props.running === true) return t('usage.compressWhileRunning');
    if (compressSettledHere()) return t('usage.compressSettled');
    if (
      latestContextTokens() == null
      || contextLimit() <= 0
      || (single()?.turns.length ?? 0) === 0
    ) {
      return t('usage.compressUnavailable');
    }
    return t('usage.compressContext');
  };

  async function refreshUsage(): Promise<void> {
    if (refreshing()) return;
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }

  async function compressContext(): Promise<void> {
    if (!canCompress()) return;
    const sessionId = props.sessionId;
    setCompacting(true);
    try {
      const result = await compactSession(sessionId);
      // 压缩是异步的：期间切走会话时不能再把估算值、分隔条和提示落到新会话上
      if (props.sessionId !== sessionId) return;
      if (result.compressed) {
        setCompactedTokens(result.tokensAfter ?? null);
        peekChat(sessionId)?.appendCompactionDivider();
        // 顶栏圆环读会话列表的 lastInputTokens，压缩后同步重拉会话列表
        void refreshSessions();
        showToast(
          t('usage.compressDone', { archived: result.archivedCount, kept: result.keptCount }),
          'success',
        );
      } else if (result.reason === 'nothing-to-archive' && (result.fixedTokens ?? 0) > 0) {
        // 正文低于保留窗口，占用由固定开销撑起：告知构成，避免误判为压缩失败
        showToast(t('usage.compressFixedOverhead', {
          body: formatTokenCompact(result.activeBodyTokens ?? 0),
          fixed: formatTokenCompact(result.fixedTokens ?? 0),
        }), 'info');
        setCompressSettled({ sessionId, contextTokens: latestContextTokens() });
      } else {
        showToast(t('usage.compressNothing'), 'info');
        setCompressSettled({ sessionId, contextTokens: latestContextTokens() });
      }
      await reload();
    } catch (cause) {
      if (props.sessionId === sessionId) {
        showToast((cause as Error).message || t('usage.compressFailed'), 'error');
      }
    } finally {
      setCompacting(false);
    }
  }

  /** 逐轮用量按开始时间倒序展示（最新在前），轮次序号沿用时间正序的轮次序号。 */
  function displayTurns(turns: readonly SessionTurnUsage[] | undefined) {
    return (turns ?? [])
      .map((turn, ordinal) => ({ turn, ordinal }))
      .sort((a, b) => Date.parse(b.turn.startedAt) - Date.parse(a.turn.startedAt));
  }

  const sessionTurns = createMemo(() => displayTurns(single()?.turns));

  /** 正在查看处理内容的子代理；仅运行中的子代理可打开。 */
  const [viewingSubAgent, setViewingSubAgent] = createSignal<RunningSubAgent | null>(null);

  // 切换会话或视图范围时关闭弹窗，避免旧会话的子代理快照被套用到新会话上
  createEffect(
    on(
      () => [props.scope, props.sessionId] as const,
      () => setViewingSubAgent(null),
      { defer: true },
    ),
  );

  /**
   * 当前会话仍在运行的子代理（取会话池时间线里的 running Task，不依赖数据库落库的轮次）。
   * 只对对话页的当前会话生效；历史轮次的子代理活动不持久化，因此不提供查看入口。
   */
  const runningSubAgents = createMemo<RunningSubAgent[]>(() => {
    if (props.scope !== 'session' || !props.sessionId) return [];
    const chat = peekChat(props.sessionId);
    return chat ? collectRunningSubAgents(chat.items()) : [];
  });

  /** 是否采集到明细列：旧数据只有合计，输入/缓存/思考/输出应显示「—」而不是 0。 */
  const hasBreakdown = createMemo(() => {
    if (props.scope === 'all') {
      const auxRows = overview()?.auxUsages ?? [];
      if (auxRows.some((row) =>
        row.inputTokens > 0 || row.cachedInputTokens > 0 || row.reasoningTokens > 0 || row.outputTokens > 0)) {
        return true;
      }
    }
    const sessions = props.scope === 'all' ? (overview()?.sessions ?? []) : single() ? [single()!] : [];
    return sessions.some((session) =>
      session.turns.some(
        (turn) =>
          turn.inputTokens != null
          || turn.cachedInputTokens != null
          || turn.reasoningTokens != null
          || turn.outputTokens != null,
      ),
    );
  });

  const groups = createMemo(() => {
    const data = overview();
    if (!data) return [];
    const needle = keyword().trim().toLowerCase();
    const auxByWorkspace = new Map<string, WorkspaceAuxUsage>();
    for (const aux of data.auxUsages ?? []) {
      auxByWorkspace.set(aux.workspaceId ?? '', aux);
    }
    const map = new Map<
      string,
      { workspaceId: string | null; sessions: SessionUsage[]; total: number; aux: WorkspaceAuxUsage | null }
    >();
    for (const session of data.sessions) {
      if (needle && !(session.title ?? '').toLowerCase().includes(needle)) continue;
      const key = session.workspaceId ?? '';
      const group = map.get(key) ?? {
        workspaceId: session.workspaceId ?? null,
        sessions: [],
        total: 0,
        aux: auxByWorkspace.get(key) ?? null,
      };
      group.sessions.push(session);
      group.total += session.totalTokens;
      map.set(key, group);
    }
    // 仅有辅助调用用量的项目也要成组（搜索时按项目名匹配；已不可见的项目不单列）
    for (const [key, aux] of auxByWorkspace) {
      if (map.has(key)) continue;
      const name = workspaceName(aux.workspaceId ?? null);
      if (!name) continue;
      if (needle && !name.toLowerCase().includes(needle)) continue;
      map.set(key, { workspaceId: aux.workspaceId ?? null, sessions: [], total: 0, aux });
    }
    // 项目合计 = 会话用量 + 该项目的辅助调用用量
    for (const group of map.values()) {
      if (group.aux) group.total += group.aux.totalTokens;
    }
    return [...map.values()];
  });

  const allCollapsed = () => {
    const data = overview();
    if (!data || data.sessions.length === 0) return false;
    const set = collapsed();
    return data.sessions.every((session) => set.has(session.sessionId));
  };

  function toggleSession(sessionId: string): void {
    const next = new Set(collapsed());
    if (next.has(sessionId)) next.delete(sessionId);
    else next.add(sessionId);
    setCollapsed(next);
  }

  function toggleAll(): void {
    const data = overview();
    if (!data) return;
    setCollapsed(
      allCollapsed()
        ? new Set<string>()
        : new Set<string>(data.sessions.map((session) => session.sessionId)),
    );
  }

  function metric(value: number | null | undefined): string {
    return value == null ? '—' : formatTokenCompact(value);
  }

  function metricTitle(value: number | null | undefined): string | undefined {
    return value == null ? undefined : formatNumber(value);
  }

  function summaryValue(value: number): string {
    return hasBreakdown() ? formatTokenCompact(value) : '—';
  }

  /** 折算成本：与明细列一样，没采集到明细时显示「—」而不是 0。 */
  function costValue(value: number | null): string {
    return hasBreakdown() ? formatEffectiveCost(value) : '—';
  }

  function cachePercent(): string {
    return hasBreakdown() && summary().input > 0 ? `${cacheRate().toFixed(0)}%` : '';
  }

  /**
   * 数字胶囊：给汇总卡、上下文和明细行里的数字统一 chip 外观。
   *
   * tone 决定语义配色，与所在行的语义一致；mini 用于增长率等后缀小标签。
   */
  function NumChip(props: {
    value: string;
    tone?: 'ok' | 'muted' | 'total' | 'accent';
    mini?: boolean;
    title?: string;
  }) {
    return (
      <span
        class="usage-num-chip"
        classList={{
          ok: props.tone === 'ok',
          muted: props.tone === 'muted',
          total: props.tone === 'total',
          accent: props.tone === 'accent',
          mini: props.mini === true,
        }}
        title={props.title}
      >
        {props.value}
      </span>
    );
  }

  function TurnRow(row: { turn: SessionTurnUsage; index: number }) {
    const turn = () => row.turn;
    const [subAgentsOpen, setSubAgentsOpen] = createSignal(false);
    const subAgents = () => turn().subAgents ?? [];
    const rate = () =>
      turn().inputTokens && turn().cachedInputTokens
        ? ((turn().cachedInputTokens! / turn().inputTokens!) * 100).toFixed(0)
        : '';
    return (
      <div class="ws-usage-turn">
        <div class="ws-usage-turn-line">
          <span class="ws-usage-turn-index">#{row.index + 1}</span>
          <span class="ws-usage-turn-name" title={turn().name}>
            {turn().name}
          </span>
          <span class="ws-usage-turn-time">{formatAbsoluteTime(turn().startedAt)}</span>
        </div>
        <div class="ws-usage-turn-metrics">
          <div class="ws-usage-cell">
            <span class="k">{t('usage.input')}</span>
            <span class="v"><NumChip value={metric(turn().inputTokens)} title={metricTitle(turn().inputTokens)} /></span>
          </div>
          <div class="ws-usage-cell tone-ok">
            <span class="k">
              {t('usage.cachedInput')}
              <Show when={rate()}>{(value) => <NumChip value={`${value()}%`} tone="ok" mini />}</Show>
            </span>
            <span class="v"><NumChip value={metric(turn().cachedInputTokens)} tone="ok" title={metricTitle(turn().cachedInputTokens)} /></span>
          </div>
          <div class="ws-usage-cell">
            <span class="k">{t('usage.reasoning')}</span>
            <span class="v"><NumChip value={metric(turn().reasoningTokens)} title={metricTitle(turn().reasoningTokens)} /></span>
          </div>
          <div class="ws-usage-cell">
            <span class="k">{t('usage.output')}</span>
            <span class="v"><NumChip value={metric(turn().outputTokens)} title={metricTitle(turn().outputTokens)} /></span>
          </div>
          <div class="ws-usage-cell tone-muted">
            <span class="k">{t('usage.cachedOutput')}</span>
            <span class="v"><NumChip value={metric(turn().cachedOutputTokens)} tone="muted" title={metricTitle(turn().cachedOutputTokens)} /></span>
          </div>
          <div class="ws-usage-cell">
            <span class="k">{t('usage.effectiveCost')}</span>
            <span class="v">
              <NumChip value={costValue(effectiveCost(turn().inputTokens, turn().cachedInputTokens, turn().outputTokens))} />
            </span>
          </div>
          <div class="ws-usage-cell tone-total">
            <span class="k">{t('usage.total')}</span>
            <span class="v"><NumChip value={formatTokenCompact(turn().totalTokens)} tone="total" title={formatNumber(turn().totalTokens)} /></span>
          </div>
        </div>
        <div class="ws-usage-turn-meta">
          <Show when={turn().requestCount}>
            <span>{t('usage.requestCount', { count: turn().requestCount! })}</span>
          </Show>
          <Show when={turn().lastInputTokens != null}>
            <span title={formatNumber(turn().lastInputTokens!)}>
              {t('usage.lastInput', { tokens: formatTokenCompact(turn().lastInputTokens!) })}
            </span>
          </Show>
        </div>
        <Show when={subAgents().length > 0}>
          <div class="ws-usage-turn-meta">
            <button
              class="link ws-usage-subagents-toggle"
              aria-expanded={subAgentsOpen()}
              onClick={() => setSubAgentsOpen(!subAgentsOpen())}
            >
              {subAgentsOpen() ? '▾' : '▸'} {t('usage.subAgents', { count: subAgents().length })}
            </button>
          </div>
          <Show when={subAgentsOpen()}>
            <div class="ws-usage-subagents">
              <For each={subAgents()}>
                {(sub, subIndex) => (
                  <div class="ws-usage-subagent">
                    <div class="ws-usage-turn-line">
                      <span class="ws-usage-turn-index">#{subIndex() + 1}</span>
                      <span class="ws-usage-subagent-name" title={sub.name ?? sub.callId ?? ''}>
                        {sub.name || sub.callId || '—'}
                      </span>
                      <span class="ws-usage-subagent-requests">
                        <Show when={sub.requestCount != null}>
                          {t('usage.requestCount', { count: sub.requestCount! })}
                        </Show>
                      </span>
                    </div>
                    <div class="ws-usage-turn-metrics">
                      <div class="ws-usage-cell">
                        <span class="k">{t('usage.input')}</span>
                        <span class="v"><NumChip value={metric(sub.inputTokens)} title={metricTitle(sub.inputTokens)} /></span>
                      </div>
                      <div class="ws-usage-cell tone-ok">
                        <span class="k">{t('usage.cachedInput')}</span>
                        <span class="v"><NumChip value={metric(sub.cachedInputTokens)} tone="ok" title={metricTitle(sub.cachedInputTokens)} /></span>
                      </div>
                      <div class="ws-usage-cell">
                        <span class="k">{t('usage.reasoning')}</span>
                        <span class="v"><NumChip value={metric(sub.reasoningTokens)} title={metricTitle(sub.reasoningTokens)} /></span>
                      </div>
                      <div class="ws-usage-cell">
                        <span class="k">{t('usage.output')}</span>
                        <span class="v"><NumChip value={metric(sub.outputTokens)} title={metricTitle(sub.outputTokens)} /></span>
                      </div>
                      <div class="ws-usage-cell tone-total">
                        <span class="k">{t('usage.total')}</span>
                        <span class="v"><NumChip value={metric(sub.totalTokens)} tone="total" title={sub.totalTokens != null ? formatNumber(sub.totalTokens) : undefined} /></span>
                      </div>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </div>
    );
  }

  const errorBox = () => (
    <Show when={error()}>
      <div class="ws-usage-note error">
        <span>{error()}</span>
        <button class="link" onClick={() => void reload()}>
          {t('common.retry')}
        </button>
      </div>
    </Show>
  );

  return (
    <div class="ws-usage" aria-label={t('usage.title')}>
      <Show when={props.scope === 'all'}>
        <div class="ws-usage-summary">
          <div class="box">
            <span class="k">{t('usage.total')}</span>
            <span class="v"><NumChip value={formatTokenCompact(summary().total)} tone="total" /></span>
          </div>
          <div class="box">
            <span class="k">{t('usage.input')}</span>
            <span class="v"><NumChip value={summaryValue(summary().input)} /></span>
          </div>
          <div class="box tone-ok">
            <span class="k">{t('usage.cachedInput')}</span>
            <span class="v">
              <NumChip value={summaryValue(summary().cached)} tone="ok" />
              <Show when={cachePercent()}>{(value) => <NumChip value={value()} tone="ok" mini />}</Show>
            </span>
          </div>
          <div class="box">
            <span class="k">{t('usage.output')}</span>
            <span class="v"><NumChip value={summaryValue(summary().output)} /></span>
          </div>
          <div class="box">
            <span class="k">{t('usage.effectiveCost')}</span>
            <span class="v"><NumChip value={costValue(summary().cost)} /></span>
          </div>
        </div>
        <div class="ws-usage-hint">{t('usage.inputHint')}</div>
        <div class="ws-usage-hint">{t('usage.effectiveCostHint')}</div>
        <div class="ws-usage-search">
          <input
            value={keyword()}
            placeholder={t('usage.search')}
            onInput={(event) => setKeyword(event.currentTarget.value)}
          />
        </div>
        <div class="ws-usage-section">
          <b>{t('usage.allSessions')}</b>
          <span class="count">{t('usage.overviewCount', {
            sessions: summary().sessions,
            turns: summary().turns,
          })}</span>
          <span class="grow" />
          <button class="link" onClick={toggleAll}>
            {allCollapsed() ? t('usage.expandAll') : t('usage.collapseAll')}
          </button>
        </div>
      </Show>

      <Show when={props.scope === 'session'}>
        <div class="ws-usage-head">
          <div class="meta">
            <div class="title-row">
              <div class="title">{single()?.title ?? t('usage.currentSession')}</div>
              <button
                type="button"
                class="ws-usage-icon-btn ws-usage-refresh"
                classList={{ spinning: refreshing() }}
                title={t('common.refresh')}
                aria-label={t('common.refresh')}
                onClick={() => void refreshUsage()}
              >
                <Icon name="refresh" size={15} />
              </button>
            </div>
            <div class="sub">
              {t('usage.sessionSummary', {
                total: formatTokenCompact(single()?.totalTokens ?? 0),
                turns: summary().turns,
              })}
            </div>
          </div>
          <Show when={single()?.titleTokens ? single()!.titleTokens! > 0 : false}>
            <span class="chip" title={t('usage.titleTokensHint')}>
              {t('usage.titleTokens', { tokens: formatTokenCompact(single()!.titleTokens!) })}
            </span>
          </Show>
        </div>
        <div class="ws-usage-summary has-total">
          <div class="box">
            <span class="k">{t('usage.total')}</span>
            <span class="v"><NumChip value={formatTokenCompact(summary().total)} tone="total" /></span>
          </div>
          <div class="box">
            <span class="k">{t('usage.input')}</span>
            <span class="v"><NumChip value={summaryValue(summary().input)} /></span>
          </div>
          <div class="box tone-ok">
            <span class="k">{t('usage.cachedInput')}</span>
            <span class="v">
              <NumChip value={summaryValue(summary().cached)} tone="ok" />
              <Show when={cachePercent()}>{(value) => <NumChip value={value()} tone="ok" mini />}</Show>
            </span>
          </div>
          <div class="box">
            <span class="k">{t('usage.reasoning')}</span>
            <span class="v"><NumChip value={summaryValue(summary().reasoning)} /></span>
          </div>
          <div class="box">
            <span class="k">{t('usage.output')}</span>
            <span class="v"><NumChip value={summaryValue(summary().output)} /></span>
          </div>
          <div class="box">
            <span class="k">{t('usage.effectiveCost')}</span>
            <span class="v"><NumChip value={costValue(summary().cost)} /></span>
          </div>
        </div>
        <div class="ws-usage-hint">{t('usage.inputHint')}</div>
        <div class="ws-usage-hint">{t('usage.effectiveCostHint')}</div>
        <div
          class="ws-usage-context"
          classList={{ warn: contextTone() === 'warn', danger: contextTone() === 'danger' }}
        >
          <div class="ws-usage-context-top">
            <span class="ctx-label">{t('usage.currentContext')}</span>
            <span class="ctx-pct"><NumChip
              value={contextPercent() == null ? '—' : `${Math.round(contextPercent()!)}%`}
              title={contextTitle()}
            /></span>
            <span class="ctx-num"><NumChip
              value={`${latestContextTokens() == null ? '—' : formatTokenCompact(latestContextTokens()!)} / ${contextLimit() > 0 ? formatTokenCompact(contextLimit()) : '—'}`}
              tone="muted"
              mini
              title={contextTitle()}
            /></span>
            <span class="grow" />
            <button
              type="button"
              class="ws-usage-compress"
              aria-disabled={!canCompress()}
              title={compressTitle()}
              aria-label={t('usage.compressContext')}
              onClick={() => {
                if (!canCompress()) {
                  showToast(compressTitle(), 'info');
                  return;
                }
                void compressContext();
              }}
            >
              <Icon name="compress" size={13} class={compacting() ? 'spin' : undefined} />
              <span>{compacting() ? t('usage.compressing') : t('usage.compressContext')}</span>
            </button>
          </div>
          <div class="ws-usage-context-bar">
            <span style={{ width: `${contextPercent() ?? 0}%` }} />
          </div>
        </div>
      </Show>

      {errorBox()}

      <Show when={loading() && !single() && !overview()}>
        <div class="ws-usage-note">{t('common.loading')}</div>
      </Show>

      <Show when={props.scope === 'session' && runningSubAgents().length > 0}>
        <div class="ws-usage-section">
          <b>{t('usage.runningSubAgents')}</b>
          <span class="count">{runningSubAgents().length}</span>
        </div>
        <div class="ws-usage-running-list">
          <For each={runningSubAgents()}>
            {(sub) => (
              <div class="ws-usage-running-item">
                <span class="ws-usage-running-dot" aria-hidden="true" />
                <span class="ws-usage-running-name" title={sub.title}>
                  {sub.title}
                </span>
                <Show when={sub.agentType}>
                  <span class="ws-usage-running-type">{sub.agentType}</span>
                </Show>
                <button
                  type="button"
                  class="ws-usage-view-btn"
                  title={t('usage.viewSubAgentHint')}
                  onClick={() => setViewingSubAgent(sub)}
                >
                  <Icon name="eye" size={13} />
                  <span>{t('usage.viewSubAgent')}</span>
                </button>
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={props.scope === 'session'}>
        <div class="ws-usage-section">
          <b>{t('usage.turns')}</b>
          <span class="count">{summary().turns}</span>
        </div>
        <div class="ws-usage-turns">
          <For each={sessionTurns()}>{(item) => <TurnRow turn={item.turn} index={item.ordinal} />}</For>
        </div>
        <Show when={!loading() && (single()?.turns.length ?? 0) === 0}>
          <div class="ws-usage-note">{t('usage.noData')}</div>
        </Show>
      </Show>

      <Show when={props.scope === 'all'}>
        <For each={groups()}>
          {(group) => (
            <div class="ws-usage-group">
              <div class="ws-usage-group-head">
                <span>{group.workspaceId ? workspaceName(group.workspaceId) : t('usage.unassignedWorkspace')}</span>
                <span class="sum">{formatTokenCompact(group.total)}</span>
              </div>
              <Show when={group.aux}>
                {(aux) => (
                  <Show when={aux().totalTokens > 0}>
                    <div class="ws-usage-aux" title={t('usage.auxHint')}>
                      <span class="name">{t('usage.auxLabel')}</span>
                      <span class="sum">{formatTokenCompact(aux().totalTokens)}</span>
                    </div>
                  </Show>
                )}
              </Show>
              <For each={group.sessions}>
                {(session) => (
                  <div class="ws-usage-session" classList={{ open: !collapsed().has(session.sessionId) }}>
                    <button class="s-head" onClick={() => toggleSession(session.sessionId)}>
                      <span class="caret" classList={{ open: !collapsed().has(session.sessionId) }}>
                        ▸
                      </span>
                      <span class="name" title={session.title ?? ''}>
                        {session.title || t('usage.untitled')}
                      </span>
                      <span class="tok">{formatTokenCompact(session.totalTokens)}</span>
                    </button>
                    <Show when={!collapsed().has(session.sessionId)}>
                      <div class="s-body">
                        <div class="s-sub">
                          <span>{t('usage.sessionSummary', {
                            total: formatTokenCompact(session.totalTokens),
                            turns: session.turns.length,
                          })}</span>
                          <Show when={session.titleTokens ? session.titleTokens! > 0 : false}>
                            <span class="chip">
                              {t('usage.titleTokens', { tokens: formatTokenCompact(session.titleTokens!) })}
                            </span>
                          </Show>
                        </div>
                        <div class="ws-usage-section small">
                          <b>{t('usage.turns')}</b>
                          <span class="count">{session.turns.length}</span>
                        </div>
                        <For each={displayTurns(session.turns)}>
                          {(item) => <TurnRow turn={item.turn} index={item.ordinal} />}
                        </For>
                        <Show when={session.turns.length === 0}>
                          <div class="ws-usage-note">{t('usage.noData')}</div>
                        </Show>
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          )}
        </For>
        <Show when={!loading() && groups().length === 0}>
          <div class="ws-usage-note">{t('usage.noData')}</div>
        </Show>
      </Show>

      <Show when={viewingSubAgent()}>
        {(sub) => (
          <SubAgentActivityDialog
            sessionId={props.sessionId}
            subAgent={sub()}
            onClose={() => setViewingSubAgent(null)}
          />
        )}
      </Show>
    </div>
  );
}
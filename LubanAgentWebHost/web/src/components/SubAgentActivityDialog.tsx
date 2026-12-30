import {
  createEffect,
  createMemo,
  createSignal,
  Index,
  Match,
  on,
  onMount,
  Show,
  Switch,
  type Setter,
} from 'solid-js';

import { t } from '../i18n';
import type { SubAgentSummary } from '../lib/subAgent';
import { findSubAgentTool } from '../lib/subAgent';
import type { SubAgentActivityItem, ToolStatus } from '../stores/chat';
import { peekChat } from '../stores/chats';
import { Modal } from './Dialog';
import { Icon } from './Icons';
import { Markdown } from './Markdown';
import { ToolActionLine, ToolGroupPreview } from './ToolAction';

/** 弹窗里的一张子智能体工具卡。 */
interface SubAgentToolView {
  name: string;
  /** 参数摘要（框架侧已压缩成单行文本）。 */
  args: string;
  /** 结果摘要；尚未返回时为 undefined。 */
  result?: string;
  /** 结果以失败标记开头。 */
  failed: boolean;
}

/** 按发生顺序拼出的回复段落：思考 / 正文 / 连续工具调用。 */
interface ReplyBlock {
  kind: 'thinking' | 'text' | 'tools';
  text: string;
  tools: SubAgentToolView[];
}

/** 单行展示用：压掉空白并截断。 */
function compactText(text: string, max: number): string {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length > max ? `${oneLine.slice(0, max)}…` : oneLine;
}

/** 把子智能体活动流折叠成与会话页一致的回复段落。 */
function buildBlocks(activities: readonly SubAgentActivityItem[]): ReplyBlock[] {
  const blocks: ReplyBlock[] = [];
  let currentTools: SubAgentToolView[] | null = null;
  const toolByCallId = new Map<string, SubAgentToolView>();
  let lastTool: SubAgentToolView | null = null;

  for (const item of activities) {
    switch (item.kind) {
      case 'Thinking':
      case 'Text': {
        currentTools = null;
        const kind = item.kind === 'Thinking' ? 'thinking' : 'text';
        const last = blocks[blocks.length - 1];
        if (last && last.kind === kind) {
          last.text += item.content;
        } else {
          blocks.push({ kind, text: item.content, tools: [] });
        }
        break;
      }
      case 'ToolCall': {
        if (!currentTools) {
          currentTools = [];
          blocks.push({ kind: 'tools', text: '', tools: currentTools });
        }
        const tool: SubAgentToolView = {
          name: item.toolName || 'tool',
          args: item.content ?? '',
          failed: false,
        };
        currentTools.push(tool);
        lastTool = tool;
        if (item.activityCallId) toolByCallId.set(item.activityCallId, tool);
        break;
      }
      case 'ToolResult': {
        const target =
          (item.activityCallId ? toolByCallId.get(item.activityCallId) : undefined)
          ?? lastTool;
        if (!target || target.result !== undefined) break;
        target.result = item.content ?? '';
        target.failed = target.result.startsWith('❌');
        break;
      }
    }
  }
  return blocks;
}

/** 集合内切换一个元素；返回新集合用于信号更新。 */
function toggleInSet<T>(setter: Setter<ReadonlySet<T>>, value: T): void {
  setter((current) => {
    const next = new Set(current);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  });
}

/** 工具状态 → 顶部副标题文案（沿用工具卡的语言键）。 */
function statusLabel(status: ToolStatus): string {
  switch (status) {
    case 'done':
      return t('chat.statusDone');
    case 'failed':
      return t('chat.statusFailed');
    case 'denied':
      return t('chat.statusDenied');
    case 'cancelled':
      return t('chat.statusCancelled');
    case 'history':
      return t('chat.history');
    default:
      // 'running' 与将来新增的状态：按「进行中」叙述，比空着更不容易误导
      return t('chat.statusRunning');
  }
}

/** 弹窗内的一张工具卡：样式与参数 / 结果展开方式与会话页工具卡一致。 */
function SubAgentToolCard(props: {
  tool: () => SubAgentToolView;
  running: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const pending = () => props.tool().result === undefined;
  const state = () => {
    if (pending()) return props.running ? 'running' : 'cancelled';
    return props.tool().failed ? 'failed' : 'done';
  };
  const label = () =>
    state() === 'running'
      ? t('chat.statusRunning')
      : state() === 'cancelled'
        ? t('chat.statusCancelled')
        : state() === 'failed'
          ? t('chat.statusFailed')
          : t('chat.statusDone');

  return (
    <div class="tool-card" classList={{ 'is-running': state() === 'running' }}>
      <button
        type="button"
        class="tool-head"
        aria-expanded={props.open}
        onClick={() => props.onToggle()}
      >
        <Icon name={props.open ? 'triangle-up' : 'triangle-down'} size={12} />
        <ToolActionLine tool={{ name: props.tool().name, argsText: props.tool().args }} showRawName />
        <span class={`status ${state()}`}>{label()}</span>
      </button>
      <Show when={props.open}>
        <div class="tool-body">
          <div>
            <div class="tool-label">{t('chat.arguments')}</div>
            <pre class="tool-pre">{props.tool().args || t('chat.noArguments')}</pre>
          </div>
          <Show when={props.tool().result !== undefined}>
            <div>
              <div class="tool-label">{t('chat.resultSummary')}</div>
              <pre class="tool-pre">{props.tool().result}</pre>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
}

/**
 * 子智能体正在处理的内容弹窗。
 *
 * 内容取会话池里该 TaskSubAgent 调用的活动流（思考 / 正文 / 工具调用与结果），排版复用会话页助手回复的样式；
 * 上方展示任务指令，底部支持跟随最新。运行中与已结束的子智能体共用同一个弹窗：
 * 状态由所属 TaskSubAgent 工具卡决定，已结束时不再显示实时步骤行。
 */
export function SubAgentActivityDialog(props: {
  /** 会话标识：用于从会话池读取该子智能体的实时活动。 */
  sessionId: string;
  /** 正在查看的子智能体。 */
  subAgent: SubAgentSummary;
  onClose: () => void;
}) {
  const [follow, setFollow] = createSignal(true);
  const [openThinking, setOpenThinking] = createSignal<ReadonlySet<number>>(new Set());
  const [closedToolGroups, setClosedToolGroups] = createSignal<ReadonlySet<number>>(new Set());
  const [openTools, setOpenTools] = createSignal<ReadonlySet<string>>(new Set());
  let contentEl!: HTMLDivElement;

  const chat = () => peekChat(props.sessionId);
  const liveStatus = createMemo<ToolStatus | undefined>(() => {
    const store = chat();
    if (!store) return undefined;
    return findSubAgentTool(store.items(), props.subAgent.callId)?.status;
  });
  /**
   * 状态取会话池里的实时工具卡，查不到时退到打开弹窗时的快照。
   * 不能一律按「运行中」兜底：已结束的子智能体若工具卡缺失，会一直被标成还在跑。
   */
  const status = (): ToolStatus => liveStatus() ?? props.subAgent.status;
  const running = () => status() === 'running';

  /** 空态按状态分开说：运行中是「刚派发还没吐首帧」，已结束才是「本次没有可展示的活动」。 */
  const emptyText = () => (running() ? t('chat.subAgentDispatched') : t('chat.subAgentNoActivity'));

  const activities = createMemo<SubAgentActivityItem[]>(() => {
    const store = chat();
    if (!store) return [];
    return store.subAgentActivities()[props.subAgent.callId] ?? [];
  });

  const blocks = createMemo<ReplyBlock[]>(() => buildBlocks(activities()));

  /** 当前正在等待结果的工具（最后一个工具段里尚未返回的调用）。 */
  const pendingTool = createMemo<SubAgentToolView | null>(() => {
    const list = blocks();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const block = list[i];
      if (block.kind !== 'tools') return null;
      for (let j = block.tools.length - 1; j >= 0; j -= 1) {
        if (block.tools[j].result === undefined) return block.tools[j];
      }
      return null;
    }
    return null;
  });

  const subtitle = () => {
    const parts = [statusLabel(status())];
    if (props.subAgent.agentType) parts.push(props.subAgent.agentType);
    if (props.subAgent.modelName) parts.push(props.subAgent.modelName);
    return parts.join(' · ');
  };

  const scrollToEnd = () => {
    const scroller = contentEl?.closest('.dialog-body') as HTMLElement | null;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  };

  onMount(() => {
    requestAnimationFrame(scrollToEnd);
  });

  // 活动流有新帧时跟随到底部；用户取消「跟随最新」后不再强制滚动
  createEffect(
    on(
      activities,
      () => {
        if (!follow()) return;
        requestAnimationFrame(scrollToEnd);
      },
      { defer: true },
    ),
  );

  const toolKey = (blockIndex: number, toolIndex: number) => `${blockIndex}:${toolIndex}`;

  return (
    <Modal
      title={props.subAgent.title}
      subtitle={subtitle()}
      wide
      onClose={props.onClose}
      footer={
        <div class="sa-footer">
          <label class="sa-follow">
            <input
              type="checkbox"
              checked={follow()}
              onChange={(event) => setFollow(event.currentTarget.checked)}
            />
            <span>{t('usage.followLatest')}</span>
          </label>
          <span class="sa-footer-spacer" />
          <button class="btn ghost" onClick={props.onClose}>
            {t('common.close')}
          </button>
        </div>
      }
    >
      <div class="sa-dialog" ref={contentEl}>
        <Show when={props.subAgent.prompt}>
          <details class="sa-prompt">
            <summary>
              <span class="sa-prompt-label">{t('chat.subAgentTask')}</span>
              <span class="sa-prompt-preview">{compactText(props.subAgent.prompt, 80)}</span>
            </summary>
            <div class="sa-prompt-text">{props.subAgent.prompt}</div>
          </details>
        </Show>

        <div class="sa-reply">
          <Show
            when={blocks().length > 0}
            fallback={<div class="sa-empty">{emptyText()}</div>}
          >
            <Index each={blocks()}>
              {(block, blockIndex) => (
                <Switch>
                  <Match when={block().kind === 'thinking'}>
                    <div class="thinking">
                      <button
                        type="button"
                        class="fold-head"
                        aria-expanded={openThinking().has(blockIndex)}
                        onClick={() => toggleInSet(setOpenThinking, blockIndex)}
                      >
                        <Icon
                          name={openThinking().has(blockIndex) ? 'triangle-up' : 'triangle-down'}
                          size={12}
                        />
                        <span class="fold-label">{t('chat.thinking')}</span>
                      </button>
                      <Show when={openThinking().has(blockIndex)}>
                        <div class="thinking-body">{block().text}</div>
                      </Show>
                    </div>
                  </Match>

                  <Match when={block().kind === 'text'}>
                    <div class="assistant-text">
                      <Markdown text={block().text} />
                    </div>
                  </Match>

                  <Match when={block().kind === 'tools'}>
                    <div
                      class="tool-group"
                      classList={{
                        'is-live': running() && block().tools.some((tool) => tool.result === undefined),
                      }}
                    >
                      <button
                        type="button"
                        class="fold-head"
                        aria-expanded={!closedToolGroups().has(blockIndex)}
                        onClick={() => toggleInSet(setClosedToolGroups, blockIndex)}
                      >
                        <Icon
                          name={!closedToolGroups().has(blockIndex) ? 'triangle-up' : 'triangle-down'}
                          size={12}
                        />
                        <span class="fold-label">{t('chat.toolCalls')}</span>
                        <span class="faint count-label">
                          {t('chat.toolCount', { count: block().tools.length })}
                        </span>
                        <ToolGroupPreview
                          tools={block().tools.map((tool) => ({ name: tool.name, argsText: tool.args }))}
                        />
                      </button>
                      <Show when={!closedToolGroups().has(blockIndex)}>
                        <div class="tool-group-body">
                          <Index each={block().tools}>
                            {(tool, toolIndex) => (
                              <SubAgentToolCard
                                tool={tool}
                                running={running()}
                                open={openTools().has(toolKey(blockIndex, toolIndex))}
                                onToggle={() => toggleInSet(setOpenTools, toolKey(blockIndex, toolIndex))}
                              />
                            )}
                          </Index>
                        </div>
                      </Show>
                    </div>
                  </Match>
                </Switch>
              )}
            </Index>
          </Show>

          {/* 空态已经说了「已派发，等待首个动作」，此时不再叠一条实时步骤行 */}
          <Show when={running() && blocks().length > 0}>
            <div class="sa-live-step">
              <span class="sa-live-dot" aria-hidden="true" />
              <Show when={pendingTool()} fallback={<span>{t('usage.subAgentWorking')}</span>}>
                {(tool) => (
                  <span class="sa-live-text">
                    {t('usage.subAgentExecuting', { name: tool().name })}
                    <Show when={compactText(tool().args, 60)}>
                      <span class="sa-live-detail"> · {compactText(tool().args, 60)}</span>
                    </Show>
                  </span>
                )}
              </Show>
            </div>
          </Show>
        </div>
      </div>
    </Modal>
  );
}

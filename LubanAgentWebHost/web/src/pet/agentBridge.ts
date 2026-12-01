import { createEffect, createRoot } from 'solid-js';

import { getChat } from '../stores/chats';
import type { ChatItem } from '../stores/chat';

/** 情绪集：用户已定 7 种（「生气」并入「愤怒」，空出的槽位给「好奇」）。 */
export type PetMood = 'idle' | 'focus' | 'happy' | 'angry' | 'bored' | 'curious' | 'cry';

/** 动作标识；仅含首版已实现动作，二期动作在此追加即可。 */
export type PetAction =
  | 'sit'
  | 'lie'
  | 'walk'
  | 'run'
  | 'groom'
  | 'scratch'
  | 'yawn'
  | 'sleep'
  | 'hunt'
  | 'eat'
  | 'drink'
  | 'travel'
  | 'stretch'
  | 'knead'
  | 'bark'
  | 'wag'
  | 'sniff'
  | 'ball'
  | 'chew';

export interface AgentSnapshot {
  streaming: boolean;
  awaitingConfirm: boolean;
  awaitingQuestion: boolean;
  /** 本轮出现过工具失败/拒绝（`ToolStatus` 的 failed/denied）。 */
  toolFailed: boolean;
  /** 本轮刚正常结束；读取后由消费方清位。 */
  roundDone: boolean;
}

const EMPTY: AgentSnapshot = {
  streaming: false,
  awaitingConfirm: false,
  awaitingQuestion: false,
  toolFailed: false,
  roundDone: false,
};

export type AgentListener = (snapshot: AgentSnapshot) => void;

const listeners = new Set<AgentListener>();
let latest: AgentSnapshot = { ...EMPTY };

/** 逐项扫描当前会话消息，判定本轮是否出现工具失败/拒绝。 */
function hasToolFailure(items: ChatItem[]): boolean {
  for (const item of items) {
    if (item.kind !== 'assistant') continue;
    for (const block of item.blocks) {
      if (block.kind !== 'tool') continue;
      if (block.tool.status === 'failed' || block.tool.status === 'denied') return true;
    }
  }
  return false;
}

export function getAgentSnapshot(): AgentSnapshot {
  return latest;
}

export function subscribeAgent(listener: AgentListener): () => void {
  listeners.add(listener);
  listener(latest);
  return () => listeners.delete(listener);
}

function publish(next: AgentSnapshot): void {
  latest = next;
  for (const listener of listeners) listener(next);
}

/**
 * 订阅指定会话，把对话状态折算成桌宠可消费的快照。
 *
 * 返回退订函数；会话切换时由调用方（外壳组件）重新订阅。
 * 只在状态真正变化时 publish，避免流式期间每帧都触发情绪重算。
 */
export function watchSession(sessionId: string): () => void {
  let stop: (() => void) | null = null;
  let previousStreaming = false;

  createRoot((dispose) => {
    const chat = getChat(sessionId);

    createEffect(() => {
      const streaming = chat.streaming();
      const confirmation = chat.confirmation();
      const pendingQuestion = chat.pendingQuestion();
      const items = chat.items();

      const failed = hasToolFailure(items);
      // 流式由真转假 = 回合结束；失败回合不算「开心」
      const roundDone = previousStreaming && !streaming && !failed;
      previousStreaming = streaming;

      const next: AgentSnapshot = {
        streaming,
        awaitingConfirm: Boolean(confirmation),
        awaitingQuestion: Boolean(pendingQuestion),
        toolFailed: failed,
        roundDone,
      };

      if (
        next.streaming !== latest.streaming ||
        next.awaitingConfirm !== latest.awaitingConfirm ||
        next.awaitingQuestion !== latest.awaitingQuestion ||
        next.toolFailed !== latest.toolFailed ||
        next.roundDone !== latest.roundDone
      ) {
        publish(next);
      }
    });

    stop = dispose;
  });

  return () => {
    stop?.();
    stop = null;
    publish({ ...EMPTY });
  };
}

/**
 * 把快照折算成情绪。
 *
 * 优先级：待确认/待回答 → 好奇；工具失败 → 愤怒；流式进行中 → 专注；回合刚结束 → 开心；
 * 其余交给 `behavior.ts` 的时间轴判定（发呆/无聊），这里只回 `null` 表示「无事件驱动」。
 */
export function moodFromSnapshot(snapshot: AgentSnapshot): PetMood | null {
  if (snapshot.awaitingConfirm || snapshot.awaitingQuestion) return 'curious';
  if (snapshot.toolFailed) return 'angry';
  if (snapshot.streaming) return 'focus';
  if (snapshot.roundDone) return 'happy';
  return null;
}
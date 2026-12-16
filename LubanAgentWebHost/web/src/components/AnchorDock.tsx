import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, untrack } from 'solid-js';
import type { ChatItem } from '../stores/chat';

interface AnchorTurn {
  id: string;
  text: string;
  /** 原始用户输入文本：用于先比较是否变化，未变时跳过 anchorText 全文扫描。 */
  rawText: string;
}

interface AnchorDockProps {
  /** 当前会话的消息列表（历史 + 实时） */
  items: () => readonly ChatItem[];
  /** 滚动容器，用于 scrollspy 与点击定位 */
  scroller: () => HTMLDivElement | undefined;
}

/** 面板最多显示 7 条：以当前选中刻度为中心，左右各 3 条，随选中项轮换。 */
const SLOT_RADIUS = 3;
/** 刻度纵向步长上限；会话过长时按比例压缩，轨道总高不超过 RAIL_MAX_SPAN。 */
const RAIL_STEP_MAX = 14;
const RAIL_MAX_SPAN = 220;
const TICK_HEIGHT = 4;
/** 轨道上下留白（与 .anchor-rail 的 padding 无关，这里只用于几何换算）。 */
const RAIL_PAD_Y = 16;
const PANEL_GAP = 6;
const PANEL_H_ACTIVE = 42;
const PANEL_H_NEAR = 32;
const PANEL_H_FAR = 26;
const PANEL_W_ACTIVE = 330;
const PANEL_W_NEAR = 248;
const PANEL_W_FAR = 176;
const CLOSE_DELAY_MS = 140;
const PANEL_LEAVE_MS = 240;

interface PanelRecord {
  el: HTMLButtonElement;
  span: HTMLSpanElement;
  turnId: string;
}

function anchorText(item: Extract<ChatItem, { kind: 'user' }>): string {
  const text = item.text.trim();
  if (text) return text.replace(/\s+/g, ' ');
  if (item.attachments.length > 0) {
    const names = item.attachments
      .map((a) => a.FileName ?? a.SourcePath ?? '')
      .filter((name) => name.length > 0);
    if (names.length > 0) return names.join(' · ');
  }
  return '—';
}

export function AnchorDock(props: AnchorDockProps) {
  let railEl!: HTMLDivElement;
  let panelsEl!: HTMLDivElement;
  const panelMap = new Map<number, PanelRecord>();
  const flashTimers = new WeakMap<HTMLElement, number>();

  let closeTimer = 0;
  let cleanupTimer = 0;
  let rafId = 0;
  let disposed = false;

  /** 缓存用户轮次对象，流式帧只更新助手消息时保持引用稳定，避免刻度反复重建。 */
  const turns = createMemo<AnchorTurn[]>((prev) => {
    const list: AnchorTurn[] = [];
    const prevMap = new Map(prev?.map((turn) => [turn.id, turn]) ?? []);
    let changed = !prev;
    for (const item of props.items()) {
      if (item.kind !== 'user') continue;
      const cached = prevMap.get(item.id);
      prevMap.delete(item.id);
      if (cached && cached.rawText === item.text) {
        list.push(cached);
      } else {
        list.push({ id: item.id, text: anchorText(item), rawText: item.text });
        changed = true;
      }
    }
    if (prevMap.size > 0) changed = true;
    if (!changed && prev && prev.length === list.length) {
      let sameOrder = true;
      for (let i = 0; i < list.length; i += 1) {
        if (prev[i] !== list[i]) { sameOrder = false; break; }
      }
      if (sameOrder) return prev;
    }
    return list;
  });

  const [active, setActive] = createSignal(0);
  const [open, setOpen] = createSignal(false);

  const count = () => turns().length;
  /**
   * 每格刻度的纵向步长：短会话保持 14px 舒适间距，长会话按比例压缩（可小于 2px），
   * 轨道总高始终封顶在 RAIL_MAX_SPAN + 上下留白，不随轮次无限增长。
   */
  const step = createMemo(() => {
    const n = count();
    if (n <= 1) return 0;
    return Math.min(RAIL_STEP_MAX, RAIL_MAX_SPAN / (n - 1));
  });
  const railHeight = createMemo(() => {
    const n = count();
    if (n <= 0) return 0;
    return RAIL_PAD_Y * 2 + (n - 1) * step() + TICK_HEIGHT;
  });

  function clampIndex(index: number): number {
    return Math.max(0, Math.min(Math.max(0, count() - 1), index));
  }

  /** 目标消息节点：用当前 turns 里的 id 在滚动容器里找 */
  function findNode(id: string): HTMLElement | null {
    const el = props.scroller();
    if (!el) return null;
    return el.querySelector<HTMLElement>(`.msg-user[data-msg-id="${CSS.escape(id)}"]`);
  }

  function computeScrollActive(): number {
    const el = props.scroller();
    const list = turns();
    if (!el || list.length === 0) return 0;
    const threshold = el.scrollTop + Math.min(140, el.clientHeight * 0.32);
    const cache = new Map<string, number>();
    for (const node of el.querySelectorAll<HTMLElement>('.msg-user[data-msg-id]')) {
      const id = node.dataset.msgId;
      if (id) cache.set(id, node.offsetTop);
    }
    let idx = 0;
    for (let i = 0; i < list.length; i += 1) {
      const top = cache.get(list[i].id);
      if (top != null && top <= threshold) idx = i;
    }
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) idx = list.length - 1;
    return idx;
  }

  function flash(node: HTMLElement): void {
    const prevTimer = flashTimers.get(node);
    if (prevTimer) window.clearTimeout(prevTimer);
    node.classList.remove('anchor-target-flash');
    void node.offsetWidth;
    node.classList.add('anchor-target-flash');
    const timer = window.setTimeout(() => {
      node.classList.remove('anchor-target-flash');
      flashTimers.delete(node);
    }, 1600);
    flashTimers.set(node, timer);
  }

  function jumpTo(index: number): void {
    const el = props.scroller();
    const turn = turns()[clampIndex(index)];
    if (!el || !turn) return;
    const node = findNode(turn.id);
    if (!node) return;
    el.scrollTo({ top: Math.max(0, node.offsetTop - 16), behavior: 'smooth' });
    setActive(clampIndex(index));
    flash(node);
  }

  /* ── 面板 DOM 管理（最多 7 个，随选中项轮换） ─────────────────────── */

  function hidePanel(rec: PanelRecord): void {
    rec.el.style.opacity = '0';
    rec.el.style.pointerEvents = 'none';
    rec.el.style.transform = 'translateX(12px)';
  }

  function createPanel(index: number, turn: AnchorTurn): PanelRecord {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'anchor-item';
    const span = document.createElement('span');
    span.className = 'txt';
    span.textContent = turn.text;
    el.appendChild(span);
    el.title = turn.text;
    el.addEventListener('mouseenter', () => {
      // 只负责保持展开：选中项严格由细刻度轨道上的光标位置驱动。
      // 若在面板上改写选中项，光标停在两块面板之间会来回触发重排，产生抖动。
      window.clearTimeout(closeTimer);
    });
    el.addEventListener('mouseleave', scheduleClose);
    el.addEventListener('click', (event) => {
      event.stopPropagation();
      jumpTo(index);
      closeDockNow();
    });
    panelsEl.appendChild(el);
    const rec: PanelRecord = { el, span, turnId: turn.id };
    panelMap.set(index, rec);
    return rec;
  }

  function syncPanels(list: AnchorTurn[], activeIndex: number): void {
    const scroller = props.scroller();
    const maxW = Math.max(170, Math.min(PANEL_W_ACTIVE, (scroller?.clientWidth ?? window.innerWidth) - 96));
    const widthScale = maxW / PANEL_W_ACTIVE;
    const start = Math.max(0, activeIndex - SLOT_RADIUS);
    const end = Math.min(list.length - 1, activeIndex + SLOT_RADIUS);

    // 离开轮换窗口的面板立即回收，保证任何时刻可见面板 ≤ 7
    for (const [index, rec] of [...panelMap]) {
      if (index < start || index > end) {
        rec.el.remove();
        panelMap.delete(index);
      }
    }

    const heights = new Map<number, number>();
    const widths = new Map<number, number>();
    const opacities = new Map<number, number>();
    for (let j = start; j <= end; j += 1) {
      const d = Math.abs(j - activeIndex);
      heights.set(j, d === 0 ? PANEL_H_ACTIVE : d === 1 ? PANEL_H_NEAR : PANEL_H_FAR);
      widths.set(j, Math.round((d === 0 ? PANEL_W_ACTIVE : d === 1 ? PANEL_W_NEAR : PANEL_W_FAR) * widthScale));
      opacities.set(j, d === 0 ? 1 : d === 1 ? 0.66 : d === 2 ? 0.42 : 0.24);
    }

    const anchorY = RAIL_PAD_Y + activeIndex * step() + TICK_HEIGHT / 2;
    const tops = new Map<number, number>();
    tops.set(activeIndex, anchorY - (heights.get(activeIndex) ?? PANEL_H_ACTIVE) / 2);
    for (let j = activeIndex - 1; j >= start; j -= 1) {
      tops.set(j, (tops.get(j + 1) ?? anchorY) - PANEL_GAP - (heights.get(j) ?? PANEL_H_FAR));
    }
    for (let j = activeIndex + 1; j <= end; j += 1) {
      tops.set(j, (tops.get(j - 1) ?? anchorY) + (heights.get(j - 1) ?? PANEL_H_FAR) + PANEL_GAP);
    }

    for (let j = start; j <= end; j += 1) {
      const turn = list[j];
      let rec = panelMap.get(j);
      let created = false;
      if (!rec) {
        rec = createPanel(j, turn);
        created = true;
      } else if (rec.turnId !== turn.id) {
        // 会话切换后沿用槽位元素，刷新为新的轮次内容
        rec.turnId = turn.id;
        rec.span.textContent = turn.text;
        rec.el.title = turn.text;
      }
      const top = tops.get(j) ?? 0;
      const width = widths.get(j) ?? PANEL_W_FAR;
      const height = heights.get(j) ?? PANEL_H_FAR;
      if (created) {
        // 初始定位先落位但保持透明，再触发进入过渡，避免从原点飞入
        rec.el.style.top = `${top}px`;
        rec.el.style.width = `${width}px`;
        rec.el.style.height = `${height}px`;
        void rec.el.offsetWidth;
      }
      rec.el.style.top = `${top}px`;
      rec.el.style.width = `${width}px`;
      rec.el.style.height = `${height}px`;
      rec.el.style.opacity = String(opacities.get(j) ?? 0);
      rec.el.style.pointerEvents = 'auto';
      rec.el.style.transform = 'none';
      rec.el.classList.toggle('active', j === activeIndex);
    }
  }

  function openDock(initial?: number): void {
    window.clearTimeout(closeTimer);
    if (open()) return;
    if (initial != null) setActive(clampIndex(initial));
    setOpen(true);
  }

  function scheduleClose(): void {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!open()) return;
      setOpen(false);
      setActive(computeScrollActive());
    }, CLOSE_DELAY_MS);
  }

  function closeDockNow(): void {
    window.clearTimeout(closeTimer);
    if (!open()) return;
    setOpen(false);
  }

  /** 光标在刻度轨道上移动：按最近的刻度切换选中项，驱动面板放大 / 位移 / 变透明。 */
  function activeIndexAt(clientY: number): number {
    if (!railEl) return 0;
    const rect = railEl.getBoundingClientRect();
    const y = clientY - rect.top - RAIL_PAD_Y - TICK_HEIGHT / 2;
    const n = count();
    if (n <= 1 || step() <= 0) return 0;
    return clampIndex(Math.round(y / step()));
  }

  // 面板随 open / active / turns 更新；关闭态延迟清理 DOM
  createEffect(() => {
    const list = turns();
    if (!open()) {
      for (const rec of panelMap.values()) hidePanel(rec);
      window.clearTimeout(cleanupTimer);
      cleanupTimer = window.setTimeout(() => {
        if (disposed || open()) return;
        for (const rec of panelMap.values()) rec.el.remove();
        panelMap.clear();
      }, PANEL_LEAVE_MS);
      return;
    }
    window.clearTimeout(cleanupTimer);
    const index = clampIndex(active());
    if (index !== active()) setActive(index);
    syncPanels(list, index);
  });

  // 轮次列表变化（会话切换 / 历史加载）时校准选中项；
  // 只响应 turns()，不跟踪 open（untrack）：关闭导航时不能用平滑滚动尚未移动的旧位置覆盖点击选中项
  createEffect(() => {
    turns();
    if (untrack(open)) return;
    setActive(computeScrollActive());
  });

  onMount(() => {
    const el = props.scroller();
    if (el) {
      const onScroll = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (open()) return;
          setActive(computeScrollActive());
        });
      };
      el.addEventListener('scroll', onScroll, { passive: true });
      onCleanup(() => el.removeEventListener('scroll', onScroll));
    }
    onCleanup(() => {
      disposed = true;
      window.clearTimeout(closeTimer);
      window.clearTimeout(cleanupTimer);
      if (rafId) cancelAnimationFrame(rafId);
      for (const rec of panelMap.values()) rec.el.remove();
      panelMap.clear();
    });
    setActive(computeScrollActive());
  });

  return (
    <Show when={count() > 0}>
      <div
        class="anchor-dock"
        classList={{ open: open() }}
        style={{ height: `${railHeight()}px` }}
      >
        <div
          class="anchor-rail"
          ref={railEl}
          onMouseEnter={() => openDock()}
          onMouseLeave={scheduleClose}
          onMouseMove={(event) => {
            if (!open()) openDock();
            setActive(activeIndexAt(event.clientY));
          }}
          onClick={(event) => {
            const index = activeIndexAt(event.clientY);
            jumpTo(index);
            closeDockNow();
          }}
        >
          <For each={turns()}>
            {(turn, index) => (
              <span
                class="anchor-tick"
                classList={{ active: active() === index() }}
                style={{ top: `${RAIL_PAD_Y + index() * step()}px` }}
                data-anchor-tick={turn.id}
              />
            )}
          </For>
        </div>
        <div class="anchor-panels" ref={panelsEl} />
      </div>
    </Show>
  );
}

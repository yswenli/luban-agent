import { createEffect, createSignal, onCleanup, onMount } from 'solid-js';

import { PetBehavior } from './behavior';
import { PetEngine } from './engineAdapter';
import { subscribeAgent, watchSession } from './agentBridge';
import { catAudio } from './engine/kuro/audio';
import { loadSettings, saveSettings, SCALE_MAX, SCALE_MIN, type DeskPetSettings, type PetEdge } from './storage';

/** 双击窗口与位移阈值：两次 pointerup 间隔 ≤300ms 且位移 ≤6px 才算双击。 */
const DOUBLE_TAP_MS = 300;
const TAP_SLOP_PX = 6;
/** 距视口边缘多少像素内松手算贴边停靠。 */
const EDGE_SNAP_PX = 40;
/** 贴边后鼠标离开多久恢复。 */
const PEEK_RESTORE_MS = 1500;
/** 画布基准尺寸；`scale` 在此基础上缩放。 */
const BASE_W = 260;
const BASE_H = 300;
/** 走与跑的水平漫游速度（px/秒）。 */
const WALK_SPEED = 42;
const RUN_SPEED = 130;

export interface DeskPetProps {
  settings: DeskPetSettings;
  onChange: (next: DeskPetSettings) => void;
  /** 当前会话；无会话时不订阅 Agent 事件（桌宠仍显示）。 */
  sessionId: string | null;
}

/**
 * 桌宠浮层。
 *
 * 只负责 DOM 与指针事件，动作/情绪决策在 `behavior.ts`，引擎调用在 `engineAdapter.ts`。
 * 卸载时必须 `dispose()` 引擎，否则切换会话会累积 WebGL 上下文。
 */
export function DeskPet(props: DeskPetProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let hostRef: HTMLDivElement | undefined;
  let engine: PetEngine | null = null;
  let behavior: PetBehavior | null = null;
  let tickTimer: number | null = null;
  let peekTimer: number | null = null;

  const [pos, setPos] = createSignal({ x: props.settings.x, y: props.settings.y });
  const [dragging, setDragging] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);

  // 拖拽过程中的临时量
  let dragStartX = 0;
  let dragStartY = 0;
  let originX = 0;
  let originY = 0;
  let moved = false;
  let lastTapAt = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  let singleTapTimer: number | null = null;

  // 走/跑漫游：外壳移动容器，引擎只负责四爪步态（引擎每帧覆盖 catRoot.position，改不了位移）
  let roamRaf: number | null = null;
  let roamDir = 1;
  let roamSpeed = 0;
  let roamLastMs = 0;
  /** 漫游是否真的移动过；只有移动过才需要落盘，避免每轮动作都写 localStorage。 */
  let roamMoved = false;

  function size(): { w: number; h: number } {
    return {
      w: Math.round(BASE_W * props.settings.scale),
      h: Math.round(BASE_H * props.settings.scale),
    };
  }

  /** 把位置限制在视口内，保证宠物不会被拖出可视区。 */
  function clampPos(x: number, y: number): { x: number; y: number } {
    const { w, h } = size();
    const maxX = Math.max(0, window.innerWidth - w);
    const maxY = Math.max(0, window.innerHeight - h);
    return {
      x: Math.min(maxX, Math.max(0, x)),
      y: Math.min(maxY, Math.max(0, y)),
    };
  }

  function persist(next: Partial<DeskPetSettings>): void {
    props.onChange({ ...props.settings, ...next });
  }

  /** 启动水平漫游；已在漫游时只改速度。速度为 0 表示停止。 */
  function setRoam(speed: number): void {
    if (speed <= 0) {
      stopRoam();
      return;
    }
    roamSpeed = speed;
    if (roamRaf !== null) return;
    roamMoved = false;
    roamLastMs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - roamLastMs) / 1000);
      roamLastMs = now;
      const { w } = size();
      const maxX = Math.max(0, window.innerWidth - w);
      let nextX = pos().x + roamDir * roamSpeed * dt;
      // 碰到视口左右边界就折返，避免走出屏幕
      if (nextX <= 0) {
        nextX = 0;
        roamDir = 1;
      } else if (nextX >= maxX) {
        nextX = maxX;
        roamDir = -1;
      }
      setPos({ x: nextX, y: pos().y });
      roamMoved = true;
      roamRaf = requestAnimationFrame(step);
    };
    roamRaf = requestAnimationFrame(step);
  }

  /** 停止漫游并落盘最终位置。 */
  function stopRoam(): void {
    if (roamRaf !== null) {
      cancelAnimationFrame(roamRaf);
      roamRaf = null;
    }
    roamSpeed = 0;
    if (!roamMoved) return;
    roamMoved = false;
    const current = pos();
    persist({ x: current.x, y: current.y });
  }

  onMount(() => {
    if (!canvasRef) return;
    engine = new PetEngine(canvasRef, props.settings.species);
    behavior = new PetBehavior({
      play: (action) => {
        engine?.play(action);
        // 走/跑时由外壳平移容器；其余动作立即停下漫游
        if (action === 'walk') setRoam(WALK_SPEED * props.settings.scale);
        else if (action === 'run') setRoam(RUN_SPEED * props.settings.scale);
        else stopRoam();
      },
      mood: (mood) => {
        engine?.mood(mood);
        stopRoam();
      },
    });

    catAudio.setEnabled(props.settings.sound);
    engine.setPowerSave(props.settings.powerSave);

    // 首帧后再 start：等布局完成，resize 读到正确容器尺寸
    requestAnimationFrame(() => {
      engine?.start();
      behavior?.start();
      setLoaded(true);
    });

    // 每秒推进一次时间轴；页面隐藏时停掉（与引擎暂停一致）
    tickTimer = window.setInterval(() => {
      if (document.hidden) return;
      behavior?.tick();
    }, 1000);

    const onVisibility = () => {
      if (document.hidden) engine?.stop();
      else engine?.start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onWindowMove = (event: PointerEvent) => {
      if (!engine || !canvasRef) return;
      const rect = canvasRef.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
      const relY = (event.clientY - rect.top) / Math.max(1, rect.height);
      const overCat = relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1;
      engine.onWindowCursor(relX, relY, overCat);
    };
    window.addEventListener('pointermove', onWindowMove);

    onCleanup(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onWindowMove);
      if (tickTimer !== null) window.clearInterval(tickTimer);
      if (peekTimer !== null) window.clearTimeout(peekTimer);
      if (singleTapTimer !== null) window.clearTimeout(singleTapTimer);
      if (roamRaf !== null) cancelAnimationFrame(roamRaf);
      roamRaf = null;
      engine?.dispose();
      engine = null;
      behavior = null;
    });
  });

  // 会话切换：换订阅，避免一直监听旧会话
  createEffect(() => {
    const sessionId = props.sessionId;
    if (!sessionId) return;
    const stopWatch = watchSession(sessionId);
    const stopAgent = subscribeAgent((snapshot) => behavior?.onAgent(snapshot));
    onCleanup(() => {
      stopAgent();
      stopWatch();
    });
  });

  // 设置变化即时生效
  createEffect(() => {
    const settings = props.settings;
    if (!loaded()) return;
    catAudio.setEnabled(settings.sound);
    engine?.setPowerSave(settings.powerSave);
    engine?.applySpecies(settings.species);
    // 尺寸变化后必须 resize，否则画布仍是旧尺寸
    requestAnimationFrame(() => engine?.resize());
  });

  function onPointerDown(event: PointerEvent): void {
    if (!hostRef) return;
    event.preventDefault();
    hostRef.setPointerCapture(event.pointerId);
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    const current = pos();
    originX = current.x;
    originY = current.y;
    moved = false;
  }

  function onPointerMove(event: PointerEvent): void {
    if (!hostRef || !hostRef.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    if (!moved && Math.hypot(dx, dy) > TAP_SLOP_PX) {
      moved = true;
      setDragging(true);
      engine?.setDragging(true);
      stopRoam();
    }
    if (!moved) return;
    const next = clampPos(originX + dx, originY + dy);
    setPos(next);
    engine?.updateDragVelocity(dx);
  }

  function onPointerUp(event: PointerEvent): void {
    if (!hostRef) return;
    hostRef.releasePointerCapture?.(event.pointerId);

    if (moved) {
      setDragging(false);
      engine?.setDragging(false);
      finishDrag();
      return;
    }

    handleTap(event.clientX, event.clientY);
  }

  /** 松手后判定是否贴边停靠。 */
  function finishDrag(): void {
    const current = pos();
    const { w } = size();
    const nearLeft = current.x <= EDGE_SNAP_PX;
    const nearRight = current.x + w >= window.innerWidth - EDGE_SNAP_PX;
    let edge: PetEdge = 'none';
    let snappedX = current.x;
    if (nearLeft) {
      edge = 'left';
      snappedX = 0;
    } else if (nearRight) {
      edge = 'right';
      snappedX = Math.max(0, window.innerWidth - w);
    }

    if (edge !== 'none') {
      const next = { x: snappedX, y: current.y };
      setPos(next);
      engine?.setPeekEdge(edge);
      persist({ x: next.x, y: next.y, edge });
      schedulePeekRestore();
    } else {
      persist({ x: current.x, y: current.y, edge: 'none' });
    }
  }

  /** 鼠标离开边缘 1.5 秒后恢复常态。 */
  function schedulePeekRestore(): void {
    if (peekTimer !== null) window.clearTimeout(peekTimer);
    peekTimer = window.setTimeout(() => {
      engine?.setPeekEdge('none');
      persist({ edge: 'none' });
      peekTimer = null;
    }, PEEK_RESTORE_MS);
  }

  /**
   * 单击/双击判定。
   *
   * 不用引擎的 `onCatTapAtClientPoint`——它内部立即触发反馈，没有等待双击的余地，
   * 会出现「单击效果已出、双击再叠加一次」。这里只调纯判定的 `hitTest`。
   */
  function handleTap(clientX: number, clientY: number): void {
    const now = performance.now();
    const isDouble =
      now - lastTapAt <= DOUBLE_TAP_MS &&
      Math.hypot(clientX - lastTapX, clientY - lastTapY) <= TAP_SLOP_PX;

    if (isDouble) {
      if (singleTapTimer !== null) {
        window.clearTimeout(singleTapTimer);
        singleTapTimer = null;
      }
      lastTapAt = 0;
      const zone = engine?.hitTest(clientX, clientY);
      if (zone === 'head') {
        engine?.headDoubleTap();
        behavior?.interactTransient('run', 2000, 'cry');
        catAudio.playTailFlick(true);
      } else {
        behavior?.interactTransient('scratch', 1600, 'angry');
      }
      return;
    }

    lastTapAt = now;
    lastTapX = clientX;
    lastTapY = clientY;

    // 延迟到双击窗口结束再执行单击，避免先单击后双击叠加
    if (singleTapTimer !== null) window.clearTimeout(singleTapTimer);
    singleTapTimer = window.setTimeout(() => {
      singleTapTimer = null;
      const zone = engine?.hitTest(clientX, clientY);
      if (!zone) return;
      if (zone === 'head') {
        engine?.headTap();
        behavior?.interactTransient('sit', 1800, 'happy');
        catAudio.playSoftLand();
      } else {
        engine?.tapZone(zone);
        behavior?.interactTransient('groom', 1600);
        catAudio.playTailFlick(false);
      }
    }, DOUBLE_TAP_MS);
  }

  const dims = () => size();

  return (
    <div
      ref={hostRef}
      class="desk-pet"
      classList={{ dragging: dragging(), loaded: loaded() }}
      style={{
        width: `${dims().w}px`,
        height: `${dims().h}px`,
        transform: `translate3d(${pos().x}px, ${pos().y}px, 0)`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <canvas ref={canvasRef} class="desk-pet-canvas" />
    </div>
  );
}

/** 供设置页与外部读取当前值的便捷函数。 */
export function readDeskPetSettings(): DeskPetSettings {
  return loadSettings();
}

export { saveSettings, SCALE_MIN, SCALE_MAX };
import { createEffect, createSignal, onCleanup, onMount, Show, untrack } from 'solid-js';

import { t } from '../i18n';
import { PetBehavior } from './behavior';
import { PetEngine } from './engineAdapter';
import { subscribeAgent, watchSession, type PetMood } from './agentBridge';
import { PetFriendship, type PetFriends } from './friendship';
import { catAudio } from './engine/kuro/audio';
import { loadSettings, saveSettings, SCALE_MAX, SCALE_MIN, type DeskPetSettings, type PetEdge } from './storage';

/** 双击窗口与位移阈值：两次 pointerup 间隔 ≤300ms 且位移 ≤6px 才算双击。 */
const DOUBLE_TAP_MS = 300;
const TAP_SLOP_PX = 6;
/** 距视口边缘多少像素内松手算贴边停靠。 */
const EDGE_SNAP_PX = 40;
/** 画布基准尺寸；`scale` 在此基础上缩放。 */
const BASE_W = 260;
const BASE_H = 300;
/** 走与跑的水平漫游速度（px/秒）。 */
const WALK_SPEED = 42;
const RUN_SPEED = 130;

/** 按权重随机取一个键；权重为 0 的项不会被选中。 */
function pickWeighted<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  let rest = Math.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [key, weight] of entries) {
    rest -= weight;
    if (rest <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

/** 头部单击三选一的权重：按当前情绪偏移，开心偏「开心」、无聊/哭偏「打呵欠」、好奇偏「眯眼」。 */
function headTapWeights(mood: PetMood): Record<'squint' | 'happy' | 'yawn', number> {
  const weights = { squint: 1, happy: 2, yawn: 1 };
  if (mood === 'happy') weights.happy += 2;
  else if (mood === 'bored' || mood === 'cry') weights.yawn += 2;
  else if (mood === 'curious') weights.squint += 2;
  return weights;
}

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
  /** 当前贴边方向；非 null 时为永久挂边，只有拖离边缘才恢复。 */
  let peekEdge: PetEdge | null = null;
  /** 窗口是否在前台；失焦时与切标签页一样暂停渲染。 */
  let windowFocused = true;
  /** 已下发的皮肤键（物种|品种）；只在真正变化时重建皮肤，避免拖滑块时反复重算几何。 */
  let appliedSkinKey = '';
  /** 已下发的缩放；缩放变化后需要把容器重新收进视口。 */
  let appliedScale = props.settings.scale;

  /** 首次落位：未落位过就按右下角默认偏移摆放，之后沿用持久化坐标。 */
  function initialPos(settings: DeskPetSettings): { x: number; y: number } {
    if (settings.placed) return { x: settings.x, y: settings.y };
    const w = Math.round(BASE_W * settings.scale);
    const h = Math.round(BASE_H * settings.scale);
    return {
      x: Math.max(0, window.innerWidth - w - settings.x),
      y: Math.max(0, window.innerHeight - h - settings.y),
    };
  }

  const [pos, setPos] = createSignal(initialPos(props.settings));
  const [dragging, setDragging] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);
  const [contextLost, setContextLost] = createSignal(false);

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
  /** 访友通道；未启用访友或离线时为 null。 */
  let friendship: PetFriendship | null = null;
  /** 旅游：沿视口底边来回的往返进度（0→1→0 循环），仅在旅游动作期间运行。 */
  let travelRaf: number | null = null;
  let travelFromX = 0;
  let travelToX = 0;
  let travelStartMs = 0;
  let travelDurMs = 0;
  let travelReturn = false;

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
    // 永久挂边期间不漫游，避免把躲藏中的宠物平移出画面
    if (peekEdge !== null) return;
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
    stopTravel();
    if (!roamMoved) return;
    roamMoved = false;
    const current = pos();
    persist({ x: current.x, y: current.y });
  }

  /**
   * 启动旅游：沿视口底边从当前 x 走到另一侧再走回来。
   *
   * 只做水平往返，纵向保持在底边（用户已定：沿视口底边绕一圈再回来）。
   * 与漫游互斥——旅游期间不走漫游，反之亦然。
   */
  function startTravel(): void {
    if (travelRaf !== null) return;
    if (peekEdge !== null) return;
    const { w, h } = size();
    const maxX = Math.max(0, window.innerWidth - w);
    const maxY = Math.max(0, window.innerHeight - h);
    // 先落到视口底边
    const bottomY = maxY;
    if (pos().y !== bottomY) setPos({ x: pos().x, y: bottomY });
    travelFromX = pos().x;
    // 走到距离较远的一侧，回来时再折返
    travelToX = travelFromX <= maxX / 2 ? maxX : 0;
    travelReturn = false;
    travelStartMs = performance.now();
    // 速度约 55px/s，按距离算时长，并加上 600ms 停顿
    const dist = Math.abs(travelToX - travelFromX);
    travelDurMs = Math.max(1800, (dist / 55) * 1000);
    roamMoved = true;
    const step = (now: number) => {
      const t = Math.min(1, (now - travelStartMs) / travelDurMs);
      const eased = t * t * (3 - 2 * t);
      const x = travelFromX + (travelToX - travelFromX) * eased;
      setPos({ x, y: maxY });
      if (t >= 1) {
        if (!travelReturn) {
          travelReturn = true;
          travelFromX = travelToX;
          travelToX = travelToX === maxX ? 0 : maxX;
          travelStartMs = now;
        } else {
          travelRaf = null;
          engine?.setTravel(0);
          const current = pos();
          persist({ x: current.x, y: current.y });
          return;
        }
      }
      travelRaf = requestAnimationFrame(step);
    };
    travelRaf = requestAnimationFrame(step);
  }

  function stopTravel(): void {
    if (travelRaf !== null) {
      cancelAnimationFrame(travelRaf);
      travelRaf = null;
    }
    engine?.setTravel(0);
  }

  /**
   * 把访友快照映射到引擎。
   *
   * 只表现「有同伴在场」这一个状态：取好友列表里第一位作为同伴，
   * 按自己当前位置决定站在左边还是右边（贴哪边就往另一边站）。
   * 多好友同屏会让浮层过于拥挤，因此不做并发渲染。
   */
  function applyFriends(friends: PetFriends): void {
    if (!engine) return;
    if (!props.settings.showFriends) {
      engine.setFriend(false);
      return;
    }
    const friend = friends.friends[0];
    if (!friend) {
      engine.setFriend(false);
      return;
    }
    const { w } = size();
    const selfCenter = pos().x + w / 2;
    const side = selfCenter > window.innerWidth / 2 ? -1 : 1;
    engine.setFriend(true, side, friend.species === 'dog');
  }

  /**
   * 访友轮询的启停。
   *
   * `PetFriendship.stop()` 是终态（内部 dispose 并清空订阅），因此重新打开开关
   * 必须新建实例，不能复用旧对象。
   */
  function startFriendship(): void {
    if (friendship) return;
    friendship = new PetFriendship(() => ({
      species: props.settings.species,
      scale: props.settings.scale,
      x: Math.round(pos().x),
      y: Math.round(pos().y),
      mood: behavior?.mood ?? 'idle',
      action: behavior?.action ?? 'sit',
    }));
    friendship.subscribe((friends: PetFriends) => applyFriends(friends));
    friendship.start();
  }

  function stopFriendship(): void {
    friendship?.stop();
    friendship = null;
    engine?.setFriend(false);
  }

  onMount(() => {
    if (!canvasRef) return;
    engine = new PetEngine(canvasRef, props.settings.species);
    behavior = new PetBehavior(
      {
        play: (action) => {
          // 省电模式：位移类动作改为原地待机，避免长时间 GPU 占用
          if (props.settings.powerSave && (action === 'walk' || action === 'run' || action === 'travel')) {
            stopRoam();
            stopTravel();
            engine?.play('sit');
            return;
          }
          engine?.play(action);
          // 走/跑时由外壳平移容器；旅游沿底边往返；其余动作立即停下
          if (action === 'walk') {
            stopTravel();
            setRoam(WALK_SPEED * props.settings.scale);
          } else if (action === 'run') {
            stopTravel();
            setRoam(RUN_SPEED * props.settings.scale);
          } else if (action === 'travel') {
            stopRoam();
            engine?.setTravel(1);
            startTravel();
          } else stopRoam();
        },
        mood: (mood) => {
          engine?.mood(mood);
          stopRoam();
        },
      },
      Math.random,
      {
        autoBehavior: props.settings.autoBehavior,
        behaviorRate: props.settings.behaviorRate,
        syncAgentMood: props.settings.syncAgentMood,
        species: props.settings.species,
      },
    );

    catAudio.setEnabled(props.settings.sound);
    catAudio.setMasterVolume(props.settings.volume);
    engine.setPowerSave(props.settings.powerSave);
    engine.setFpsCap(props.settings.fpsCap);
    engine.setShadow(props.settings.showShadow);
    engine.setEyeTrack(props.settings.eyeTrack);
    engine.applySpecies(props.settings.species, props.settings.catBreed, props.settings.dogBreed);
    appliedSkinKey = `${props.settings.species}|${props.settings.catBreed}|${props.settings.dogBreed}`;

    // 永久挂边：刷新后仍保持躲藏态（关掉边缘停靠时不再恢复）
    if (props.settings.edge !== 'none' && props.settings.edgeDock) {
      peekEdge = props.settings.edge;
      engine.setPeekEdge(peekEdge);
    }

    // 访友：每 8 秒上报位置并拉取同伴；离线或未登录时静默跳过
    if (props.settings.showFriends) startFriendship();

    // 首帧后再 start：等布局完成，resize 读到正确容器尺寸
    requestAnimationFrame(() => {
      engine?.start();
      behavior?.start();
      setLoaded(true);
    });

    // 首次落位：把右下角默认位置写回，之后拖拽沿用 x/y
    if (!props.settings.placed) persist({ placed: true, x: pos().x, y: pos().y });

    // 每秒推进一次时间轴；页面隐藏或窗口失焦时停掉（与引擎暂停一致）
    tickTimer = window.setInterval(() => {
      if (document.hidden || !windowFocused || dragging()) return;
      behavior?.tick();
    }, 1000);

    const onVisibility = () => {
      if (document.hidden) engine?.stop();
      else if (windowFocused) engine?.start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onWindowBlur = () => {
      windowFocused = false;
      engine?.stop();
    };
    const onWindowFocus = () => {
      windowFocused = true;
      if (!document.hidden) engine?.start();
    };
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);

    // WebGL 上下文丢失：先停渲染，恢复后重建尺寸；不可恢复时保留静态首帧与提示
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
      engine?.stop();
    };
    const onContextRestored = () => {
      setContextLost(false);
      engine?.resize();
      if (!document.hidden && windowFocused) engine?.start();
    };
    canvasRef.addEventListener('webglcontextlost', onContextLost, false);
    canvasRef.addEventListener('webglcontextrestored', onContextRestored, false);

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
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      canvasRef?.removeEventListener('webglcontextlost', onContextLost, false);
      canvasRef?.removeEventListener('webglcontextrestored', onContextRestored, false);
      window.removeEventListener('pointermove', onWindowMove);
      if (tickTimer !== null) window.clearInterval(tickTimer);
      if (singleTapTimer !== null) window.clearTimeout(singleTapTimer);
      if (roamRaf !== null) cancelAnimationFrame(roamRaf);
      roamRaf = null;
      friendship?.stop();
      friendship = null;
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
    catAudio.setMasterVolume(settings.volume);
    engine?.setPowerSave(settings.powerSave);
    engine?.setFpsCap(settings.fpsCap);
    engine?.setShadow(settings.showShadow);
    engine?.setEyeTrack(settings.eyeTrack);
    // 皮肤重建会重算轮廓与毛色材质，只在物种/品种真正变化时做
    const skinKey = `${settings.species}|${settings.catBreed}|${settings.dogBreed}`;
    if (skinKey !== appliedSkinKey) {
      appliedSkinKey = skinKey;
      engine?.applySpecies(settings.species, settings.catBreed, settings.dogBreed);
    }
    behavior?.updateOptions({
      autoBehavior: settings.autoBehavior,
      behaviorRate: settings.behaviorRate,
      syncAgentMood: settings.syncAgentMood,
      species: settings.species,
    });
    // 访友开关：关闭时立即收起同伴并停止上报
    if (settings.showFriends) {
      startFriendship();
    } else {
      stopFriendship();
    }
    // 关掉边缘停靠时，正躲藏中的宠物立即回到常态
    if (!settings.edgeDock && peekEdge !== null) {
      peekEdge = null;
      engine?.setPeekEdge('none');
      persist({ edge: 'none' });
    }
    // 缩放变化后容器尺寸变了，原定位可能越界；收进视口并落盘，画布也跟上新尺寸
    if (settings.scale !== appliedScale) {
      appliedScale = settings.scale;
      const clamped = untrack(() => clampPos(pos().x, pos().y));
      if (clamped.x !== pos().x || clamped.y !== pos().y) {
        setPos(clamped);
        persist({ x: clamped.x, y: clamped.y });
      }
      requestAnimationFrame(() => engine?.resize());
    }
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
    if (!moved && !props.settings.lockPosition && Math.hypot(dx, dy) > TAP_SLOP_PX) {
      moved = true;
      // 从永久挂边拖出：先退出躲藏，否则身体大半还在屏幕外
      if (peekEdge !== null) {
        peekEdge = null;
        engine?.setPeekEdge('none');
        persist({ edge: 'none' });
      }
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
    // 关掉边缘停靠时松手就停在原地，不吸附也不进入躲藏
    const nearLeft = props.settings.edgeDock && current.x <= EDGE_SNAP_PX;
    const nearRight = props.settings.edgeDock && current.x + w >= window.innerWidth - EDGE_SNAP_PX;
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
      peekEdge = edge;
      engine?.setPeekEdge(edge);
      persist({ x: next.x, y: next.y, edge });
    } else {
      peekEdge = null;
      engine?.setPeekEdge('none');
      persist({ x: current.x, y: current.y, edge: 'none' });
    }
  }

  /**
   * 单击/双击判定。
   *
   * 不用引擎的 `onCatTapAtClientPoint`——它内部立即触发反馈，没有等待双击的余地，
   * 会出现「单击效果已出、双击再叠加一次」。这里只调纯判定的 `hitTest`。
   */
  function handleTap(clientX: number, clientY: number): void {
    // 鼠标点击交互关闭：只响应拖拽，不做任何点击反馈
    if (!props.settings.pointerInteract) return;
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
        // 头部双击三选一：哭 / 生气 / 逃跑（等权，逃跑由引擎内部先跑再抖）
        const outcome = pickWeighted({ cry: 1, angry: 1, flee: 1 });
        if (outcome === 'cry') {
          engine?.headDoubleTap();
          behavior?.recordActivity('cry');
          catAudio.playTailFlick(true);
        } else if (outcome === 'angry') {
          engine?.play('scratch');
          behavior?.recordActivity('angry');
        } else {
          engine?.flee();
          behavior?.recordActivity();
        }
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
        // 头部单击三选一：眯眼 / 开心 / 打呵欠；权重随当前情绪偏移
        const outcome = pickWeighted(headTapWeights(behavior?.mood ?? 'idle'));
        if (outcome === 'squint') {
          engine?.petHead();
          behavior?.recordActivity('happy');
          catAudio.playSoftLand();
        } else if (outcome === 'happy') {
          engine?.headTap();
          behavior?.recordActivity('happy');
          catAudio.playSoftLand();
        } else {
          engine?.play('yawn');
          behavior?.recordActivity('bored');
        }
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
      <Show when={contextLost()}>
        {/* WebGL 上下文丢失且未恢复：保留首帧位置上的静态占位，提示降级而非空白 */}
        <div class="desk-pet-fallback" role="img" aria-label={t('settings.tab.deskPet')}>
          🐾
        </div>
      </Show>
    </div>
  );
}

/** 供设置页与外部读取当前值的便捷函数。 */
export function readDeskPetSettings(): DeskPetSettings {
  return loadSettings();
}

export { saveSettings, SCALE_MIN, SCALE_MAX };
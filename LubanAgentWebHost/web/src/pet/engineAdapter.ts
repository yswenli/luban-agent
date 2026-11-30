import type { PetMood } from './agentBridge';
import type { CatHitZone, PeekEdge } from './engine/kuro/peekTypes';
import { KuroCatEngine3D } from './engine/kuro/catEngine3d';
import { DEFAULT_BUILTIN_CATS, resolveCustomSkin, type CatSkinConfig } from './engine/kuro/catSkins';
import { SPECIES_SKIN, type PetSpecies } from './storage';

/** 情绪对应的引擎动作序列；`null` 表示该情绪不主动触发动作，只切表情。 */
const MOOD_ACTION: Record<PetMood, (() => void) | null> = {
  idle: null,
  focus: null,
  happy: null,
  angry: null,
  bored: null,
  curious: null,
  cry: null,
};

/**
 * 桌宠与 KuroCat 引擎之间的唯一适配层。
 *
 * 职责边界：
 * - 只调引擎公开 API，不碰内部字段；
 * - 把「动作名」翻译成 `trigger*Demo` 调用；
 * - 负责隐藏桌面语义（键盘/桌垫/名牌/零食），网页里这些元素没有意义。
 */
export class PetEngine {
  private readonly engine: KuroCatEngine3D;
  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, species: PetSpecies) {
    this.canvas = canvas;
    // embedded: true 跳过 HandoverStage（桌面交接动画），网页不需要
    this.engine = new KuroCatEngine3D(canvas, { embedded: true });
    this.engine.setFpsCap(30);
    this.engine.setEyeGazeMode('screen');
    this.applySpecies(species);
    this.hideDesk();
  }

  /**
   * 移除桌面语义元素。
   *
   * 不能只把 `deskGroup.visible` 设为 false——引擎每帧都会在 `update()` 里
   * 按贴边状态重写这个开关（见 catEngine3d.ts 中 `this.desk.deskGroup.visible = peek < 0.85`）。
   * 因此把整组从场景里摘掉：父级为 null 后，引擎继续写 visible 也不影响渲染。
   */
  private hideDesk(): void {
    const anyEngine = this.engine as unknown as {
      desk?: { deskGroup?: { removeFromParent?: () => void; parent?: unknown } };
      nameTag3d?: { collarTagRoot?: { removeFromParent?: () => void } };
    };
    anyEngine.desk?.deskGroup?.removeFromParent?.();
    // 名牌挂在 catRoot 上，同样摘掉（网页不展示桌面名牌）
    anyEngine.nameTag3d?.collarTagRoot?.removeFromParent?.();
  }

  start(): void {
    this.engine.resize();
    this.engine.start();
  }

  stop(): void {
    this.engine.stop();
  }

  resize(): void {
    this.engine.resize();
  }

  dispose(): void {
    this.engine.dispose();
  }

  isContextLost(): boolean {
    return this.engine.isContextLost();
  }

  /** 省电模式：帧率仍封顶 30（引擎只认 30/60），靠拉远相机降负载。 */
  setPowerSave(on: boolean): void {
    this.engine.setRenderScale(on ? 0.75 : 1);
  }

  /** 切换物种：同一引擎换皮肤，避免重建 WebGL 上下文；狗额外启用吻部几何。 */
  applySpecies(species: PetSpecies): void {
    const base = DEFAULT_BUILTIN_CATS[0] as CatSkinConfig;
    const merged: CatSkinConfig = { ...base, ...SPECIES_SKIN[species] };
    // 走 resolveCustomSkin 补齐派生色，否则部分材质读不到字段会退回默认色
    const resolved = resolveCustomSkin(merged);
    this.engine.setCatSkin(resolved as unknown as CatSkinConfig);
    this.engine.setMuzzle(species === 'dog' ? 1 : 0);
  }

  /** 播放动作；未知动作退回静止待机。 */
  play(action: string): void {
    // 除走/跑/躺以外的动作都先复位这两个持续通道，避免姿态叠加
    if (action !== 'walk' && action !== 'run' && action !== 'lie') {
      this.engine.setGait(0);
      this.engine.setProne(0);
    }
    switch (action) {
      case 'groom':
        this.engine.triggerGroomDemo();
        return;
      case 'yawn':
        this.engine.triggerYawnDemo();
        return;
      case 'sleep':
        this.engine.triggerSleepDemo();
        return;
      case 'scratch':
        // 引擎无「抓痒」专名动作，用踩奶近似（前爪交替抓挠），二期再补专属动作
        this.engine.triggerKneadDemo();
        return;
      case 'sit':
        this.engine.triggerWakeDemo();
        return;
      case 'lie':
        // 真躺卧：引擎新增 prone 通道，不是打盹近似
        this.engine.setProne(1);
        return;
      case 'walk':
        this.engine.setProne(0);
        this.engine.setGait(1, 1.6);
        return;
      case 'run':
        this.engine.setProne(0);
        this.engine.setGait(1, 3.4);
        return;
      default:
        return;
    }
  }

  mood(mood: PetMood): void {
    // 情绪切换时停止持续位移姿态，交给行为层重新决定动作
    this.engine.setGait(0);
    this.engine.setProne(0);
    switch (mood) {
      case 'happy':
        this.engine.triggerHappyDemo();
        return;
      case 'curious':
        this.engine.triggerCuriousDemo();
        return;
      case 'angry':
        this.engine.triggerDizzyDemo();
        return;
      case 'cry':
        this.engine.triggerScruffDemo();
        return;
      case 'bored':
        this.engine.triggerDozeDemo();
        return;
      default:
        MOOD_ACTION[mood]?.call(this);
    }
  }

  /** 命中判定：纯函数式，无副作用，外壳据此决定反馈。 */
  hitTest(clientX: number, clientY: number): CatHitZone {
    return this.engine.hitTestCatZoneAtClientPoint(clientX, clientY);
  }

  /** 单击反馈（区域化）。 */
  tapZone(zone: CatHitZone): void {
    if (!zone) return;
    const mapped = zone === 'nose' ? 'chin' : zone;
    this.engine.applyRemoteTap(mapped);
  }

  /** 摸头（长按/单击头部）。 */
  petHead(): void {
    this.engine.applyRemotePet('head');
  }

  /** 单击头部：眯眼 + 开心。 */
  headTap(): void {
    this.engine.triggerHappyDemo(1.8);
  }

  /** 双击头部：哭 + 逃跑（原地快跑后发抖）。 */
  headDoubleTap(): void {
    this.engine.triggerScruffDemo(2.2);
  }

  /** 逃跑表现：原地快跑几步后停下发抖。引擎无跑步循环，用左右甩动近似。 */
  flee(): void {
    this.engine.triggerDizzyDemo(2.0);
  }

  setDragging(dragging: boolean): void {
    this.engine.setDragging(dragging);
  }

  updateDragVelocity(velX: number, velY = 0): void {
    this.engine.updateDragVelocity(velX, velY);
  }

  setPeekEdge(edge: PeekEdge): void {
    this.engine.setPeekEdge(edge);
  }

  getPeekEdge(): PeekEdge {
    return this.engine.getPeekEdge();
  }

  /** 鼠标在窗口内移动：驱动眼睛注视。 */
  onWindowCursor(relX: number, relY: number, overCat: boolean): void {
    this.engine.onWindowCursor(relX, relY, overCat);
  }

  /** 供调试与验收读取。 */
  summary(): ReturnType<KuroCatEngine3D['getStateSummary']> {
    return this.engine.getStateSummary();
  }

  get domElement(): HTMLCanvasElement {
    return this.canvas;
  }
}
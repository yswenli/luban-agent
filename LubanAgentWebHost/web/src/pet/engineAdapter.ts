import type { PetMood } from './behavior';
import type { CatHitZone, PeekEdge } from './engine/core/peekTypes';
import { KuroCatEngine3D, type FootprintStamp } from './engine/core/catEngine3d';
import {
  CAT_BREEDS,
  DEFAULT_CAT_BREED,
  DEFAULT_DOG_BREED,
  DOG_BREEDS,
  resolveCustomSkin,
  type CatBreedId,
  type CatSkinConfig,
  type DogBreedId,
} from './engine/core/catSkins';
import { SPECIES_SKIN, type PetSpecies } from './storage';
import type { PetVoiceEmotion } from './voice';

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
  /** 当前物种；动作名相同但犬类表现不同（如 groom → 摇尾）。 */
  private species: PetSpecies = 'cat';
  /** 「逃跑」第二段（停下发抖）的收尾定时器；dispose 时清除，避免回调打到已销毁的引擎。 */
  private fleeTimer: number | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    species: PetSpecies,
    quiet = false,
    onFootprint?: (stamp: FootprintStamp) => void,
  ) {
    this.canvas = canvas;
    // embedded: true 按内嵌（网页）节奏运行：更快打盹，且不使用全局屏幕光标
    // quiet: 访客实例完全静音（一次性叫声与拟音也不播）、不占用全局持续声槽、销毁时不释放共享 Sprite 纹理
    this.engine = new KuroCatEngine3D(canvas, { embedded: true, quiet, onFootprint });
    // 待机时间轴由行为层统一控制：关掉引擎自带的打盹/入睡，避免两套作息打架
    this.engine.setIdlePacingEnabled(false);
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
    if (this.fleeTimer !== null) {
      window.clearTimeout(this.fleeTimer);
      this.fleeTimer = null;
    }
    this.engine.dispose();
  }

  isContextLost(): boolean {
    return this.engine.isContextLost();
  }

  /**
   * 省电模式：帧率仍封顶 30（引擎只认 30/60），
   * 再加「相机拉远」与「渲染像素比上限 1.0」两项降负载（毛发为单层，无额外层可关）。
   */
  setPowerSave(on: boolean): void {
    this.engine.setRenderScale(on ? 0.75 : 1);
    this.engine.setDprCap(on ? 1 : 1.5);
    this.engine.setLowFx(on);
    // 省电档 + 贴边同时成立时，贴边态完全静止（不跟瞳孔、不抖耳、不呼吸眨眼）
    this.engine.setPowerSave(on);
  }

  /** 旅游：叼行李箱（0 = 收起，1 = 叼着）。视口位移由外壳负责。 */
  setTravel(amt: number): void {
    this.engine.setTravel(amt);
  }

  /** 横向行走朝向：-1 朝左 / 0 正对屏幕 / 1 朝右（平滑过渡）。 */
  setFacing(dir: number): void {
    this.engine.setRoamFacing(dir);
  }

  /** 退场调头：1 = 背对镜头走开（避免正脸后退），0 = 恢复原朝向。 */
  setExitTurn(amt: number): void {
    this.engine.setExitTurn(amt);
  }

  /**
   * 直接驱动四爪步态（0 = 停步）。
   *
   * 外壳在转身停顿时用它把腿停下，避免朝向还没转过来就倒退着走；
   * 常速播放走/跑仍走 `play()`，那里会一并复位躺卧与旅游通道。
   */
  setGait(amt: number, speed = 1.6): void {
    this.engine.setGait(amt, speed);
  }

  /** 睡眠中调用即唤醒；非睡眠状态什么都不做，避免打断正在播的演示。 */
  wakeIfAsleep(): void {
    if (this.engine.getSleepStatus().asleep) this.engine.triggerWakeDemo();
  }

  /**
   * 引擎睡眠状态。
   *
   * 外壳据此判断「能不能自动播动作」：睡眠是时间轴终点，自动播（访客配对）不该把它叫醒，
   * 否则行为层仍停在 sleeping、`tick()` 提前返回，宠物会站着卡死。
   */
  getSleepStatus(): { asleep: boolean; sleepAmt: number; idleSec: number; sleepAfterSec: number } {
    return this.engine.getSleepStatus();
  }

  /** 设置自己宠物头顶的名字；空串隐藏。 */
  setOwnName(name: string): void {
    this.engine.setOwnName(name);
  }

  /** 切换物种与品种：同一引擎换皮肤，避免重建 WebGL 上下文。 */
  applySpecies(
    species: PetSpecies,
    breed: CatBreedId = DEFAULT_CAT_BREED,
    dogBreed: DogBreedId = DEFAULT_DOG_BREED,
  ): void {
    // 狗用独立犬类躯干与体型参数；猫品种决定基底配色/图案
    this.species = species;
    this.engine.setSpecies(species);
    const dog = DOG_BREEDS[dogBreed];
    const base: CatSkinConfig = species === 'dog' ? dog : CAT_BREEDS[breed];
    const merged: CatSkinConfig = { ...base, ...SPECIES_SKIN[species] };
    // 走 resolveCustomSkin 补齐派生色，否则部分材质读不到字段会退回默认色
    const resolved = resolveCustomSkin(merged);
    this.engine.setCatSkin(resolved as unknown as CatSkinConfig);
    // 皮肤先落地，犬类体型参数再按新皮肤的头脸半径重建（吻部位置依赖它）。
    // 只在狗模式下下发：猫模式下发会白重建一次犬身（`setDogTraits` 见到
    // `dogBodyGroup` 存在就重建），切猫品种时白白付出几何/轮廓重算。
    if (species === 'dog') this.engine.setDogTraits(dog.dog);
    this.engine.setMuzzle(species === 'dog' ? 1 : 0);
  }

  /** 帧率上限；引擎只认 30 / 60。 */
  setFpsCap(cap: 30 | 60): void {
    this.engine.setFpsCap(cap);
  }

  /** 落地接触阴影开关。 */
  setShadow(on: boolean): void {
    this.engine.setShadowEnabled(on);
  }

  /** 眼神跟随鼠标开关。 */
  setEyeTrack(on: boolean): void {
    this.engine.setEyesFollowCursor(on);
  }

  /** 反应强度：决定贴边态偶发耳抖的间隔（温和偏慢、活泼偏快）。 */
  setTemperament(temperament: 'gentle' | 'normal' | 'lively'): void {
    if (temperament === 'gentle') this.engine.setEdgeFlickGap(60, 120);
    else if (temperament === 'lively') this.engine.setEdgeFlickGap(20, 50);
    else this.engine.setEdgeFlickGap(40, 90);
  }

  /** 播放动作；未知动作退回静止待机。 */
  play(action: string): void {
    // 待机小动作（含唱/跳）是独立通道：切换前先取消，避免走/跑期间继续舔毛、张嘴
    this.engine.cancelIdleAct();
    // 除走/跑/躺/旅游以外的动作都先复位这些持续通道，避免姿态叠加
    if (action !== 'walk' && action !== 'run' && action !== 'lie' && action !== 'travel') {
      this.engine.setGait(0);
      this.engine.setProne(0);
      this.engine.setTravel(0);
    }
    // 道具演示（老鼠/球/骨棒/鱼/水碗）同样是持续通道：换成道具类以外的动作先收起
    if (
      action !== 'hunt' &&
      action !== 'ball' &&
      action !== 'chew' &&
      action !== 'eat' &&
      action !== 'drink'
    ) {
      this.engine.endPropDemos();
    }
    // 狗坐姿是持续通道：除坐以外的动作一律先站起来
    if (action !== 'sit') this.engine.setDogSit(0);
    const dog = this.species === 'dog';
    switch (action) {
      case 'groom':
        // 狗用摇尾代替猫式舔毛
        if (dog) this.engine.triggerWagDemo();
        else this.engine.triggerGroomDemo();
        return;
      case 'yawn':
        this.engine.triggerYawnDemo();
        return;
      case 'sleep':
        this.engine.triggerSleepDemo();
        return;
      case 'scratch':
        this.engine.triggerScratchDemo();
        return;
      case 'eat':
        this.engine.triggerEatFishDemo();
        return;
      case 'drink':
        this.engine.triggerDrinkDemo();
        return;
      case 'hunt':
        // 狗看到小动物是吠叫示警，不是猫式扑击
        if (dog) this.engine.triggerBarkDemo();
        else this.engine.triggerHuntDemo();
        return;
      case 'ball':
        // 抓球是猫狗通用动作：都追着皮球拍击
        this.engine.triggerBallDemo();
        return;
      case 'chew':
        // 啃骨头：猫狗通用，狗不再借鱼道具
        this.engine.triggerChewDemo();
        return;
      case 'sing':
        this.engine.triggerSingDemo();
        return;
      case 'dance':
        this.engine.triggerDanceDemo();
        return;
      case 'stretch':
        this.engine.triggerStretchDemo();
        return;
      case 'knead':
        // 踩奶是猫专属；狗改为嗅地
        if (dog) this.engine.triggerSniffDemo();
        else this.engine.triggerKneadDemo();
        return;
      case 'bark':
        // 狗吠叫；猫没有吠叫通道，用招呼演示的喵叫 + 竖尾回应「叫一声」
        if (dog) this.engine.triggerBarkDemo();
        else this.engine.triggerGreetDemo(1.6);
        return;
      case 'wag':
        this.engine.triggerWagDemo();
        return;
      case 'sniff':
        this.engine.triggerSniffDemo();
        return;
      case 'bellyUp':
        // 翻肚皮是狗专属；猫收到就回坐姿（避免动作名意外串到猫身上）
        if (dog) this.engine.triggerBellyUp();
        else this.engine.triggerWakeDemo();
        return;
      case 'roll':
        if (dog) this.engine.triggerRoll();
        else this.engine.triggerWakeDemo();
        return;
      case 'chase':
        if (dog) this.engine.triggerTailChase();
        else this.engine.triggerWakeDemo();
        return;
      case 'shake':
        // 抖毛：狗甩水；猫则是抖毛/抖爪子，沿用现成的清醒抖动
        if (dog) this.engine.triggerShake();
        else this.engine.triggerWakeDemo();
        return;
      case 'travel':
        // 旅游：叼着行李箱走。引擎只做道具与步态，视口位移由外壳负责
        this.engine.setTravel(1);
        this.engine.setProne(0);
        this.engine.setGait(1, 1.6);
        return;
      case 'sit':
        // 猫狗都先走唤醒路径：清掉睡眠与道具通道，再落到各自的坐姿通道。
        // 狗以前只 setDogSit(1)，睡眠中关轮播会停在「睡姿 + 坐姿目标」叠加态。
        this.engine.triggerWakeDemo();
        if (dog) this.engine.setDogSit(1);
        return;
      case 'lie':
        // 真躺卧：引擎 prone 通道；狗为伏卧抬头（sphinx）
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
    const dog = this.species === 'dog';
    switch (mood) {
      case 'happy':
        // 狗开心是摇尾；猫是蹭头
        if (dog) this.engine.triggerWagDemo();
        else this.engine.triggerHappyDemo();
        return;
      case 'curious':
        this.engine.triggerCuriousDemo();
        return;
      case 'angry':
        // 猫抱臂生气，狗低吼吠叫
        if (dog) {
          this.engine.setDogSit(0);
          this.engine.triggerBarkDemo();
        } else {
          this.engine.triggerCrossDemo();
        }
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

  /** 命中分区 + 躯干上下半区分（狗肚子 / 猫背脊是两套反应）。 */
  hitTestRegion(
    clientX: number,
    clientY: number,
  ): { zone: CatHitZone; region: 'upper' | 'lower' } {
    return this.engine.hitTestRegionAtClientPoint(clientX, clientY);
  }

  /** 单击反馈（区域化）。 */
  tapZone(zone: CatHitZone): void {
    if (!zone) return;
    const mapped = zone === 'nose' ? 'chin' : zone;
    this.engine.applyRemoteTap(mapped);
  }

  /** 摸头（长按/单击头部）；`scale` 为反应强度对时长的倍率。 */
  petHead(scale = 1): void {
    // 狗被摸头是「舔手 + 摇尾」，不是猫式贴头蹭手
    if (this.species === 'dog') this.engine.triggerWagDemo(2.0 * scale);
    else this.engine.applyRemotePet('head');
  }

  /** 单击头部：猫眯眼 + 开心；狗摇尾。 */
  headTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerWagDemo(2.2 * scale);
    else this.engine.triggerHappyDemo(1.8 * scale);
  }

  /** 双击头部：猫哭 + 发抖；狗低吼警告。 */
  headDoubleTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerBarkDemo(1.5 * scale);
    else this.engine.triggerScruffDemo(2.2 * scale);
  }

  /** 单击下巴：猫抬下巴呼噜加强；狗眯眼轻嗅。 */
  petChin(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerSniffDemo(2.2 * scale);
    else this.engine.applyRemotePet('chin');
  }

  /** 单击背部/上身：猫舔毛蹭手；狗摇尾示好。 */
  bodyTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerWagDemo(2.2 * scale);
    else this.engine.triggerGroomDemo();
  }

  /** 单击肚子：猫禁区（抱臂 + 甩尾警告）；狗翻肚皮侧躺。 */
  bellyTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerBellyUp(2.2 * scale);
    else this.engine.triggerCrossDemo();
  }

  /** 单击尾巴：猫甩尾警告；狗回头追尾。 */
  tailTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerTailChase(2.2 * scale);
    else this.engine.applyRemoteTap('tail');
  }

  /** 双击身体：猫哈气跳开；狗就地打滚。 */
  bodyDoubleTap(scale = 1): void {
    if (this.species === 'dog') this.engine.triggerRoll(1.6 * scale);
    else this.flee();
  }

  /** 抖毛（松手落地）：狗甩水；猫没有甩毛通道，落地轻抖一下。 */
  shake(): void {
    if (this.species === 'dog') this.engine.triggerShake();
    else this.engine.triggerWakeDemo();
  }

  /** 入场落座后的招呼：猫喵叫 + 竖尾；狗坐着叫两声 + 摇尾。 */
  entranceGreet(): void {
    this.engine.triggerGreetDemo();
  }

  /** 当前物种；外壳按物种选择动作或音效时使用。 */
  get petSpecies(): PetSpecies {
    return this.species;
  }

  /** 播一声情绪叫声；访客实例与隐私模式由引擎静音。 */
  voice(emotion: PetVoiceEmotion, gain = 0.4): void {
    this.engine.playMoodVoice(emotion, gain);
  }

  /** 退场招呼：只按物种叫一声（猫喵 / 狗旺），不走位、不改姿态。 */
  exitGreet(): void {
    this.engine.exitGreet();
  }

  /** 右键「喂食」：放下鱼/罐头，低头吃；两套在引擎内部轮换。 */
  feed(): void {
    this.engine.triggerFeedDemo();
  }

  /** 右键「洗澡」：背上落水滴 + 甩毛；不发声。 */
  bath(): void {
    this.engine.triggerBathDemo();
  }

  /**
   * 抚摸一次（长按 / 滚轮）：猫呼噜加强；狗摇尾。
   *
   * 猫的呼噜走引擎已有的 chin/normal 音色通道，这里只负责触发一次。狗的摇尾是
   * 持续通道，续播只延长时限，不会像抖毛那样每次重启造成连续抽搐。
   */
  petStroke(): void {
    if (this.species === 'dog') this.engine.triggerWagDemo(1.6);
    else this.engine.applyRemotePet('head');
  }

  /**
   * 逃跑表现：原地快跑约 1.2 秒，随后停下发抖。
   *
   * 先用 `setGait` 驱动四爪步态（不叠加外壳位移），到点归零后接 `triggerDizzyDemo`。
   * 两段都走引擎公开通道，不新增引擎接口。
   */
  flee(): void {
    if (this.fleeTimer !== null) {
      window.clearTimeout(this.fleeTimer);
      this.fleeTimer = null;
    }
    this.engine.setProne(0);
    this.engine.setGait(1, 3.4);
    this.fleeTimer = window.setTimeout(() => {
      this.fleeTimer = null;
      this.engine.setGait(0);
      this.engine.triggerDizzyDemo(0.8);
    }, 1200);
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

  /**
   * 贴边躲藏时的中性复位：收起道具、醒睡、清持续姿态，但不摆坐姿。
   *
   * 走 `play('sit')` 会把狗落到坐姿（`setDogSit(1)`），贴边只露头时看不见，
   * 但解除挂起后狗会从坐姿开始，与「松手即恢复」的预期不符，因此单走这条通道。
   */
  resetIdlePose(): void {
    this.engine.setGait(0);
    this.engine.setProne(0);
    this.engine.setTravel(0);
    this.engine.setDogSit(0);
    // 内部会清道具通道、睡姿与待机小动作，并复位情绪残留
    this.engine.triggerWakeDemo();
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
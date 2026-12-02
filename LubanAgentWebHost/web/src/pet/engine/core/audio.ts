// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md
// 音频走宿主端点，不用打包产物里的独立 mp3 文件：
// SAEA 静态通道只给白名单扩展名配 MIME，.mp3 取不到 audio/mpeg 会被浏览器拒绝解码；
// 端点 /PetAsset/Asset?name=xxx 显式下发 audio/mpeg（见 Controllers/PetAssetController.cs）。
import { SYNTH_DOG_PANT, pickVoice, sfxName } from '../../voice';

const voiceUrl = (name: string): string => `/PetAsset/Asset?name=${encodeURIComponent(name)}`;
const purrMp3Url = voiceUrl('cat-happy-purr');
const tailPokeYowlMp3Url = voiceUrl('cat-angry-yowl');

/** 音频页面持久缓存：Cache Storage 存 mp3，默认 6 小时 TTL（升级换 v2 处理失效）。 */
const PET_AUDIO_CACHE_NAME = 'pet-audio-v1';
const PET_AUDIO_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

/** `playVoice` 的可选参数。 */
interface VoicePlayOptions {
  /** 播放音量（0–1，未计主音量）。 */
  gain?: number;
  /** 播放速率，用于同一段录音做变体。 */
  rate?: number;
  /** 取不到录音时的兜底发声（合成音）。 */
  onFallback?: () => void;
}

class CatAudio {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private idlePurrEnabled = false;
  private masterVolume = 1.0;
  private muted = false;
  private graphReady = false;
  private outputGain: GainNode | null = null;
  private purrGain: GainNode | null = null;
  private purrFilter: BiquadFilterNode | null = null;
  private purrSource: AudioBufferSourceNode | null = null;
  private purrBuffer: AudioBuffer | null = null;
  private purrFallbackBuffer: AudioBuffer | null = null;
  private purrDecodePromise: Promise<void> | null = null;
  private purrDecodeFailedCtx: AudioContext | null = null;
  private tailYowlBuffer: AudioBuffer | null = null;
  private tailYowlDecodePromise: Promise<void> | null = null;
  private tailYowlDecodeFailedCtx: AudioContext | null = null;
  private tailYowlDecodeRetryAfterMs = 0;
  private tailYowlSource: AudioBufferSourceNode | null = null;
  private tailYowlGain: GainNode | null = null;
  private purrStopTimer: number | null = null;
  private currentIntensity = 0;
  private currentPurrTone: 'normal' | 'chin' | 'knead' | 'idle' = 'normal';
  private deviceWatcherAttached = false;
  private visibilityWatcherAttached = false;
  /** 首次用户手势解锁音频的监听是否已挂上（浏览器 autoplay 策略要求手势内 resume）。 */
  private gestureUnlockAttached = false;
  private pendingRebuildOnActivity = false;
  private lastHealthRealMs = 0;
  private lastHealthCtxTime = 0;
  private suspendedSinceMs = 0;
  private lastForcedRebuildMs = 0;
  private rebuildTimer: number | null = null;
  private idleCloseTimer: number | null = null;
  private voiceBuffers = new Map<string, AudioBuffer>();
  private voiceLoads = new Map<string, Promise<AudioBuffer | null>>();
  private voiceRetryAt = new Map<string, number>();
  /** 音频联网去重：同一 url 在途只发一次（跨缓存/联网两条路径共用）。 */
  private readonly audioFetchInFlight = new Map<string, Promise<ArrayBuffer>>();
  private loopVoiceName: string | null = null;
  private loopVoiceSource: AudioBufferSourceNode | null = null;
  private loopVoiceGain: GainNode | null = null;
  private loopVoiceTarget = 0;

  private getEffectiveVolume(): number {
    return this.muted ? 0 : this.masterVolume;
  }

  private isEffectivelyMuted(): boolean {
    return this.muted || this.masterVolume <= 0.001;
  }

  /** 当前物种（默认兜底）：由引擎 setSpecies 下发。
      catAudio 是模块级单例，主宠与访客引擎共用；播放方法支持调用点显式传 species，
      显式值优先，避免后创建的访客引擎把主宠的音效物种覆盖掉。 */
  private species: 'cat' | 'dog' = 'cat';

  /** 由引擎在初始化与换物种时调用，同步录音选择的物种；默认猫。 */
  public setSpecies(species: 'cat' | 'dog'): void {
    this.species = species;
  }

  /**
   * 录音优先入口：有登记名就走 playVoice（加载失败自动回落 `synth` 合成体），
   * 没有登记名（该物种未录此音效）则直接合成。
   *
   * 所有 `...Synth` 方法都是原运行时合成实现，保留为 onFallback 兜底。
   */
  private playRecordedFirst(name: string | null, gain: number, synth: () => void): void {
    if (!name) {
      synth();
      return;
    }
    this.playVoice(name, { gain, onFallback: synth });
  }

  /**
   * 呼噜通道是否允许发声。
   *
   * 一律跟随总音效开关；空闲呼噜（'idle'）另受 `idlePurrEnabled` 门控，踩奶（'knead'）沿用原行为只看空闲开关。
   */
  private isPurrToneAllowed(tone: 'normal' | 'chin' | 'knead' | 'idle'): boolean {
    if (!this.enabled) return false;
    if (tone === 'knead' || tone === 'idle') return this.idlePurrEnabled;
    return true;
  }

  private syncOutputGain(): void {
    const out = this.outputGain;
    const ctx = this.ctx;
    if (!out || !ctx || (ctx.state as string) === 'closed') return;
    const target = this.getEffectiveVolume();
    try {
      const now = ctx.currentTime;
      if (Number.isFinite(now)) {
        out.gain.setTargetAtTime(target, now, 0.015);
      } else {
        out.gain.value = target;
      }
    } catch {
      try {
        out.gain.value = target;
      } catch {
        // ignore
      }
    }
  }

  private getMasterOutput(ctx: AudioContext): AudioNode {
    if (!this.outputGain) {
      const g = ctx.createGain();
      g.gain.value = this.getEffectiveVolume();
      g.connect(ctx.destination);
      this.outputGain = g;
    }
    return this.outputGain;
  }

  public setMasterVolume(volume: number): void {
    const normalized =
      typeof volume === 'number' && Number.isFinite(volume)
        ? Math.max(0, Math.min(1, volume >= 10 && volume <= 100 ? volume / 100 : volume))
        : 1.0;
    const wasMuted = this.isEffectivelyMuted();
    this.masterVolume = normalized;
    this.syncOutputGain();
    if (this.isEffectivelyMuted()) {
      this.setPurrIntensity(0);
      this.stopTailPokeYowl();
      this.stopLoopVoice();
    }
  }

  public setMuted(muted: boolean): void {
    const next = Boolean(muted);
    const wasMuted = this.isEffectivelyMuted();
    this.muted = next;
    this.syncOutputGain();
    if (this.isEffectivelyMuted()) {
      this.setPurrIntensity(0);
      this.stopTailPokeYowl();
      this.stopLoopVoice();
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      // 声音开启就挂上「首次手势解锁」，否则上下文会被 autoplay 策略长期挂起
      this.attachGestureUnlock();
    } else {
      this.setPurrIntensity(0);
      this.stopTailPokeYowl();
      this.stopLoopVoice();
    }
  }

  public setIdlePurrEnabled(enabled: boolean): void {
    this.idlePurrEnabled = Boolean(enabled);
    if (!this.idlePurrEnabled && this.currentPurrTone === 'idle' && this.currentIntensity > 0.01) {
      this.setPurrIntensity(0);
    }
  }

  /**
   * Output device changes (headphones plugged in / Bluetooth headset connecting / monitor sleep
   * dropping HDMI/DP audio) can leave the WebView2 WASAPI stream silent even while `ctx.state`
   * still reports `running` (with a frozen `currentTime`) or stuck `suspended`. Rebuilding on
   * fresh activity or wake brings audio back reliably without restarting KuroCat (#119).
   */
  private attachDeviceWatcher(): void {
    if (!this.deviceWatcherAttached) {
      try {
        const media = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
        if (media && typeof media.addEventListener === 'function') {
          media.addEventListener('devicechange', () => this.scheduleRebuild());
          this.deviceWatcherAttached = true;
        }
      } catch {
        // Restricted WebView environments may deny navigator.mediaDevices access
      }
    }
    if (!this.visibilityWatcherAttached && typeof document !== 'undefined') {
      this.visibilityWatcherAttached = true;
      const onWake = () => {
        if (document.hidden) return;
        if (this.pendingRebuildOnActivity) {
          this.scheduleRebuild();
        } else if (this.ctx) {
          this.checkContextHealth(this.ctx);
        }
      };
      document.addEventListener('visibilitychange', onWake);
      if (typeof window !== 'undefined') {
        window.addEventListener('focus', onWake);
      }
    }
  }

  /** Called when the OS resumes from display sleep or system suspend to recover audio cleanly. */
  public onSystemResume(): void {
    if (this.isEffectivelyMuted() || !this.enabled) return;
    this.purrDecodeFailedCtx = null;
    this.tailYowlDecodeFailedCtx = null;
    if (this.ctx) {
      this.scheduleRebuild();
    }
  }

  private scheduleRebuild(): void {
    if (typeof window === 'undefined') return;
    // Defer rebuild while the display/page is hidden (e.g. monitor off removing HDMI/DP audio),
    // otherwise we'd rebuild against a missing output device and poison buffer decoding (#119).
    if (typeof document !== 'undefined' && document.hidden) {
      this.pendingRebuildOnActivity = true;
      return;
    }
    this.pendingRebuildOnActivity = false;
    // Bluetooth headsets fire several devicechange events while the profile settles (A2DP/HFP),
    // so coalesce them into a single rebuild.
    if (this.rebuildTimer !== null) return;
    this.rebuildTimer = window.setTimeout(() => {
      this.rebuildTimer = null;
      if (typeof document !== 'undefined' && document.hidden) {
        this.pendingRebuildOnActivity = true;
        return;
      }
      this.rebuild();
    }, 280);
  }

  private checkContextHealth(ctx: AudioContext): boolean {
    if (typeof document !== 'undefined' && document.hidden) return false;
    const realNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.pendingRebuildOnActivity) {
      this.pendingRebuildOnActivity = false;
      this.lastForcedRebuildMs = realNow;
      this.rebuild();
      return true;
    }

    const state = ctx.state as string;
    if (state === 'closed' || state === 'interrupted') {
      if (realNow - this.lastForcedRebuildMs >= 1500) {
        this.lastForcedRebuildMs = realNow;
        this.rebuild();
        return true;
      }
      return false;
    }

    if (state === 'suspended') {
      if (this.suspendedSinceMs === 0) {
        this.suspendedSinceMs = realNow;
      } else if (realNow - this.suspendedSinceMs >= 650 && realNow - this.lastForcedRebuildMs >= 2000) {
        this.suspendedSinceMs = 0;
        this.lastForcedRebuildMs = realNow;
        this.rebuild();
        return true;
      }
      return false;
    }

    this.suspendedSinceMs = 0;
    const ctxTime = ctx.currentTime;
    if (!Number.isFinite(ctxTime)) {
      if (realNow - this.lastForcedRebuildMs >= 1500) {
        this.lastForcedRebuildMs = realNow;
        this.rebuild();
        return true;
      }
      return false;
    }

    if (this.lastHealthRealMs === 0) {
      this.lastHealthRealMs = realNow;
      this.lastHealthCtxTime = ctxTime;
      return false;
    }

    const realDelta = realNow - this.lastHealthRealMs;
    const ctxDelta = ctxTime - this.lastHealthCtxTime;
    if (realDelta >= 700) {
      // Detect frozen WebView2 WASAPI stream after display sleep (state === 'running', currentTime stuck)
      if (ctxDelta < 0.005 && realNow - this.lastForcedRebuildMs >= 2000) {
        this.lastForcedRebuildMs = realNow;
        this.rebuild();
        return true;
      }
      this.lastHealthRealMs = realNow;
      this.lastHealthCtxTime = ctxTime;
    }
    return false;
  }

  private safeResume(ctx: AudioContext): void {
    if (ctx.state !== 'suspended') return;
    try {
      const res = ctx.resume();
      if (res && typeof res.catch === 'function') {
        void res.catch(() => {});
      }
    } catch {
      // Autoplay policy or unavailable audio hardware on macOS WKWebView / Linux WebKitGTK
    }
  }

  /**
   * 首次用户手势解锁音频。
   *
   * 浏览器 autoplay 策略要求 AudioContext 必须在用户手势内创建/resume，否则会一直
   * 停在 suspended、内部时钟不前进、所有声音都不播（控制台会报
   * "The AudioContext was not allowed to start"）。桌宠的声音触发点（入场问候、
   * 延时 250ms 的单击反应、行为轮播）都不在手势调用栈里，所以必须在全局捕获到第一
   * 次 pointerdown/keydown/touchstart 时就主动解锁：在手势内建好上下文、resume，
   * 并播一帧静音缓冲兜住「必须真正播放过一次」的内核；解锁成功后移除监听。
   */
  private attachGestureUnlock(): void {
    if (this.gestureUnlockAttached || typeof window === 'undefined') return;
    this.gestureUnlockAttached = true;
    const unlock = (): void => {
      if (!this.enabled || this.isEffectivelyMuted()) return;
      const ctx = this.ensureAudioContext();
      if (ctx) {
        this.safeResume(ctx);
        try {
          // 静音单帧：有些内核对「只 resume 不播放」仍不激活，播一帧最稳
          const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 44100);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch {
          // ignore
        }
      }
      if (this.ctx && (this.ctx.state as string) === 'running') {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
      }
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  }

  private clearIdleCloseTimer(): void {
    if (this.idleCloseTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.idleCloseTimer);
    }
    this.idleCloseTimer = null;
  }

  private touchAudioActivity(): void {
    if (typeof window === 'undefined') return;
    this.clearIdleCloseTimer();
    // Reclaim Chromium's ~8 MB AudioService helper process after complete audio silence
    const delayMs = 30_000;
    this.idleCloseTimer = window.setTimeout(() => {
      this.idleCloseTimer = null;
      if (!this.ctx) return;
      if (this.currentIntensity > 0.01 || this.purrSource || this.tailYowlSource) {
        this.touchAudioActivity();
        return;
      }
      this.teardownGraph();
    }, delayMs);
  }

  private clearPurrStopTimer(): void {
    if (this.purrStopTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.purrStopTimer);
    }
    this.purrStopTimer = null;
  }

  private stopPurrSource(): void {
    this.clearPurrStopTimer();
    const src = this.purrSource;
    this.purrSource = null;
    if (!src) return;
    try {
      src.stop();
    } catch {
      // already stopped
    }
    try {
      src.disconnect();
    } catch {
      // already disconnected
    }
  }

  private teardownGraph(): void {
    const ctx = this.ctx;
    this.clearIdleCloseTimer();
    this.stopPurrSource();
    if (this.purrFilter) {
      try {
        this.purrFilter.disconnect();
      } catch {
        // already disconnected
      }
    }
    if (this.purrGain) {
      try {
        this.purrGain.disconnect();
      } catch {
        // already disconnected
      }
    }
    if (this.outputGain) {
      try {
        this.outputGain.disconnect();
      } catch {
        // already disconnected
      }
    }
    this.purrGain = null;
    this.outputGain = null;
    this.purrFilter = null;
    this.purrBuffer = null;
    this.purrFallbackBuffer = null;
    this.purrDecodePromise = null;
    this.purrDecodeFailedCtx = null;
    this.stopTailPokeYowl();
    this.tailYowlBuffer = null;
    this.tailYowlDecodePromise = null;
    this.tailYowlDecodeFailedCtx = null;
    this.stopLoopVoice();
    this.voiceBuffers.clear();
    this.voiceLoads.clear();
    this.voiceRetryAt.clear();
    this.graphReady = false;
    this.lastHealthRealMs = 0;
    this.lastHealthCtxTime = 0;
    this.suspendedSinceMs = 0;
    this.ctx = null;
    if (ctx) {
      try {
        ctx.onstatechange = null;
        const p = ctx.close();
        if (p && typeof p.catch === 'function') {
          void p.catch(() => {});
        }
      } catch {
        // already closed or invalid context
      }
    }
  }

  private rebuild(): void {
    if (!this.ctx) return;
    // Keep the level the user is petting at, so a mid-stroke device switch does not stutter the purr
    const tone = this.currentPurrTone;
    const toneAllowed = this.isPurrToneAllowed(tone);
    const keepIntensity = toneAllowed && !this.isEffectivelyMuted() ? this.currentIntensity : 0;
    this.teardownGraph();
    if (keepIntensity > 0.01 && this.ensurePurrGraph() && this.ctx && this.purrGain) {
      try {
        this.startPurrLoopIfNeeded(this.ctx, true);
        this.applyPurrParams(this.ctx, keepIntensity, tone, 0.05);
      } catch {
        // Ignore scheduling errors if audio device vanished again mid-rebuild
      }
    }
  }

  private ensureAudioContext(): AudioContext | null {
    if (
      this.isEffectivelyMuted() ||
      !this.enabled ||
      typeof window === 'undefined'
    ) {
      return null;
    }
    if (this.ctx) {
      this.checkContextHealth(this.ctx);
    }
    if (this.ctx && (this.ctx.state as string) === 'closed') {
      this.teardownGraph();
    }
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        this.ctx = null;
        return null;
      }
      // Hard interruptions (device removed under us, OS audio reset) leave the context dead:
      // rebuild instead of staying silent until the next restart.
      const watched = this.ctx;
      watched.onstatechange = () => {
        if (this.ctx !== watched) return;
        const state = watched.state as string;
        if (state === 'closed' || state === 'interrupted') this.scheduleRebuild();
      };
      this.attachDeviceWatcher();
    }
    const ctx = this.ctx;
    if ((ctx.state as string) === 'closed') return null;
    if (!Number.isFinite(ctx.sampleRate) || ctx.sampleRate <= 0) {
      this.teardownGraph();
      return null;
    }
    this.safeResume(ctx);
    this.touchAudioActivity();
    return ctx;
  }

  /**
   * Trims cross-platform MP3 encoder priming/padding on decoded PCM and applies an
   * equal-power cosine/sine crossfade so `AudioBufferSourceNode.loop = true` is 100% seamless
   * across Windows WebView2, macOS WKWebView, and Linux WebKitGTK.
   */
  private static buildSeamlessPurrBuffer(ctx: AudioContext, decoded: AudioBuffer): AudioBuffer {
    const sr = decoded.sampleRate;
    const raw = decoded.getChannelData(0);
    const trim = Math.min(Math.floor(sr * 0.12), Math.floor(raw.length * 0.08));
    const usableLen = Math.max(1024, raw.length - trim * 2);
    const xfade = Math.min(Math.floor(sr * 0.55), Math.floor(usableLen * 0.22));
    const loopLen = Math.max(512, usableLen - xfade);

    const outBuf = ctx.createBuffer(1, loopLen, sr);
    const out = outBuf.getChannelData(0);
    for (let i = 0; i < loopLen; i++) {
      out[i] = raw[trim + i];
    }
    for (let i = 0; i < xfade; i++) {
      const angle = (i / xfade) * Math.PI * 0.5;
      const head = out[i];
      const tail = raw[trim + loopLen + i];
      out[i] = head * Math.sin(angle) + tail * Math.cos(angle);
    }
    return outBuf;
  }

  /**
   * 通用无缝循环：去掉 MP3 编码器首尾 padding，再对尾段做等功率交叉淡化。
   *
   * 与呼噜专用版本的区别只是淡化长度可调（鼾声/喘气片段短，淡化要更短）。
   */
  private static buildSeamlessLoopBuffer(
    ctx: AudioContext,
    decoded: AudioBuffer,
    maxXfadeSec = 0.25,
  ): AudioBuffer {
    const sr = decoded.sampleRate;
    const raw = decoded.getChannelData(0);
    const trim = Math.min(Math.floor(sr * 0.08), Math.floor(raw.length * 0.05));
    const usableLen = Math.max(1024, raw.length - trim * 2);
    const xfade = Math.min(Math.floor(sr * maxXfadeSec), Math.floor(usableLen * 0.2));
    const loopLen = Math.max(512, usableLen - xfade);

    const outBuf = ctx.createBuffer(1, loopLen, sr);
    const out = outBuf.getChannelData(0);
    for (let i = 0; i < loopLen; i++) {
      out[i] = raw[trim + i];
    }
    for (let i = 0; i < xfade; i++) {
      const angle = (i / xfade) * Math.PI * 0.5;
      out[i] = out[i] * Math.sin(angle) + raw[trim + loopLen + i] * Math.cos(angle);
    }
    return outBuf;
  }

  /**
   * 狗的喘气循环（合成）：每 0.63 秒一次呼吸，1.89 秒正好三个周期，循环点无台阶。
   */
  private static buildPantBuffer(ctx: AudioContext): AudioBuffer {
    const sr = ctx.sampleRate;
    const dur = 1.89;
    const len = Math.max(1024, Math.floor(sr * dur));
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let low = 0;
    for (let i = 0; i < len; i++) {
      const cycle = (i / sr) % 0.63;
      const exhale = cycle < 0.2 ? Math.sin((cycle / 0.2) * Math.PI) * 0.5 : 0;
      const inhale =
        cycle >= 0.33 && cycle < 0.5 ? Math.sin(((cycle - 0.33) / 0.17) * Math.PI) * 0.16 : 0;
      const noise = Math.random() * 2 - 1;
      low += (noise - low) * 0.16;
      data[i] = low * (exhale + inhale);
    }
    return buf;
  }

  /**
   * Lightweight dual-phase glottal-pulse fallback buffer (~3.7 s seamless loop) used only for the
   * first ~15 ms while the real CC0 cat purr MP3 decodes asynchronously, or on restricted backends.
   */
  private static buildGlottalFallbackBuffer(ctx: AudioContext): AudioBuffer {
    const sr = ctx.sampleRate;
    const cycleDur = 1.85;
    const totalDur = cycleDur * 2;
    const len = Math.max(2048, Math.floor(sr * totalDur));
    const tmp = new Float32Array(len);

    let phase = 0;
    let lp1 = 0;
    let lp2 = 0;
    let lp3 = 0;
    let hp = 0;
    let prevIn = 0;
    let jitter = 0;

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const cycPos = (t % cycleDur) / cycleDur;
      let env = 0.05;
      let isExhale = false;
      if (cycPos < 0.46) {
        env = Math.pow(Math.sin((cycPos / 0.46) * Math.PI), 0.65) * 0.86;
      } else if (cycPos >= 0.52 && cycPos < 0.95) {
        isExhale = true;
        env = Math.pow(Math.sin(((cycPos - 0.52) / 0.43) * Math.PI), 0.58);
      }
      jitter = jitter * 0.9992 + (Math.random() * 2 - 1) * 0.045;
      phase += ((isExhale ? 27.6 : 25.2) + jitter * 1.4) / sr;
      if (phase >= 1) phase -= 1;

      let glottal = 0;
      if (phase < 0.38) {
        glottal = 0.5 * (1 - Math.cos(Math.PI * (phase / 0.38)));
      } else if (phase < 0.54) {
        glottal = Math.cos(0.5 * Math.PI * ((phase - 0.38) / 0.16));
      }
      const click = phase > 0.48 && phase < 0.62 ? Math.sin(((phase - 0.48) / 0.14) * Math.PI) * 0.30 : 0;
      const air = (Math.random() * 2 - 1) * (0.07 + 0.14 * glottal) * (isExhale ? 1.15 : 0.85);
      const raw = ((glottal - 0.28) * 1.15 + click + air) * env;

      lp1 += (raw - lp1) * 0.065;
      lp2 += (lp1 - lp2) * 0.11;
      lp3 += (raw - lp3) * 0.24;
      const shaped = lp2 * 1.55 + (lp3 - lp2) * 0.48;
      hp = 0.996 * (hp + shaped - prevIn);
      prevIn = shaped;
      tmp[i] = hp;
    }

    const xf = Math.min(Math.floor(sr * 0.35), Math.floor(len * 0.2));
    const loopLen = len - xf;
    const outBuf = ctx.createBuffer(1, loopLen, sr);
    const out = outBuf.getChannelData(0);
    let sumSq = 0;
    for (let i = 0; i < loopLen; i++) {
      let s = tmp[i];
      if (i < xf) {
        const a = (i / xf) * Math.PI * 0.5;
        s = s * Math.sin(a) + tmp[loopLen + i] * Math.cos(a);
      }
      out[i] = s;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / loopLen + 1e-12);
    const gain = 0.14 / rms;
    for (let i = 0; i < loopLen; i++) {
      out[i] = Math.max(-0.92, Math.min(0.92, out[i] * gain));
    }
    return outBuf;
  }

  private prewarmPurrBuffer(ctx: AudioContext): void {
    if (this.purrBuffer || this.purrDecodePromise || this.purrDecodeFailedCtx === ctx) return;
    const targetCtx = ctx;
    const task = (async () => {
      try {
        const ab = await CatAudio.fetchAudioArrayBuffer(purrMp3Url);
        const decoded = await CatAudio.decodeAudioBuffer(targetCtx, ab);
        if (this.ctx !== targetCtx) return;
        this.purrBuffer = CatAudio.buildSeamlessPurrBuffer(targetCtx, decoded);
        // If user is currently petting on the temporary fallback buffer, smoothly swap to real cat audio
        const toneAllowed = this.isPurrToneAllowed(this.currentPurrTone);
        if (toneAllowed && !this.isEffectivelyMuted() && this.currentIntensity > 0.01 && this.graphReady && this.purrFilter) {
          this.stopPurrSource();
          this.startPurrLoopIfNeeded(targetCtx, true);
          this.applyPurrParams(targetCtx, this.currentIntensity, this.currentPurrTone, 0.08);
        }
      } catch {
        if (this.ctx === targetCtx) {
          this.purrDecodeFailedCtx = targetCtx;
        }
      }
    })()
      .catch(() => {})
      .finally(() => {
        if (this.purrDecodePromise === task) {
          this.purrDecodePromise = null;
        }
      });
    this.purrDecodePromise = task;
  }

  private startPurrLoopIfNeeded(ctx: AudioContext, randomOffset: boolean): void {
    this.clearPurrStopTimer();
    if (this.purrSource || !this.purrFilter) return;
    const buf =
      this.purrBuffer ??
      (this.purrFallbackBuffer ??= CatAudio.buildGlottalFallbackBuffer(ctx));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const rate =
      this.currentPurrTone === 'chin' ? 0.94 : this.currentPurrTone === 'knead' ? 0.98 : 1.0;
    src.playbackRate.value = rate;
    src.connect(this.purrFilter);
    const offset =
      randomOffset && buf.duration > 0.25 ? Math.random() * (buf.duration - 0.15) : 0;
    src.start(0, offset);
    this.purrSource = src;
  }

  private applyPurrParams(
    ctx: AudioContext,
    intensity: number,
    tone: 'normal' | 'chin' | 'knead' | 'idle',
    timeConst: number,
  ): void {
    if (!this.purrGain) return;
    const now = ctx.currentTime;
    if (!Number.isFinite(now)) return;
    const gainScale = tone === 'chin' ? 0.54 : tone === 'knead' ? 0.28 : tone === 'idle' ? 0.18 : 0.44;
    const targetGain = intensity > 0.01 ? intensity * gainScale : 0.0001;
    this.purrGain.gain.setTargetAtTime(targetGain, now, timeConst);
    if (this.purrFilter) {
      const lpFreq = tone === 'chin' ? 2600 : tone === 'knead' ? 1900 : tone === 'idle' ? 2400 : 3400;
      this.purrFilter.frequency.setTargetAtTime(lpFreq, now, 0.12);
    }
    if (this.purrSource) {
      const rate = tone === 'chin' ? 0.94 : tone === 'knead' || tone === 'idle' ? 0.98 : 1.0;
      this.purrSource.playbackRate.setTargetAtTime(rate, now, 0.12);
    }
  }

  private ensurePurrGraph(): boolean {
    if (!this.enabled || this.isEffectivelyMuted() || typeof window === 'undefined') return false;
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;
    if (this.graphReady) return (ctx.state as string) !== 'closed';

    try {
      const purrFilter = ctx.createBiquadFilter();
      purrFilter.type = 'lowpass';
      purrFilter.frequency.value = 3400;
      purrFilter.Q.value = 0.7;

      const purrGain = ctx.createGain();
      purrGain.gain.value = 0.0001;

      purrFilter.connect(purrGain);
      purrGain.connect(this.getMasterOutput(ctx));

      this.purrFilter = purrFilter;
      this.purrGain = purrGain;
      this.graphReady = true;
      this.prewarmPurrBuffer(ctx);

      return true;
    } catch {
      this.teardownGraph();
      return false;
    }
  }

  private getReadyContext(): AudioContext | null {
    if (!this.enabled || this.isEffectivelyMuted()) return null;
    if (!this.ensurePurrGraph() || !this.ctx) return null;
    const ctx = this.ctx;
    if ((ctx.state as string) === 'closed') return null;
    if (!Number.isFinite(ctx.currentTime) || !Number.isFinite(ctx.sampleRate) || ctx.sampleRate <= 0) {
      return null;
    }
    this.safeResume(ctx);
    this.touchAudioActivity();
    return ctx;
  }

  private static async fetchAudioArrayBuffer(url: string): Promise<ArrayBuffer> {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(`Audio fetch failed (${resp.status})`);
    }
    return resp.arrayBuffer();
  }

  /**
   * 带页面持久缓存地取音频（Cache Storage，默认 6h）。
   * 命中且未过期 → 直接返回；命中但过期 → 先返回旧数据并后台静默刷新；未命中 → 联网并写缓存。
   * 非安全上下文（无 `caches`）或缓存异常一律回退直连；`!ok` 抛错交由上层 5s 重试（不缓存错误响应）。
   */
  private fetchAudioWithCache(url: string): Promise<ArrayBuffer> {
    const inflight = this.audioFetchInFlight.get(url);
    if (inflight) return inflight;
    const task = (async (): Promise<ArrayBuffer> => {
      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(PET_AUDIO_CACHE_NAME);
          const hit = await cache.match(url);
          if (hit) {
            const at = Number(hit.headers.get('x-cached-at') ?? 0);
            if (at > 0 && Date.now() - at < PET_AUDIO_CACHE_TTL_MS) {
              return await hit.arrayBuffer();
            }
            // 过期：先播旧数据，后台静默刷新（不阻塞本次播放）
            const stale = await hit.arrayBuffer();
            void this.refreshAudioCache(url);
            return stale;
          }
        } catch {
          // 缓存读异常：忽略，走网络
        }
      }
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Audio fetch failed (${resp.status})`);
      const buf = await resp.clone().arrayBuffer();
      // 只缓存成功响应；写入不阻塞播放
      void this.putAudioCache(url, buf, resp.headers.get('content-type'));
      return buf;
    })().finally(() => {
      if (this.audioFetchInFlight.get(url) === task) this.audioFetchInFlight.delete(url);
    });
    this.audioFetchInFlight.set(url, task);
    return task;
  }

  private async refreshAudioCache(url: string): Promise<void> {
    if (typeof caches === 'undefined') return;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return;
      const buf = await resp.clone().arrayBuffer();
      await this.putAudioCache(url, buf, resp.headers.get('content-type'));
    } catch {
      // 后台刷新失败忽略
    }
  }

  private async putAudioCache(url: string, buf: ArrayBuffer, contentType: string | null): Promise<void> {
    if (typeof caches === 'undefined') return;
    try {
      const cache = await caches.open(PET_AUDIO_CACHE_NAME);
      await cache.put(
        url,
        new Response(buf, {
          headers: {
            'content-type': contentType ?? 'audio/mpeg',
            'x-cached-at': String(Date.now()),
          },
        }),
      );
    } catch {
      // 配额满/不可用：忽略，不缓存也不影响播放
    }
  }

  private static trimLeadingSilence(ctx: AudioContext, decoded: AudioBuffer, maxSkipSec = 0.06): AudioBuffer {
    const sr = decoded.sampleRate;
    const raw = decoded.getChannelData(0);
    const maxSkip = Math.min(raw.length - 64, Math.floor(sr * maxSkipSec));
    let start = 0;
    while (start < maxSkip && Math.abs(raw[start]) < 0.008) {
      start++;
    }
    start = Math.max(0, start - 2);
    if (start <= 4 || raw.length - start < 64) {
      return decoded;
    }
    const len = raw.length - start;
    const out = ctx.createBuffer(1, len, sr);
    out.getChannelData(0).set(raw.subarray(start));
    return out;
  }

  private static decodeAudioBuffer(ctx: AudioContext, ab: ArrayBuffer): Promise<AudioBuffer> {
    return new Promise<AudioBuffer>((resolve, reject) => {
      try {
        const maybePromise = ctx.decodeAudioData(
          ab,
          (decoded) => resolve(decoded),
          (err) => reject(err ?? new Error('decodeAudioData failed')),
        );
        if (maybePromise && typeof maybePromise.then === 'function') {
          maybePromise.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Smoothly drives real domestic cat purring (0 = silent, 1 = full cozy purr).
   * `tone`: 'normal' (head pet), 'chin' (deeper warm chest purr), 'knead' (gentle soft purr),
   * 'idle' (long idle low purr, gated by the idle-purr switch).
   */
  public setPurrIntensity(
    intensity: number,
    tone: 'normal' | 'chin' | 'knead' | 'idle' = 'normal',
  ): void {
    // 空闲呼噜受独立开关控制，其余音色跟随总音效开关
    const toneAllowed = this.isPurrToneAllowed(tone);
    const target = toneAllowed && !this.isEffectivelyMuted() ? Math.max(0, Math.min(1, intensity)) : 0;
    if (target <= 0.01 && !this.graphReady) return;
    if (Math.abs(target - this.currentIntensity) < 0.005 && tone === this.currentPurrTone) return;
    const wasSilent = this.currentIntensity <= 0.01;
    this.currentIntensity = target;
    this.currentPurrTone = tone;

    if (target > 0.01 && !this.ensurePurrGraph()) return;
    if (!this.ctx || !this.purrGain || (this.ctx.state as string) === 'closed') return;

    if (target > 0.01) {
      this.safeResume(this.ctx);
      this.prewarmPurrBuffer(this.ctx);
    }

    try {
      if (target > 0.01) {
        this.startPurrLoopIfNeeded(this.ctx, wasSilent);
        this.applyPurrParams(this.ctx, target, tone, 0.14);
      } else {
        this.applyPurrParams(this.ctx, 0, tone, 0.22);
        this.clearPurrStopTimer();
        if (typeof window !== 'undefined' && this.purrSource) {
          this.purrStopTimer = window.setTimeout(() => {
            this.purrStopTimer = null;
            if (this.currentIntensity <= 0.01) {
              this.stopPurrSource();
            }
          }, 950);
        }
      }
    } catch {
      // Ignore AudioParam errors on suspended/closed WebView audio backends
    }
  }

  /**
   * 猫脸 boop 喷嚏：优先播 cat-boop-sneeze 录音，取不到时回落到合成体。
   *
   * 语义拆分：罐头开盖音效曾复用本合成体，现在开盖单独播 {species}-can-pop
   * （见 catEngine3d.ts 的 updateCanLid），这里只负责猫脸 boop。
   */
  public playBoopSneeze(volumeScale = 1): void {
    const volume = Math.max(0, Math.min(1, volumeScale));
    this.playRecordedFirst(sfxName('cat', 'boop-sneeze'), 0.55 * volume,
      () => this.playBoopSneezeSynth(volume));
  }

  /**
   * boop 喷嚏的纯合成实现：录音 onFallback 兜底，也供罐头开盖失败时回落。
   * 设为 public 是因为开盖点在引擎侧需要直接回落到这段合成体。
   */
  public playBoopSneezeSynth(volumeScale = 1): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;

    const volume = Math.max(0, Math.min(1, volumeScale));
    try {
      const t0 = ctx.currentTime + 0.008;

      // 1) Tiny soft rubbery "boop" tone
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.exponentialRampToValueAtTime(780, t0 + 0.045);
      osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.11);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.075 * volume, t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      const out = this.getMasterOutput(ctx);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.14);
      osc.onended = () => {
        try {
          osc.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
      };

      // 2) Delayed tiny kitten "pff-chu!" filtered air puff (~0.30s later)
      const sneezeT = t0 + 0.30;
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.14));
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, sneezeT);
      bp.frequency.exponentialRampToValueAtTime(1100, sneezeT + 0.11);
      bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, sneezeT);
      ng.gain.linearRampToValueAtTime(0.085 * volume, sneezeT + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0001, sneezeT + 0.12);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      src.start(sneezeT);
      src.stop(sneezeT + 0.14);
      src.onended = () => {
        try {
          src.disconnect();
          bp.disconnect();
          ng.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  private prewarmTailPokeYowlBuffer(ctx: AudioContext): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (
      this.tailYowlBuffer ||
      this.tailYowlDecodePromise ||
      (this.tailYowlDecodeFailedCtx === ctx && nowMs < this.tailYowlDecodeRetryAfterMs)
    ) {
      return;
    }
    const targetCtx = ctx;
    const task = (async () => {
      try {
        const ab = await CatAudio.fetchAudioArrayBuffer(tailPokeYowlMp3Url);
        const decoded = await CatAudio.decodeAudioBuffer(targetCtx, ab);
        if (this.ctx !== targetCtx) return;
        this.tailYowlBuffer = CatAudio.trimLeadingSilence(targetCtx, decoded, 0.12);
        this.tailYowlDecodeFailedCtx = null;
        this.tailYowlDecodeRetryAfterMs = 0;
      } catch {
        if (this.ctx === targetCtx) {
          this.tailYowlDecodeFailedCtx = targetCtx;
          this.tailYowlDecodeRetryAfterMs =
            (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 5000;
        }
      }
    })()
      .catch(() => {})
      .finally(() => {
        if (this.tailYowlDecodePromise === task) {
          this.tailYowlDecodePromise = null;
        }
      });
    this.tailYowlDecodePromise = task;
  }

  public stopTailPokeYowl(): void {
    const src = this.tailYowlSource;
    const gain = this.tailYowlGain;
    this.tailYowlSource = null;
    this.tailYowlGain = null;
    if (src) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // already stopped
      }
    }
    if (gain) {
      try {
        gain.disconnect();
      } catch {
        // ignore
      }
    }
  }

  private playDecodedTailYowlBuffer(ctx: AudioContext, buf: AudioBuffer, onStart?: () => void): void {
    const startNow = () => {
      if (this.ctx !== ctx || !this.enabled || this.isEffectivelyMuted()) return;
      this.stopTailPokeYowl();
      const t0 = ctx.currentTime + 0.008;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.48, t0 + 0.015);
      gain.gain.setValueAtTime(0.48, t0 + Math.max(0.04, buf.duration - 0.08));
      gain.gain.linearRampToValueAtTime(0.0001, t0 + buf.duration);
      src.connect(gain);
      gain.connect(this.getMasterOutput(ctx));
      this.tailYowlSource = src;
      this.tailYowlGain = gain;
      src.onended = () => {
        if (this.tailYowlSource === src) {
          this.tailYowlSource = null;
          this.tailYowlGain = null;
        }
        try {
          src.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      };
      src.start(t0);
      onStart?.();
    };

    if (ctx.state === 'suspended') {
      try {
        const res = ctx.resume();
        if (res && typeof res.then === 'function') {
          void res.then(startNow).catch(() => {});
          return;
        }
      } catch {
        // fall through
      }
    }
    startNow();
  }

  /**
   * 尾戳：升级（escalated = true）走原有「老吴~」长嚎录音解码链路，完全不碰；
   * 非升级的 chirp 改为优先播 {species}-tail-flick 录音，失败回落合成 chirp。
   */
  public playTailFlick(escalated = false, onYowlStart?: () => void, volumeScale = 1, species?: 'cat' | 'dog'): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;

    const volume = Math.max(0, Math.min(1, volumeScale));

    if (!escalated) {
      // 保持原有预加热：尾戳 #1/#2 预热长嚎缓冲，让 #3 零延迟触发
      this.prewarmTailPokeYowlBuffer(ctx);
      this.playRecordedFirst(sfxName(species ?? this.species, 'tail-flick'), 0.5 * volume,
        () => this.playTailFlickChirp(false, volume));
      return;
    }

    // 以下为原升级长嚎解码链路（含解码尚未就绪/失败时的过渡 chirp），保持不动
    try {
      if (this.tailYowlBuffer) {
        this.playDecodedTailYowlBuffer(ctx, this.tailYowlBuffer, onYowlStart);
        return;
      }
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (this.tailYowlDecodeFailedCtx !== ctx || nowMs >= this.tailYowlDecodeRetryAfterMs) {
        this.prewarmTailPokeYowlBuffer(ctx);
        const pending = this.tailYowlDecodePromise;
        if (pending) {
          void pending.then(() => {
            if (this.enabled && !this.isEffectivelyMuted() && this.ctx === ctx && this.tailYowlBuffer) {
              this.playDecodedTailYowlBuffer(ctx, this.tailYowlBuffer, onYowlStart);
            }
          });
          return;
        }
      }
      this.playTailFlickChirp(true, volume);
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /** 尾戳 chirp 的纯合成实现：非升级录音的 onFallback 兜底，也是升级链路的过渡啾声。 */
  private playTailFlickChirp(escalated: boolean, volume: number): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + 0.006;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = escalated ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(escalated ? 340 : 460, t0);
      osc.frequency.exponentialRampToValueAtTime(escalated ? 210 : 690, t0 + 0.085);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime((escalated ? 0.09 : 0.06) * volume, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.105);
      osc.connect(g);
      g.connect(this.getMasterOutput(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.12);
      osc.onended = () => {
        try {
          osc.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /**
   * Short friendly dog "woof": a filtered noise burst over a falling square tone.
   *
   * 两声短吠（第二声略低），整体音量压低，避免桌宠突然吓到人。
   */
  public playBark(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    try {
      const out = this.getMasterOutput(ctx);
      const t0 = ctx.currentTime + 0.01;
      for (let n = 0; n < 2; n++) {
        const at = t0 + n * 0.17;
        const f0 = n === 0 ? 330 : 280;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f0, at);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, at + 0.11);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(0.05, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
        osc.connect(g);
        g.connect(out);
        osc.start(at);
        osc.stop(at + 0.15);
        osc.onended = () => {
          try {
            osc.disconnect();
            g.disconnect();
          } catch {
            // ignore
          }
        };

        const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.11));
        const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.32));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(900, at);
        bp.Q.setValueAtTime(0.9, at);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.055, at);
        ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.10);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        src.start(at);
        src.stop(at + 0.12);
        src.onended = () => {
          try {
            src.disconnect();
            bp.disconnect();
            ng.disconnect();
          } catch {
            // ignore
          }
        };
      }
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /** 软着陆：优先播 {species}-soft-land 录音，失败回落到合成体。 */
  public playSoftLand(volumeScale = 1, species?: 'cat' | 'dog'): void {
    const volume = Math.max(0, Math.min(1, volumeScale));
    this.playRecordedFirst(sfxName(species ?? this.species, 'soft-land'), 0.55 * volume,
      () => this.playSoftLandSynth(volume));
  }

  /** 软着陆的纯合成实现（mochi boing），作为录音 onFallback 兜底。 */
  private playSoftLandSynth(volumeScale = 1): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;

    const volume = Math.max(0, Math.min(1, volumeScale));
    try {
      const t0 = ctx.currentTime + 0.005;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, t0);
      osc.frequency.exponentialRampToValueAtTime(88, t0 + 0.095);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.08 * volume, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      osc.connect(g);
      g.connect(this.getMasterOutput(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.125);
      osc.onended = () => {
        try {
          osc.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /** 头晕摇晃：优先播 {species}-dizzy 录音，失败回落到合成体。 */
  public playDizzy(species?: 'cat' | 'dog'): void {
    this.playRecordedFirst(sfxName(species ?? this.species, 'dizzy'), 0.5, () => this.playDizzySynth());
  }

  /** 头晕摇晃的纯合成实现（颤音 chime），作为录音 onFallback 兜底。 */
  private playDizzySynth(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;

    try {
      const t0 = ctx.currentTime + 0.008;
      const dur = 0.48;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const g = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(610, t0);
      osc.frequency.exponentialRampToValueAtTime(410, t0 + 0.16);
      osc.frequency.exponentialRampToValueAtTime(490, t0 + 0.28);
      osc.frequency.exponentialRampToValueAtTime(320, t0 + dur);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(12.5, t0);
      lfoGain.gain.setValueAtTime(34, t0);
      lfoGain.gain.exponentialRampToValueAtTime(14, t0 + dur);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.052, t0 + 0.035);
      g.gain.setValueAtTime(0.044, t0 + 0.26);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(g);
      g.connect(this.getMasterOutput(ctx));

      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + dur + 0.02);
      lfo.stop(t0 + dur + 0.02);
      osc.onended = () => {
        try {
          lfo.disconnect();
          lfoGain.disconnect();
          osc.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /**
   * 播放 `voice.ts` 登记的一段录音。
   *
   * 取不到录音（离线 / 解码失败）时调用 `onFallback`，由调用方改用合成音。
   */
  public playVoice(name: string, options: VoicePlayOptions = {}): void {
    const ctx = this.getReadyContext();
    if (!ctx) {
      options.onFallback?.();
      return;
    }
    const volume = Math.max(0, Math.min(1, options.gain ?? 0.55));
    const rate = options.rate && options.rate > 0 ? options.rate : 1;
    void this.loadVoiceBuffer(name, ctx, false).then((buf) => {
      if (!buf) {
        options.onFallback?.();
        return;
      }
      if (this.ctx !== ctx || !this.enabled || this.isEffectivelyMuted()) return;
      try {
        const t0 = ctx.currentTime + 0.01;
        const dur = buf.duration / rate;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
        gain.gain.setValueAtTime(volume, Math.max(t0 + 0.02, t0 + dur - 0.06));
        gain.gain.linearRampToValueAtTime(0.0001, t0 + dur);
        src.connect(gain);
        gain.connect(this.getMasterOutput(ctx));
        src.onended = () => {
          try {
            src.disconnect();
            gain.disconnect();
          } catch {
            // ignore
          }
        };
        src.start(t0);
      } catch {
        options.onFallback?.();
      }
    });
  }

  /**
   * 启动/更新循环声（呼噜以外的鼾声、喘气）。
   *
   * @param name      `voice.ts` 登记的名称；null 表示停止。
   * @param intensity 0–1。
   * @param level     该声源的最大音量系数。
   */
  public setLoopVoice(name: string | null, intensity: number, level = 0.5): void {
    const target =
      name && this.enabled && !this.isEffectivelyMuted()
        ? Math.max(0, Math.min(1, intensity))
        : 0;
    if (!name || target <= 0.01) {
      // 空闲时每帧都会调到，已经停了就直接返回，不重复排淡化
      if (!this.loopVoiceName && !this.loopVoiceSource) return;
      this.fadeOutLoopVoice();
      return;
    }
    const ctx = this.getReadyContext();
    if (!ctx) {
      this.stopLoopVoice();
      return;
    }
    if (this.loopVoiceName === name) {
      // 已经在这个循环声上（含仍在解码）：只更新音量，避免每帧重建声源
      this.loopVoiceTarget = target * level;
      if (this.loopVoiceGain) this.applyLoopGain(ctx, this.loopVoiceTarget);
      return;
    }
    this.stopLoopVoice();
    this.loopVoiceTarget = target * level;
    this.loopVoiceName = name;
    void this.loadVoiceBuffer(name, ctx, true).then((buf) => {
      if (this.loopVoiceName !== name) return;
      if (!buf) {
        // 喘气 mp3 解码失败：回落到合成喘气（SYNTH_DOG_PANT 走 loadVoiceBuffer 特判），
        // 别让循环直接哑掉；其余循环清名字让下一帧重试（loadVoiceBuffer 内有 5 s 重试窗口）。
        if (name === 'dog-happy-pant') {
          void this.loadVoiceBuffer(SYNTH_DOG_PANT, ctx, true).then((pantBuf) => {
            if (this.loopVoiceName !== name || this.ctx !== ctx) return;
            if (pantBuf) {
              this.startLoopBuffer(ctx, pantBuf);
            } else if (!this.loopVoiceGain) {
              this.loopVoiceName = null;
            }
          });
          return;
        }
        if (!this.loopVoiceGain) this.loopVoiceName = null;
        return;
      }
      this.startLoopBuffer(ctx, buf);
    });
  }

  /** 用已解码的缓冲启动循环声源（含音量淡入），mp3 录音与合成喘气兜底共用。 */
  private startLoopBuffer(ctx: AudioContext, buf: AudioBuffer): void {
    if (this.ctx !== ctx) return;
    if (!this.enabled || this.isEffectivelyMuted()) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      src.connect(gain);
      gain.connect(this.getMasterOutput(ctx));
      src.start();
      this.loopVoiceSource = src;
      this.loopVoiceGain = gain;
      this.applyLoopGain(ctx, this.loopVoiceTarget);
    } catch {
      // ignore
    }
  }

  private applyLoopGain(ctx: AudioContext, value: number): void {
    const gain = this.loopVoiceGain;
    if (!gain) return;
    try {
      gain.gain.setTargetAtTime(Math.max(0, value), ctx.currentTime, 0.18);
    } catch {
      try {
        gain.gain.value = value;
      } catch {
        // ignore
      }
    }
  }

  /** 淡出并停止循环声。 */
  private fadeOutLoopVoice(): void {
    const src = this.loopVoiceSource;
    const gain = this.loopVoiceGain;
    const ctx = this.ctx;
    this.loopVoiceTarget = 0;
    this.loopVoiceName = null;
    this.loopVoiceSource = null;
    this.loopVoiceGain = null;
    if (!src && !gain) return;
    try {
      if (ctx && gain) gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    } catch {
      // ignore
    }
    const dispose = () => {
      try {
        src?.stop();
      } catch {
        // already stopped
      }
      try {
        src?.disconnect();
        gain?.disconnect();
      } catch {
        // ignore
      }
    };
    if (typeof window !== 'undefined') {
      window.setTimeout(dispose, 420);
    } else {
      dispose();
    }
  }

  /** 立即停止循环声（重建音频图、静音时用）。 */
  private stopLoopVoice(): void {
    const src = this.loopVoiceSource;
    const gain = this.loopVoiceGain;
    this.loopVoiceTarget = 0;
    this.loopVoiceName = null;
    this.loopVoiceSource = null;
    this.loopVoiceGain = null;
    try {
      src?.stop();
    } catch {
      // already stopped
    }
    try {
      src?.disconnect();
      gain?.disconnect();
    } catch {
      // ignore
    }
  }

  /**
   * 取录音缓冲。`loop` 为 true 时套用无缝循环处理。
   *
   * 失败后 5 秒内不再重试，避免离线时每帧发请求。
   */
  private loadVoiceBuffer(
    name: string,
    ctx: AudioContext,
    loop: boolean,
  ): Promise<AudioBuffer | null> {
    const key = `${loop ? 'loop' : 'one'}:${name}`;
    const cached = this.voiceBuffers.get(key);
    if (cached) return Promise.resolve(cached);
    const inflight = this.voiceLoads.get(key);
    if (inflight) return inflight;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const retryAt = this.voiceRetryAt.get(key) ?? 0;
    if (nowMs < retryAt) return Promise.resolve(null);

    const task = (async (): Promise<AudioBuffer | null> => {
      try {
        const decoded =
          name === SYNTH_DOG_PANT
            ? CatAudio.buildPantBuffer(ctx)
            : await CatAudio.decodeAudioBuffer(
                ctx,
                await this.fetchAudioWithCache(voiceUrl(name)),
              );
        if (this.ctx !== ctx) return null;
        const buffer = loop ? CatAudio.buildSeamlessLoopBuffer(ctx, decoded) : decoded;
        this.voiceBuffers.set(key, buffer);
        this.voiceRetryAt.delete(key);
        return buffer;
      } catch {
        this.voiceRetryAt.set(key, nowMs + 5000);
        return null;
      }
    })().finally(() => {
      if (this.voiceLoads.get(key) === task) this.voiceLoads.delete(key);
    });
    this.voiceLoads.set(key, task);
    return task;
  }

  /** 猫的哈气：优先播 cat-hiss 录音，失败回落到合成（高通噪声 + 快速衰减）。固定猫系。 */
  public playHiss(): void {
    this.playRecordedFirst(sfxName('cat', 'hiss'), 0.5, () => this.playHissSynth());
  }

  /** 哈气的纯合成实现，作为录音 onFallback 兜底。 */
  private playHissSynth(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    try {
      const dur = 0.55;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.min(1, t / 0.04) * Math.exp(-t * 3.4);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2400;
      const gain = ctx.createGain();
      gain.gain.value = 0.32;
      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.getMasterOutput(ctx));
      src.onended = () => {
        try {
          src.disconnect();
          hp.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      };
      src.start();
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /**
   * 呵欠声：按物种优先播 cat-yawn / dog-yawn 录音，失败回落到合成体。
   */
  public playYawn(species: 'cat' | 'dog' = 'cat'): void {
    this.playRecordedFirst(pickVoice(species, 'yawn'), 0.5, () => this.playYawnSynth(species));
  }

  /**
   * 呵欠的纯合成实现：低频锯齿波做声道基频、低通扫频模拟张口到闭口，
   * 再叠一段低通噪声当呼气。作为录音 onFallback 兜底。
   */
  private playYawnSynth(species: 'cat' | 'dog' = 'cat'): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + 0.01;
      const dur = species === 'dog' ? 1.45 : 1.1;
      const base = species === 'dog' ? 185 : 520;
      const out = this.getMasterOutput(ctx);

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base, t0);
      osc.frequency.linearRampToValueAtTime(base * 1.32, t0 + dur * 0.32);
      osc.frequency.linearRampToValueAtTime(base * 0.74, t0 + dur);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 3;
      lp.frequency.setValueAtTime(900, t0);
      lp.frequency.linearRampToValueAtTime(1700, t0 + dur * 0.3);
      lp.frequency.linearRampToValueAtTime(480, t0 + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.085, t0 + 0.18);
      gain.gain.setValueAtTime(0.075, t0 + dur * 0.62);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);

      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const breath = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = breath.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.sin((t / dur) * Math.PI) ** 1.5;
        data[i] = (Math.random() * 2 - 1) * env * 0.5;
      }
      const breathSrc = ctx.createBufferSource();
      breathSrc.buffer = breath;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 0.7;
      const breathGain = ctx.createGain();
      breathGain.gain.value = 0.12;
      breathSrc.connect(bp);
      bp.connect(breathGain);
      breathGain.connect(out);
      breathSrc.start(t0);

      osc.onended = () => {
        try {
          osc.disconnect();
          lp.disconnect();
          gain.disconnect();
          breathSrc.disconnect();
          bp.disconnect();
          breathGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }

  /** 猫打斗的示威长嚎：优先播 cat-fight-yowl 录音，失败回落到合成体。固定猫系。 */
  public playFightYowl(): void {
    this.playRecordedFirst(pickVoice('cat', 'fight'), 0.5, () => this.playFightYowlSynth());
  }

  /** 示威长嚎的纯合成实现（滑音 + 颤音 + 气声），作为录音 onFallback 兜底。 */
  private playFightYowlSynth(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + 0.01;
      const dur = 0.95;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      const lp = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.exponentialRampToValueAtTime(980, t0 + dur * 0.35);
      osc.frequency.exponentialRampToValueAtTime(400, t0 + dur);

      lfo.type = 'sine';
      lfo.frequency.value = 7.5;
      lfoGain.gain.value = 42;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      lp.Q.value = 1.4;

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.1, t0 + 0.06);
      gain.gain.setValueAtTime(0.09, t0 + dur * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.getMasterOutput(ctx));
      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + dur + 0.02);
      lfo.stop(t0 + dur + 0.02);
      osc.onended = () => {
        try {
          osc.disconnect();
          lfo.disconnect();
          lfoGain.disconnect();
          lp.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // Never throw on blocked autoplay or missing audio hardware
    }
  }
}

export const TAIL_YOWL_DURATION_SEC = 0.96;

// Measured 40ms-step vocal amplitude envelope of the trimmed "老吴~" tail-poke angry yowl (0.00s..0.92s):
// Syllable 1 ("老": 0.00-0.14s wide open) -> crisp articulation dip (0.16-0.24s) -> Syllable 2 ("吴~": 0.28-0.82s pursed swell).
const TAIL_YOWL_OPEN_ENV: readonly number[] = [
  0.82, 1.0, 0.92, 0.78, 0.44, 0.48, 0.52, 0.62, 0.64, 0.74,
  0.88, 0.84, 0.88, 0.94, 0.90, 0.78, 0.66, 0.58, 0.52, 0.44,
  0.34, 0.10, 0.02, 0.0, 0.0,
];
// Vowel horizontal width factor: wide expressive "ω" open for "老" (a/ao), pursing into a cute rounded "O" for "吴~" (u/wu).
const TAIL_YOWL_WIDTH_ENV: readonly number[] = [
  1.10, 1.16, 1.12, 1.04, 0.86, 0.80, 0.76, 0.72, 0.68, 0.66,
  0.64, 0.64, 0.63, 0.64, 0.64, 0.65, 0.66, 0.68, 0.70, 0.74,
  0.78, 0.84, 0.92, 1.0, 1.0,
];

export function sampleTailYowlMouth(elapsedSec: number): { open: number; width: number } {
  if (elapsedSec < 0 || elapsedSec >= TAIL_YOWL_DURATION_SEC) {
    return { open: 0, width: 1 };
  }
  const idxF = elapsedSec / 0.04;
  const i0 = Math.min(TAIL_YOWL_OPEN_ENV.length - 1, Math.floor(idxF));
  const i1 = Math.min(TAIL_YOWL_OPEN_ENV.length - 1, i0 + 1);
  const frac = idxF - i0;
  return {
    open: TAIL_YOWL_OPEN_ENV[i0] + (TAIL_YOWL_OPEN_ENV[i1] - TAIL_YOWL_OPEN_ENV[i0]) * frac,
    width: TAIL_YOWL_WIDTH_ENV[i0] + (TAIL_YOWL_WIDTH_ENV[i1] - TAIL_YOWL_WIDTH_ENV[i0]) * frac,
  };
}

export const catAudio = new CatAudio();

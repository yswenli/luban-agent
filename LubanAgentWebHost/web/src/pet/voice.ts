import type { PetSpecies } from './species';

/**
 * 桌宠可发声的情绪分类。
 *
 * 与交互行为一一对应：高兴（抚摸 / 撒娇）、生气（尾戳 / 抱臂）、害怕（拎后颈 /
 * 双击逃跑）、打斗（护尾反击）、鼾声（入睡）、呵欠（困倦）。
 */
export type PetVoiceEmotion = 'happy' | 'angry' | 'scared' | 'fight' | 'sleep' | 'yawn';

/** 合成声标识：没有合适录音的叫声由 WebAudio 现场合成。 */
export const SYNTH_DOG_PANT = 'synth-dog-pant';

interface PetVoiceSet {
  /** 一次性叫声，随机取一条。 */
  oneShot?: readonly string[];
  /** 循环声（呼噜 / 鼾声 / 喘气）。 */
  loop?: string;
}

/**
 * 物种 × 情绪 → 音频登记表。
 *
 * 名称即 `PetAssetController` 的资源名，磁盘位置为
 * `Assets/pet-audio/{物种}/{名称去掉物种前缀}.mp3`（如 `cat-happy-mew` →
 * `cat/happy-mew.mp3`）。新增录音只需放文件并在这里登记。
 */
export const PET_VOICES: Record<PetSpecies, Record<PetVoiceEmotion, PetVoiceSet>> = {
  cat: {
    happy: { oneShot: ['cat-happy-mew', 'cat-happy-chirp'] },
    angry: { oneShot: ['cat-angry-yowl'] },
    scared: { oneShot: ['cat-scared-mew'] },
    // 猫打斗与呵欠没有合适的 CC0 录音，走合成（见 audio.ts 的 playFightYowl / playYawn）
    fight: {},
    sleep: { loop: 'cat-sleep-purr' },
    yawn: {},
  },
  dog: {
    happy: { oneShot: ['dog-happy-bark1', 'dog-happy-bark2', 'dog-happy-bark3'], loop: SYNTH_DOG_PANT },
    angry: { oneShot: ['dog-angry-growl', 'dog-angry-grumble'] },
    scared: { oneShot: ['dog-scared-whine'] },
    fight: { oneShot: ['dog-fight-snarl'] },
    sleep: { loop: 'dog-sleep-snore' },
    yawn: {},
  },
};

/** 随机取该物种该情绪的一条一次性叫声；没有登记则返回 null。 */
export function pickVoice(species: PetSpecies, emotion: PetVoiceEmotion): string | null {
  const list = PET_VOICES[species][emotion].oneShot;
  if (!list || list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

/** 取该物种该情绪的循环声；没有登记则返回 null。 */
export function loopVoice(species: PetSpecies, emotion: PetVoiceEmotion): string | null {
  return PET_VOICES[species][emotion].loop ?? null;
}
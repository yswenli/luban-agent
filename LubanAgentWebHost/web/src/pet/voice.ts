import type { PetSpecies } from './species';

/**
 * 桌宠可发声的情绪分类。
 *
 * 与交互行为一一对应：高兴（抚摸 / 撒娇）、生气（尾戳 / 抱臂）、害怕（拎后颈 /
 * 双击逃跑）、打斗（护尾反击）、鼾声（入睡）、呵欠（困倦）。
 */
export type PetVoiceEmotion = 'happy' | 'angry' | 'scared' | 'fight' | 'sleep' | 'yawn';

/** 合成声标识：录音全部加载失败时，循环喘气仍可由 WebAudio 现场合成兜底。 */
export const SYNTH_DOG_PANT = 'synth-dog-pant';

/**
 * 物理 / 拟声音效分类。
 *
 * 这些是一次性动作音效，不属于情绪叫声，单独登记；按实际会触发的物种记录，
 * 未登记的物种调用会直接回落到合成音（例如狗没有哈气与猫脸喷嚏）。
 */
export type PetSfxKind =
  | 'boop-sneeze'
  | 'hiss'
  | 'soft-land'
  | 'dizzy'
  | 'tail-flick'
  | 'can-pop';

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
 * 打斗 / 呵欠 / 喘气均已补齐录音；取不到录音时播放层回落到合成音。
 */
export const PET_VOICES: Record<PetSpecies, Record<PetVoiceEmotion, PetVoiceSet>> = {
  cat: {
    happy: { oneShot: ['cat-happy-mew'] },
    angry: { oneShot: ['cat-angry-yowl'] },
    scared: { oneShot: ['cat-scared-mew'] },
    fight: { oneShot: ['cat-fight-yowl'] },
    sleep: { loop: 'cat-sleep-purr' },
    yawn: { oneShot: ['cat-yawn'] },
  },
  dog: {
    happy: { oneShot: ['dog-happy-bark1', 'dog-happy-bark2', 'dog-happy-bark3'], loop: 'dog-happy-pant' },
    angry: { oneShot: ['dog-angry-growl', 'dog-angry-grumble'] },
    scared: { oneShot: ['dog-scared-whine'] },
    fight: { oneShot: ['dog-fight-snarl'] },
    sleep: { loop: 'dog-sleep-snore' },
    yawn: { oneShot: ['dog-yawn'] },
  },
};

/**
 * 物种 × 拟声音效 → 资源名。
 *
 * 只登记确实存在录音、且该物种会触发的项；缺失项返回 null，由播放层走合成兜底。
 */
export const PET_SFX: Record<PetSpecies, Partial<Record<PetSfxKind, string>>> = {
  cat: {
    'boop-sneeze': 'cat-boop-sneeze',
    hiss: 'cat-hiss',
    'soft-land': 'cat-soft-land',
    dizzy: 'cat-dizzy',
    'tail-flick': 'cat-tail-flick',
    'can-pop': 'cat-can-pop',
  },
  dog: {
    'soft-land': 'dog-soft-land',
    dizzy: 'dog-dizzy',
    'tail-flick': 'dog-tail-flick',
    'can-pop': 'dog-can-pop',
  },
};

/** 取该物种某拟声音效的资源名；未登记则返回 null（播放层改走合成兜底）。 */
export function sfxName(species: PetSpecies, kind: PetSfxKind): string | null {
  return PET_SFX[species][kind] ?? null;
}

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

import type { CatSkinConfig } from './engine/kuro/catSkins';

/** 物种标识；新增物种需同时提供皮肤预设与可选外观参数覆盖。 */
export type PetSpecies = 'cat' | 'dog';

/**
 * 各物种的默认皮肤。
 *
 * 狗目前是对猫皮肤的配色/耳型调整（垂耳 folded、方脸、圆瞳），
 * 独立几何在后续阶段替换，这里先保证物种切换有可见差异。
 */
export const SPECIES_SKIN: Record<PetSpecies, Partial<CatSkinConfig>> = {
  cat: {},
  dog: {
    faceShape: 'square',
    earShape: 'folded',
    earTilt: 0.42,
    pupilShape: 'round',
    noseShape: 'wide',
    mouthShape: 'open',
    eyebrowStyle: 'soft',
    bodyChubbiness: 0.18,
    furColor: '#c98b4b',
    bellyBibColor: '#f3e0c4',
    earInnerColor: '#e0b58a',
    tailFluffy: true,
  },
};
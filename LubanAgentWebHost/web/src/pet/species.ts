import type { CatSkinConfig } from './engine/core/catSkins';

/** 物种标识；新增物种需同时提供皮肤预设与可选外观参数覆盖。 */
export type PetSpecies = 'cat' | 'dog';

/**
 * 各物种的默认皮肤覆盖。
 *
 * 品种相关的配色与结构参数由 `CAT_BREEDS` / `DOG_BREEDS` 提供，这里只放
 * 与品种无关的兜底；留空表示完全由品种表决定。
 */
export const SPECIES_SKIN: Record<PetSpecies, Partial<CatSkinConfig>> = {
  cat: {},
  dog: {},
};

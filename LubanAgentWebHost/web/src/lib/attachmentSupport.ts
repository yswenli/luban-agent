/**
 * 模型图片能力判定（对话页按 `supportsImage === false` 拦截图片入口时使用）。
 *
 * 判定口径与 `stores/chat.ts` 的 `isImageAttachment` 一致：优先按附件策略的扩展名清单，
 * 清单为空再回退 MIME。本模块不依赖 Solid / DOM，Node 单测可直接导入。
 */

export interface ImagePolicy {
  imageExtensions?: string[] | undefined;
}

export interface NamedFileLike {
  name: string;
  type?: string | undefined;
}

/** 与 `lib/format.ts` 的 `extensionOf` 同口径：小写扩展名（含点），无扩展名返回空串。 */
function extensionOf(fileName: string): string {
  const index = fileName.lastIndexOf('.');
  return index <= 0 ? '' : fileName.slice(index).toLowerCase();
}

export function isImageFile(policy: ImagePolicy | undefined, file: NamedFileLike): boolean {
  const known = policy?.imageExtensions;
  if (known && known.length > 0) {
    const ext = extensionOf(file.name);
    return known.some((item) => item.toLowerCase() === ext);
  }
  return !!file.type && file.type.startsWith('image/');
}

export function partitionImageFiles<T extends NamedFileLike>(
  files: T[],
  policy: ImagePolicy | undefined,
): { images: T[]; others: T[] } {
  const images: T[] = [];
  const others: T[] = [];
  for (const file of files) {
    if (isImageFile(policy, file)) images.push(file);
    else others.push(file);
  }
  return { images, others };
}

export function hasImageEntry(policy: ImagePolicy | undefined, entries: NamedFileLike[]): boolean {
  return entries.some((entry) => isImageFile(policy, entry));
}

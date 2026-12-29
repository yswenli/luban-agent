import test from 'node:test';
import assert from 'node:assert/strict';

import { hasImageEntry, isImageFile, partitionImageFiles } from './attachmentSupport.ts';

const policy = {
  imageExtensions: ['.png', '.jpg', '.webp'],
} as { imageExtensions: string[] };

test('按扩展名判定图片优先于 MIME', () => {
  assert.equal(isImageFile(policy, { name: 'a.PNG', type: 'application/octet-stream' }), true);
  assert.equal(isImageFile(policy, { name: 'a.bin', type: 'image/png' }), false);
});

test('缺少扩展名清单时回退 MIME', () => {
  assert.equal(isImageFile({ imageExtensions: [] }, { name: 'a.bin', type: 'image/png' }), true);
  assert.equal(isImageFile({ imageExtensions: [] }, { name: 'a.txt', type: 'text/plain' }), false);
});

test('图文混合时拆出图片与可发送文件', () => {
  const files = [
    { name: 'shot.png', type: 'image/png' },
    { name: 'notes.md', type: 'text/markdown' },
  ];
  const { images, others } = partitionImageFiles(files, policy);
  assert.deepEqual(images.map((f) => f.name), ['shot.png']);
  assert.deepEqual(others.map((f) => f.name), ['notes.md']);
});

test('工作区条目按文件名识别图片', () => {
  assert.equal(hasImageEntry(policy, [{ name: 'pic.jpg', type: 'file' }]), true);
  assert.equal(hasImageEntry(policy, [{ name: 'readme.md', type: 'file' }]), false);
});

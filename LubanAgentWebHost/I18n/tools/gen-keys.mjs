#!/usr/bin/env node
/**
 * 由 locales/zh-CN.json 生成前端的键类型：web/src/i18n/keys.generated.ts。
 *
 * 前端不再打包词表，但 `t()` 的键仍在编译期受约束：类型来自后端词表的键集合，
 * 写错键名会编译失败。词表增删键后重跑本脚本即可。
 *
 * 用法：node LubanAgentWebHost/I18n/tools/gen-keys.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.join(here, '..', 'locales');
const target = path.join(here, '..', '..', 'web', 'src', 'i18n', 'keys.generated.ts');
const checkOnly = process.argv.includes('--check');

const zh = JSON.parse(fs.readFileSync(path.join(localesDir, 'zh-CN.json'), 'utf8'));
const keys = Object.keys(zh.messages ?? {}).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

if (!keys.length) {
  console.error('zh-CN.json 没有词条，拒绝生成空类型');
  process.exit(1);
}

const union = keys.map((key) => `  | '${key}'`).join('\n');
const content = `/**
 * 由 LubanAgentWebHost/I18n/tools/gen-keys.mjs 生成，请勿手改。
 *
 * 键集合来自后端词表 I18n/locales/zh-CN.json（共 ${keys.length} 条）：
 * 前端只保留类型，文案在启动时由 /i18n/locale 下发。
 */
export type MessageKey =
${union};
`;

if (checkOnly) {
  // Windows core.autocrlf=true 检出会产生 CRLF，生成物固定 LF，比较前统一换行
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== content) {
    console.error('keys.generated.ts 与 zh-CN.json 不一致，请运行 node LubanAgentWebHost/I18n/tools/gen-keys.mjs');
    process.exit(1);
  }
  console.log(`校验通过：${keys.length} 个键`);
  process.exit(0);
}

fs.writeFileSync(target, content, 'utf8');
console.log(`已生成 ${path.relative(process.cwd(), target)}：${keys.length} 个键`);

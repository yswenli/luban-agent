#!/usr/bin/env node
/**
 * 词表导出：前端 TS 语言包 → 后端 JSON 词表（一次性迁移，保留备查）。
 *
 * 用法：node LubanAgentWebHost/I18n/tools/export-locales.mjs
 * 产物：LubanAgentWebHost/I18n/locales/{locale}.json
 *
 * 只在从旧结构迁移时运行；此后 JSON 就是唯一真源，前端通过 /i18n/locale 取。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const webLocales = path.join(here, '..', '..', 'web', 'src', 'i18n', 'locales');
const outDir = path.join(here, '..', 'locales');

const LOCALES = [
  'en', 'az', 'es', 'id', 'it', 'ja', 'ko', 'pt', 'pl', 'ru', 'th', 'tr', 'zh-CN', 'zh-TW',
];

/** 抽出对象字面量并求值（键值均为字符串，与 check.mjs 同法）。 */
function load(file) {
  const src = fs.readFileSync(path.join(webLocales, `${file}.ts`), 'utf8');
  const open = src.indexOf('{', src.indexOf('= {'));
  const close = src.lastIndexOf('}');
  if (open < 0 || close < open) throw new Error(`${file}.ts 找不到对象字面量`);
  return Function(`"use strict"; return (${src.slice(open, close + 1)});`)();
}

fs.mkdirSync(outDir, { recursive: true });

let baseline = null;
for (const locale of LOCALES) {
  const messages = load(locale);
  const keys = Object.keys(messages);
  if (baseline && keys.length !== baseline.length) {
    throw new Error(`${locale} 键数量 ${keys.length} ≠ zh-CN ${baseline.length}`);
  }
  if (locale === 'en') baseline = keys;

  const payload = { locale, messages };
  fs.writeFileSync(
    path.join(outDir, `${locale}.json`),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  );
  console.log(`${locale}: ${keys.length} 条`);
}
console.log('done →', outDir);

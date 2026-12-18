import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 盘点领域层（LubanAgentCore）以中文字面量构造的异常文案是否已进词表。
 *
 * 这类文案经 FailJson(ex.Message) 透出：登记了才会按请求语言渲染，没登记就一直是中文。
 *
 * 用法：node LubanAgentWebHost/I18n/tools/audit-core-exceptions.mjs
 */

const hostDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const localesDir = path.join(hostDir, 'I18n', 'locales');
const coreDir = path.resolve(hostDir, '..', 'LubanAgentCore');

const zh = JSON.parse(fs.readFileSync(path.join(localesDir, 'zh-CN.json'), 'utf8')).messages;
const values = new Set(Object.values(zh));
const uniq = new Map();

const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['obj', 'bin', 'node_modules'].includes(entry.name)) continue;
      walk(full);
    } else if (entry.name.endsWith('.cs')) {
      const text = fs.readFileSync(full, 'utf8');
      for (const m of text.matchAll(/throw new \w*Exception\(\s*"([^"]*[\u4e00-\u9fff][^"]*)"/g)) {
        if (!uniq.has(m[1])) uniq.set(m[1], path.relative(coreDir, full));
      }
    }
  }
};

walk(coreDir);

const registered = [];
const missing = [];
for (const [text, file] of uniq) {
  (values.has(text) ? registered : missing).push(`${text}  @${file}`);
}

console.log(`Core 中文异常文案 ${uniq.size} 条：已登记 ${registered.length}，未登记 ${missing.length}`);
missing.forEach((item) => console.log('  -', item));

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 盘点 FailJson 的第二个参数：哪些不是单个字面量。
 *
 * 非单字面量不等于「一定不翻译」：传已登记的中文常量、或三元里挑两条已登记文案，
 * 渲染时仍会命中反查表。真正命不中的是拼接（+）与插值（$"…"）——这类必须键化。
 *
 * 用法：node LubanAgentWebHost/I18n/tools/audit-dynamic-messages.mjs
 */

const hostDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const roots = ['Services', 'Controllers', 'Hosting'].map((name) => path.join(hostDir, name));

const files = [];
for (const root of roots) {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      for (const sub of fs.readdirSync(path.join(root, entry.name))) {
        if (sub.endsWith('.cs')) files.push(path.join(root, entry.name, sub));
      }
    } else if (entry.name.endsWith('.cs')) {
      files.push(path.join(root, entry.name));
    }
  }
}

const dynamic = [];
let total = 0;
let risky = 0;

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  let index = 0;
  while ((index = src.indexOf('FailJson(', index)) !== -1) {
    const open = index + 'FailJson('.length;
    let cursor = open;
    while (cursor < src.length && /\s/.test(src[cursor])) cursor += 1;

    // 第一个参数：状态码（可能是表达式），用括号深度找第一个顶层逗号
    let depth = 0;
    let comma = -1;
    for (let i = cursor; i < src.length; i += 1) {
      const ch = src[i];
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
      else if (ch === ',' && depth === 0) {
        comma = i;
        break;
      }
      if (depth < 0) break;
    }
    if (comma === -1) {
      index = open;
      continue;
    }

    // 第二个参数：到下一个顶层逗号或右括号
    let start = comma + 1;
    while (start < src.length && /\s/.test(src[start])) start += 1;
    depth = 0;
    let end = start;
    let inString = false;
    for (; end < src.length; end += 1) {
      const ch = src[end];
      if (inString) {
        if (ch === '\\') end += 1;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === '(') depth += 1;
      else if (ch === ')') {
        if (depth === 0) break;
        depth -= 1;
      } else if (ch === ',' && depth === 0) break;
    }

    const arg = src.slice(start, end).trim();
    total += 1;

    const literal = /^"(?:[^"\\]|\\.)*"$/.test(arg);
    if (!literal) {
      const line = src.slice(0, index).split('\n').length;
      const built = arg.includes('$"') || /\+\s*"/.test(arg) || /"\s*\+/.test(arg);
      if (built) risky += 1;
      dynamic.push(`${path.relative(hostDir, file)}:${line}${built ? '  [拼接/插值·必改]' : '  [常量/三元]'}  ${arg.replace(/\s+/g, ' ').slice(0, 110)}`);
    }
    index = end;
  }
}

console.log(`FailJson 调用 ${total} 处，消息参数非单字面量 ${dynamic.length} 处，其中拼接/插值 ${risky} 处：`);
dynamic.forEach((item) => console.log('  -', item));

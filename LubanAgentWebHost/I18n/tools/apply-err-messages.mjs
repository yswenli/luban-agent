#!/usr/bin/env node
/**
 * 把 err-messages.mjs 合并进 locales/{zh-CN,en}.json，并校验覆盖度。
 *
 * 校验：
 * 1. 源码里每个中文 FailJson 字面量，都能在词表里找到同名条目（或能匹配到带占位符的模板前缀）。
 * 2. 词表里每个中文字面量，都能在源码里找到（除 SafeErrorMessage 兜底等显式声明的例外）。
 * 3. zh-CN 的文案值全局唯一（反向索引靠它定位键）。
 *
 * 用法：node LubanAgentWebHost/I18n/tools/apply-err-messages.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ERR_MESSAGES } from './err-messages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const hostDir = path.join(here, '..', '..');
const localesDir = path.join(here, '..', 'locales');
const checkOnly = process.argv.includes('--check');

/** 词表之外的显式例外（SafeErrorMessage 的兜底文案不在 FailJson 里）。 */
const EXTRA_ALLOWED = new Set([
  '服务端处理失败，请查看服务端日志',
  '操作超时',
  '所需文件不存在',
  '所需目录不存在',
  '无权访问所需资源',
  '外部服务调用失败',
  '本地文件读写失败',
  '请求已取消',
  // 框架 AgentApiErrorCategory 的标签：源码里只出现枚举名，中文在框架包内
  '未识别错误',
  '已取消',
  '认证失败',
  '余额不足',
  '权限不足',
  '模型不存在',
  '请求错误',
  '上下文超长',
  '能力不支持',
  '限流',
  '配额耗尽',
  '服务端错误',
  '网络错误',
  '请求超时',
  '响应中断',
  '内容拦截',
  // 框架 CommandCatalog 的命令目录文案：源码里只出现 command.Name
  '显示此帮助',
  '清空会话历史',
  '查看或切换权限模式',
  '退出程序',
  'Agent 对话（默认激活，直接输入文本即可）',
  '管理 AI Provider',
  '管理模型',
  '管理/执行 Skill',
  '管理规则',
  '管理 MCP 客户端',
  '管理对话会话',
  '会话与 Token 统计',
  '工作区管理',
  'LLM Wiki 知识库管理',
  'A2A 协作管理',
  '初始化工作区 AGENTS.md',
  '基础',
  '管理',
  '/provider [子命令]',
  '/model [子命令]',
  '/skill [子命令]',
  '/rule [子命令]',
  '/mcp [子命令]',
  '/session [子命令]',
  '/work [子命令]',
  '/llmwiki [子命令]',
  '/a2a [子命令]',
  '/init <描述文本>',
]);

function fail(lines) {
  console.error(`err 词表校验失败（${lines.length} 项）：`);
  for (const line of lines) console.error(`  - ${line}`);
  process.exit(1);
}

/** 收集源码里 FailJson 的中文字面量。 */
function collectSources() {
  const out = new Set();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'obj' || entry.name === 'bin' || entry.name === 'web') continue;
        walk(full);
      } else if (entry.name.endsWith('.cs')) {
        const text = fs.readFileSync(full, 'utf8');
        for (const m of text.matchAll(/FailJson\(\s*\d{3}\s*,\s*"([^"]*[\u4e00-\u9fff][^"]*)"/g)) {
          out.add(m[1]);
        }
      }
    }
  };
  walk(hostDir);
  return out;
}

/** 收集源码里出现过的词条键（含 `FailJson(400, "err.x")`、`WebApi.L("err.x")` 与三元里挑键的写法）。 */
function collectKeyedSources() {
  const out = new Set();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'obj' || entry.name === 'bin' || entry.name === 'web') continue;
        walk(full);
      } else if (entry.name.endsWith('.cs')) {
        const text = fs.readFileSync(full, 'utf8');
        for (const m of text.matchAll(/"(?:err|api|cmd)\.[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*"/g)) {
          out.add(m[0].slice(1, -1));
        }
      }
    }
  };
  walk(hostDir);
  return out;
}

/** 全部源码文本（含常量定义）：词条还可以来自消息常量，由渲染时反查命中。 */
function collectAllText() {
  const parts = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'obj' || entry.name === 'bin' || entry.name === 'web') continue;
        walk(full);
      } else if (entry.name.endsWith('.cs')) {
        parts.push(fs.readFileSync(full, 'utf8'));
      }
    }
  };
  walk(hostDir);
  // 领域层的 AuthException / AgentConfigException 同样会经 FailJson 直接展示给用户
  walk(path.join(hostDir, '..', 'LubanAgentCore'));
  return parts.join('\n');
}

/** 从起始位置取出 FailJson 的第二个实参（按括号与字符串深度截断，三元两支都会落在里面）。 */
function readMessageArgument(text, start) {
  let depth = 0;
  let inString = false;
  for (let index = start; index < text.length; index += 1) {
    const ch = text[index];
    if (inString) {
      if (ch === '\\') index += 1;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '(') depth += 1;
    else if (ch === ')') {
      if (depth === 0) return text.slice(start, index);
      depth -= 1;
    } else if (ch === ',' && depth === 0) return text.slice(start, index);
  }
  return text.slice(start, start + 400);
}

/** 收集 FailJson 里「用中文字面量拼出来」的文案：三元、拼接、插值都不走反查，只能靠人工键化。 */
function collectDynamic() {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'obj' || entry.name === 'bin' || entry.name === 'web') continue;
        walk(full);
      } else if (entry.name.endsWith('.cs')) {
        const text = fs.readFileSync(full, 'utf8');
        const lines = text.split('\n');
        for (const m of text.matchAll(/FailJson\(\s*\d{3}\s*,\s*/g)) {
          const start = m.index + m[0].length;
          const argument = readMessageArgument(text, start);
          const literals = [...argument.matchAll(/"([^"]*[\u4e00-\u9fff][^"]*)"/g)].map((x) => x[1]);
          if (!literals.length) continue;
          const line = text.slice(0, m.index).split('\n').length;
          const snippet = lines[line - 1].trim();
          // 注释里的示例代码不算调用
          if (snippet.startsWith('//') || snippet.startsWith('*')) continue;
          out.push({ file: path.relative(hostDir, full), line, literals, snippet, argument });
        }
      }
    }
  };
  walk(hostDir);
  return out;
}

/** FailJson 的中文参数是否已被词表覆盖（模板前缀不算覆盖：反查是整句精确匹配）。 */
function isCovered(text) {
  return ERR_MESSAGES.some(([, zh]) => zh === text);
}

const sources = collectSources();
const keyed = collectKeyedSources();
const allText = collectAllText();
const errors = [];
const used = new Set();
const keys = new Set();

for (const [key, zh, en] of ERR_MESSAGES) {
  if (keys.has(key)) errors.push(`重复键 ${key}`);
  keys.add(key);
  if (!en || !zh) errors.push(`${key} 的中文或英文为空`);

  // 带占位符的模板：按字面前缀匹配源码里的拼接片段
  const prefix = zh.split('{')[0];
  let hit = sources.has(zh) || keyed.has(key) || allText.includes(zh);
  if (!hit && zh.includes('{')) {
    hit = [...sources].some((s) => s === prefix || s.startsWith(prefix));
  }
  if (!hit && !EXTRA_ALLOWED.has(zh)) errors.push(`${key} 的中文「${zh}」在源码里找不到`);
  if (hit) used.add(zh);
}

// 源码里以键调用但词表没有的键
for (const key of keyed) {
  if (!keys.has(key)) errors.push(`源码调用的键不在词表里：${key}`);
}

// 源码里没被词表覆盖的字面量
const covered = new Set(ERR_MESSAGES.map(([, zh]) => zh));
for (const source of sources) {
  if (covered.has(source)) continue;
  const templated = ERR_MESSAGES.some(([, zh]) => {
    if (!zh.includes('{')) return false;
    const prefix = zh.split('{')[0];
    return source === prefix || source.startsWith(prefix);
  });
  if (!templated) errors.push(`源码字面量未被词表覆盖：「${source}」`);
}

// zh 值唯一性（反向索引的前提）
const seen = new Map();
for (const [, zh] of ERR_MESSAGES) {
  const base = zh.split('{')[0];
  if (seen.has(base)) errors.push(`中文前缀重复：${base}（${seen.get(base)} / ${zh}）`);
  seen.set(base, zh);
}

if (errors.length) fail(errors);

console.log(`校验通过：${ERR_MESSAGES.length} 条后期提示，覆盖源码中 ${sources.size} 条中文字面量。`);

// 拼接/插值/三元写进 FailJson 的中文：反查命不中，任何语言都会原样露出中文
const dynamic = collectDynamic().filter(
  (item) =>
    item.argument.includes('$"') ||
    /\+\s*"/.test(item.argument) ||
    /"\s*\+/.test(item.argument) ||
    item.literals.some((text) => !isCovered(text))
);
if (dynamic.length) {
  console.warn(`\n动态文案待键化（${dynamic.length} 处，当前会一直显示中文）：`);
  for (const item of dynamic) {
    console.warn(`  - ${item.file}:${item.line}  ${item.snippet.slice(0, 110)}`);
  }
} else {
  console.log('动态文案：无未键化的拼接或插值。');
}
if (checkOnly) process.exit(0);

for (const locale of ['zh-CN', 'en']) {
  const file = path.join(localesDir, `${locale}.json`);
  const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
  const messages = {};
  for (const [key, value] of Object.entries(payload.messages)) {
    if (!key.startsWith('err.')) messages[key] = value;
  }
  for (const [key, zh, en] of ERR_MESSAGES) messages[key] = locale === 'en' ? en : zh;
  payload.locale = locale;
  payload.messages = messages;
  fs.writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`${locale}: ${Object.keys(messages).length} 条`);
}

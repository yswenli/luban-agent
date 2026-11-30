import type { Extension } from '@codemirror/state';
import { StreamLanguage } from '@codemirror/language';

import { editorLanguageKeyOf as sharedEditorLanguageKeyOf } from './codeLanguages';

/**
 * 在线编辑器（CodeMirror 6）的语法支持。
 *
 * 只在用户点「编辑」后才加载：CodeMirror 与各语言模式都在按需分块里，
 * 只读预览仍走 `codeHighlight.ts` 的 highlight.js，两套不互相拖累。
 *
 * 扩展名表在 `codeLanguages.ts`，与预览共用一份，保证同一文件两边识别结果一致。
 */

/**
 * 语言键 → 加载器。
 *
 * 每个加载器都写成静态字面量，Vite 才能把对应模式拆成独立分块；
 * 模板串拼出来的动态导入会被打进主包或直接失败。
 */
const LOADERS: Record<string, () => Promise<Extension>> = {
  csharp: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).csharp),
  java: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).java),
  kotlin: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).kotlin),
  scala: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).scala),
  dart: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).dart),
  objectivec: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).objectiveC),
  c: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).c),
  cpp: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).cpp),
  swift: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/swift')).swift),
  go: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/go')).go),
  rust: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/rust')).rust),
  python: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/python')).python),
  ruby: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/ruby')).ruby),
  lua: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/lua')).lua),
  r: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/r')).r),
  perl: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/perl')).perl),
  vb: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/vb')).vb),
  fsharp: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/mllike')).fSharp),
  shell: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/shell')).shell),
  powershell: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/powershell')).powerShell),
  sql: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/sql')).standardSQL),
  html: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/xml')).html),
  xml: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/xml')).xml),
  javascript: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/javascript')).javascript),
  typescript: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/javascript')).typescript),
  json: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/javascript')).json),
  css: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/css')).css),
  sass: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/sass')).sass),
  // less / php 在 legacy-modes 里没有可用模式，用官方语言包（带完整词法）
  less: async () => (await import('@codemirror/lang-less')).less(),
  php: async () => (await import('@codemirror/lang-php')).php(),
  yaml: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/yaml')).yaml),
  toml: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/toml')).toml),
  properties: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/properties')).properties),
};

/** 按路径取语言键；未收录或没有对应模式时返回 null（纯文本编辑）。 */
export function editorLanguageKeyOf(path: string): string | null {
  const key = sharedEditorLanguageKeyOf(path);
  return key && LOADERS[key] ? key : null;
}

/** 加载编辑器语言扩展；没有对应模式或加载失败时返回空数组（纯文本）。 */
export async function loadEditorLanguage(path: string): Promise<Extension[]> {
  const key = editorLanguageKeyOf(path);
  if (!key) return [];
  try {
    return [await LOADERS[key]()];
  } catch {
    // 模式分块加载失败不影响编辑与保存，只是没有着色
    return [];
  }
}
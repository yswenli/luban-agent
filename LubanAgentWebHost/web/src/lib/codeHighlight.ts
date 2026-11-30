import type { HLJSApi, LanguageFn } from 'highlight.js';

/**
 * 工作区源码预览的语法高亮。
 *
 * 高亮库按需加载：只有打开代码文件时才拉 `highlight.js/lib/common` 那个分块，
 * 纯文本 / 图片 / 音视频预览不付出这份体积。语言按扩展名映射，识别不了的按原文展示。
 */

/** 超过这个字符数不再着色：逐 token 解析大文件会把面板卡住，回退纯文本更稳。 */
const MAX_HIGHLIGHT_CHARS = 200_000;

/** 行数上限（防止超长单行拼出来的巨型文件）。 */
const MAX_HIGHLIGHT_LINES = 6_000;

/** 扩展名 → 高亮语言；语言名用 highlight.js 的注册名（别名在库内已处理）。 */
const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  '.cs': 'csharp',
  '.csproj': 'xml',
  '.props': 'xml',
  '.targets': 'xml',
  '.slnx': 'xml',
  '.axaml': 'xml',
  '.xaml': 'xml',
  '.cshtml': 'xml',
  '.razor': 'xml',
  '.html': 'xml',
  '.htm': 'xml',
  '.xml': 'xml',
  '.svg': 'xml',
  '.vue': 'xml',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.mjs': 'javascript',
  '.cjs': 'javascript',
  '.json': 'json',
  '.jsonc': 'json',
  '.css': 'css',
  '.scss': 'scss',
  '.less': 'less',
  '.md': 'markdown',
  '.markdown': 'markdown',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.toml': 'ini',
  '.ini': 'ini',
  '.conf': 'ini',
  '.cfg': 'ini',
  '.properties': 'ini',
  '.env': 'ini',
  '.sql': 'sql',
  '.py': 'python',
  '.java': 'java',
  '.kt': 'kotlin',
  '.kts': 'kotlin',
  '.go': 'go',
  '.rs': 'rust',
  '.c': 'c',
  '.h': 'c',
  '.cpp': 'cpp',
  '.hpp': 'cpp',
  '.cc': 'cpp',
  '.m': 'objectivec',
  '.swift': 'swift',
  '.rb': 'ruby',
  '.php': 'php',
  '.lua': 'lua',
  '.r': 'r',
  '.pl': 'perl',
  '.sh': 'bash',
  '.bash': 'bash',
  '.vb': 'vbnet',
  '.fs': 'fsharp',
  '.dart': 'dart',
  '.scala': 'scala',
  '.bat': 'dos',
  '.cmd': 'dos',
  '.ps1': 'powershell',
  '.psm1': 'powershell',
};

/**
 * `common` 分块里没有、需要单独加载的语言（语言名 → 加载器）。
 *
 * 每个加载器都写成静态字面量，Vite 才能拆出独立分块；模板串拼接的动态导入会被打进主包或直接失败。
 */
const EXTRA_LANGUAGE_LOADERS: Record<string, () => Promise<{ default: LanguageFn }>> = {
  fsharp: () => import('highlight.js/lib/languages/fsharp'),
  dart: () => import('highlight.js/lib/languages/dart'),
  scala: () => import('highlight.js/lib/languages/scala'),
  dos: () => import('highlight.js/lib/languages/dos'),
  powershell: () => import('highlight.js/lib/languages/powershell'),
};

let libraryPromise: Promise<HLJSApi> | null = null;
const pendingLanguages = new Map<string, Promise<unknown>>();

function loadLibrary(): Promise<HLJSApi> {
  libraryPromise ??= import('highlight.js/lib/common').then((module) => module.default);
  return libraryPromise;
}

/** 按扩展名取高亮语言；无扩展名、未收录的扩展名回 null（按原文展示）。 */
export function codeLanguageOf(path: string): string | null {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return null;
  return LANGUAGE_BY_EXTENSION[name.slice(dot).toLowerCase()] ?? null;
}

/** 行数：与 `<pre>` 的渲染一致，末尾换行也算一行。 */
export function codeLineCount(text: string): number {
  return text ? text.split('\n').length : 0;
}

/** 是否值得着色：语言已识别且没超过体积 / 行数上限。 */
export function canHighlight(text: string): boolean {
  return text.length <= MAX_HIGHLIGHT_CHARS && codeLineCount(text) <= MAX_HIGHLIGHT_LINES;
}

/**
 * 把源码转成带 token 类的 HTML；不满足着色条件或库加载失败时回 null。
 *
 * 返回值直接交给 `innerHTML`：highlight.js 自身会转义源码里的 `<`、`&`，
 * 不需要（也不能）再过一次 DOMPurify，否则会把 `<span class="hljs-*">` 一并洗掉。
 */
export async function highlightCode(text: string, language: string | null): Promise<string | null> {
  if (!text || !language || !canHighlight(text)) return null;

  try {
    const library = await loadLibrary();
    if (!library.getLanguage(language)) {
      const load = EXTRA_LANGUAGE_LOADERS[language];
      if (!load) return null;

      let pending = pendingLanguages.get(language);
      if (!pending) {
        pending = load().then((module) => {
          library.registerLanguage(language, module.default);
        });
        pendingLanguages.set(language, pending);
      }
      await pending;
      if (!library.getLanguage(language)) return null;
    }

    return library.highlight(text, { language, ignoreIllegals: true }).value;
  } catch {
    // 加载或解析失败不影响阅读：组件会保留纯文本
    return null;
  }
}
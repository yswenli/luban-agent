/**
 * 工作区源码语言识别：扩展名 → 语言的唯一真源。
 *
 * 只读预览（highlight.js）与在线编辑（CodeMirror）都从这里取扩展名表。
 * 以前两份清单各写各的，出现过同一个文件「读的时候有色、点编辑就没色」的错位；
 * 现在加扩展名只改这一处，两边自动对齐。
 */

/** 一种语言在两套库里的落点：预览用 highlight.js 注册名，编辑用 CodeMirror 模式键。 */
interface LanguageDefinition {
  /** 覆盖的扩展名，小写、含点。 */
  extensions: readonly string[];
  /** highlight.js 的注册名；缺省表示预览按纯文本。 */
  highlight?: string;
  /** CodeMirror 模式键（对应 `codeEditor.ts` 的加载器表）；缺省表示编辑态按纯文本。 */
  editor?: string;
}

/**
 * 表里每一项都要么两边都有，要么明确写清只有一边有。
 *
 * 只有 `.md` / `.markdown`（预览走 Markdown 渲染，编辑用纯文本源码）是有意的不对称，其余必须成对。
 * `.bat` / `.cmd` 不收录：两个库都没有合适的批处理模式，预览与编辑统一按纯文本。
 */
const LANGUAGES: readonly LanguageDefinition[] = [
  { extensions: ['.cs'], highlight: 'csharp', editor: 'csharp' },
  { extensions: ['.java'], highlight: 'java', editor: 'java' },
  { extensions: ['.kt', '.kts'], highlight: 'kotlin', editor: 'kotlin' },
  { extensions: ['.scala'], highlight: 'scala', editor: 'scala' },
  { extensions: ['.dart'], highlight: 'dart', editor: 'dart' },
  { extensions: ['.m', '.mm'], highlight: 'objectivec', editor: 'objectivec' },
  { extensions: ['.c', '.h'], highlight: 'c', editor: 'c' },
  { extensions: ['.cpp', '.hpp', '.cc', '.cxx'], highlight: 'cpp', editor: 'cpp' },
  { extensions: ['.swift'], highlight: 'swift', editor: 'swift' },
  { extensions: ['.go'], highlight: 'go', editor: 'go' },
  { extensions: ['.rs'], highlight: 'rust', editor: 'rust' },
  { extensions: ['.py'], highlight: 'python', editor: 'python' },
  { extensions: ['.rb'], highlight: 'ruby', editor: 'ruby' },
  { extensions: ['.lua'], highlight: 'lua', editor: 'lua' },
  { extensions: ['.r'], highlight: 'r', editor: 'r' },
  { extensions: ['.pl', '.pm'], highlight: 'perl', editor: 'perl' },
  { extensions: ['.php'], highlight: 'php', editor: 'php' },
  { extensions: ['.vb'], highlight: 'vbnet', editor: 'vb' },
  { extensions: ['.fs', '.fsx'], highlight: 'fsharp', editor: 'fsharp' },
  { extensions: ['.sh', '.bash', '.zsh'], highlight: 'bash', editor: 'shell' },
  { extensions: ['.ps1', '.psm1'], highlight: 'powershell', editor: 'powershell' },
  { extensions: ['.sql'], highlight: 'sql', editor: 'sql' },
  { extensions: ['.html', '.htm', '.cshtml', '.razor', '.vue'], highlight: 'xml', editor: 'html' },
  {
    extensions: ['.xml', '.csproj', '.props', '.targets', '.slnx', '.axaml', '.xaml', '.svg'],
    highlight: 'xml',
    editor: 'xml',
  },
  { extensions: ['.js', '.jsx', '.mjs', '.cjs'], highlight: 'javascript', editor: 'javascript' },
  { extensions: ['.ts', '.tsx'], highlight: 'typescript', editor: 'typescript' },
  { extensions: ['.json', '.jsonc'], highlight: 'json', editor: 'json' },
  { extensions: ['.css'], highlight: 'css', editor: 'css' },
  { extensions: ['.scss', '.sass'], highlight: 'scss', editor: 'sass' },
  { extensions: ['.less'], highlight: 'less', editor: 'less' },
  // Markdown 预览要做渲染，编辑只给源码，两边有意不同
  { extensions: ['.md', '.markdown'], highlight: 'markdown' },
  { extensions: ['.yaml', '.yml'], highlight: 'yaml', editor: 'yaml' },
  { extensions: ['.toml'], highlight: 'ini', editor: 'toml' },
  { extensions: ['.ini', '.conf', '.cfg', '.properties', '.env'], highlight: 'ini', editor: 'properties' },
];

const DEFINITION_BY_EXTENSION = new Map<string, LanguageDefinition>();
for (const definition of LANGUAGES) {
  for (const extension of definition.extensions) {
    DEFINITION_BY_EXTENSION.set(extension, definition);
  }
}

/** 取路径的扩展名（小写、含点）；无扩展名或以点开头的隐藏文件返回 null。 */
function extensionOf(path: string): string | null {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return null;
  return name.slice(dot).toLowerCase();
}

function definitionOf(path: string): LanguageDefinition | null {
  const extension = extensionOf(path);
  return extension ? DEFINITION_BY_EXTENSION.get(extension) ?? null : null;
}

/** 预览使用的 highlight.js 语言名；未收录或该语言预览按纯文本时返回 null。 */
export function highlightLanguageOf(path: string): string | null {
  return definitionOf(path)?.highlight ?? null;
}

/** 编辑使用的 CodeMirror 模式键；未收录或编辑态按纯文本时返回 null。 */
export function editorLanguageKeyOf(path: string): string | null {
  return definitionOf(path)?.editor ?? null;
}
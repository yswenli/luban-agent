import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, untrack } from 'solid-js';
import { Dynamic } from 'solid-js/web';

import { ApiError } from '../lib/api';
import { filePreviewName, loadFilePreview, type FilePreviewContent } from '../lib/filePreview';
import { formatServerDateTime } from '../lib/format';
import {
  closeWorkspacePanel,
  expandedDirsOf,
  selectedFileOf,
  setDirExpanded,
  setSelectedFile,
  setWorkspaceShowIgnored,
  treeStateVersion,
  workspaceShowIgnored,
} from '../lib/workspacePanel';
import {
  createWorkspaceDir,
  createWorkspaceEntry,
  deleteWorkspaceEntry,
  fileGlyph,
  fileKindClass,
  listWorkspaceDir,
  moveWorkspaceEntry,
  parentDirOf,
  readWorkspaceText,
  renameWorkspaceEntry,
  saveWorkspaceText,
  workspaceConflictsOf,
  type WorkspaceConflictInfo,
  type WorkspaceEntry,
  type WorkspaceOperationResult,
} from '../lib/workspaceFiles';
import { showToast, workspaceName } from '../stores/app';

import { Icon } from './Icons';
import { CodePreview } from './CodePreview';
import { ConfirmActionDialog, Modal, TextPromptDialog } from './Dialog';
import { FilePreviewActions, previewPlainText } from './FilePreviewActions';
import { Markdown } from './Markdown';
import { t } from '../i18n';

/** 按需加载的编辑器模块：CodeMirror 只在使用「编辑」后下载。 */
type EditorModule = typeof import('./CodeEditor');

/** 一层目录的加载状态；键是相对工作区根的路径（根为空串）。 */
interface DirState {
  loading: boolean;
  error: string | null;
  entries: WorkspaceEntry[];
  truncated: boolean;
}

/**
 * 编辑态：正文与写回所需的编码信息。
 *
 * `saved` 是上次加载或保存成功时的正文，用来判断「有未保存修改」；
 * `hash` 是那次读写时磁盘内容的内容指纹，保存时回传以检测外部修改。
 */
interface EditState {
  text: string;
  saved: string;
  hash: string;
  encoding: string;
  hasBom: boolean;
  eol: string;
  loading: boolean;
  saving: boolean;
  /** 载入失败（编码不支持、超过上限等）：正文不可用，只能退出编辑。 */
  loadError: string | null;
  /** 保存失败：保留编辑内容，只在编辑区上方提示。 */
  saveError: string | null;
  /** 保存时发现磁盘内容已变（409）：等用户选择重新加载或覆盖。 */
  conflict: boolean;
}

/** 右键菜单：坐标、被点中的条目（空白区为 null）与菜单操作的目标目录。 */
interface MenuState {
  x: number;
  y: number;
  entry: WorkspaceEntry | null;
  dirPath: string;
}

/** 新建 / 重命名的输入弹窗。 */
interface NamePromptState {
  kind: 'file' | 'dir' | 'rename';
  dirPath: string;
  /** 重命名时的源条目。 */
  entry?: WorkspaceEntry;
}

/** 覆盖确认：展示会被替换的条目，确认后带 overwrite 重发。 */
interface ConflictPromptState {
  message: string;
  conflicts: WorkspaceConflictInfo;
  apply: () => void;
}

/** 树内拖拽的来源条目。 */
interface DragPayload {
  path: string;
  type: 'dir' | 'file';
}

/**
 * 右侧「工作区」面板：左列目录树 + 右侧文件预览。
 *
 * 目录按需展开（每次只列一层），文件内容复用会话里的 `/file/read` 预览能力：
 * Markdown 排版、源码按扩展名着色并带行号、图片、HTML 沙箱 iframe，音视频直接交给浏览器流式播放。
 * 文本文件可切到就地编辑（`/file/readText` + `/file/saveText`），保存时保留原编码、BOM 与换行。
 */
export function WorkspacePanel(props: { sessionId: string; workspaceId: string | null; width: number }) {
  const [dirs, setDirs] = createSignal<Record<string, DirState>>({});
  const [filter, setFilter] = createSignal('');
  const [content, setContent] = createSignal<FilePreviewContent | null>(null);
  const [contentError, setContentError] = createSignal<string | null>(null);
  const [contentLoading, setContentLoading] = createSignal(false);
  const [reloadToken, setReloadToken] = createSignal(0);
  // Markdown / HTML 的「渲染态 ↔ 源码」切换；换文件时回到渲染态
  const [showingSource, setShowingSource] = createSignal(false);
  // 编辑态；null 表示只读预览
  const [edit, setEdit] = createSignal<EditState | null>(null);
  // 保存撞上 409 时磁盘版本的指纹与修改时间；`saveEditing` 的 catch 里填充
  const [conflictDetail, setConflictDetail] = createSignal<{ hash: string; modified: string } | null>(null);
  // 放弃未保存修改的二次确认：存下确认后要执行的动作
  const [pendingDiscard, setPendingDiscard] = createSignal<{ run: () => void } | null>(null);
  const [editorModule, setEditorModule] = createSignal<EditorModule | null>(null);
  // 编辑器分块加载失败：退化成纯文本 textarea，仍然能编辑与保存
  const [editorUnavailable, setEditorUnavailable] = createSignal(false);
  // 文件管理：右键菜单、新建 / 改名弹窗、删除确认、覆盖确认
  const [menu, setMenu] = createSignal<MenuState | null>(null);
  const [namePrompt, setNamePrompt] = createSignal<NamePromptState | null>(null);
  const [pendingDelete, setPendingDelete] = createSignal<WorkspaceEntry | null>(null);
  // 移动确认：拖拽与「移到上级目录」都先过这一步（整次移动只确认一次，不逐项确认目录内容）
  const [pendingMove, setPendingMove] = createSignal<{ source: DragPayload; targetDirPath: string } | null>(null);
  const [conflictPrompt, setConflictPrompt] = createSignal<ConflictPromptState | null>(null);
  // 树内拖拽：来源与当前悬停的节点（空串表示工作区根空白区）
  const [dragSource, setDragSource] = createSignal<DragPayload | null>(null);
  const [dropTarget, setDropTarget] = createSignal<string | null>(null);

  let objectUrl: string | null = null;
  let previewSequence = 0;
  let directoryToken = 0;
  let editToken = 0;
  let editorChunk: Promise<unknown> | null = null;
  let lastSelectedPath: string | null = null;

  const selected = () => selectedFileOf(props.sessionId);
  // memo 去重：展开/收起目录也会 bump 版本信号，路径没变时不要重读文件
  const selectedPath = createMemo(selected);

  const releaseObjectUrl = () => {
    // 音视频的 url 是接口地址而不是 blob：只回收自己创建的 blob
    if (objectUrl?.startsWith('blob:')) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  };

  async function loadDir(path: string, token: number): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId) return;

    setDirs((previous) => ({
      ...previous,
      [path]: {
        loading: true,
        error: null,
        entries: previous[path]?.entries ?? [],
        truncated: previous[path]?.truncated ?? false,
      },
    }));

    try {
      const listing = await listWorkspaceDir(workspaceId, path, workspaceShowIgnored());
      if (token !== directoryToken) return;
      setDirs((previous) => ({
        ...previous,
        [path]: { loading: false, error: null, entries: listing.entries, truncated: listing.truncated },
      }));
    } catch (cause) {
      if (token !== directoryToken) return;
      setDirs((previous) => ({
        ...previous,
        [path]: { loading: false, error: (cause as Error).message, entries: [], truncated: false },
      }));
    }
  }

  // 会话 / 工作区 / 「显示忽略项」/ 手动刷新 变化时：清空树，重新拉根目录与已展开目录。
  // 展开集合要 untrack 读取：它随点击自增版本信号，若在此建立依赖，点一个节点就会把整棵树清空重拉
  createEffect(() => {
    const workspaceId = props.workspaceId;
    const sessionId = props.sessionId;
    workspaceShowIgnored();
    reloadToken();

    directoryToken += 1;
    const token = directoryToken;
    setDirs({});
    if (!workspaceId) return;

    void loadDir('', token);
    for (const path of untrack(() => expandedDirsOf(sessionId))) void loadDir(path, token);
  });

  // 选中文件或手动刷新时重取内容；先到的旧响应按序号丢弃，blob 立即回收
  createEffect(() => {
    const path = selectedPath();
    // 换文件才退出编辑态：保存成功后也会 bump reloadToken，不能把用户踢出编辑
    if (path !== lastSelectedPath) {
      lastSelectedPath = path;
      editToken += 1;
      setEdit(null);
    }

    reloadToken();
    previewSequence += 1;
    const requestId = previewSequence;

    releaseObjectUrl();
    setContent(null);
    setContentError(null);
    setShowingSource(false);
    if (!path) {
      setContentLoading(false);
      return;
    }

    setContentLoading(true);
    void loadFilePreview({ path, workspaceId: props.workspaceId ?? undefined })
      .then((value) => {
        if (requestId !== previewSequence) {
          if ('url' in value && value.url.startsWith('blob:')) URL.revokeObjectURL(value.url);
          return;
        }
        if ('url' in value) objectUrl = value.url;
        setContent(value);
      })
      .catch((cause: unknown) => {
        if (requestId !== previewSequence) return;
        setContentError(
          cause instanceof ApiError
            ? cause.message
            : t('workspacePanel.readFailed'),
        );
      })
      .finally(() => {
        if (requestId === previewSequence) setContentLoading(false);
      });
  });

  // 关闭面板时让在途预览响应作废：迟到的 blob 会走「旧响应」分支立即回收，不会留在内存里
  onCleanup(() => {
    previewSequence += 1;
    editToken += 1;
    releaseObjectUrl();
  });

  // ── 就地编辑 ─────────────────────────────────────────────────────────

  /** 当前文件能否在线编辑：后端只对文本类放行（Markdown、HTML 都是文本）。 */
  const canEdit = () => {
    const value = content();
    return !!value && (value.kind === 'text' || value.kind === 'markdown' || value.kind === 'html');
  };

  /** 是否有未保存的修改。 */
  const dirty = () => {
    const state = edit();
    return !!state && !state.loading && state.text !== state.saved;
  };

  /** 有未保存修改时先弹确认，再执行离开编辑态的动作。 */
  function guardDirty(run: () => void): void {
    if (dirty()) {
      setPendingDiscard({ run });
      return;
    }
    run();
  }

  // 刷新 / 关闭标签页 / 跳转外链都拦一道：浏览器原生确认框是最后一道防线，面板内的确认覆盖不到这些入口
  onMount(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty()) return;
      event.preventDefault();
      // 旧浏览器只认 returnValue；现代浏览器忽略文案但需要它非空才会弹框
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    onCleanup(() => window.removeEventListener('beforeunload', beforeUnload));
  });

  /** 预加载编辑器分块；失败时退化成纯文本 textarea，不影响保存。 */
  async function ensureEditorChunk(): Promise<void> {
    if (editorModule()) return;
    editorChunk ??= import('./CodeEditor').then((module) => setEditorModule(module));
    try {
      await editorChunk;
    } catch {
      editorChunk = null;
      setEditorUnavailable(true);
    }
  }

  /** 从磁盘读取编辑正文；进入编辑态与冲突后「重新加载」共用。 */
  async function loadEditingText(): Promise<void> {
    const path = selectedPath();
    const workspaceId = props.workspaceId;
    if (!path || !workspaceId) return;

    const token = ++editToken;
    setConflictDetail(null);
    setEdit((previous) =>
      previous ? { ...previous, loading: true, loadError: null, saveError: null, conflict: false } : previous,
    );

    try {
      const file = await readWorkspaceText(workspaceId, path);
      if (token !== editToken) return;
      setEdit((previous) =>
        previous
          ? {
              ...previous,
              text: file.text,
              saved: file.text,
              hash: file.hash,
              encoding: file.encoding,
              hasBom: file.hasBom,
              eol: file.eol,
              loading: false,
              loadError: null,
              saveError: null,
              conflict: false,
            }
          : previous,
      );
    } catch (cause) {
      if (token !== editToken) return;
      setEdit((previous) =>
        previous
          ? {
              ...previous,
              loading: false,
              loadError: cause instanceof ApiError ? cause.message : t('workspacePanel.editFailed'),
            }
          : previous,
      );
    }
  }

  /** 进入编辑态：先占位再取正文，编辑器分块与正文并行加载。 */
  async function beginEditing(): Promise<void> {
    if (!props.workspaceId || edit()) return;
    setConflictDetail(null);
    setEdit({
      text: '',
      saved: '',
      hash: '',
      encoding: '',
      hasBom: false,
      eol: 'lf',
      loading: true,
      saving: false,
      loadError: null,
      saveError: null,
      conflict: false,
    });
    await ensureEditorChunk();
    if (!edit()) return;
    await loadEditingText();
  }

  /** 退出编辑态（调用方负责先确认未保存修改）。 */
  function stopEditing(): void {
    editToken += 1;
    setEdit(null);
    setConflictDetail(null);
  }

  /**
   * 保存编辑内容。
   *
   * 正常路径回传上次读到的内容指纹；指纹不一致时后端返回 409，界面转为冲突提示，
   * 用户选择「仍然覆盖」后带 `force` 重发。
   */
  async function saveEditing(force = false): Promise<void> {
    const state = edit();
    const path = selectedPath();
    const workspaceId = props.workspaceId;
    if (!state || !path || !workspaceId || state.loading || state.saving) return;
    if (!force && state.text === state.saved) return;

    const token = editToken;
    setConflictDetail(null);
    setEdit({ ...state, saving: true, saveError: null, conflict: false });

    try {
      const result = await saveWorkspaceText({
        workspaceId,
        path,
        text: state.text,
        expectedHash: state.hash,
        force,
      });
      if (token !== editToken) return;
      setEdit((previous) =>
        previous
          ? {
              ...previous,
              saved: state.text,
              hash: result.hash,
              encoding: result.encoding,
              hasBom: result.hasBom,
              eol: result.eol,
              saving: false,
              saveError: null,
              conflict: false,
            }
          : previous,
      );
      showToast(t('workspacePanel.saved'), 'success');
      // 让右侧预览与磁盘同步（保存成功后不会再退出编辑态，见上方路径判断）
      setReloadToken((value) => value + 1);
    } catch (cause) {
      if (token !== editToken) return;
      const conflict = cause instanceof ApiError && cause.code === 409;
      setConflictDetail(conflict ? conflictDetailOf(cause) : null);
      setEdit((previous) =>
        previous
          ? {
              ...previous,
              saving: false,
              conflict,
              saveError: conflict ? null : cause instanceof ApiError ? cause.message : t('workspacePanel.saveFailed'),
            }
          : previous,
      );
    }
  }

  /** 409 的附加数据：磁盘版本的指纹与修改时间；形状不符时返回 null，退回通用提示。 */
  function conflictDetailOf(cause: ApiError): { hash: string; modified: string } | null {
    const data = cause.data as { hash?: unknown; modified?: unknown } | undefined;
    return typeof data?.hash === 'string' && typeof data?.modified === 'string'
      ? { hash: data.hash, modified: data.modified }
      : null;
  }

  const toggleDir = (path: string) => {
    const expanded = expandedDirsOf(props.sessionId).has(path);
    setDirExpanded(props.sessionId, path, !expanded);
    if (!expanded && !dirs()[path]) void loadDir(path, directoryToken);
  };

  // ── 文件管理：新建 / 重命名 / 移动 / 删除 ────────────────────────────

  /** 路径是否是某个条目的本身或其后代。 */
  function isSelfOrInside(path: string, base: string): boolean {
    return path === base || path.startsWith(`${base}/`);
  }

  /** 操作影响到当前编辑的文件时先确认未保存修改，再执行。 */
  function guardAffected(path: string, run: () => void): void {
    const current = selected();
    if (current && isSelfOrInside(current, path)) guardDirty(run);
    else run();
  }

  /** 操作后同步选中项：改名 / 移动跟随新路径，删除则清空。 */
  function followSelection(oldPath: string, newPath: string | null): void {
    const current = selected();
    if (!current || !isSelfOrInside(current, oldPath)) return;

    if (newPath === null) {
      stopEditing();
      setSelectedFile(props.sessionId, null);
      return;
    }

    setSelectedFile(
      props.sessionId,
      current === oldPath ? newPath : `${newPath}${current.slice(oldPath.length)}`,
    );
  }

  /**
   * 执行一次写操作。
   *
   * 覆盖已有条目时后端先回 409 与冲突清单，这里换成确认弹窗，用户确认后带 `overwrite` 重发；
   * 成功统一刷新目录树，并按 `done` 同步选中项。
   */
  async function runOperation(
    run: (overwrite: boolean) => Promise<WorkspaceOperationResult>,
    hooks: {
      success: string;
      failure: string;
      done?: (result: WorkspaceOperationResult) => void;
    },
  ): Promise<void> {
    const apply = async (overwrite: boolean): Promise<void> => {
      try {
        const result = await run(overwrite);
        hooks.done?.(result);
        showToast(hooks.success, 'success');
        setReloadToken((value) => value + 1);
      } catch (cause) {
        const conflicts = workspaceConflictsOf(cause);
        if (conflicts && !overwrite) {
          setConflictPrompt({
            message: t('workspacePanel.overwriteMessage', { count: String(conflicts.count) }),
            conflicts,
            apply: () => {
              setConflictPrompt(null);
              void apply(true);
            },
          });
          return;
        }
        showToast(
          cause instanceof ApiError ? cause.message : hooks.failure,
          'error',
        );
      }
    };

    await apply(false);
  }

  /** 打开新建 / 重命名弹窗。 */
  function openNamePrompt(next: NamePromptState): void {
    setMenu(null);
    setNamePrompt(next);
  }

  /** 提交新建 / 重命名输入。 */
  function submitName(value: string): void {
    const prompt = namePrompt();
    const workspaceId = props.workspaceId;
    if (!prompt || !workspaceId) return;
    setNamePrompt(null);

    if (prompt.kind === 'rename') {
      const entry = prompt.entry;
      if (!entry) return;
      guardAffected(entry.path, () => {
        void runOperation(
          (overwrite) => renameWorkspaceEntry({ workspaceId, path: entry.path, newName: value, overwrite }),
          {
            success: t('workspacePanel.renamed'),
            failure: t('workspacePanel.operationFailed'),
            done: (result) => followSelection(entry.path, result.path),
          },
        );
      });
      return;
    }

    if (prompt.kind === 'file') {
      void runOperation(
        () => createWorkspaceEntry({ workspaceId, dirPath: prompt.dirPath, name: value }),
        {
          success: t('workspacePanel.created'),
          failure: t('workspacePanel.operationFailed'),
          done: (result) => {
            stopEditing();
            setSelectedFile(props.sessionId, result.path);
          },
        },
      );
      return;
    }

    void runOperation(
      () => createWorkspaceDir({ workspaceId, dirPath: prompt.dirPath, name: value }),
      {
        success: t('workspacePanel.created'),
        failure: t('workspacePanel.operationFailed'),
        // 新目录默认展开：否则「建完看不见」
        done: () => setDirExpanded(props.sessionId, prompt.dirPath, true),
      },
    );
  }

  /** 打开右键菜单；空白区条目为 null，操作落在工作区根。 */
  function openMenu(event: MouseEvent, entry: WorkspaceEntry | null): void {
    if (!props.workspaceId) return;
    event.preventDefault();
    // 节点的右键会冒泡到树容器（容器上挂的是「根目录菜单」），不拦住就会被覆盖成根菜单
    event.stopPropagation();
    setMenu({
      x: Math.min(event.clientX, window.innerWidth - 210),
      y: Math.min(event.clientY, window.innerHeight - 230),
      entry,
      dirPath: entry ? (entry.type === 'dir' ? entry.path : parentDirOf(entry.path)) : '',
    });
  }

  /** 删除：影响当前编辑文件时先确认未保存修改。 */
  function requestDelete(entry: WorkspaceEntry): void {
    setMenu(null);
    guardAffected(entry.path, () => setPendingDelete(entry));
  }

  async function confirmDelete(): Promise<void> {
    const entry = pendingDelete();
    const workspaceId = props.workspaceId;
    if (!entry || !workspaceId) return;

    setPendingDelete(null);
    try {
      await deleteWorkspaceEntry({ workspaceId, path: entry.path });
      followSelection(entry.path, null);
      showToast(t('workspacePanel.deleted'), 'success');
      setReloadToken((value) => value + 1);
    } catch (cause) {
      showToast(cause instanceof ApiError ? cause.message : t('workspacePanel.operationFailed'), 'error');
    }
  }

  /** 拖拽开始：记下来源，同时写入 dataTransfer 让浏览器允许投放。 */
  function beginDrag(event: DragEvent, entry: WorkspaceEntry): void {
    setDragSource({ path: entry.path, type: entry.type });
    setDropTarget(null);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', entry.path);
    }
  }

  function endDrag(): void {
    setDragSource(null);
    setDropTarget(null);
  }

  /** 把拖拽中的条目移入目标目录；空白区传空串表示工作区根。 */
  function dropInto(event: DragEvent, targetDirPath: string): void {
    event.preventDefault();
    event.stopPropagation();
    const source = dragSource();
    setDragSource(null);
    setDropTarget(null);
    if (source) performMove(source, targetDirPath);
  }

  /**
   * 执行移动；目录移进自身 / 目标等于原目录时不发请求。
   *
   * 真正落盘前先弹一次确认：移动是破坏性的位置变更，且目录会连同内容整体移动，
   * 不逐项确认内部条目。
   */
  function performMove(source: DragPayload, targetDirPath: string): void {
    const workspaceId = props.workspaceId;
    if (!workspaceId) return;

    if (source.type === 'dir' && isSelfOrInside(targetDirPath, source.path)) {
      showToast(t('workspacePanel.moveIntoSelf'), 'error');
      return;
    }

    // 目标就是当前所在目录：不做无意义的写请求
    if (parentDirOf(source.path) === targetDirPath) return;

    guardAffected(source.path, () => setPendingMove({ source, targetDirPath }));
  }

  /** 移动确认之后真正发请求；同名冲突仍由 `runOperation` 走覆盖确认。 */
  function confirmMove(): void {
    const pending = pendingMove();
    const workspaceId = props.workspaceId;
    if (!pending || !workspaceId) return;

    const { source, targetDirPath } = pending;
    setPendingMove(null);
    void runOperation(
      (overwrite) => moveWorkspaceEntry({ workspaceId, path: source.path, targetDirPath, overwrite }),
      {
        success: t('workspacePanel.moved'),
        failure: t('workspacePanel.operationFailed'),
        done: (result) => followSelection(source.path, result.path),
      },
    );
  }

  /** 右键菜单「移到上级目录」：根下条目没有上级，菜单里已隐藏。 */
  function moveToParent(entry: WorkspaceEntry): void {
    performMove({ path: entry.path, type: entry.type }, parentDirOf(parentDirOf(entry.path)));
  }

  const query = () => filter().trim().toLowerCase();

  /** 已加载节点里是否有名字命中筛选：只过滤已展开的内容，未加载的目录不参与。 */
  function hasLoadedMatch(path: string, keyword: string): boolean {
    const state = dirs()[path];
    if (!state) return false;
    return state.entries.some(
      (entry) =>
        entry.name.toLowerCase().includes(keyword) ||
        (entry.type === 'dir' && hasLoadedMatch(entry.path, keyword)),
    );
  }

  function matchesFilter(entry: WorkspaceEntry): boolean {
    const keyword = query();
    if (!keyword) return true;
    if (entry.name.toLowerCase().includes(keyword)) return true;
    return entry.type === 'dir' && hasLoadedMatch(entry.path, keyword);
  }

  /** 递归渲染一层目录；Solid 的响应式依赖由读到的信号自动建立。 */
  function TreeLevel(level: { parent: string; depth: number }) {
    treeStateVersion();
    const state = () => dirs()[level.parent];

    return (
      <Show when={state()} fallback={<div class="ws-tree-note">{t('common.loading')}</div>}>
        {(dir) => (
          <>
            <Show when={dir().loading && dir().entries.length === 0}>
              <div class="ws-tree-note">{t('common.loading')}</div>
            </Show>
            <Show when={dir().error}>
              {(message) => <div class="ws-tree-note is-error">{message()}</div>}
            </Show>
            <For each={dir().entries}>
              {(entry) => (
                <Show when={matchesFilter(entry)}>
                  <button
                    class="ws-node"
                    classList={{
                      'is-dir': entry.type === 'dir',
                      selected: entry.path === selected(),
                      'is-dragging': dragSource()?.path === entry.path,
                      'is-drop-target': dropTarget() === entry.path,
                    }}
                    style={{ 'padding-left': `${6 + level.depth * 12}px` }}
                    title={entry.path}
                    draggable={true}
                    onDragStart={(event) => beginDrag(event, entry)}
                    onDragEnd={endDrag}
                    onDragOver={(event) => {
                      if (!dragSource()) return;
                      event.preventDefault();
                      event.stopPropagation();
                      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
                      setDropTarget(entry.path);
                    }}
                    onDrop={(event) => dropInto(event, entry.type === 'dir' ? entry.path : parentDirOf(entry.path))}
                    onContextMenu={(event) => openMenu(event, entry)}
                    onClick={() => {
                      if (entry.type === 'dir') {
                        toggleDir(entry.path);
                        return;
                      }
                      // 换文件前先确认未保存的修改，取消则留在当前文件
                      guardDirty(() => {
                        stopEditing();
                        setSelectedFile(props.sessionId, entry.path);
                      });
                    }}
                  >
                    <Show
                      when={entry.type === 'dir'}
                      fallback={
                        <>
                          <span class={`ws-glyph ${fileKindClass(entry.name)}`}>{fileGlyph(entry.name)}</span>
                          <span class="ws-node-name">{entry.name}</span>
                        </>
                      }
                    >
                      <span class="ws-caret">
                        <Icon
                          name={expandedDirsOf(props.sessionId).has(entry.path) ? 'chevron-down' : 'chevron-right'}
                          size={12}
                        />
                      </span>
                      <Icon name="folder" size={14} class="ws-folder" />
                      <span class="ws-node-name">{entry.name}</span>
                    </Show>
                  </button>
                  <Show when={entry.type === 'dir' && expandedDirsOf(props.sessionId).has(entry.path)}>
                    <TreeLevel parent={entry.path} depth={level.depth + 1} />
                  </Show>
                </Show>
              )}
            </For>
            <Show when={dir().truncated}>
              <div class="ws-tree-note">{t('workspacePanel.tooMany')}</div>
            </Show>
          </>
        )}
      </Show>
    );
  }

  const previewText = () => previewPlainText(content());

  /** 图片 / 音视频 / HTML 的来源地址；文本类为空串。 */
  const previewUrl = () => {
    const value = content();
    return value && 'url' in value ? value.url : '';
  };

  return (
    <aside
      class="workspace-panel"
      aria-label={t('workspacePanel.title')}
      style={{ '--ws-width': `${props.width}px` }}
    >
      <div class="ws-head">
        <div class="ws-title">
          <span class="ws-title-main">{t('workspacePanel.title')}</span>
          <span class="ws-title-sub" title={workspaceName(props.workspaceId)}>
            {workspaceName(props.workspaceId) || t('workspacePanel.currentSession')}
          </span>
        </div>
        <div class="ws-actions">
          <button
            class="icon-btn"
            title={t('workspacePanel.newFile')}
            aria-label={t('workspacePanel.newFile')}
            disabled={!props.workspaceId}
            onClick={() => openNamePrompt({ kind: 'file', dirPath: '' })}
          >
            <Icon name="file-plus" size={16} />
          </button>
          <button
            class="icon-btn"
            title={t('workspacePanel.newFolder')}
            aria-label={t('workspacePanel.newFolder')}
            disabled={!props.workspaceId}
            onClick={() => openNamePrompt({ kind: 'dir', dirPath: '' })}
          >
            <Icon name="folder-plus" size={16} />
          </button>
          <button
            class="icon-btn"
            classList={{ active: workspaceShowIgnored() }}
            title={workspaceShowIgnored() ? t('workspacePanel.hideIgnored') : t('workspacePanel.showIgnored')}
            aria-pressed={workspaceShowIgnored()}
            onClick={() => setWorkspaceShowIgnored(!workspaceShowIgnored())}
          >
            <Icon name="shield" size={16} />
          </button>
          <button class="icon-btn" title={t('common.refresh')} onClick={() => setReloadToken((value) => value + 1)}>
            <Icon name="refresh" size={16} />
          </button>
          <button class="icon-btn" title={t('workspacePanel.close')} onClick={() => guardDirty(closeWorkspacePanel)}>
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      <Show when={pendingDiscard()}>
        {(pending) => (
          <ConfirmActionDialog
            title={t('workspacePanel.discard')}
            message={t('workspacePanel.unsaved')}
            confirmText={t('workspacePanel.discard')}
            onClose={() => setPendingDiscard(null)}
            onConfirm={() => {
              const action = pending().run;
              setPendingDiscard(null);
              action();
            }}
          />
        )}
      </Show>

      <Show when={namePrompt()}>
        {(prompt) => (
          <TextPromptDialog
            title={
              prompt().kind === 'rename'
                ? t('workspacePanel.rename')
                : prompt().kind === 'dir'
                  ? t('workspacePanel.newFolder')
                  : t('workspacePanel.newFile')
            }
            label={t('workspacePanel.nameLabel')}
            initialValue={prompt().kind === 'rename' ? (prompt().entry?.name ?? '') : ''}
            onConfirm={submitName}
            onClose={() => setNamePrompt(null)}
          />
        )}
      </Show>

      <Show when={pendingDelete()}>
        {(entry) => (
          <ConfirmActionDialog
            title={t('workspacePanel.delete')}
            message={t(
              entry().type === 'dir' ? 'workspacePanel.deleteFolderMessage' : 'workspacePanel.deleteMessage',
              { name: entry().name },
            )}
            confirmText={t('workspacePanel.delete')}
            onClose={() => setPendingDelete(null)}
            onConfirm={() => void confirmDelete()}
          />
        )}
      </Show>

      <Show when={pendingMove()}>
        {(pending) => (
          <Modal
            title={t('workspacePanel.moveConfirmTitle')}
            onClose={() => setPendingMove(null)}
            footer={
              <>
                <button class="btn ghost" onClick={() => setPendingMove(null)}>
                  {t('common.cancel')}
                </button>
                <button class="btn primary" onClick={confirmMove}>
                  {t('common.confirm')}
                </button>
              </>
            }
          >
            <p style={{ margin: '0 0 6px' }}>
              {t('workspacePanel.moveConfirmMessage', {
                name: pending().source.path.split('/').pop() ?? pending().source.path,
                target: pending().targetDirPath || '/',
              })}
            </p>
          </Modal>
        )}
      </Show>

      <Show when={conflictPrompt()}>
        {(state) => (
          <Modal
            title={t('workspacePanel.overwriteTitle')}
            onClose={() => setConflictPrompt(null)}
            footer={
              <>
                <button class="btn ghost" onClick={() => setConflictPrompt(null)}>
                  {t('common.cancel')}
                </button>
                <button class="btn danger" onClick={() => state().apply()}>
                  {t('workspacePanel.overwriteConfirm')}
                </button>
              </>
            }
          >
            <p class="ws-conflict-lead">{state().message}</p>
            <ul class="ws-conflict-list">
              <For each={state().conflicts.conflicts}>
                {(item) => (
                  <li>
                    <code>{item.path}</code>
                  </li>
                )}
              </For>
            </ul>
            <Show when={state().conflicts.count > state().conflicts.conflicts.length}>
              <p class="ws-conflict-more">
                {t('workspacePanel.conflictMore', {
                  count: String(state().conflicts.count - state().conflicts.conflicts.length),
                })}
              </p>
            </Show>
          </Modal>
        )}
      </Show>

      {/* 右键菜单：整层遮罩接住点击，菜单项自己阻止冒泡 */}
      <Show when={menu()}>
        {(state) => (
          <div
            class="ws-menu-layer"
            onPointerDown={() => setMenu(null)}
            onContextMenu={(event) => {
              event.preventDefault();
              setMenu(null);
            }}
          >
            <div
              class="ws-menu"
              role="menu"
              style={{ left: `${state().x}px`, top: `${state().y}px` }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <Show when={!state().entry || state().entry!.type === 'dir'}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => openNamePrompt({ kind: 'file', dirPath: state().dirPath })}
                >
                  <Icon name="file-plus" size={14} />
                  <span>{t('workspacePanel.newFile')}</span>
                </button>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => openNamePrompt({ kind: 'dir', dirPath: state().dirPath })}
                >
                  <Icon name="folder-plus" size={14} />
                  <span>{t('workspacePanel.newFolder')}</span>
                </button>
                <div class="ws-menu-sep" />
              </Show>
              <Show when={state().entry}>
                {(entry) => (
                  <>
                    <button
                      class="ws-menu-item"
                      role="menuitem"
                      onClick={() =>
                        openNamePrompt({ kind: 'rename', dirPath: state().dirPath, entry: entry() })
                      }
                    >
                      <Icon name="pencil" size={14} />
                      <span>{t('workspacePanel.rename')}</span>
                    </button>
                    <Show when={parentDirOf(entry().path)}>
                      <button
                        class="ws-menu-item"
                        role="menuitem"
                        onClick={() => {
                          setMenu(null);
                          moveToParent(entry());
                        }}
                      >
                        <Icon name="arrow-up" size={14} />
                        <span>{t('workspacePanel.moveUp')}</span>
                      </button>
                    </Show>
                    <div class="ws-menu-sep" />
                    <button
                      class="ws-menu-item danger"
                      role="menuitem"
                      onClick={() => requestDelete(entry())}
                    >
                      <Icon name="trash" size={14} />
                      <span>{t('workspacePanel.delete')}</span>
                    </button>
                  </>
                )}
              </Show>
            </div>
          </div>
        )}
      </Show>

      <div class="ws-filter">
        <Icon name="search" size={14} />
        <input
          value={filter()}
          placeholder={t('workspacePanel.filter')}
          aria-label={t('workspacePanel.filter')}
          onInput={(event) => setFilter(event.currentTarget.value)}
        />
        <Show when={filter()}>
          <button class="ws-filter-clear" title={t('workspacePanel.clearFilter')} onClick={() => setFilter('')}>
            <Icon name="close" size={12} />
          </button>
        </Show>
      </div>

      <div class="ws-body">
        <div
          class="ws-tree"
          classList={{ 'is-drop-root': dropTarget() === '' }}
          role="group"
          aria-label={t('workspacePanel.files')}
          onContextMenu={(event) => openMenu(event, null)}
          onDragOver={(event) => {
            if (!dragSource()) return;
            event.preventDefault();
            event.stopPropagation();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            setDropTarget('');
          }}
          onDrop={(event) => dropInto(event, '')}
        >
          <Show
            when={props.workspaceId}
            fallback={<div class="ws-tree-note">{t('workspacePanel.noWorkspace')}</div>}
          >
            <TreeLevel parent="" depth={0} />
          </Show>
        </div>

        <div class="ws-preview">
          <Show when={selected()} fallback={<div class="ws-empty">{t('workspacePanel.selectFile')}</div>}>
            {(path) => (
              <>
                <div class="ws-preview-head">
                  <div class="ws-preview-titles">
                    <span class="ws-preview-name" title={path()}>
                      {filePreviewName(path())}
                      <Show when={dirty()}>
                        <span class="ws-dirty-dot" title={t('workspacePanel.dirty')} aria-hidden="true" />
                      </Show>
                    </span>
                    {/* 根目录文件的名字与路径相同，再显示一行会让标题区重复 */}
                    <Show when={path() !== filePreviewName(path())}>
                      <span class="ws-preview-path" title={path()}>{path()}</span>
                    </Show>
                  </div>
                  <FilePreviewActions
                    path={path()}
                    workspaceId={props.workspaceId ?? undefined}
                    content={content()}
                    showingSource={showingSource()}
                    editing={!!edit()}
                    onToggleSource={() => setShowingSource((value) => !value)}
                  >
                    <Show when={!edit() && canEdit()}>
                      <button
                        class="icon-btn"
                        title={t('workspacePanel.edit')}
                        aria-label={t('workspacePanel.edit')}
                        onClick={() => void beginEditing()}
                      >
                        <Icon name="pencil" size={16} />
                      </button>
                    </Show>
                    <Show when={edit()}>
                      <button
                        class="icon-btn"
                        title={t('common.save')}
                        aria-label={t('common.save')}
                        disabled={edit()!.saving || !dirty()}
                        onClick={() => void saveEditing()}
                      >
                        <Icon name="check" size={16} />
                      </button>
                      <button
                        class="icon-btn"
                        title={t('workspacePanel.discard')}
                        aria-label={t('workspacePanel.discard')}
                        disabled={edit()!.saving}
                        onClick={() => guardDirty(stopEditing)}
                      >
                        <Icon name="close" size={16} />
                      </button>
                    </Show>
                  </FilePreviewActions>
                </div>

                <div class="ws-preview-body">
                  <Show when={edit()}>
                    {(state) => (
                      <div class="ws-edit">
                        <Show when={state().loading}>
                          <div class="ws-preview-state">{t('common.loading')}</div>
                        </Show>

                        <Show when={state().loadError}>
                          {(message) => (
                            <div class="ws-edit-blocked">
                              <div class="ws-preview-state is-error">{message()}</div>
                              <button class="btn ghost" onClick={stopEditing}>
                                {t('workspacePanel.close')}
                              </button>
                            </div>
                          )}
                        </Show>

                        <Show when={state().conflict}>
                          <div class="ws-conflict">
                            <span
                              class="ws-conflict-text"
                              title={conflictDetail() ? `SHA-256: ${conflictDetail()!.hash}` : undefined}
                            >
                              {conflictDetail()
                                ? t('workspacePanel.conflictDetail', {
                                    time: formatServerDateTime(conflictDetail()!.modified),
                                  })
                                : t('workspacePanel.conflict')}
                            </span>
                            <button class="btn ghost" onClick={() => void loadEditingText()}>
                              {t('workspacePanel.reload')}
                            </button>
                            <button class="btn danger" onClick={() => void saveEditing(true)}>
                              {t('workspacePanel.overwrite')}
                            </button>
                          </div>
                        </Show>

                        <Show when={state().saveError}>
                          {(message) => <div class="ws-edit-banner is-error">{message()}</div>}
                        </Show>

                        <Show when={!state().loading && !state().loadError}>
                          <Show
                            when={editorModule()}
                            fallback={
                              <Show
                                when={editorUnavailable()}
                                fallback={<div class="ws-preview-state">{t('common.loading')}</div>}
                              >
                                <textarea
                                  class="ws-edit-fallback"
                                  spellcheck={false}
                                  value={state().text}
                                  onInput={(event) =>
                                    setEdit((previous) =>
                                      previous ? { ...previous, text: event.currentTarget.value } : previous,
                                    )
                                  }
                                />
                              </Show>
                            }
                          >
                            {(module) => (
                              <Dynamic
                                component={module().CodeEditor}
                                path={path()}
                                text={state().text}
                                onChange={(text) =>
                                  setEdit((previous) => (previous ? { ...previous, text } : previous))
                                }
                                onSave={() => void saveEditing()}
                              />
                            )}
                          </Show>
                          <div class="ws-edit-status">
                            <span>{state().encoding.toUpperCase()}</span>
                            <Show when={state().hasBom}>
                              <span>BOM</span>
                            </Show>
                            <span>{state().eol.toUpperCase()}</span>
                            <Show when={state().saving}>
                              <span>{t('common.saving')}</span>
                            </Show>
                          </div>
                        </Show>
                      </div>
                    )}
                  </Show>

                  <Show when={!edit()}>
                    <Show when={contentLoading()}>
                      <div class="ws-preview-state">{t('filePreview.reading')}</div>
                    </Show>

                    <Show when={contentError()}>
                      {(message) => <div class="ws-preview-state is-error">{message()}</div>}
                    </Show>

                    <Show when={content()?.kind === 'markdown'}>
                      <Show
                        when={showingSource()}
                        fallback={
                          <div class="file-preview-md">
                            <Markdown text={previewText()} workspaceId={props.workspaceId ?? undefined} />
                          </div>
                        }
                      >
                        <CodePreview text={previewText()} path={path()} />
                      </Show>
                    </Show>

                    <Show when={content()?.kind === 'text'}>
                      <CodePreview text={previewText()} path={path()} />
                    </Show>

                    <Show when={content()?.kind === 'image'}>
                      <img
                        class="ws-preview-image"
                        src={previewUrl()}
                        alt={filePreviewName(path())}
                      />
                    </Show>

                    <Show when={content()?.kind === 'video'}>
                      <video
                        class="ws-preview-media"
                        src={previewUrl()}
                        controls
                        onError={() =>
                          setContentError(t('filePreview.videoUnsupported'))
                        }
                      />
                    </Show>

                    <Show when={content()?.kind === 'audio'}>
                      <audio
                        class="ws-preview-audio"
                        src={previewUrl()}
                        controls
                        onError={() => setContentError(t('filePreview.audioUnsupported'))}
                      />
                    </Show>

                    <Show when={content()?.kind === 'html'}>
                      <Show
                        when={showingSource()}
                        fallback={
                          <iframe
                            class="ws-preview-html"
                            sandbox=""
                            src={previewUrl()}
                            title={filePreviewName(path())}
                          />
                        }
                      >
                        <CodePreview text={previewText()} path={path()} />
                      </Show>
                    </Show>
                  </Show>
                </div>
              </>
            )}
          </Show>
        </div>
      </div>
    </aside>
  );
}
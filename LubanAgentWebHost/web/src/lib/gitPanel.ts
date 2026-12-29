import { get, post } from './api';

/** 工作区内的一个仓库摘要：相对工作区根定位，附带分支与变更计数。 */
export interface GitRepo {
  /** 仓库相对工作区根的路径（`/` 分隔）；`"."` 表示工作区根即仓库。 */
  root: string;
  /** 当前分支名；游离 HEAD 时为 null。 */
  branch: string | null;
  /** 领先上游的提交数；无上游时为 null。 */
  ahead: number | null;
  /** 落后上游的提交数；无上游时为 null。 */
  behind: number | null;
  /** 是否配置了可比对的上游分支。 */
  hasUpstream: boolean;
  /** 变更条目数（含未跟踪与冲突）。 */
  changeCount: number;
  /** 合并冲突条目数。 */
  conflictCount: number;
}

/** 单文件状态条目：同一复合态条目可能出现在多个分区。 */
export interface GitFileEntry {
  /** 仓库内相对路径（rename 取新路径）。 */
  path: string;
  /** 状态码：未跟踪为 `U`，冲突为双字母（如 `UU`），其余为 XY 中非空格者（`M`、`MM`）。 */
  state: string;
  /** 索引侧有变更。 */
  staged: boolean;
  /** 工作区侧有变更。 */
  unstaged: boolean;
  /** 未跟踪。 */
  untracked: boolean;
  /** 合并冲突。 */
  unmerged: boolean;
  /** 复合态：索引与工作区均有变更。 */
  partial: boolean;
}

/** 单仓库状态的四分区；冲突条目只进 `conflicts`。 */
export interface GitStatus {
  /** 已暂存区（含复合态条目）。 */
  staged: GitFileEntry[];
  /** 未暂存区（含复合态条目）。 */
  unstaged: GitFileEntry[];
  /** 未跟踪区。 */
  untracked: GitFileEntry[];
  /** 合并冲突区。 */
  conflicts: GitFileEntry[];
}

/** diff 中的一行（带新旧行号标注）。 */
export interface GitDiffLine {
  /** 旧行号；`add` / hunk 行为 null。 */
  oldNo: number | null;
  /** 新行号；`del` / hunk 行为 null。 */
  newNo: number | null;
  kind: 'hunk' | 'add' | 'del' | 'ctx';
  /** 行内容（`add` / `del` / `ctx` 已去掉首字符标记）。 */
  text: string;
}

/** 单文件 diff：二进制文件只回标记、不产出行。 */
export interface GitDiff {
  binary: boolean;
  lines: GitDiffLine[];
  /** 新增行数（`kind=add`）。 */
  added: number;
  /** 删除行数（`kind=del`）。 */
  removed: number;
}

/** 本地分支条目。 */
export interface GitBranch {
  /** 分支短名。 */
  name: string;
  /** 是否为当前分支。 */
  current: boolean;
}

/** 单条提交历史。 */
export interface GitCommitEntry {
  /** 完整提交号。 */
  hash: string;
  /** 短提交号。 */
  shortHash: string;
  /** 作者名。 */
  author: string;
  /** 作者时间（ISO 8601）。 */
  date: string;
  /** 提交标题。 */
  subject: string;
  /** 指向该提交的分支 / 标签引用（无则空数组）。 */
  refs: string[];
  /** 父提交完整提交号列表（根提交为空数组；合并提交可有多个）。 */
  parents: string[];
  /** 提交正文（标题之外的多行说明；无正文为空字符串）。 */
  body: string;
}

/** 仓库级提交历史分页结果。 */
export interface GitCommitLogPage {
  /** 当前页提交（新→旧）。 */
  commits: GitCommitEntry[];
  /** HEAD 历史提交总数，供无限滚动判断是否到底。 */
  total: number;
}

/** 单次提交的单个文件变更条目。 */
export interface GitCommitFile {
  /** 文件相对路径（rename 取新路径）。 */
  path: string;
  /** 扩展名（含点，无扩展名为空串）。 */
  ext: string;
  /** 变更状态：`A` 添加 / `M` 修改 / `D` 删除 / `R` 重命名。 */
  status: string;
  /** 新增行数；二进制为 0。 */
  added: number;
  /** 删除行数；二进制为 0。 */
  removed: number;
}

/** 冲突块取舍方式：保留我方 / 保留对方 / 两边都保留。 */
export type ConflictSide = 'ours' | 'theirs' | 'both';

/** 单个冲突块：我方与传入侧的内容行，行号字段均为 null、`kind` 恒为 `ctx`。 */
export interface GitConflictBlock {
  /** 1 基 `<<<<<<<` 头行所在行号（块索引按原文顺序 0 基）。 */
  startLine: number;
  /** 我方内容行。 */
  ours: GitDiffLine[];
  /** 传入侧内容行。 */
  theirs: GitDiffLine[];
}

/** 单文件冲突块详情；文件已无冲突标记时 `blocks` 为空。 */
export interface GitConflictDetail {
  /** 仓库内文件相对路径。 */
  path: string;
  /** 当前分支名；游离 HEAD 或解析失败时为 null。 */
  oursBranch: string | null;
  /** 传入侧引用（merge 为 `MERGE_HEAD`、rebase 为 `REBASE_HEAD`）；无现场时为 null。 */
  theirsRef: string | null;
  /** 冲突块列表（原文顺序）。 */
  blocks: GitConflictBlock[];
}

/**
 * 列出工作区内全部仓库摘要。
 *
 * `workspaceId` 必传，后端据此定位项目根并扫描其下的仓库（根即仓库时 `root` 为 `"."`）；
 * 参数缺失回 400，扫描失败回 500。
 */
export function listGitRepos(workspaceId: string | null | undefined): Promise<GitRepo[]> {
  return get<GitRepo[]>('/git/repos', { workspaceId: workspaceId ?? undefined });
}

/**
 * 读取单仓库状态（Staged / Unstaged / Untracked / Conflicts 四分区）。
 *
 * `repo` 必须是仓库相对工作区根的路径；越界或不存在回 400，`git status` 失败回 500。
 */
export function getGitStatus(workspaceId: string | null | undefined, repo: string): Promise<GitStatus> {
  return get<GitStatus>('/git/status', { workspaceId: workspaceId ?? undefined, repo });
}

/**
 * 读取单文件 diff。
 *
 * `staged` 为真取暂存区（`--cached`），否则取工作区；未跟踪文件后端自动转 `diff --no-index`，
 * 二进制文件只回 `binary: true` 且 `lines` 为空。路径越界或不存在回 400。
 */
export function getGitDiff(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
  staged: boolean,
  base: 'index' | 'head' | `commit:${string}` = 'index',
): Promise<GitDiff> {
  return get<GitDiff>('/git/diff', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
    staged: staged ? 1 : undefined,
    base: base === 'index' ? undefined : base,
  });
}

/**
 * 列出本地分支及当前分支标记。
 *
 * 仓库路径非法回 400，`git branch` 失败回 500。
 */
export function listGitBranches(workspaceId: string | null | undefined, repo: string): Promise<GitBranch[]> {
  return get<GitBranch[]>('/git/branches', { workspaceId: workspaceId ?? undefined, repo });
}

/**
 * 勾选式统一提交：只提交 `paths` 里的条目，未勾选的已暂存路径先退回索引。
 *
 * `message` 不可空白、`paths` 为空视为无可提交项，均回 400；
 * 仓库仍有未解决冲突时回 409（`ApiError.code`），应先走冲突流程。
 */
export function commitGit(
  workspaceId: string | null | undefined,
  repo: string,
  message: string,
  paths: string[],
): Promise<{ committed: boolean }> {
  return post<{ committed: boolean }>(
    '/git/commit',
    {
      workspaceId: workspaceId ?? undefined,
      repo,
      message,
      paths,
    },
    { timeoutMs: 0 },
  );
}

/** 推送当前分支到上游；无上游或推送被拒绝时回 400，消息里带 git stderr。 */
export function pushGit(workspaceId: string | null | undefined, repo: string): Promise<{ pushed: boolean }> {
  return post<{ pushed: boolean }>(
    '/git/push',
    { workspaceId: workspaceId ?? undefined, repo },
    { timeoutMs: 0 },
  );
}

/**
 * 拉取上游（`--no-rebase`）。
 *
 * 产生的合并冲突不算失败：后端回 200 并给出冲突文件路径清单；
 * 网络或合并前置条件失败才回 400。
 */
export function pullGit(
  workspaceId: string | null | undefined,
  repo: string,
): Promise<{ conflicts: string[] }> {
  return post<{ conflicts: string[] }>(
    '/git/pull',
    { workspaceId: workspaceId ?? undefined, repo },
    { timeoutMs: 0 },
  );
}

/** 切换到已存在的本地分支；分支名非法或不存在回 400。 */
export function checkoutGitBranch(
  workspaceId: string | null | undefined,
  repo: string,
  branch: string,
): Promise<{ ok: boolean }> {
  return post<{ ok: boolean }>('/git/checkout', { workspaceId: workspaceId ?? undefined, repo, branch });
}

/**
 * 读取单文件的冲突块详情（冲突解决视图的数据源）。
 *
 * 后端直接解析文件里的冲突标记，块索引按原文顺序 0 基，与 `resolveGitConflict` 的
 * `blockIndex` 语义一致；文件已无冲突标记时 `blocks` 为空，标记不完整回 400。
 */
export function getGitConflict(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<GitConflictDetail> {
  return get<GitConflictDetail>('/git/conflict', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
  });
}

/**
 * 解决文件中单个冲突块，其余块的标记原样保留。
 *
 * `blockIndex` 按文件中出现顺序 0 基；`side` 决定取舍。
 * 块序号越界或文件无冲突标记时回 400，返回值里是剩余冲突块数。
 */
export function resolveGitConflict(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
  blockIndex: number,
  side: ConflictSide,
): Promise<{ remaining: number }> {
  return post<{ remaining: number }>('/git/resolveConflict', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
    blockIndex,
    side,
  });
}

/**
 * 结束冲突：`mark` 暂存已解决的文件，`abort` 中止进行中的 rebase / merge。
 *
 * 未知 `action` 或路径非法时回 400。
 */
export function finishGitConflict(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
  action: 'mark' | 'abort',
): Promise<{ ok: boolean }> {
  return post<{ ok: boolean }>('/git/finishConflict', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
    action,
  });
}

/**
 * 按 diff 摘要生成一条提交信息（`paths` 为空表示全部变更）。
 *
 * 模型未就绪回 503、生成失败回 502；返回的文本仅作草稿，由用户确认后再提交。
 */
export function generateGitCommitMessage(
  workspaceId: string | null | undefined,
  repo: string,
  paths: string[],
): Promise<{ message: string }> {
  return post<{ message: string }>(
    '/git/generateCommitMessage',
    {
      workspaceId: workspaceId ?? undefined,
      repo,
      paths,
    },
    { timeoutMs: 0 },
  );
}

/** 仓库分组标题：根仓库（`"."`）显示工作区名，其余直接用相对路径。 */
export function gitRepoLabel(root: string, rootName: string): string {
  return root === '.' ? rootName : root;
}

/** 撤销单文件本地更改（未跟踪删除 / 索引新增退回 / 已跟踪恢复到 HEAD）。 */
export function undoGitFile(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<{ ok: boolean }> {
  return post<{ ok: boolean }>('/git/undo', { workspaceId: workspaceId ?? undefined, repo, path });
}

/** 忽略单文件并取消跟踪（本地文件保留）。 */
export function ignoreGitFile(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<{ ok: boolean; wasTracked: boolean; appended: boolean }> {
  return post<{ ok: boolean; wasTracked: boolean; appended: boolean }>('/git/ignore', {
    workspaceId: workspaceId ?? undefined,
    repo,
    path,
  });
}

/** 读取单文件最近 50 条提交历史。 */
export function listGitLog(
  workspaceId: string | null | undefined,
  repo: string,
  path: string,
): Promise<GitCommitEntry[]> {
  return get<GitCommitEntry[]>('/git/log', { workspaceId: workspaceId ?? undefined, repo, path });
}

/**
 * 读取仓库级提交历史（分页，新→旧）。
 *
 * `skip` 为上一批已加载条数，`limit` 本页条数（缺省 30）；`query` 按提交信息过滤。
 * 后端回传总数供无限滚动判断是否到底。仓库路径非法回 400，`git log` 失败回 500。
 */
export function listRepoGitLog(
  workspaceId: string | null | undefined,
  repo: string,
  skip: number,
  limit: number,
  query?: string,
): Promise<GitCommitLogPage> {
  return get<GitCommitLogPage>('/git/logRepo', {
    workspaceId: workspaceId ?? undefined,
    repo,
    skip: String(skip),
    limit: String(limit),
    query: query || undefined,
  });
}

/**
 * 读取单次提交的文件变更清单（状态 / 路径 / 增删行）。
 *
 * `hash` 为完整或短提交号；提交号非法回 400，`git diff-tree` 失败回 500。
 */
export function listGitCommitFiles(
  workspaceId: string | null | undefined,
  repo: string,
  hash: string,
): Promise<GitCommitFile[]> {
  return get<GitCommitFile[]>('/git/commitFiles', { workspaceId: workspaceId ?? undefined, repo, hash });
}

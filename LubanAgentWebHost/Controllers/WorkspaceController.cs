/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：WorkspaceController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：工作区接口：列表 / 最近活跃 / 创建 / 删除 / 重命名
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 工作区接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebWorkspaceService"/>。
/// </remarks>
public sealed class WorkspaceController : Controller
{
    /// <summary>当前用户的工作区列表。</summary>
    /// <returns>工作区列表。</returns>
    [HttpGet]
    public Task<ActionResult> List() => WebWorkspaceService.ListAsync();

    /// <summary>按根目录取工作区。</summary>
    /// <param name="rootPath">根目录路径。</param>
    /// <returns>工作区；不存在时 data 为 null。</returns>
    [HttpGet]
    public Task<ActionResult> ByRootPath(string? rootPath) => WebWorkspaceService.ByRootPathAsync(rootPath);

    /// <summary>根目录是否已被任一用户登记为工作区（跨用户判重）。</summary>
    /// <param name="rootPath">根目录路径。</param>
    /// <returns><c>{used:true|false}</c>。</returns>
    [HttpGet]
    public Task<ActionResult> RootUsed(string? rootPath) => WebWorkspaceService.RootUsedAsync(rootPath);

    /// <summary>按名称片段模糊搜索工作区。</summary>
    /// <param name="keyword">名称关键字。</param>
    /// <returns>匹配的工作区列表。</returns>
    [HttpGet]
    public Task<ActionResult> Search(string? keyword) => WebWorkspaceService.SearchAsync(keyword);

    /// <summary>创建工作区（S2d §13.2 ensure 幂等语义：rootPath 命中既有工作区即复用）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceCreateRequest"/> JSON。</param>
    /// <returns>工作区（含 reused 标记）。</returns>
    [HttpPost]
    public Task<ActionResult> Create(string payload) => WebWorkspaceService.CreateAsync(payload);

    /// <summary>标记工作区为最近活跃（刷新 LastActiveAt）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceIdRequest"/> JSON。</param>
    /// <returns>标记结果。</returns>
    [HttpPost]
    public Task<ActionResult> Touch(string payload) => WebWorkspaceService.TouchAsync(payload);

    /// <summary>允许的工作区根目录（登录用户可读）。</summary>
    /// <returns><c>{roots:[...]}</c>。</returns>
    [HttpGet]
    public Task<ActionResult> Roots() => WebWorkspaceService.ListRootsAsync();

    /// <summary>保存工作区根目录（仅管理员，机器级共享）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceRootsRequest"/> JSON。</param>
    /// <returns>实际写入的根目录。</returns>
    [HttpPost]
    public Task<ActionResult> SaveRoots(string payload) => WebWorkspaceService.SaveRootsAsync(payload);

    /// <summary>
    /// 浏览本机目录（只读，S2d §13.1）：列指定路径的子目录（单层、不递归、不列文件）；
    /// path 空/缺省列盘符根。越界/不存在/无权限 → 400/404 语义 message。
    /// </summary>
    /// <param name="path">目录路径（绝对）；空/缺省列盘符。</param>
    /// <returns><c>{dirs:[{name,path}]}</c>。</returns>
    [HttpGet]
    public Task<ActionResult> Dirs(string? path) => WebWorkspaceService.ListDirsAsync(path);

    /// <summary>
    /// 在白名单根目录内浏览子目录（只读、单层），供新建项目向导选择落点。
    /// </summary>
    /// <param name="root">白名单根目录（绝对路径）。</param>
    /// <param name="path">当前目录相对根目录的路径；空表示根目录本身。</param>
    /// <returns><see cref="WorkspaceBrowseDto"/>。</returns>
    [HttpGet]
    public Task<ActionResult> Browse(string? root, string? path) => WebWorkspaceService.BrowseAsync(root, path);

    /// <summary>预检 Git 仓库地址（地址 / 网络 / 凭据是否可用）。</summary>
    /// <param name="payload">包装后的 <see cref="GitVerifyRequest"/> JSON。</param>
    /// <returns><see cref="GitVerifyResultDto"/>。</returns>
    [HttpPost]
    public Task<ActionResult> VerifyGit(string payload) => WebWorkspaceService.VerifyGitAsync(payload);

    /// <summary>某个仓库地址对应的已保存凭据状态（不含密码）。</summary>
    /// <param name="gitUrl">仓库地址。</param>
    /// <returns><see cref="GitCredentialStatusDto"/>。</returns>
    [HttpGet]
    public Task<ActionResult> GitCredential(string? gitUrl) => WebWorkspaceService.GitCredentialStatusAsync(gitUrl);

    /// <summary>列出 Git 凭据（普通用户仅自己；管理员未指定 owner 为全部，指定后仅该用户）。</summary>
    /// <param name="owner">管理员视角下按归属用户过滤；非管理员传入无效。</param>
    /// <returns><see cref="GitCredentialDto"/> 列表。</returns>
    [HttpGet]
    public Task<ActionResult> GitCredentials(string? owner = null) => WebWorkspaceService.ListGitCredentialsAsync(owner);

    /// <summary>新增或覆盖当前用户某个 HTTPS 域名的凭据（设置页用）。</summary>
    /// <param name="payload">包装后的 <see cref="GitCredentialSaveRequest"/> JSON。</param>
    /// <returns>保存后的 <see cref="GitCredentialDto"/>。</returns>
    [HttpPost]
    public Task<ActionResult> SaveGitCredential(string payload) => WebWorkspaceService.SaveGitCredentialAsync(payload);

    /// <summary>删除 Git 凭据（普通用户仅自己的，管理员可按主键删任意用户的）。</summary>
    /// <param name="payload">包装后的 <see cref="GitCredentialDeleteRequest"/> JSON。</param>
    /// <returns><c>{deleted:true}</c>。</returns>
    [HttpPost]
    public Task<ActionResult> DeleteGitCredential(string payload) => WebWorkspaceService.DeleteGitCredentialAsync(payload);

    /// <summary>删除工作区（级联清理会话与知识库索引）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceIdRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebWorkspaceService.DeleteAsync(payload);

    /// <summary>重命名工作区（仅改显示名）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceRenameRequest"/> JSON。</param>
    /// <returns>重命名结果。</returns>
    [HttpPost]
    public Task<ActionResult> Rename(string payload) => WebWorkspaceService.RenameAsync(payload);

    /// <summary>切换工作区共享可见性（创建者双向；管理员仅可取消他人已公开的共享）。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceVisibilityRequest"/> JSON。</param>
    /// <returns>更新后的工作区。</returns>
    [HttpPost]
    public Task<ActionResult> Visibility(string payload) => WebWorkspaceService.SetVisibilityAsync(payload);

    /// <summary>
    /// 确认并持久化工作区授权。
    /// </summary>
    /// <remarks>
    /// 授权是一次人工确认：客户端弹窗得到用户同意后调本接口落库。
    /// 服务端无人值守，故此处直接放行提示，只负责持久化。
    /// </remarks>
    /// <param name="payload">包装后的 <see cref="WorkspaceIdRequest"/> JSON。</param>
    /// <returns>授权后的工作区。</returns>
    [HttpPost]
    public Task<ActionResult> Authorize(string payload) => WebWorkspaceService.AuthorizeAsync(payload);

    /// <summary>确保工作区配置目录已初始化。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceIdRequest"/> JSON。</param>
    /// <returns>工作区。</returns>
    [HttpPost]
    public Task<ActionResult> EnsureConfig(string payload) => WebWorkspaceService.EnsureConfigAsync(payload);

    // ── AGENTS.md 初始化 ──────────────────────────────────────────────────

    /// <summary>读取目标工作区的 AGENTS.md 现状。</summary>
    /// <param name="payload">包装后的 <see cref="AgentsMdInfoRequest"/> JSON。</param>
    /// <returns>现状。</returns>
    [HttpPost("workspace/agents-md/info")]
    public Task<ActionResult> Info(string payload) => WebAgentsMdService.InfoAsync(payload);

    /// <summary>调用模型生成 AGENTS.md 并落盘。</summary>
    /// <param name="payload">包装后的 <see cref="AgentsMdGenerateRequest"/> JSON。</param>
    /// <returns>落盘结果。</returns>
    [HttpPost("workspace/agents-md/generate")]
    public Task<ActionResult> Generate(string payload) => WebAgentsMdService.GenerateAsync(payload);

    /// <summary>保存用户编辑后的 AGENTS.md 正文。</summary>
    /// <param name="payload">包装后的 <see cref="AgentsMdSaveRequest"/> JSON。</param>
    /// <returns>落盘结果。</returns>
    [HttpPost("workspace/agents-md/save")]
    public Task<ActionResult> Save(string payload) => WebAgentsMdService.SaveAsync(payload);

    // ── 工作区缓存占用 ────────────────────────────────────────────────────

    /// <summary>工作区缓存占用扫描。</summary>
    /// <returns>各工作区的临时文件与上传附件占用。</returns>
    [HttpGet]
    public Task<ActionResult> Cache() => WebWorkspaceCacheService.ScanAsync();

    /// <summary>清理工作区缓存。</summary>
    /// <param name="payload">包装后的 <see cref="WorkspaceCacheCleanRequest"/> JSON。</param>
    /// <returns>释放的字节与文件数。</returns>
    [HttpPost]
    public Task<ActionResult> CacheClean(string payload) => WebWorkspaceCacheService.CleanAsync(payload);
}
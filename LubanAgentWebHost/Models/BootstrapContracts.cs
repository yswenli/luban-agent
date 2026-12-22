/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：BootstrapContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：浏览器端首屏引导与命令清单的响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>首屏引导数据。</summary>
/// <param name="UserId">当前宿主身份。</param>
/// <param name="Version">程序集信息版本。</param>
/// <param name="Workspaces">工作区列表。</param>
/// <param name="Providers">供应商与模型（不含密钥）。</param>
/// <param name="Selection">当前全局模型选择。</param>
/// <param name="PermissionModes">权限模式清单。</param>
/// <param name="ReasoningEfforts">当前模型可选的思考档位（空串表示跟随模型；空数组表示不显示控件）。</param>
/// <param name="ContextTiers">当前模型可选的上下文预算档位（token；空表示不显示控件）。</param>
/// <param name="ContextWindow">当前模型上下文窗口（用于固定窗口只读展示）。</param>
/// <param name="Attachments">附件策略。</param>
/// <param name="Confirmation">工具确认策略。</param>
/// <param name="SupportsImage">当前模型是否支持图片输入；<c>null</c> 表示未知（未登记，乐观放行）。</param>
/// <param name="Runtime">宿主运行信息（「关于」弹窗展示）。</param>
public sealed record BootstrapDto(
    string UserId,
    string? Version,
    IReadOnlyList<WorkspaceDto> Workspaces,
    IReadOnlyList<ProviderSummaryDto> Providers,
    ModelSelectionDto? Selection,
    IReadOnlyList<PermissionModeDto> PermissionModes,
    IReadOnlyList<string> ReasoningEfforts,
    IReadOnlyList<int> ContextTiers,
    int? ContextWindow,
    AttachmentPolicyDto Attachments,
    ConfirmationPolicyDto Confirmation,
    bool? SupportsImage = null,
    HostRuntimeDto? Runtime = null);

/// <summary>宿主运行信息（「关于」弹窗展示；不含路径以外的敏感凭据）。</summary>
/// <param name="FrameworkVersion">LuBan.AIAgent 框架版本。</param>
/// <param name="DotnetVersion">当前 .NET 运行时描述。</param>
/// <param name="OsDescription">操作系统描述。</param>
/// <param name="DataDirectory">用户级数据根目录（<c>~/.luban-agent</c>）。</param>
/// <param name="Port">WebHost 监听端口。</param>
/// <param name="UseHttps">WebHost 是否以 HTTPS 提供服务。</param>
public sealed record HostRuntimeDto(
    string FrameworkVersion,
    string DotnetVersion,
    string OsDescription,
    string DataDirectory,
    int Port,
    bool UseHttps);

/// <summary>供应商摘要。</summary>
/// <param name="Id">供应商标识（小写）。</param>
/// <param name="DisplayName">显示名。</param>
/// <param name="Models">可用模型。</param>
public sealed record ProviderSummaryDto(string Id, string DisplayName, IReadOnlyList<string> Models);

/// <summary>全局模型选择。</summary>
/// <param name="ProviderId">供应商标识。</param>
/// <param name="ModelId">模型标识。</param>
public sealed record ModelSelectionDto(string? ProviderId, string? ModelId);

/// <summary>权限模式。</summary>
/// <param name="Key">稳定键名（default / plan / accept-edits / bypass）。</param>
/// <param name="DisplayName">可读名称。</param>
public sealed record PermissionModeDto(string Key, string DisplayName);

/// <summary>附件策略。</summary>
/// <param name="Extensions">允许的扩展名（含点）。</param>
/// <param name="MaxCount">每轮最多附件数。</param>
/// <param name="UndecodableExtensions">需要提示转换格式的扩展名。</param>
/// <param name="ImageExtensions">按图片处理的扩展名（与后端的判定同源）。</param>
/// <param name="MaxTextBytes">文本单文件上限。</param>
/// <param name="MaxImageBytes">图片缩放阈值（超过即重编码）。</param>
/// <param name="MaxImageEdge">图片最长边阈值（超过即缩放）。</param>
/// <param name="MaxImageUploadBytes">图片上传硬上限（超过直接拒绝，不再解码）。</param>
/// <param name="MaxImagePixels">图片像素总数上限（超过直接拒绝，浏览器端也据此避免整幅解码）。</param>
public sealed record AttachmentPolicyDto(
    IReadOnlyList<string> Extensions,
    int MaxCount,
    IReadOnlyList<string> UndecodableExtensions,
    IReadOnlyList<string> ImageExtensions,
    long MaxTextBytes,
    long MaxImageBytes,
    int MaxImageEdge,
    long MaxImageUploadBytes,
    long MaxImagePixels);

/// <summary>工具确认策略。</summary>
/// <param name="TimeoutSeconds">等待上限（秒）；0 表示无超时（永久等待），其余超时按拒绝处理。</param>
public sealed record ConfirmationPolicyDto(int TimeoutSeconds);

/// <summary>仓库 README。</summary>
/// <param name="Markdown">Markdown 原文。</param>
public sealed record ReadmeDto(string Markdown);

/// <summary>最新版本检查结果（「关于」弹窗的升级提示）。</summary>
/// <param name="Current">当前宿主版本。</param>
/// <param name="Latest">GitHub 上最新 Release 的版本；查不到时为 <c>null</c>。</param>
/// <param name="Url">下载地址：查到具体 Release 时指向该页面，否则指向 Releases 列表。</param>
/// <param name="HasUpdate">最新版本是否高于当前版本。</param>
public sealed record UpdateCheckDto(
    string Current,
    string? Latest,
    string Url,
    bool HasUpdate);

/// <summary>浏览器会话状态（前端心跳与「关于」弹窗用）。</summary>
/// <param name="RotateAt">当前令牌的到期时刻；到期后的下一次请求会自动换新。</param>
/// <param name="ExpiresAt">会话绝对到期时刻；未配置上限时为 <see cref="DateTimeOffset.MaxValue"/>。</param>
/// <param name="LifetimeSeconds">单个令牌的有效期（秒）。</param>
public sealed record WebSessionDto(DateTimeOffset RotateAt, DateTimeOffset ExpiresAt, double LifetimeSeconds);

/// <summary>宿主当前入口地址（由终端 <c>--url</c> 命令凭固定令牌取回，<c>--token</c> 为兼容别名）。</summary>
/// <remarks>两个地址都是短链（<c>/e/{code}</c>），短码在宿主进程内映射到带会话令牌的地址。</remarks>
/// <param name="LanUrl">局域网入口（手机扫码用，短链）。</param>
/// <param name="LocalUrl">本机入口（短链）。</param>
/// <param name="ExpiresAt">短码与本次会话令牌的到期时刻；未配置会话上限时仍以令牌与短码的到期为准。</param>
/// <param name="LanUrls">每块网卡各一条的局域网入口，首条与 <paramref name="LanUrl"/> 相同；旧版宿主不返回该字段。</param>
public sealed record WebEntryUrlDto(
    string LanUrl,
    string LocalUrl,
    DateTimeOffset ExpiresAt,
    IReadOnlyList<string>? LanUrls = null);

/// <summary>斜杠命令（浏览器端）。</summary>
/// <param name="Name">命令名（含 /）。</param>
/// <param name="Aliases">别名。</param>
/// <param name="Description">描述。</param>
/// <param name="Category">分类。</param>
/// <param name="Usage">用法。</param>
/// <param name="Action">前端动作标识（形如 <c>openSettings:provider</c> 或 <c>action:clearMessages</c>）。</param>
public sealed record WebCommandDto(
    string Name,
    IReadOnlyList<string> Aliases,
    string Description,
    string Category,
    string Usage,
    string Action);
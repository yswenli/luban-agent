/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：ProviderContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：供应商与模型的请求 / 响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>切换全局模型选择。</summary>
public sealed record ModelSelectRequest
{
    /// <summary>供应商标识。</summary>
    public string ProviderId { get; init; } = string.Empty;

    /// <summary>模型标识。</summary>
    public string ModelId { get; init; } = string.Empty;

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>供应商设置项。</summary>
/// <param name="Name">标识（小写）。</param>
/// <param name="DisplayName">显示名。</param>
/// <param name="BaseUrl">基址。</param>
/// <param name="ApiKeyMask">API Key 掩码（不回显明文）。</param>
/// <param name="NetworkTimeoutSeconds">网络超时（秒）。</param>
/// <param name="CustomModels">自定义模型。</param>
/// <param name="IsSelected">是否包含当前全局选择。</param>
public sealed record ProviderListItemDto(
    string Name,
    string DisplayName,
    string? BaseUrl,
    string ApiKeyMask,
    int? NetworkTimeoutSeconds,
    IReadOnlyList<string> CustomModels,
    bool IsSelected);

/// <summary>内置供应商预设项（标识与默认基址由框架预设表提供）。</summary>
/// <param name="Name">标识（小写）。</param>
/// <param name="DisplayName">显示名。</param>
/// <param name="BaseUrl">预设基址；「自定义」为空，Azure / Ollama 为占位地址，Claude / Gemini 无预设地址。</param>
/// <param name="EditableBaseUrl">基址是否仍需用户填写（自定义端点项，以及无预设地址的项）。</param>
/// <param name="IsCustom">是否为「自定义」项；true 时标识与基址均可编辑。</param>
/// <param name="Warning">添加时的风险提示（如 Claude 需经 OpenAI 兼容代理），无则为 null。</param>
public sealed record ProviderPresetDto(
    string Name,
    string DisplayName,
    string BaseUrl,
    bool EditableBaseUrl,
    bool IsCustom,
    string? Warning);

/// <summary>保存供应商。<see cref="ApiKey"/> 留空表示不修改已有密钥。</summary>
public sealed record ProviderSaveRequest
{
    /// <summary>标识（小写）。</summary>
    public string Name { get; init; } = string.Empty;

    /// <summary>原标识；与 <see cref="Name"/> 不同时表示重命名，为空时按标识是否已存在判定新建 / 更新。</summary>
    public string? OriginalName { get; init; }

    /// <summary>API Key 明文；留空表示不修改。</summary>
    public string? ApiKey { get; init; }

    /// <summary>基址。</summary>
    public string? BaseUrl { get; init; }

    /// <summary>显示名。</summary>
    public string? DisplayName { get; init; }

    /// <summary>网络超时（秒）；小于等于 0 表示使用默认。</summary>
    public int? NetworkTimeoutSeconds { get; init; }

    /// <summary>自定义模型清单（按表单当前值做增量更新）。</summary>
    public IReadOnlyList<string>? CustomModels { get; init; }

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>供应商设置项删除请求。</summary>
public sealed record ProviderDeleteRequest
{
    /// <summary>供应商标识。</summary>
    public string Name { get; init; } = string.Empty;

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>单个模型条目。</summary>
/// <param name="ModelId">模型标识。</param>
/// <param name="IsCustom">是否为用户自定义模型（可改名 / 删除）。</param>
/// <param name="IsSelected">是否为全局当前模型。</param>
public sealed record ModelItemDto(string ModelId, bool IsCustom, bool IsSelected);

/// <summary>按供应商分组的模型清单。</summary>
/// <param name="ProviderId">供应商标识。</param>
/// <param name="DisplayName">供应商显示名。</param>
/// <param name="Models">模型条目。</param>
public sealed record ProviderModelsDto(
    string ProviderId,
    string DisplayName,
    IReadOnlyList<ModelItemDto> Models);

/// <summary>按供应商定位模型。</summary>
public sealed record ModelTargetRequest
{
    /// <summary>供应商标识。</summary>
    public string ProviderId { get; init; } = string.Empty;

    /// <summary>模型标识。</summary>
    public string ModelId { get; init; } = string.Empty;

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>新增模型。</summary>
public sealed record ModelAddRequest
{
    /// <summary>供应商标识。</summary>
    public string ProviderId { get; init; } = string.Empty;

    /// <summary>模型标识。</summary>
    public string ModelId { get; init; } = string.Empty;

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>模型能力档案（档位 + 上下文窗口）。</summary>
/// <param name="ProviderId">供应商标识。</param>
/// <param name="ModelId">模型标识。</param>
/// <param name="ReasoningEfforts">可发档位；<c>null</c> 表示未知，空数组表示明确不支持。</param>
/// <param name="ContextWindow">上下文窗口（token）；<c>null</c> 表示未知。</param>
/// <param name="ContextTiers">按窗口派生的上下文预算档位。</param>
/// <param name="HasOverride">用户是否手工登记过（决定「恢复内置默认」是否可用）。</param>
/// <param name="SupportsImage">是否支持图片输入；<c>null</c> 表示未知（未登记，乐观放行）。</param>
/// <param name="BuiltinContextWindow">内置表登记的窗口（token）；<c>null</c> 表示该模型没有内置值。</param>
public sealed record ModelProfileDto(
    string ProviderId,
    string ModelId,
    IReadOnlyList<string>? ReasoningEfforts,
    int? ContextWindow,
    IReadOnlyList<int> ContextTiers,
    bool HasOverride,
    bool? SupportsImage = null,
    int? BuiltinContextWindow = null);

/// <summary>写入模型能力档案。</summary>
public sealed record ModelProfileSaveRequest
{
    /// <summary>供应商标识。</summary>
    public string ProviderId { get; init; } = string.Empty;

    /// <summary>模型标识。</summary>
    public string ModelId { get; init; } = string.Empty;

    /// <summary>可发档位；<c>null</c> 表示未知，空数组表示明确不支持。</summary>
    public IReadOnlyList<string>? ReasoningEfforts { get; init; }

    /// <summary>上下文窗口（token）；<c>null</c> 表示未知。</summary>
    public int? ContextWindow { get; init; }

    /// <summary>是否支持图片输入；<c>null</c> 表示不修改现有登记（要清除登记请用 <see cref="Reset"/>）。</summary>
    public bool? SupportsImage { get; init; }

    /// <summary>为 <c>true</c> 时删除用户登记，恢复内置默认。</summary>
    public bool Reset { get; init; }

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>重命名模型。</summary>
public sealed record ModelRenameRequest
{
    /// <summary>供应商标识。</summary>
    public string ProviderId { get; init; } = string.Empty;

    /// <summary>原模型标识。</summary>
    public string OldModelId { get; init; } = string.Empty;

    /// <summary>新模型标识。</summary>
    public string NewModelId { get; init; } = string.Empty;

    /// <summary>管理员代管时指定的目标用户；普通用户或本人操作留空。</summary>
    public string? OwnerUserId { get; init; }
}
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：SkillCatalogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/23
*描述：当前会话可用技能查询实现（会话工作区 + SkillRegistry 合并视图）。
*
*=================================================
*修改标记
*修改时间：2026/11/23
*修改人： yswenli
*版本号： V1.0.0.0
*描述：当前会话可用技能查询实现（会话工作区 + SkillRegistry 合并视图）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 当前会话可用技能查询实现。
/// </summary>
/// <remarks>
/// 能力资产以数据表为唯一真源：只读 <see cref="SkillRegistry.GetAll"/>（config 桶来自能力表），
/// 不再扫描工作区 / 全局技能目录（文件只作导入导出来源）。
/// 内置标记按表里的 <c>Source=builtin</c> 判定，因为 Config 模式下代码内置已不进入注册表。
/// </remarks>
public sealed class SkillCatalogService(
    SkillRegistry registry,
    IUserContext userContext,
    ICapabilityStore store) : ISkillCatalogService
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<AvailableSkillItem>> ListAvailableAsync(
        string? sessionId = null,
        string? workspaceId = null,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var builtinKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        try
        {
            var rows = await store.ListAsync(CapabilityKind.Skill, userContext.UserId ?? "", false, null, ct).ConfigureAwait(false);
            foreach (var row in rows)
            {
                if (!string.Equals(AsString(row, "source"), CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                var key = AsString(row, "assetKey");
                builtinKeys.Add(string.IsNullOrWhiteSpace(key) ? row.Name : key!);
            }
        }
        catch (Exception ex)
        {
            Logger.Warn($"读取内置技能标记失败（按代码内置判定）: {ex.Message}");
        }

        var items = new List<AvailableSkillItem>();
        foreach (var skill in registry.GetAll())
        {
            items.Add(new AvailableSkillItem(
                skill.Id,
                skill.Name,
                skill.Description,
                skill.Category,
                registry.IsBuiltin(skill.Id) || builtinKeys.Contains(skill.Id)));
        }

        return items;
    }

    private static string? AsString(CapabilityListItem item, string key)
        => item.Extra.TryGetValue(key, out var value) ? value?.ToString() : null;

}
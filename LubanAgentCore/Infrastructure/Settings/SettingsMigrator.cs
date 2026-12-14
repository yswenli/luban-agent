/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure.Settings
*文件名：SettingsMigrator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：把既有配置文件与目录一次性导入设置表
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 旧数据迁移：用户 <c>config.json</c>、工作区根目录文件、全局技能/规则/MCP 目录 → 设置表。
/// </summary>
/// <remarks>
/// 键已存在即跳过，重复执行不会覆盖用户后来改过的值；
/// 导入前把源文件复制为 <c>*.bak-20261203</c>（同名前缀已存在则不再覆盖）。
/// 工作区作用域的技能/规则/MCP 不在此扫描：它们在设置页读取时由镜像逻辑刷新。
/// </remarks>
public static class SettingsMigrator
{
    /// <summary>迁移备份后缀。</summary>
    public const string BackupSuffix = ".bak-20261203";

    private static readonly JsonSerializerOptions ReadOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    /// <summary>
    /// 执行迁移。
    /// </summary>
    /// <param name="store">设置存储。</param>
    /// <param name="root">用户数据根目录（其下含 <c>users</c> 与 <c>workspace-roots.json</c>）。</param>
    public static void Migrate(ISettingStore store, string root)
    {
        ArgumentNullException.ThrowIfNull(store);
        ArgumentException.ThrowIfNullOrWhiteSpace(root);

        MigrateUsers(store, root);
        MigrateWorkspaceRoots(store, root);
        MigrateGlobalDirectories(store);
    }

    private static void MigrateUsers(ISettingStore store, string root)
    {
        var usersDir = Path.Combine(root, "users");
        if (!Directory.Exists(usersDir)) return;

        foreach (var userDir in Directory.GetDirectories(usersDir))
        {
            var userId = Path.GetFileName(userDir);
            var configPath = Path.Combine(userDir, "config.json");
            if (string.IsNullOrWhiteSpace(userId) || !File.Exists(configPath)) continue;

            try
            {
                BackupOnce(configPath);

                var config = JsonSerializer.Deserialize<AppConfig>(File.ReadAllText(configPath), ReadOptions);
                if (config is null) continue;

                var imported = ImportUserConfig(store, userId, config);
                if (imported > 0)
                {
                    Logger.Info($"设置迁移：用户 {userId} 导入 {imported} 个键");
                }
            }
            catch (Exception ex)
            {
                Logger.Error($"设置迁移失败：用户 {userId}", ex);
            }
        }
    }

    private static int ImportUserConfig(ISettingStore store, string userId, AppConfig config)
    {
        var imported = 0;
        imported += TrySetUser(store, userId, "provider.list", config.Providers);
        imported += TrySetUser(store, userId, "provider.selected", config.SelectedModel);
        imported += TrySetUser(store, userId, "model.profiles", config.ModelProfiles);
        imported += TrySetUser(store, userId, "model.capabilities", config.ModelCapabilities);
        imported += TrySetUser(store, userId, "model.defaults", config.Defaults);
        imported += TrySetUser(store, userId, "config.disabled_builtin", new DisabledBuiltinPayload
        {
            Skills = config.DisabledBuiltinSkills,
            Rules = config.DisabledBuiltinRules,
            Mcps = config.DisabledBuiltinMcpClients,
        });
        return imported;
    }

    private static int TrySetUser(ISettingStore store, string userId, string key, object? value)
    {
        if (value is null) return 0;
        if (store.GetUser(userId, key) is not null) return 0;

        store.SetUser(userId, key, JsonSerializer.Serialize(value));
        return 1;
    }

    private static void MigrateWorkspaceRoots(ISettingStore store, string root)
    {
        var path = Path.Combine(root, WorkspaceRootsStore.FileName);
        if (!File.Exists(path)) return;
        if (store.GetGlobal(WorkspaceRootsStore.SettingKey) is not null) return;

        try
        {
            BackupOnce(path);

            var file = JsonSerializer.Deserialize<WorkspaceRootsFile>(File.ReadAllText(path), ReadOptions);
            if (file?.Roots is null || file.Roots.Count == 0) return;

            store.SetGlobal(
                WorkspaceRootsStore.SettingKey,
                JsonSerializer.Serialize(file.Roots),
                "migration");
            Logger.Info($"设置迁移：工作区根目录导入 {file.Roots.Count} 项");
        }
        catch (Exception ex)
        {
            Logger.Error("设置迁移失败：工作区根目录", ex, path);
        }
    }

    private static void MigrateGlobalDirectories(ISettingStore store)
    {
        TryMirrorGlobal(store, SettingsProjector.SkillKey, "skills");
        TryMirrorGlobal(store, SettingsProjector.RuleKey, "rules");
        TryMirrorGlobal(store, SettingsProjector.McpKey, "mcps");
    }

    private static void TryMirrorGlobal(ISettingStore store, string key, string dirName)
    {
        if (store.GetGlobal(key) is not null) return;

        var root = GlobalLubanAgentPath.Root;
        if (!Directory.Exists(Path.Combine(root, dirName))) return;

        try
        {
            SettingsProjector.MirrorGlobal(store, key, root, "migration");
            Logger.Info($"设置迁移：全局目录 {dirName} 导入设置键 {key}");
        }
        catch (Exception ex)
        {
            Logger.Error($"设置迁移失败：全局目录 {dirName}", ex);
        }
    }

    private static void BackupOnce(string path)
    {
        var backup = path + BackupSuffix;
        if (File.Exists(backup)) return;

        File.Copy(path, backup);
    }

    /// <summary>内置功能禁用清单的设置值形状（与 ConfigManager 读写一致）。</summary>
    private sealed class DisabledBuiltinPayload
    {
        public List<string> Skills { get; set; } = new();

        public List<string> Rules { get; set; } = new();

        public List<string> Mcps { get; set; } = new();
    }

    /// <summary>工作区根目录文件形状。</summary>
    private sealed class WorkspaceRootsFile
    {
        public List<string> Roots { get; set; } = new();
    }
}

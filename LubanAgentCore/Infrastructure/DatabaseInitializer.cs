/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCore.Infrastructure
*文件名： DatabaseInitializer
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/27
*描述：数据库初始化器
*
*****************************************************************************/
namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 数据库初始化器
/// </summary>
public static class DatabaseInitializer
{
    /// <summary>
    /// 初始化标志位，0=未初始化，1=已初始化
    /// </summary>
    /// <remarks>
    /// 进程级全局资源（数据库 schema）的一次性初始化守卫，与用户无关，保留 static。
    /// </remarks>
    private static int _initialized;

    /// <summary>
    /// 已存在数据库被视为有效（>100KB）时跳过初始化的阈值（字节）。
    /// </summary>
    private const long SkipInitThresholdBytes = 100L * 1024; // 100KB

    /// <summary>
    /// 初始化数据库
    /// </summary>
    public static IReadOnlyList<string> Initialize()
    {
        var messages = new List<string>();

        if (Interlocked.CompareExchange(ref _initialized, 1, 0) != 0) return messages;
        AgentHome.EnsureRoot();
        ResolveDatabasePath();
        MigrateLegacyDatabase(messages);

        TrySkipInitIfDbExistsAndLarge(messages);
        LuBanOrm.Init();

        EnsureSqlitePragmas();

        EnsureLlmWikiTablesAndCleanupLegacy(messages);
        EnsureWorktreeSessionTable();
        EnsureAuthTables();
        EnsureGitCredentialTable();
        EnsurePetTable();

        return messages;
    }

    /// <summary>
    /// 检查主 SQLite 数据库文件：若已存在且大小超过阈值（100KB），
    /// 则设置 LuBanOrm.IsInitTableAndDataComplete = true，
    /// 使 LuBanOrm.Init() → InitDatabase() 入口直接 return，跳过建库、建表、播种子、建视图。
    /// 仅当检测到满足条件并已设置标志时返回 true。
    /// </summary>
    private static bool TrySkipInitIfDbExistsAndLarge(List<string> messages)
    {
        var options = LuBanOrm.DbConnectionOptions;
        if (options?.ConnectionConfigs == null) return false;

        foreach (var config in options.ConnectionConfigs)
        {
            if (config.DbType != SqlSugar.DbType.Sqlite) continue;

            var dbPath = ParseSqliteDataSourcePath(config.ConnectionString);
            if (string.IsNullOrEmpty(dbPath)) continue;

            try
            {
                var fi = new FileInfo(dbPath);
                if (!fi.Exists) continue;

                if (fi.Length > SkipInitThresholdBytes)
                {
                    messages.Add($"检测到现有数据库 {Path.GetFileName(dbPath)}（{fi.Length / 1024.0:F1}KB），跳过初始化库、表、种子、视图。");
                    LuBanOrm.IsInitTableAndDataComplete = true;
                    return true;
                }
                else
                {
                    messages.Add($"检测到现有数据库 {Path.GetFileName(dbPath)}（{fi.Length / 1024.0:F1}KB），小于阈值 100KB，将执行初始化。");
                }
            }
            catch (Exception ex)
            {
                Logger.Error("检查数据库文件状态失败，继续按默认流程初始化", ex, dbPath);
            }
        }
        return false;
    }

    /// <summary>
    /// 从 SQLite 连接字符串中解析 Data Source（文件路径）。支持 "Data Source=xxx" 或 "DataSource=xxx"。
    /// </summary>
    private static string? ParseSqliteDataSourcePath(string? connectionString)
    {
        if (string.IsNullOrEmpty(connectionString)) return null;

        var parts = connectionString.Split(';', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        foreach (var part in parts)
        {
            var kv = part.Split(['='], 2);
            if (kv.Length != 2) continue;
            var key = kv[0].Trim();
            var val = kv[1].Trim();
            if (key.Equals("Data Source", StringComparison.OrdinalIgnoreCase) ||
                key.Equals("DataSource", StringComparison.OrdinalIgnoreCase))
            {
                return string.IsNullOrEmpty(val) ? null : Path.GetFullPath(val);
            }
        }
        return null;
    }

    /// <summary>
    /// 将 SQLite 连接字符串中的相对路径修正为用户级数据目录下的绝对路径
    /// （<c>~/.luban-agent/&lt;文件名&gt;</c>），确保从任何目录启动都使用同一份库。
    /// </summary>
    private static void ResolveDatabasePath()
    {
        var options = LuBanOrm.DbConnectionOptions;
        if (options?.ConnectionConfigs == null) return;
        foreach (var config in options.ConnectionConfigs)
        {
            if (config.DbType != SqlSugar.DbType.Sqlite) continue;
            if (AgentHome.TryResolveSqliteDataSource(config.ConnectionString, out var resolved))
            {
                config.ConnectionString = resolved!;
            }
        }
    }

    /// <summary>
    /// 设置 SQLite 并发相关的 PRAGMA：WAL 日志模式与 busy_timeout。
    /// WAL 提升读写并发（写不阻塞读），busy_timeout 让写冲突时短暂重试而非立即报错。
    /// journal_mode 持久化于数据库文件；busy_timeout 为连接级，此处设置当前连接。
    /// </summary>
    private static void EnsureSqlitePragmas()
    {
        try
        {
            var context = new SessionRepository().Context;
            context.Ado.ExecuteCommand("PRAGMA journal_mode=WAL");
            context.Ado.ExecuteCommand("PRAGMA busy_timeout=5000");
        }
        catch (Exception ex)
        {
            Logger.Error("设置 SQLite PRAGMA（WAL/busy_timeout）失败", ex);
        }
    }

    /// <summary>
    /// 确保 LLM Wiki 索引表存在，并一次性清理旧版 RAG 数据。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表；
    /// 旧表（rag_file/rag_chunk）与旧工作区记录（Type='Rag'）不再使用，直接删除（幂等）。
    /// </summary>
    private static void EnsureLlmWikiTablesAndCleanupLegacy(List<string> messages)
    {
        var context = new LlmWikiFileRepository().Context;

        try
        {
            context.CodeFirst.InitTables<DbLlmWikiFile, DbLlmWikiChunk>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化 LLM Wiki 索引表失败", ex);
            messages.Add($"初始化 LLM Wiki 索引表失败: {ex.Message}");
        }

        foreach (var legacyTable in new[] { "rag_file", "rag_chunk" })
        {
            try
            {
                if (context.DbMaintenance.IsAnyTable(legacyTable, false))
                {
                    context.DbMaintenance.DropTable(legacyTable);
                    messages.Add($"已删除旧版 RAG 数据表 {legacyTable}");
                }
            }
            catch (Exception ex)
            {
                Logger.Error($"删除旧版 RAG 数据表 {legacyTable} 失败", ex);
                messages.Add($"删除旧版 RAG 数据表 {legacyTable} 失败: {ex.Message}");
            }
        }

        try
        {
            var rows = context.Ado.ExecuteCommand("DELETE FROM ai_workspace WHERE Type = 'Rag'");
            if (rows > 0) messages.Add($"已清理 {rows} 个旧版 RAG 工作区记录");
        }
        catch (Exception ex)
        {
            Logger.Error("清理旧版 RAG 工作区记录失败", ex);
            messages.Add($"清理旧版 RAG 工作区记录失败: {ex.Message}");
        }
    }

    /// <summary>
    /// 确保 worktree 会话表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureWorktreeSessionTable()
    {
        try
        {
            new WorktreeSessionRepository().Context.CodeFirst.InitTables<DbWorktreeSession>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化 worktree 会话表失败", ex);
        }
    }

    /// <summary>
    /// 确保用户与邀请码表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureAuthTables()
    {
        try
        {
            new AgentUserRepository().Context.CodeFirst.InitTables<DbAgentUser, DbInviteCode>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化用户与邀请码表失败", ex);
        }
    }

    /// <summary>
    /// 确保 Git 仓库凭据表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureGitCredentialTable()
    {
        try
        {
            new GitCredentialRepository().Context.CodeFirst.InitTables<DbGitCredential>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化 Git 仓库凭据表失败", ex);
        }
    }

    /// <summary>
    /// 确保用户桌宠表与名字唯一索引存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）；
    /// 名字查重键（trim + 小写）由唯一索引兜底并发同名，建表后单独创建。
    /// </summary>
    private static void EnsurePetTable()
    {
        var context = new PetRepository().Context;

        try
        {
            context.CodeFirst.InitTables<DbPet>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化用户桌宠表失败", ex);
            return;
        }

        try
        {
            context.Ado.ExecuteCommand("CREATE UNIQUE INDEX IF NOT EXISTS ux_ai_pet_namekey ON ai_pet(NameKey)");
        }
        catch (Exception ex)
        {
            Logger.Error("创建用户桌宠名字唯一索引失败", ex);
        }
    }

    /// <summary>
    /// 获取数据库路径：<c>~/.luban-agent/luban-ai-agent.db</c>。
    /// </summary>
    public static string GetDatabasePath()
    {
        return Path.GetFullPath(AgentHome.DatabasePath);
    }

    /// <summary>
    /// 把旧版数据库搬入用户级数据目录（仅在目标库不存在时执行，幂等）：
    /// ① 旧文件名 <c>ai_sessions.db</c> 更名为 <c>luban-ai-agent.db</c>；
    /// ② 历史版本落在程序目录的 <c>luban-ai-agent.db</c>（连同 <c>-wal</c>/<c>-shm</c>）迁移过去。
    /// </summary>
    private static void MigrateLegacyDatabase(List<string> messages)
    {
        var current = GetDatabasePath();
        if (File.Exists(current)) return;

        var baseDir = AppDomain.CurrentDomain.BaseDirectory;
        foreach (var (fileName, description) in new[]
                 {
                     ("ai_sessions.db", "数据库已从 {0} 更名为 {1}"),
                     ("luban-ai-agent.db", "数据库已迁移到用户级目录 {0}"),
                 })
        {
            var legacy = Path.GetFullPath(Path.Combine(baseDir, fileName));
            if (string.Equals(legacy, current, StringComparison.OrdinalIgnoreCase)) continue;
            if (!File.Exists(legacy)) continue;

            try
            {
                AgentHome.EnsureRoot();
                File.Move(legacy, current);
                MoveSqliteSidecar(legacy + "-wal", current + "-wal");
                MoveSqliteSidecar(legacy + "-shm", current + "-shm");
                messages.Add(fileName == "ai_sessions.db"
                    ? string.Format(description, fileName, Path.GetFileName(current))
                    : string.Format(description, current));
                return;
            }
            catch (Exception ex)
            {
                Logger.Error("数据库迁移异常", ex);
                messages.Add($"数据库迁移失败（{fileName}）：{ex.Message}");
            }
        }
    }

    /// <summary>
    /// 随主库一起搬迁 SQLite 的 <c>-wal</c>/<c>-shm</c> 边车文件（存在时）。
    /// </summary>
    private static void MoveSqliteSidecar(string source, string target)
    {
        if (!File.Exists(source)) return;
        try
        {
            File.Move(source, target, overwrite: true);
        }
        catch (Exception ex)
        {
            Logger.Warn($"SQLite 边车文件迁移失败：{source} → {target}：{ex.Message}");
        }
    }
}

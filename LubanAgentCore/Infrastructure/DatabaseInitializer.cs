/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：DatabaseInitializer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/27
*描述：数据库初始化器
*
*****************************************************************************/

using LubanAgentCore.Utils;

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

    /// <summary>桌宠表名。</summary>
    private const string PetTable = "ai_pet";

    /// <summary>桌宠名字查重键的部分唯一索引名。</summary>
    private const string PetNameKeyIndex = "ux_ai_pet_namekey";

    /// <summary>桌宠用户标识的部分唯一索引名。</summary>
    private const string PetUserIdIndex = "ux_ai_pet_userid";

    /// <summary>会话表「用户 + 创建时间」索引名（用量统计按用户与时间窗口过滤）。</summary>
    private const string SessionUserTimeIndex = "ix_ai_session_user_create_time";

    /// <summary>会话消息表「会话 + 创建时间」索引名（用量统计按会话与时间窗口取轮次）。</summary>
    private const string SessionMessageTimeIndex = "ix_ai_session_message_session_create_time";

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
        EnsureSessionMessageColumns();
        EnsureSessionColumns();
        EnsureSessionUsageIndexes();
        RecalculateSessionTotals();

        EnsureLlmWikiTablesAndCleanupLegacy(messages);
        EnsureLlmWikiMetaTable();
        EnsureWorktreeSessionTable();
        EnsureAuthTables();
        EnsureGitCredentialTable();
        EnsureAuxUsageTable();
        EnsureSubAgentUsageTable();
        EnsurePetTable(messages);
        EnsureSettingTables();
        EnsureAgentTables();
        EnsureScheduleTables();
        EnsureCapabilityTables();
        EnsureWorkspaceColumns();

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
                    messages.Add($"检测到现有数据库 {Path.GetFileName(dbPath)}（{ByteSize.Format(fi.Length)}），跳过初始化库、表、种子、视图。");
                    LuBanOrm.IsInitTableAndDataComplete = true;
                    return true;
                }
                else
                {
                    messages.Add($"检测到现有数据库 {Path.GetFileName(dbPath)}（{ByteSize.Format(fi.Length)}），小于阈值 {ByteSize.Format(SkipInitThresholdBytes)}，将执行初始化。");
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
    /// 确保会话消息表存在「消息状态」列。
    /// </summary>
    /// <remarks>
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，新列不会被自动补上，
    /// 中断轮次的落库与历史过滤都会因「no such column」静默失败，故此处显式补列（幂等）。
    /// </remarks>
    private static void EnsureSessionMessageColumns()
    {
        const string table = "ai_session_message";
        try
        {
            var context = new SessionRepository().Context;
            var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{table}')");
            // 表还不存在：交给 CodeFirst 按实体建表，无需补列
            if (existing.Count == 0)
            {
                return;
            }

            // 列名走 ORM 映射：实体开了下划线转换，裸 SQL 用属性名会报 no such column
            var names = ResolveColumnNames(context, typeof(DbSessionMessage), table);
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.Status), "TEXT NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.InputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.CachedInputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.ReasoningTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.OutputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.CachedOutputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.LastInputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.RequestCount), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.PeakInputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.TrimRequests), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.SubAgentUsage), "TEXT NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.InterruptJson), "TEXT NULL");
        }
        catch (Exception ex)
        {
            Logger.Error($"为 {table} 补充消息列失败", ex);
        }
    }

    /// <summary>
    /// 确保会话表存在「标题生成用量」列。
    /// </summary>
    /// <remarks>
    /// 与会话消息列同理：现有库超过阈值会跳过 CodeFirst，新增列必须显式补齐（幂等）。
    /// </remarks>
    private static void EnsureSessionColumns()
    {
        const string table = "ai_session";
        try
        {
            var context = new SessionRepository().Context;
            var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{table}')");
            if (existing.Count == 0)
            {
                return;
            }

            var names = ResolveColumnNames(context, typeof(DbSession), table);
            EnsureColumn(context, table, existing, names, nameof(DbSession.TitleTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.LastInputTokens), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.AgentId), "TEXT NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.ScheduleTaskId), "TEXT NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.TodoStateJson), "TEXT NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.TodoRevision), "INTEGER NULL");
            EnsureColumn(context, table, existing, names, nameof(DbSession.TodoUpdatedAt), "INTEGER NULL");
        }
        catch (Exception ex)
        {
            Logger.Error($"为 {table} 补充会话列失败", ex);
        }
    }

    /// <summary>
    /// 确保会话与消息表具备用量统计所需的复合索引（幂等）。
    /// </summary>
    /// <remarks>
    /// 用量面板按「用户 + 时间窗口」筛会话、按「会话 + 时间窗口」取轮次；
    /// 两表原先只有 <c>ai_session.SessionId</c> 唯一索引，其余条件全表扫描。
    /// 列名走 ORM 映射解析，避免下划线转换后裸 SQL 报 <c>no such column</c>。
    /// </remarks>
    private static void EnsureSessionUsageIndexes()
    {
        var context = new SessionRepository().Context;
        var sessionColumns = ResolveColumnNames(context, typeof(DbSession), "ai_session");
        var messageColumns = ResolveColumnNames(context, typeof(DbSessionMessage), "ai_session_message");

        if (sessionColumns is null || messageColumns is null)
        {
            Logger.Warn("无法解析 ai_session / ai_session_message 的列名，跳过用量索引维护");
            return;
        }

        EnsureIndex(context, "ai_session", SessionUserTimeIndex, sessionColumns,
            nameof(DbSession.UserId), nameof(DbSession.CreateTime));

        EnsureIndex(context, "ai_session_message", SessionMessageTimeIndex, messageColumns,
            nameof(DbSessionMessage.SessionId), nameof(DbSessionMessage.CreateTime));
    }

    /// <summary>
    /// 幂等创建普通复合索引；表或列不存在时跳过（建表交给 CodeFirst）。
    /// </summary>
    /// <param name="context">数据库上下文。</param>
    /// <param name="table">表名。</param>
    /// <param name="indexName">索引名。</param>
    /// <param name="names">属性名→列名映射。</param>
    /// <param name="properties">参与索引的属性名（顺序即索引列顺序）。</param>
    private static void EnsureIndex(
        ISqlSugarClient context,
        string table,
        string indexName,
        IReadOnlyDictionary<string, string> names,
        params string[] properties)
    {
        try
        {
            if (!context.DbMaintenance.IsAnyTable(table, false))
            {
                return;
            }

            var columns = new List<string>(properties.Length);
            foreach (var property in properties)
            {
                if (!names.TryGetValue(property, out var column))
                {
                    Logger.Warn($"无法解析 {table}.{property} 的列名，跳过索引 {indexName}");
                    return;
                }

                columns.Add($"\"{column}\"");
            }

            context.Ado.ExecuteCommand(
                $"CREATE INDEX IF NOT EXISTS \"{indexName}\" ON \"{table}\"({string.Join(", ", columns)})");
        }
        catch (Exception ex)
        {
            Logger.Error($"维护索引 {indexName}（表 {table}）失败", ex);
        }
    }

    /// <summary>
    /// 一次性重算会话累计 Token：只统计助手与摘要消息，不再叠加用户消息估算。
    /// </summary>
    /// <remarks>
    /// 旧口径把用户消息正文估算也加进会话累计，而助手请求的 input 已包含该正文，
    /// 导致「会话累计」比真实轮次合计多出用户消息估算（截图里多 17）。
    /// 用 SQLite 的 user_version 做一次性标记，避免每次启动都全表重算。
    /// </remarks>
    private static void RecalculateSessionTotals()
    {
        const int usageVersion = 20261210;
        try
        {
            var context = new SessionRepository().Context;
            var current = context.Ado.GetInt("PRAGMA user_version");
            if (current >= usageVersion)
            {
                return;
            }

            var sessionColumns = ResolveColumnNames(context, typeof(DbSession), "ai_session");
            var messageColumns = ResolveColumnNames(context, typeof(DbSessionMessage), "ai_session_message");
            if (sessionColumns is null || messageColumns is null
                || !sessionColumns.TryGetValue(nameof(DbSession.SessionId), out var sessionIdColumn)
                || !sessionColumns.TryGetValue(nameof(DbSession.TotalTokens), out var totalTokensColumn)
                || !messageColumns.TryGetValue(nameof(DbSessionMessage.SessionId), out var messageSessionIdColumn)
                || !messageColumns.TryGetValue(nameof(DbSessionMessage.Role), out var roleColumn)
                || !messageColumns.TryGetValue(nameof(DbSessionMessage.Tokens), out var tokensColumn)
                || !messageColumns.TryGetValue(nameof(EntityBase.IsDelete), out var isDeleteColumn))
            {
                Logger.Warn("无法解析会话累计重算所需列名，跳过迁移");
                return;
            }

            var sql =
                $"UPDATE \"ai_session\" SET \"{totalTokensColumn}\" = COALESCE((" +
                $"SELECT SUM(m.\"{tokensColumn}\") FROM \"ai_session_message\" m " +
                $"WHERE m.\"{messageSessionIdColumn}\" = \"ai_session\".\"{sessionIdColumn}\" " +
                $"AND m.\"{roleColumn}\" IN ('assistant','summary') " +
                $"AND m.\"{isDeleteColumn}\" = 0), 0)";

            var rows = context.Ado.ExecuteCommand(sql);
            context.Ado.ExecuteCommand($"PRAGMA user_version = {usageVersion}");
            Logger.Info($"已重算 {rows} 个会话的累计 Token（只统计助手/摘要消息）");
        }
        catch (Exception ex)
        {
            Logger.Error("重算会话累计 Token 失败", ex);
        }
    }

    /// <summary>
    /// 幂等补一列：已存在时跳过；列名优先按 ORM 映射解析。
    /// </summary>
    /// <param name="context">数据库上下文。</param>
    /// <param name="table">表名。</param>
    /// <param name="existing">现有列名。</param>
    /// <param name="names">属性名→列名映射；解析失败时回退属性名。</param>
    /// <param name="property">实体属性名。</param>
    /// <param name="sqlType">列类型（如 <c>INTEGER NULL</c>）。</param>
    private static void EnsureColumn(
        ISqlSugarClient context,
        string table,
        IReadOnlyList<string> existing,
        IReadOnlyDictionary<string, string>? names,
        string property,
        string sqlType)
    {
        var column = names?.GetValueOrDefault(property) ?? property;
        if (existing.Any(name => string.Equals(name, column, StringComparison.OrdinalIgnoreCase)))
        {
            return;
        }

        context.Ado.ExecuteCommand($"ALTER TABLE \"{table}\" ADD COLUMN \"{column}\" {sqlType}");
        Logger.Info($"已为 {table} 补充列 {column}");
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
    /// 确保知识库元数据表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureLlmWikiMetaTable()
    {
        try
        {
            new LlmWikiMetaRepository().Context.CodeFirst.InitTables<DbLlmWikiMeta>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化 LLM Wiki 元数据表失败", ex);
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
    /// 确保项目级辅助调用用量表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureAuxUsageTable()
    {
        try
        {
            new AuxUsageRepository().Context.CodeFirst.InitTables<DbAuxUsage>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化项目辅助调用用量表失败", ex);
        }
    }

    /// <summary>
    /// 确保子智能体用量台账表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureSubAgentUsageTable()
    {
        try
        {
            new SubAgentUsageRepository().Context.CodeFirst.InitTables<DbSubAgentUsage>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化子智能体用量台账表失败", ex);
        }
    }

    /// <summary>
    /// 确保全局设置与用户设置表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureSettingTables()
    {
        try
        {
            new GlobalSettingRepository().Context.CodeFirst.InitTables<DbGlobalSetting, DbUserSetting>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化全局/用户设置表失败", ex);
        }
    }

    /// <summary>
    /// 确保能力资产（规则/技能/MCP）表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureCapabilityTables()
    {
        try
        {
            new ManagedAgentRepository().Context.CodeFirst.InitTables<DbCapabilityRule, DbCapabilitySkill, DbCapabilitySkillFile, DbCapabilityMcp, DbCapabilityConnector>();
        }
        catch (Exception ex)
        {
            Logger.Error("创建能力资产表失败", ex);
            return;
        }

        EnsureCapabilityColumns();
    }

    /// <summary>
    /// 为既有能力资产表补充新增列：来源 / 资产标识 / 内容哈希 / seed 版本。
    /// </summary>
    /// <remarks>
    /// CodeFirst 在超阈值库上不会补列，这里按实体映射后的真实列名幂等补齐，
    /// 避免「新库正常、老库缺列静默报错」。
    /// </remarks>
    private static void EnsureCapabilityColumns()
    {
        var context = new ManagedAgentRepository().Context;
        foreach (var (table, type) in new (string, Type)[]
                 {
                     ("ai_capability_rule", typeof(DbCapabilityRule)),
                     ("ai_capability_skill", typeof(DbCapabilitySkill)),
                     ("ai_capability_mcp", typeof(DbCapabilityMcp))
                 })
        {
            try
            {
                var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{table}')");
                if (existing.Count == 0)
                {
                    continue;
                }

                var names = ResolveColumnNames(context, type, table);
                if (names is null) continue;

                EnsureColumn(context, table, existing, names, nameof(CapabilityEntityBase.Source), "TEXT NOT NULL DEFAULT 'user'");
                EnsureColumn(context, table, existing, names, nameof(CapabilityEntityBase.AssetKey), "TEXT NULL");
                EnsureColumn(context, table, existing, names, nameof(CapabilityEntityBase.ContentHash), "TEXT NULL");
                EnsureColumn(context, table, existing, names, nameof(CapabilityEntityBase.SeedVersion), "TEXT NULL");
            }
            catch (Exception ex)
            {
                Logger.Error($"为 {table} 补充能力资产列失败", ex);
            }
        }

        // 技能的上游来源列（技能市场引入用），只在技能表上补
        try
        {
            const string skillTable = "ai_capability_skill";
            var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{skillTable}')");
            if (existing.Count > 0)
            {
                var names = ResolveColumnNames(context, typeof(DbCapabilitySkill), skillTable);
                if (names is not null)
                {
                    EnsureColumn(context, skillTable, existing, names, nameof(DbCapabilitySkill.Origin), "TEXT NULL");
                    EnsureColumn(context, skillTable, existing, names, nameof(DbCapabilitySkill.OriginRepo), "TEXT NULL");
                    EnsureColumn(context, skillTable, existing, names, nameof(DbCapabilitySkill.OriginPath), "TEXT NULL");
                    EnsureColumn(context, skillTable, existing, names, nameof(DbCapabilitySkill.OriginRef), "TEXT NULL");
                    EnsureColumn(context, skillTable, existing, names, nameof(DbCapabilitySkill.OriginInstalledAt), "TEXT NULL");
                }
            }
        }
        catch (Exception ex)
        {
            Logger.Error("为 ai_capability_skill 补充来源列失败", ex);
        }
    }

    /// <summary>
    /// 确保工作区表存在「可见性」列（普通工作区共享用）。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，新列不会被自动补上，故此处显式补列（幂等）。
    /// </summary>
    private static void EnsureWorkspaceColumns()
    {
        const string table = "ai_workspace";
        try
        {
            var context = new WorkspaceRepository().Context;
            var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{table}')");
            // 表还不存在：交给 CodeFirst 按实体建表，无需补列
            if (existing.Count == 0)
            {
                return;
            }

            var names = ResolveColumnNames(context, typeof(DbWorkspace), table);
            EnsureColumn(context, table, existing, names, nameof(DbWorkspace.Visibility), "TEXT NOT NULL DEFAULT 'private'");
        }
        catch (Exception ex)
        {
            Logger.Error($"为 {table} 补充可见性列失败", ex);
        }
    }

    /// <summary>
    /// 确保定时任务与执行记录表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureScheduleTables()
    {
        try
        {
            new ScheduleTaskRepository().Context.CodeFirst.InitTables<DbScheduleTask, DbScheduleRun>();
        }
        catch (Exception ex)
        {
            Logger.Error("创建定时任务表失败", ex);
        }
    }

    /// <summary>
    /// 确保 Agent 与草稿对话表存在。
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </summary>
    private static void EnsureAgentTables()
    {
        try
        {
            new ManagedAgentRepository().Context.CodeFirst.InitTables<DbAgent, DbAgentDraft>();
        }
        catch (Exception ex)
        {
            Logger.Error("创建 Agent 表失败", ex);
        }

        EnsureAgentColumns();
    }

    /// <summary>
    /// 为既有 ai_agent 表补充新增列（CodeFirst 在超过阈值的库上会跳过）。
    /// </summary>
    private static void EnsureAgentColumns()
    {
        const string table = "ai_agent";
        try
        {
            var context = new ManagedAgentRepository().Context;
            var existing = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{table}')");
            if (existing.Count == 0)
            {
                return;
            }

            var names = ResolveColumnNames(context, typeof(DbAgent), table);
            EnsureColumn(context, table, existing, names, nameof(DbAgent.RuleKeys), "TEXT NULL");

            var msgTable = "ai_session_message";
            var msgColumns = context.Ado.SqlQuery<string>($"SELECT name FROM pragma_table_info('{msgTable}')");
            if (msgColumns.Count > 0)
            {
                var msgNames = ResolveColumnNames(context, typeof(DbSessionMessage), msgTable);
                EnsureColumn(context, msgTable, msgColumns, msgNames, nameof(DbSessionMessage.Provider), "TEXT NULL");
                EnsureColumn(context, msgTable, msgColumns, msgNames, nameof(DbSessionMessage.ModelName), "TEXT NULL");
            }
        }
        catch (Exception ex)
        {
            Logger.Error($"为 {table} 补充 Agent 列失败", ex);
        }
    }

    /// <summary>
    /// 确保用户桌宠表与相关索引存在。
    /// </summary>
    /// <remarks>
    /// <para>
    /// 现有数据库超过阈值时会跳过 CodeFirst 建表，故此处显式建表（幂等）。
    /// </para>
    /// <para>
    /// 名字查重键与用户标识的唯一约束都由<b>部分唯一索引</b>（<c>WHERE IsDelete = 0</c>）承担：
    /// 整表唯一索引会让软删的历史行继续占用名字与用户标识，删账号后同一名字就再也注册不了。
    /// </para>
    /// <para>
    /// 索引 DDL 里的列名必须走 ORM 的映射结果——实体开了下划线转换（<c>NameKey</c> → <c>name_key</c>），
    /// 直接写属性名建索引会报 <c>no such column</c>；旧版实现正是这样静默失败的，
    /// 导致升级库上名字唯一约束实际缺失。
    /// </para>
    /// </remarks>
    /// <param name="messages">初始化过程消息（用于回报索引维护与孤立数据清理结果）。</param>
    private static void EnsurePetTable(List<string> messages)
    {
        var context = new PetRepository().Context;

        try
        {
            // 旧库升级：新列必须在 InitTables 之前补上（带默认值），
            // 否则 CodeFirst 往非空表加 NOT NULL 列可能失败，整套初始化会提前返回。
            if (PetTableExists(context))
            {
                EnsurePetColumn(context, "species");
                EnsurePetColumn(context, "breed");
            }

            context.CodeFirst.InitTables<DbPet>();
        }
        catch (Exception ex)
        {
            Logger.Error("初始化用户桌宠表失败", ex);
            return;
        }

        var petColumns = ResolveColumnNames(context, typeof(DbPet), "ai_pet");
        if (petColumns is null
            || !petColumns.TryGetValue(nameof(DbPet.NameKey), out var nameKeyColumn)
            || !petColumns.TryGetValue(nameof(DbPet.UserId), out var userIdColumn)
            || !petColumns.TryGetValue(nameof(EntityBase.IsDelete), out var isDeleteColumn))
        {
            Logger.Warn("无法解析 ai_pet 的关键列名，跳过桌宠索引维护");
            return;
        }

        EnsurePetPartialUniqueIndex(context, PetNameKeyIndex, nameKeyColumn, isDeleteColumn);
        EnsurePetPartialUniqueIndex(context, PetUserIdIndex, userIdColumn, isDeleteColumn);

        // 旧版 UniqueGroupNameList 生成的是整表唯一索引（软删行仍占 UserId），已改由部分唯一索引接管；
        // 特性已移除，CodeFirst 不会再建，这里清掉历史库里的残留。
        DropIndexIfExists(context, PetTable, "pet_user_id_unique");
        DropIndexIfExists(context, PetTable, "Index_ai_pet_user_id_Unique");

        SweepOrphanPets(context, messages);
    }

    /// <summary>
    /// 确保指定索引是「<c>WHERE 删除标记 = 0</c>」的部分唯一索引；同名旧索引不是部分索引时先删后建。
    /// </summary>
    /// <param name="context">数据库上下文。</param>
    /// <param name="indexName">索引名。</param>
    /// <param name="column">建索引的列名（已按 ORM 映射解析）。</param>
    /// <param name="isDeleteColumn">软删除列名（已按 ORM 映射解析）。</param>
    private static void EnsurePetPartialUniqueIndex(
        ISqlSugarClient context,
        string indexName,
        string column,
        string isDeleteColumn)
    {
        try
        {
            var existingSql = context.Ado.GetString(
                $"SELECT sql FROM sqlite_master WHERE type = 'index' AND name = '{indexName}'");

            if (!string.IsNullOrWhiteSpace(existingSql))
            {
                if (existingSql.Contains("WHERE", StringComparison.OrdinalIgnoreCase)
                    && existingSql.Contains(isDeleteColumn, StringComparison.OrdinalIgnoreCase))
                {
                    return;
                }

                // 同名旧索引是整表唯一：软删行会继续占用，删掉后按部分索引重建
                context.Ado.ExecuteCommand($"DROP INDEX IF EXISTS \"{indexName}\"");
            }

            context.Ado.ExecuteCommand(
                $"CREATE UNIQUE INDEX IF NOT EXISTS \"{indexName}\" ON \"{PetTable}\"(\"{column}\") " +
                $"WHERE \"{isDeleteColumn}\" = 0");
        }
        catch (Exception ex)
        {
            Logger.Error($"维护用户桌宠索引 {indexName} 失败", ex);
        }
    }

    /// <summary>删除历史遗留索引（不存在时忽略）。</summary>
    /// <param name="context">数据库上下文。</param>
    /// <param name="table">所属表名（仅用于日志）。</param>
    /// <param name="indexName">索引名。</param>
    private static void DropIndexIfExists(ISqlSugarClient context, string table, string indexName)
    {
        try
        {
            context.Ado.ExecuteCommand($"DROP INDEX IF EXISTS \"{indexName}\"");
        }
        catch (Exception ex)
        {
            Logger.Error($"删除用户桌宠历史索引 {indexName}（表 {table}）失败", ex);
        }
    }

    /// <summary>
    /// 清理已删账号遗留的桌宠档案（启动期一次性兜底）。
    /// </summary>
    /// <remarks>
    /// 正常路径下账号删除会连带硬删桌宠行，但历史版本（清理逻辑在 Web 侧且失败被吞）可能留下孤儿行，
    /// 它们会占住名字唯一索引。只在 <c>ai_user</c> 存在且列名可解析时执行，失败不影响启动。
    /// </remarks>
    /// <param name="context">数据库上下文。</param>
    /// <param name="messages">初始化过程消息。</param>
    private static void SweepOrphanPets(ISqlSugarClient context, List<string> messages)
    {
        try
        {
            if (!context.DbMaintenance.IsAnyTable("ai_user", false))
            {
                return;
            }

            var petColumns = ResolveColumnNames(context, typeof(DbPet), "ai_pet");
            var userColumns = ResolveColumnNames(context, typeof(DbAgentUser), "ai_user");
            if (petColumns is null || userColumns is null
                || !petColumns.TryGetValue(nameof(DbPet.UserId), out var petUserIdColumn)
                || !userColumns.TryGetValue(nameof(DbAgentUser.UserId), out var userUserIdColumn)
                || !userColumns.TryGetValue(nameof(EntityBase.IsDelete), out var userIsDeleteColumn))
            {
                Logger.Warn("无法解析 ai_pet / ai_user 的关键列名，跳过孤立桌宠档案清理");
                return;
            }

            var deleted = context.Ado.ExecuteCommand(
                $"DELETE FROM \"{PetTable}\" " +
                $"WHERE \"{petUserIdColumn}\" NOT IN (" +
                $"SELECT \"{userUserIdColumn}\" FROM \"ai_user\" WHERE \"{userIsDeleteColumn}\" = 0)");

            if (deleted > 0)
            {
                Logger.Info($"已清理 {deleted} 条已删账号遗留的桌宠档案");
                messages.Add($"已清理 {deleted} 条已删账号遗留的桌宠档案");
            }
        }
        catch (Exception ex)
        {
            Logger.Error("清理孤立桌宠档案失败", ex);
        }
    }

    /// <summary>
    /// 判断桌宠表是否已存在。
    /// </summary>
    /// <remarks>旧库升级时先补新列，再交给 CodeFirst 做其余 schema 同步。</remarks>
    /// <param name="context">数据库上下文。</param>
    /// <returns>表存在返回 <c>true</c>。</returns>
    private static bool PetTableExists(ISqlSugarClient context)
    {
        try
        {
            var names = context.Ado.SqlQuery<string>(
                $"SELECT name FROM sqlite_master WHERE type = 'table' AND name = '{PetTable}'");
            return names.Count > 0;
        }
        catch (Exception ex)
        {
            Logger.Error("检查桌宠表是否存在失败", ex);
            return false;
        }
    }

    /// <summary>
    /// 确保桌宠表存在指定列。
    /// </summary>
    /// <remarks>
    /// 旧行用空串作为默认值，首次保存种类/品种时再由业务层补齐；
    /// 列名与实体属性同名（species / breed），不走下划线转换。
    /// </remarks>
    /// <param name="context">数据库上下文。</param>
    /// <param name="column">列名。</param>
    private static void EnsurePetColumn(ISqlSugarClient context, string column)
    {
        try
        {
            var names = context.Ado.SqlQuery<string>(
                $"SELECT name FROM pragma_table_info('{PetTable}')");
            if (names.Any(name => string.Equals(name, column, StringComparison.OrdinalIgnoreCase)))
            {
                return;
            }

            context.Ado.ExecuteCommand(
                $"ALTER TABLE \"{PetTable}\" ADD COLUMN \"{column}\" TEXT NOT NULL DEFAULT ''");
            Logger.Info($"已为 {PetTable} 补充列 {column}");
        }
        catch (Exception ex)
        {
            Logger.Error($"为 {PetTable} 补充列 {column} 失败", ex);
        }
    }

    /// <summary>
    /// 按 ORM 映射解析「属性名 → 数据库列名」。
    /// </summary>
    /// <remarks>
    /// 裸 SQL 不能用属性名：<c>EnableUnderLine</c> 开启时 ORM 会把 <c>NameKey</c> 映射成 <c>name_key</c>。
    /// </remarks>
    /// <param name="context">数据库上下文。</param>
    /// <param name="entityType">实体类型。</param>
    /// <param name="label">日志用的表/实体说明。</param>
    /// <returns>映射表；解析失败返回 <c>null</c>。</returns>
    private static Dictionary<string, string>? ResolveColumnNames(
        ISqlSugarClient context,
        Type entityType,
        string label)
    {
        try
        {
            var entityInfo = context.EntityMaintenance.GetEntityInfo(entityType);
            if (entityInfo?.Columns is { Count: > 0 } columns)
            {
                return columns
                    .Where(c => !string.IsNullOrEmpty(c.DbColumnName))
                    .ToDictionary(
                        c => c.PropertyName,
                        c => c.DbColumnName!,
                        StringComparer.OrdinalIgnoreCase);
            }

            Logger.Warn($"解析 {label} 的列名映射失败：未取到列信息");
        }
        catch (Exception ex)
        {
            Logger.Error($"解析 {label} 的列名映射失败", ex);
        }

        return null;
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

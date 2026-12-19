using SqlSugar;

namespace LubanAgent.Tests;

/// <summary>
/// 会话用量查询在真实 SQLite 上的翻译与执行验证。
/// </summary>
/// <remarks>
/// 直接构造独立 <see cref="SqlSugarClient"/>（不经过 LuBanOrm 的全局连接装配），
/// 复刻生产查询里的同类 LINQ 形状：列投影、可空聚合、分组聚合、索引 DDL。
/// 覆盖风险点是「SqlSugar 能否把表达式翻译成 SQLite 可执行 SQL」，
/// 而非生产仓储的依赖装配。
/// </remarks>
[TestClass]
public class SessionUsageQueryUnitTest
{
    private string _dbPath = string.Empty;
    private SqlSugarClient _db = null!;

    [TestInitialize]
    public void Setup()
    {
        _dbPath = Path.Combine(Path.GetTempPath(), $"luban-usage-{Guid.NewGuid():N}.db");
        _db = new SqlSugarClient(new ConnectionConfig
        {
            ConnectionString = $"Data Source={_dbPath}",
            DbType = DbType.Sqlite,
            IsAutoCloseConnection = true,
            InitKeyType = InitKeyType.Attribute,
            ConfigureExternalServices = new ConfigureExternalServices
            {
                // 生产库开启下划线转换（NameKey → name_key），此处保持一致
                EntityService = (property, column) =>
                {
                    column.DbColumnName = UtilMethods.ToUnderLine(column.DbColumnName);
                }
            }
        });
        _db.CodeFirst.InitTables<DbSession, DbSessionMessage>();
    }

    [TestCleanup]
    public void Cleanup()
    {
        _db.Dispose();
        try
        {
            if (File.Exists(_dbPath)) File.Delete(_dbPath);
        }
        catch (IOException)
        {
            // 临时文件清理失败不影响测试结果
        }
    }

    [TestMethod]
    public async Task 投影查询_会话用量列能翻译并执行()
    {
        await _db.Insertable(new DbSession
        {
            Id = 1,
            SessionId = "s1",
            UserId = "u1",
            Title = "标题",
            TitleTokens = 12,
            TotalTokens = 300,
            MessageCount = 2,
            ModelName = "m1",
            Provider = "p1",
            LastInputTokens = 99,
            WorkspaceId = "w1",
            CreateUserId = 1,
            CreateUserName = "tester",
            CreateTime = DateTime.Today,
            UpdateTime = DateTime.Today
        }).ExecuteCommandAsync();

        var rows = await _db.Queryable<DbSession>()
            .Where(s => !s.IsDelete)
            .Select(s => new
            {
                s.SessionId,
                s.Title,
                s.TitleTokens,
                s.CreateTime,
                s.UpdateTime,
                s.WorkspaceId,
                s.LastInputTokens,
                s.ModelName,
                s.Provider
            })
            .ToListAsync();

        Assert.AreEqual(1, rows.Count);
        Assert.AreEqual("s1", rows[0].SessionId);
        Assert.AreEqual(12, rows[0].TitleTokens);
        Assert.AreEqual("p1", rows[0].Provider);
    }

    [TestMethod]
    public async Task 全局聚合_空集时SUM与MIN返回NULL不抛异常()
    {
        // 没有任何会话：SUM/MIN 在 SQLite 上为 NULL，必须能被可空类型承接
        var rows = await _db.Queryable<DbSession>()
            .Where(s => s.UserId == "nobody" && !s.IsDelete)
            .Select(s => new
            {
                Sessions = SqlFunc.AggregateCount(s.SessionId),
                Messages = (int?)SqlFunc.AggregateSum(s.MessageCount),
                Tokens = (long?)SqlFunc.AggregateSum((long)s.TotalTokens),
                Earliest = (DateTime?)SqlFunc.AggregateMin(s.CreateTime)
            })
            .ToListAsync();

        Assert.AreEqual(1, rows.Count, "无 GROUP BY 的聚合必须回一行");
        Assert.AreEqual(0, rows[0].Sessions);
        Assert.IsNull(rows[0].Messages);
        Assert.IsNull(rows[0].Tokens);

        // SQLite 空集上 MIN(日期) 未必回 NULL：记下真实值，供生产侧兜底口径核对
        var earliest = rows[0].Earliest;
        Assert.IsTrue(
            earliest is null || earliest == default(DateTime),
            $"空集 MIN(CreateTime) 期望 null 或 default，实际={earliest}");

        // 生产兜底：把 default(DateTime) 一并归一成 null，避免被当成极早时间算出天量跨度
        DateTime? normalized = earliest is { } value && value != default(DateTime) ? value : null;
        Assert.IsNull(normalized, "兜底后必须是 null");
    }

    [TestMethod]
    public async Task 全局聚合_有数据时合计与最早时间正确()
    {
        var baseTime = new DateTime(2026, 1, 1, 8, 0, 0);
        await _db.Insertable(new List<DbSession>
        {
            new() { Id = 1, SessionId = "s1", UserId = "u1", MessageCount = 3, TotalTokens = 100, CreateUserId = 1, CreateUserName = "tester", CreateTime = baseTime },
            new() { Id = 2, SessionId = "s2", UserId = "u1", MessageCount = 5, TotalTokens = 200, CreateUserId = 1, CreateUserName = "tester", CreateTime = baseTime.AddDays(2) }
        }).ExecuteCommandAsync();

        var rows = await _db.Queryable<DbSession>()
            .Where(s => s.UserId == "u1" && !s.IsDelete)
            .Select(s => new
            {
                Sessions = SqlFunc.AggregateCount(s.SessionId),
                Messages = (int?)SqlFunc.AggregateSum(s.MessageCount),
                Tokens = (long?)SqlFunc.AggregateSum((long)s.TotalTokens),
                Earliest = SqlFunc.AggregateMin(s.CreateTime)
            })
            .ToListAsync();

        Assert.AreEqual(2, rows[0].Sessions);
        Assert.AreEqual(8, rows[0].Messages);
        Assert.AreEqual(300L, rows[0].Tokens);
        Assert.AreEqual(baseTime, rows[0].Earliest);
    }
}
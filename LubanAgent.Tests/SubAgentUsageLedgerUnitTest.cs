/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SubAgentUsageLedgerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建时间：2027/1/2
*描述：子智能体用量台账：真实 SQLite 上的建表/查询翻译与单调保护判定
*
*****************************************************************************/

using SqlSugar;

namespace LubanAgent.Tests;

/// <summary>
/// 子智能体用量台账：在真实 SQLite 上验证建表、查询翻译与单调保护判定。
/// </summary>
/// <remarks>
/// 直接构造独立 <see cref="SqlSugarClient"/>（不经过 LuBanOrm 的全局连接装配），
/// 复刻生产仓储里的同类 LINQ 形状：按（会话 + 调用标识）取行、整体替换更新、
/// 按会话与回合开始 Ticks 精确过滤。覆盖风险点是「SqlSugar 能否把表达式翻译成
/// SQLite 可执行 SQL」，而非生产仓储的依赖装配。
/// </remarks>
[TestClass]
public class SubAgentUsageLedgerUnitTest
{
    private string _dbPath = string.Empty;
    private SqlSugarClient _db = null!;

    [TestInitialize]
    public void Setup()
    {
        _dbPath = Path.Combine(Path.GetTempPath(), $"luban-subagent-usage-{Guid.NewGuid():N}.db");
        _db = new SqlSugarClient(new ConnectionConfig
        {
            ConnectionString = $"Data Source={_dbPath}",
            DbType = DbType.Sqlite,
            IsAutoCloseConnection = true,
            InitKeyType = InitKeyType.Attribute,
            ConfigureExternalServices = new ConfigureExternalServices
            {
                // 生产库开启下划线转换（TurnStartedAtTicks → turn_started_at_ticks），此处保持一致
                EntityService = (property, column) =>
                {
                    column.DbColumnName = UtilMethods.ToUnderLine(column.DbColumnName);
                }
            }
        });
        _db.CodeFirst.InitTables<DbSubAgentUsage>();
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

    private static DbSubAgentUsage Row(long id, string sessionId, string callId, long turnTicks, int requests, int total)
        => new()
        {
            // 测试环境没有雪花 Id 装配：显式赋 Id（与 SessionUsageQueryUnitTest 同约定）
            Id = id,
            SessionId = sessionId,
            CallId = callId,
            Name = "独立审查",
            TurnStartedAtTicks = turnTicks,
            InputTokens = total - 500,
            CachedInputTokens = 0,
            ReasoningTokens = 0,
            OutputTokens = 500,
            TotalTokens = total,
            RequestCount = requests,
            CreateUserId = 1,
            CreateUserName = "tester",
            CreateTime = DateTime.Now
        };

    [TestMethod]
    public async Task 台账查询_按会话与回合Ticks过滤能翻译并执行()
    {
        var turnA = DateTime.Now;
        var turnB = turnA.AddMinutes(5);
        await _db.Insertable(Row(1, "s1", "call-a", turnA.Ticks, 1, 12_000)).ExecuteCommandAsync();
        await _db.Insertable(Row(2, "s1", "call-b", turnB.Ticks, 1, 6_000)).ExecuteCommandAsync();
        await _db.Insertable(Row(3, "s2", "call-a", turnA.Ticks, 3, 100_000)).ExecuteCommandAsync();

        // 生产仓储 GetByTurnAsync 的同形状查询：会话 + 回合 Ticks 精确过滤
        var turnARows = await _db.Queryable<DbSubAgentUsage>()
            .Where(u => u.SessionId == "s1" && u.TurnStartedAtTicks == turnA.Ticks && !u.IsDelete)
            .OrderBy(u => u.Id)
            .ToListAsync();

        Assert.AreEqual(1, turnARows.Count, "同会话按回合 Ticks 精确过滤，跨回合/跨会话不串");
        Assert.AreEqual("call-a", turnARows[0].CallId);
        Assert.AreEqual(12_000, turnARows[0].TotalTokens);
    }

    [TestMethod]
    public async Task 台账更新_整体替换形状能翻译并执行()
    {
        var turn = DateTime.Now;
        await _db.Insertable(Row(1, "s1", "call-a", turn.Ticks, 1, 12_000)).ExecuteCommandAsync();

        // 生产仓储 UpsertAsync 的同形状更新：先取行，再整体替换为最新累计值
        var existing = await _db.Queryable<DbSubAgentUsage>()
            .Where(u => u.SessionId == "s1" && u.CallId == "call-a" && !u.IsDelete)
            .FirstAsync();
        Assert.IsNotNull(existing);

        existing.InputTokens = 20_000;
        existing.TotalTokens = 24_000;
        existing.RequestCount = 2;
        existing.UpdateTime = DateTime.Now;
        await _db.Updateable(existing).ExecuteCommandAsync();

        var rows = await _db.Queryable<DbSubAgentUsage>()
            .Where(u => u.SessionId == "s1" && u.TurnStartedAtTicks == turn.Ticks && !u.IsDelete)
            .ToListAsync();
        Assert.AreEqual(1, rows.Count, "同一调用标识只保留一行");
        Assert.AreEqual(24_000, rows[0].TotalTokens);
        Assert.AreEqual(2, rows[0].RequestCount);
    }

    [TestMethod]
    public async Task 台账清理_按会话集合删除能翻译并执行()
    {
        // 生产仓储 PurgeBySessionIdsAsync 的同形状删除：会话级联清理不得留孤儿行
        var turn = DateTime.Now;
        await _db.Insertable(Row(1, "s1", "call-a", turn.Ticks, 1, 12_000)).ExecuteCommandAsync();
        await _db.Insertable(Row(2, "s1", "call-b", turn.Ticks, 1, 6_000)).ExecuteCommandAsync();
        await _db.Insertable(Row(3, "s2", "call-a", turn.Ticks, 1, 3_000)).ExecuteCommandAsync();

        var sessionIds = new List<string> { "s1" };
        var deleted = await _db.Deleteable<DbSubAgentUsage>()
            .Where(u => sessionIds.Contains(u.SessionId))
            .ExecuteCommandAsync();

        Assert.AreEqual(2, deleted);
        var remaining = await _db.Queryable<DbSubAgentUsage>().ToListAsync();
        Assert.AreEqual(1, remaining.Count);
        Assert.AreEqual("s2", remaining[0].SessionId);
    }

    [TestMethod]
    public void 单调保护_旧快照不回退新快照()
    {
        // 请求次数更多：允许覆盖
        Assert.IsTrue(SubAgentUsageRepository.ShouldAdvance(2, 1, 24_000, 12_000));
        // 次数相同且合计不回退：允许覆盖（重复上报幂等）
        Assert.IsTrue(SubAgentUsageRepository.ShouldAdvance(2, 2, 24_000, 24_000));
        // 次数相同但合计回退：拒绝
        Assert.IsFalse(SubAgentUsageRepository.ShouldAdvance(2, 2, 12_000, 24_000));
        // 迟到的旧快照（次数更少）：拒绝
        Assert.IsFalse(SubAgentUsageRepository.ShouldAdvance(1, 2, 12_000, 24_000));
    }
}

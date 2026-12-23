using SqlSugar;

namespace LubanAgent.Tests;

/// <summary>
/// 「发送即落库」的用户提问行在真实 SQLite 上的查询与收编验证。
/// </remarks>
/// <remarks>
/// 直接构造独立 <see cref="SqlSugarClient"/>（不经过 LuBanOrm 的全局连接装配），
/// 复刻生产仓储里同类 LINQ 形状：带状态条件的取最新一条、条件更新、按会话批量转正。
/// 覆盖风险点是「SqlSugar 能否把表达式翻译成 SQLite 可执行 SQL」，
/// 以及「收编时正文不被改写」这条业务约束。
/// </remarks>
[TestClass]
public class PendingUserMessageUnitTest
{
    private const string PendingStatus = "pending";

    private string _dbPath = string.Empty;
    private SqlSugarClient _db = null!;

    [TestInitialize]
    public void Setup()
    {
        _dbPath = Path.Combine(Path.GetTempPath(), $"luban-pending-{Guid.NewGuid():N}.db");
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
        _db.CodeFirst.InitTables<DbSessionMessage>();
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
    public async Task 待收尾提问_取最新一条并就地收编_正文不被改写()
    {
        await _db.Insertable(new DbSessionMessage
        {
            SessionId = "s1",
            Role = "user",
            Content = "给图文管理加自动推送字段",
            Tokens = 12,
            Status = PendingStatus,
            CreateUserId = 1,
            CreateUserName = "tester",
            CreateTime = DateTime.Now,
            IsDelete = false
        }).ExecuteCommandAsync();

        // 一、发送时写入后：能按会话取到这条待收尾提问
        var pending = await _db.Queryable<DbSessionMessage>()
            .Where(m => m.SessionId == "s1" && m.Role == "user" && m.Status == PendingStatus)
            .OrderBy(m => m.Id, OrderByType.Desc)
            .FirstAsync();
        Assert.IsNotNull(pending);
        Assert.AreEqual("给图文管理加自动推送字段", pending.Content);

        // 二、收尾收编：清状态 + 补 token / 附件，正文保持用户看到的那句
        await _db.Updateable<DbSessionMessage>()
            .SetColumns(m => m.Status == string.Empty)
            .Where(m => m.Id == pending.Id)
            .SetColumns(m => m.Tokens == 681)
            .SetColumns(m => m.Attachments == "[{\"FileName\":\"a.png\"}]")
            .ExecuteCommandAsync();

        var finalized = await _db.Queryable<DbSessionMessage>().Where(m => m.Id == pending.Id).FirstAsync();
        Assert.IsNotNull(finalized);
        Assert.AreEqual(string.Empty, finalized.Status);
        Assert.AreEqual("给图文管理加自动推送字段", finalized.Content);
        Assert.AreEqual(681, finalized.Tokens);
        Assert.IsTrue(finalized.Attachments?.Contains("a.png", StringComparison.Ordinal));

        // 三、转正后不再被当作待收尾：收尾写入不会再去认领它
        var stillPending = await _db.Queryable<DbSessionMessage>()
            .Where(m => m.SessionId == "s1" && m.Role == "user" && m.Status == PendingStatus)
            .OrderBy(m => m.Id, OrderByType.Desc)
            .FirstAsync();
        Assert.IsNull(stillPending);
    }

    [TestMethod]
    public async Task 遗留的待收尾提问_新提问进来前按会话批量转正()
    {
        await _db.Insertable(new[]
        {
            new DbSessionMessage
            {
                Id = 2001,
                SessionId = "s2",
                Role = "user",
                Content = "上一轮没等到收尾",
                Tokens = 30,
                Status = PendingStatus,
                CreateUserId = 1,
                CreateUserName = "tester",
                CreateTime = DateTime.Now.AddMinutes(-10),
                IsDelete = false
            },
            new DbSessionMessage
            {
                Id = 2002,
                SessionId = "s2",
                Role = "assistant",
                Content = "上一轮的回复",
                Status = null,
                CreateUserId = 1,
                CreateUserName = "tester",
                CreateTime = DateTime.Now.AddMinutes(-9),
                IsDelete = false
            }
        }).ExecuteCommandAsync();

        await _db.Updateable<DbSessionMessage>()
            .SetColumns(m => m.Status == string.Empty)
            .Where(m => m.SessionId == "s2" && m.Role == "user" && m.Status == PendingStatus)
            .ExecuteCommandAsync();

        var rows = await _db.Queryable<DbSessionMessage>()
            .Where(m => m.SessionId == "s2")
            .OrderBy(m => m.Id, OrderByType.Asc)
            .ToListAsync();

        Assert.AreEqual(2, rows.Count);
        Assert.AreEqual(string.Empty, rows[0].Status);
        Assert.AreEqual("上一轮没等到收尾", rows[0].Content);
        // 助手行不参与转正，状态保持原样
        Assert.IsNull(rows[1].Status);
    }
}

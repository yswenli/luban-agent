/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebPetServiceUnitTest
*描述：桌宠名字规范化/校验与申请、改名服务的单测（不触达 ORM）
*
*****************************************************************************/

using LubanAgentCore.PetSocial;
using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

/// <summary>
/// 只覆盖 <see cref="PetNames"/> 与 <see cref="WebPetService"/> 的逻辑：测试工程不初始化 <c>LuBanOrm</c>，
/// 故此处用内存假仓储注入，落库行为由构建与手动冒烟验证。
/// </summary>
[TestClass]
public class WebPetServiceUnitTest
{
    [TestMethod]
    public void Normalize_TrimsAndLowercases()
    {
        Assert.AreEqual("tom", PetNames.Normalize(" Tom "));
        Assert.AreEqual("tom", PetNames.Normalize("TOM"));
    }

    [TestMethod]
    public void Normalize_ReturnsEmptyForBlank()
    {
        Assert.AreEqual("", PetNames.Normalize(null));
        Assert.AreEqual("", PetNames.Normalize("   "));
    }

    [TestMethod]
    public void TryValidate_AcceptsTwoCharsAfterTrim()
    {
        Assert.IsTrue(PetNames.TryValidate("ab", out var valid));
        Assert.AreEqual("ab", valid);

        Assert.IsTrue(PetNames.TryValidate("  A1  ", out var trimmed));
        Assert.AreEqual("A1", trimmed, "valid 必须是 trim 后的原样，不转小写");
    }

    [TestMethod]
    public void TryValidate_AcceptsBoundaryLengths()
    {
        Assert.IsTrue(PetNames.TryValidate("甲1", out var two));
        Assert.AreEqual("甲1", two);

        Assert.IsTrue(PetNames.TryValidate("abcdefghij", out var ten));
        Assert.AreEqual("abcdefghij", ten, "10 个字符是合法上界");
    }

    [TestMethod]
    [DataRow("a")]
    [DataRow("abcdefghijk")]
    [DataRow("   ")]
    [DataRow("a\nb")]
    [DataRow("ab\n")]
    public void TryValidate_RejectsInvalidInput(string name)
    {
        Assert.IsFalse(PetNames.TryValidate(name, out var valid), $"「{name}」应判为非法");
        Assert.AreEqual("", valid);
    }

    [TestMethod]
    public void TryValidate_RejectsNull()
    {
        Assert.IsFalse(PetNames.TryValidate(null, out var valid));
        Assert.AreEqual("", valid);
    }

    /// <summary>
    /// 名字缓存是进程级静态状态，用例之间用互不相同的 userId 隔离，互不清理也不会串味。
    /// </summary>
    private static string NewUser(string tag) => $"test-pet-{tag}-{Guid.NewGuid():N}";

    [TestMethod]
    public async Task Claim_ReturnsNameAndFillsCache()
    {
        var userId = NewUser("claim");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.Claim(userId, "Tom");

        Assert.AreEqual("Tom", mine.Name, "展示名应保留用户输入的原始大小写");
        Assert.AreEqual("Tom", PetNameCache.Get(userId), "申请成功后应回填名字缓存");
    }

    [TestMethod]
    [DataRow("")]
    [DataRow("a")]
    [DataRow("abcdefghijk")]
    [DataRow("a\nb")]
    public async Task Claim_RejectsInvalidName(string name)
    {
        var userId = NewUser("bad");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        await Assert.ThrowsExactlyAsync<ArgumentException>(() => WebPetService.Claim(userId, name));
        Assert.AreEqual("", PetNameCache.Get(userId), "校验失败不应写入名字缓存");
    }

    [TestMethod]
    public async Task Claim_ConflictWithOtherUserThrowsAndDoesNotCache()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        await repo.UpsertAsync(NewUser("owner"), "tom");

        var userId = NewUser("conflict");

        await Assert.ThrowsExactlyAsync<InvalidOperationException>(() => WebPetService.Claim(userId, "Tom"));
        Assert.AreEqual("", PetNameCache.Get(userId), "撞名失败不应回填名字缓存");
    }

    [TestMethod]
    public async Task GetMine_ReturnsNameAndFillsCache()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUser("mine");
        await repo.UpsertAsync(userId, "Mimi");

        var mine = await WebPetService.GetMine(userId);

        Assert.IsNotNull(mine, "已有档案应返回名字");
        Assert.AreEqual("Mimi", mine.Name);
        Assert.AreEqual("Mimi", PetNameCache.Get(userId), "读取档案命中后应回填名字缓存");
    }

    [TestMethod]
    public async Task GetMine_ReturnsNullWhenNoProfile()
    {
        var userId = NewUser("empty");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.GetMine(userId);

        Assert.IsNull(mine, "尚未取名应返回 null");
        Assert.AreEqual("", PetNameCache.Get(userId));
    }

    /// <summary>
    /// 唯一约束异常翻译：并发同名最终由 `ai_pet.NameKey` 唯一索引兜底，
    /// 上层只识别 <see cref="InvalidOperationException"/>（映射 409）。
    /// 这里用接口缝验证翻译逻辑本身——测试工程不初始化 <c>LuBanOrm</c>，无法建真库。
    /// </summary>
    [TestMethod]
    public async Task AsNameConflictAsync_TranslatesNameKeyUniqueViolation()
    {
        var write = Task.FromException(
            new InvalidOperationException(
                "wrap",
                new Exception("SQLite Error 19: 'UNIQUE constraint failed: ai_pet.NameKey'.")));

        var error = await Assert.ThrowsExactlyAsync<InvalidOperationException>(
            () => PetRepository.AsNameConflictAsync(write));

        Assert.AreEqual("名字已被占用", error.Message, "撞名应翻译成业务口径，供控制器映射 409");
        Assert.IsNotNull(error.InnerException, "原始数据库异常应保留在 InnerException 里便于排查");
    }

    /// <summary>非唯一约束的失败必须原样抛出，不能被误判成「名字已被占用」。</summary>
    [TestMethod]
    public async Task AsNameConflictAsync_RethrowsUnrelatedFailure()
    {
        var write = Task.FromException(new IOException("disk"));

        await Assert.ThrowsExactlyAsync<IOException>(() => PetRepository.AsNameConflictAsync(write));
    }

    /// <summary>
    /// 内存假仓储：行为对齐 <see cref="PetRepository"/> 的对外约定（撞名抛 <see cref="InvalidOperationException"/>，
    /// 非法名字抛 <see cref="ArgumentException"/>），测试工程不初始化 <c>LuBanOrm</c>，无法用真实实现。
    /// </summary>
    private sealed class FakePetRepository : IPetRepository
    {
        private readonly Dictionary<string, DbPet> _byUser = new(StringComparer.Ordinal);

        public Task<DbPet?> GetByUserIdAsync(string userId)
            => Task.FromResult(_byUser.TryGetValue(userId, out var pet) ? pet : null);

        public Task<DbPet?> GetByNameKeyAsync(string nameKey)
        {
            var key = PetNames.Normalize(nameKey);
            return Task.FromResult(_byUser.Values.FirstOrDefault(p => p.NameKey == key));
        }

        public Task<DbPet> UpsertAsync(string userId, string name)
        {
            if (!PetNames.TryValidate(name, out var valid))
            {
                throw new ArgumentException("名字不合法", nameof(name));
            }

            var nameKey = PetNames.Normalize(valid);
            if (_byUser.Values.Any(p => p.NameKey == nameKey && p.UserId != userId))
            {
                throw new InvalidOperationException("名字已被占用");
            }

            if (!_byUser.TryGetValue(userId, out var pet))
            {
                pet = new DbPet { UserId = userId };
                _byUser[userId] = pet;
            }

            pet.Name = valid;
            pet.NameKey = nameKey;
            return Task.FromResult(pet);
        }

        public Task<bool> IsNameKeyTakenAsync(string nameKey, string exceptUserId)
        {
            var key = PetNames.Normalize(nameKey);
            return Task.FromResult(_byUser.Values.Any(p => p.NameKey == key && p.UserId != exceptUserId));
        }

        public Task<int> DeleteByUserAsync(string userId)
            => Task.FromResult(_byUser.Remove(userId) ? 1 : 0);
    }
}

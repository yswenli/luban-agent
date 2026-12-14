/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebPetServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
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

    /// <summary>
    /// 全角字符按 FormKC 折成半角，否则同一名字可用全角形式绕过查重键。
    /// </summary>
    [TestMethod]
    public void Normalize_FoldsFullWidthToHalfWidth()
    {
        Assert.AreEqual("tom", PetNames.Normalize("Ｔｏｍ"));
        Assert.AreEqual("a1", PetNames.Normalize("Ａ１"));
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
    [DataRow("\u200B\u200B")]      // 零宽空格 ×2：不可见，按格式字符拒绝
    [DataRow("\u200D")]            // 零宽连接符（ZWJ）单独一个
    [DataRow("\u202Eab")]          // 双向覆盖符：可让展示顺序反转
    [DataRow("🐱")]                 // 一个 emoji = 一个文本元素，不足 2
    [DataRow("😀😀😀😀😀😀😀😀😀😀😀")] // 11 个文本元素，超上界
    public void TryValidate_RejectsInvalidInput(string name)
    {
        Assert.IsFalse(PetNames.TryValidate(name, out var valid), $"「{name}」应判为非法");
        Assert.AreEqual("", valid);
    }

    /// <summary>
    /// 合法边界：两字、十字、emoji 组合与首尾空白都由「文本元素」口径判定。
    /// </summary>
    [TestMethod]
    [DataRow("  A1  ")]
    [DataRow("🐱🐶")]
    [DataRow("Tom")]
    public void TryValidate_AcceptsValidInput(string name)
    {
        Assert.IsTrue(PetNames.TryValidate(name, out var valid), $"「{name}」应判为合法");
        Assert.AreEqual(name.Trim(), valid, "valid 必须是归一化并 trim 后的原样，不转小写");
    }

    [TestMethod]
    public void TryValidate_RejectsNull()
    {
        Assert.IsFalse(PetNames.TryValidate(null, out var valid));
        Assert.AreEqual("", valid);
    }

    /// <summary>
    /// 名字缓存是进程级静态状态：用例之间用互不相同的 userId 隔离，
    /// 并在 <see cref="Cleanup"/> 里重置服务静态状态、清掉用过的 userId，避免串味。
    /// </summary>
    private static string NewUser(string tag) => $"test-pet-{tag}-{Guid.NewGuid():N}";

    /// <summary>本用例创建过的 userId，供 <see cref="Cleanup"/> 精确清理。</summary>
    private readonly List<string> _usedUserIds = [];

    /// <summary>用例结束清理进程级静态状态：假仓储引用、回源标记、负缓存与名字缓存。</summary>
    [TestCleanup]
    public void Cleanup()
    {
        WebPetService.ResetForTests();

        foreach (var userId in _usedUserIds)
        {
            PetNameCache.Remove(userId);
        }

        _usedUserIds.Clear();
    }

    /// <summary>分配一个用例内唯一的 userId 并登记，便于结束清理。</summary>
    private string NewUserForCleanup(string tag)
    {
        var userId = NewUser(tag);
        _usedUserIds.Add(userId);
        return userId;
    }

    [TestMethod]
    public async Task Claim_ReturnsNameAndFillsCache()
    {
        var userId = NewUserForCleanup("claim");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.Claim(userId, "Tom");

        Assert.AreEqual("Tom", mine.Name, "展示名应保留用户输入的原始大小写");
        Assert.AreEqual("Tom", PetNameCache.Get(userId), "申请成功后应回填名字缓存");
        Assert.AreEqual("cat", mine.Species, "只传名字的旧调用方应落到默认种类");
        Assert.AreEqual("tabby", mine.Breed, "只传名字的旧调用方应落到该种类的默认品种");
    }

    /// <summary>申请时选择的种类/花色必须随档案一起落库，读回时原样返回。</summary>
    [TestMethod]
    public async Task Claim_PersistsSpeciesAndBreed()
    {
        var userId = NewUserForCleanup("profile");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.Claim(userId, "Tom", "dog", "black_white");
        Assert.AreEqual("dog", mine.Species);
        Assert.AreEqual("black_white", mine.Breed);

        var read = await WebPetService.GetMine(userId);
        Assert.IsNotNull(read);
        Assert.AreEqual("dog", read!.Species, "GetMine 应返回落库的种类");
        Assert.AreEqual("black_white", read.Breed, "GetMine 应返回落库的花色");
    }

    /// <summary>旧狗品种不再保留独立体型，申请时统一迁移到奶油黄。</summary>
    [TestMethod]
    [DataRow("pomeranian")]
    [DataRow("husky")]
    [DataRow("golden")]
    [DataRow("german")]
    [DataRow("tugou")]
    public async Task Claim_LegacyDogBreed_FallsBackToCream(string legacyBreed)
    {
        var userId = NewUserForCleanup("legacy-dog");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.Claim(userId, "Tom", "dog", legacyBreed);
        Assert.AreEqual("dog", mine.Species);
        Assert.AreEqual("cream", mine.Breed, "旧狗品种应统一回退奶油黄");

        var read = await WebPetService.GetMine(userId);
        Assert.IsNotNull(read);
        Assert.AreEqual("cream", read!.Breed, "读回的档案也应是归一化后的花色");
    }

    /// <summary>数据库中尚未迁移的旧狗品种在读取层归一化，不要求立即写库。</summary>
    [TestMethod]
    public async Task GetMine_NormalizesLegacyDogBreedFromDatabase()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUserForCleanup("legacy-read");
        repo.SeedRaw(userId, "dog", "husky");

        var mine = await WebPetService.GetMine(userId);

        Assert.IsNotNull(mine);
        Assert.AreEqual("dog", mine!.Species);
        Assert.AreEqual("cream", mine.Breed, "GetMine 应把旧库值归一化为 cream");
    }

    /// <summary>品种必须属于所选种类，跨种类组合应被拒绝。</summary>
    [TestMethod]
    public async Task Claim_RejectsBreedNotInSpecies()
    {
        var userId = NewUserForCleanup("bad-profile");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        await Assert.ThrowsExactlyAsync<ArgumentException>(() => WebPetService.Claim(userId, "Tom", "cat", "husky"));
    }

    /// <summary>种类/品种白名单与默认值：空值沿用已有值，再退回默认。</summary>
    [TestMethod]
    [DataRow("cat", "black", "cat", "black", true)]
    [DataRow("dog", "black_white", "dog", "black_white", true)]
    [DataRow("dog", "husky", "dog", "husky", true)]
    [DataRow("cat", "husky", "cat", "husky", false)]
    [DataRow("hamster", "black", "hamster", "black", false)]
    [DataRow(null, null, "cat", "tabby", true)]
    [DataRow(null, null, "dog", "husky", true)]
    public void PetProfile_TryResolve(
        string? species,
        string? breed,
        string? existingSpecies,
        string? existingBreed,
        bool expected)
    {
        var ok = PetProfile.TryResolve(species, breed, existingSpecies, existingBreed, out var normalizedSpecies, out var normalizedBreed);
        Assert.AreEqual(expected, ok);
        if (expected)
        {
            Assert.IsTrue(normalizedSpecies is PetProfile.Cat or PetProfile.Dog);
            Assert.IsFalse(string.IsNullOrEmpty(normalizedBreed));
        }
    }

    [TestMethod]
    [DataRow("pomeranian")]
    [DataRow("husky")]
    [DataRow("golden")]
    [DataRow("german")]
    [DataRow("tugou")]
    [DataRow("not-a-real-coat")]
    public void PetProfile_DogLegacyOrInvalidBreed_NormalizesToCream(string breed)
    {
        var ok = PetProfile.TryResolve("dog", breed, null, null, out var species, out var normalizedBreed);

        Assert.IsTrue(ok, "狗物种的旧值/非法值应兼容归一化，而不是拒绝 Claim");
        Assert.AreEqual(PetProfile.Dog, species);
        Assert.AreEqual(PetProfile.DefaultDogBreed, normalizedBreed);
    }

    [TestMethod]
    public void PetProfile_DogEmptyBreed_KeepsValidStoredCoat()
    {
        var ok = PetProfile.TryResolve("dog", null, "dog", "silver", out _, out var normalizedBreed);

        Assert.IsTrue(ok);
        Assert.AreEqual("silver", normalizedBreed);
    }

    [TestMethod]
    [DataRow("")]
    [DataRow("a")]
    [DataRow("abcdefghijk")]
    [DataRow("a\nb")]
    public async Task Claim_RejectsInvalidName(string name)
    {
        var userId = NewUserForCleanup("bad");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        await Assert.ThrowsExactlyAsync<ArgumentException>(() => WebPetService.Claim(userId, name));
        Assert.AreEqual("", PetNameCache.Get(userId), "校验失败不应写入名字缓存");
    }

    [TestMethod]
    public async Task Claim_ConflictWithOtherUserThrowsAndDoesNotCache()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        await repo.UpsertAsync(NewUserForCleanup("owner"), "tom");

        var userId = NewUserForCleanup("conflict");

        await Assert.ThrowsExactlyAsync<InvalidOperationException>(() => WebPetService.Claim(userId, "Tom"));
        Assert.AreEqual("", PetNameCache.Get(userId), "撞名失败不应回填名字缓存");
    }

    /// <summary>
    /// 改名必须同时改缓存与查重键：缓存换成新名，旧名即刻释放给其他用户占用。
    /// </summary>
    /// <remarks>
    /// 旧名若不释放，一次改名就等于永久占掉一个名字；这里连「旧名可被别人申请」一起断言，
    /// 覆盖的是仓储侧 <c>NameKey</c> 随同一行改写（而非另插一行）的行为。
    /// </remarks>
    [TestMethod]
    public async Task Claim_改名_更新缓存并释放旧名()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUserForCleanup("rename");

        await WebPetService.Claim(userId, "Tom");
        await WebPetService.Claim(userId, "Mimi");

        var mine = await WebPetService.GetMine(userId);
        Assert.IsNotNull(mine, "改名后仍应读到自己唯一的档案");
        Assert.AreEqual("Mimi", mine!.Name, "GetMine 应返回改名后的名字");
        Assert.AreEqual("Mimi", PetNameCache.Get(userId), "改名必须覆盖名字缓存");

        // 旧名已释放：另一个用户可以接着占用 Tom
        var other = NewUserForCleanup("rename-other");
        var claimed = await WebPetService.Claim(other, "Tom");
        Assert.AreEqual("Tom", claimed.Name, "改名应释放旧名字，旧名可被他人占用");
        Assert.AreEqual("Tom", (await repo.GetByUserIdAsync(other))!.Name);
        Assert.AreEqual("Mimi", (await repo.GetByUserIdAsync(userId))!.Name, "改名后本人档案仍是新名字");
    }

    [TestMethod]
    public async Task GetMine_ReturnsNameAndFillsCache()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUserForCleanup("mine");
        await repo.UpsertAsync(userId, "Mimi");

        var mine = await WebPetService.GetMine(userId);

        Assert.IsNotNull(mine, "已有档案应返回名字");
        Assert.AreEqual("Mimi", mine.Name);
        Assert.AreEqual("Mimi", PetNameCache.Get(userId), "读取档案命中后应回填名字缓存");
    }

    [TestMethod]
    public async Task GetMine_ReturnsNullWhenNoProfile()
    {
        var userId = NewUserForCleanup("empty");
        WebPetService.SetRepositoryForTests(new FakePetRepository());

        var mine = await WebPetService.GetMine(userId);

        Assert.IsNull(mine, "尚未取名应返回 null");
        Assert.AreEqual("", PetNameCache.Get(userId));
    }

    /// <summary>
    /// 读路径只补空洞：回源查询比一次改名慢时，不能用查到旧名字覆盖缓存里的新名字。
    /// </summary>
    [TestMethod]
    public async Task GetMine_DoesNotOverwriteNewerCachedName()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUserForCleanup("race");
        await repo.UpsertAsync(userId, "OldName");

        // 模拟「查询已发出、用户随即改名」：结果返回前缓存里已经是新名字
        repo.BeforeGet = id => PetNameCache.Set(id, "NewName");

        var mine = await WebPetService.GetMine(userId);

        Assert.AreEqual("OldName", mine!.Name, "返回值仍是本次查询到的档案");
        Assert.AreEqual("NewName", PetNameCache.Get(userId), "读路径不能把新名字覆盖回旧名字");
    }

    /// <summary>
    /// 未取名用户的负缓存：确认没有档案后 60 秒内不再回源，取名成功时立刻解除。
    /// </summary>
    [TestMethod]
    public async Task WarmName_CachesNoPetResult()
    {
        var repo = new FakePetRepository();
        WebPetService.SetRepositoryForTests(repo);
        var userId = NewUserForCleanup("nopet");

        await WebPetService.WarmNameAsync(userId);
        await WebPetService.WarmNameAsync(userId);

        Assert.AreEqual(1, repo.GetByUserCalls, "确认没有档案后应命中负缓存，不再每次心跳都查库");
        Assert.AreEqual("", PetNameCache.Get(userId), "没有档案不应往名字缓存写空值");

        await WebPetService.Claim(userId, "Tom");
        await WebPetService.WarmNameAsync(userId);

        Assert.AreEqual("Tom", PetNameCache.Get(userId));
        Assert.AreEqual(1, repo.GetByUserCalls, "取名后缓存已有名字，回源应直接跳过");
    }

    /// <summary>缓存的写入口径：申请/改名覆盖，回源只补空洞。</summary>
    [TestMethod]
    public void PetNameCache_TryAddKeepsExistingName()
    {
        var userId = NewUserForCleanup("cache");

        Assert.IsTrue(PetNameCache.TryAdd(userId, "OldName"), "空缓存应能写入");
        Assert.IsFalse(PetNameCache.TryAdd(userId, "NewName"), "已有值时不应覆盖");
        Assert.AreEqual("OldName", PetNameCache.Get(userId));

        PetNameCache.Set(userId, "Renamed");
        Assert.AreEqual("Renamed", PetNameCache.Get(userId), "申请/改名必须覆盖");

        Assert.IsFalse(PetNameCache.TryAdd(userId, ""), "空名字不应写入缓存");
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

        /// <summary>按用户查询的次数（用于验证负缓存确实挡住了回源）。</summary>
        public int GetByUserCalls { get; private set; }

        /// <summary>查询返回前执行的回调（模拟「查询在途时缓存被改名写入」）。</summary>
        public Action<string>? BeforeGet { get; set; }

        public Task<DbPet?> GetByUserIdAsync(string userId)
        {
            GetByUserCalls++;
            BeforeGet?.Invoke(userId);
            return Task.FromResult(_byUser.TryGetValue(userId, out var pet) ? pet : null);
        }

        /// <summary>直接写入未经 PetProfile 归一化的旧库行，用于验证读取层迁移。</summary>
        public void SeedRaw(string userId, string species, string breed)
        {
            _byUser[userId] = new DbPet
            {
                UserId = userId,
                Name = "Tom",
                NameKey = "tom",
                Species = species,
                Breed = breed,
            };
        }

        public Task<DbPet> UpsertAsync(string userId, string name, string? species = null, string? breed = null)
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

            if (!PetProfile.TryResolve(species, breed, pet.Species, pet.Breed, out var validSpecies, out var validBreed))
            {
                throw new ArgumentException("种类或品种不合法", nameof(species));
            }

            pet.Name = valid;
            pet.NameKey = nameKey;
            pet.Species = validSpecies;
            pet.Breed = validBreed;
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

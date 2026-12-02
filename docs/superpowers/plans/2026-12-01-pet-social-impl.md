# 桌宠社交（申请取名 / 在线列表 / 邀请一起玩）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 同宿主内，用户申请一只可改名的唯一名字的宠物，查看在线宠物列表，邀请他人宠物来自己屏幕旁一起玩（球追逐）。

**Architecture:** 后端新增 `DbPet`(UserId+Name+NameKey)+`PetRepository` 落库、`WebPetService` 负责申请/改名（名字小写唯一）；`WebPetPresenceService` 补 `Name`（读 `PetNameCache`，不查库）与 `Query` 过滤未取名、`IsOnline`；`WebPetInviteService` 内存+TTL 做邀请/配对。前端在设置页做申请/改名、右键菜单+设置页做「在线宠物」列表与邀请、接受后 `engine.setFriend` 请对方到场并 `play('ball')`。

**Tech Stack:** .NET 10 + SAEA.MVC + SqlSugar(AgentRepository) + MSTest；TypeScript + SolidJS；无前端测试框架（tsc/build/i18n/CDP 验证）。

**Spec:** `docs/superpowers/specs/2026-12-01-pet-social-design.md`

## Global Constraints
- 目标框架 net10.0；后端测试用 MSTest（`LubanAgent.Tests`）。
- 前端无测试框架：每任务以 `npx tsc --noEmit` + `npm run build`（+ 必要时 `npm run i18n:check` / headless CDP）验证。
- 名字：trim 后 2~10 字符；唯一按 `NameKey`(小写) 数据库唯一索引兜底；禁控制符/纯空白。
- 只有「访友开启 + 已登录 + 在线 + 已取名」的宠物进列表、可被邀请；未取名不进列表。
- 名字只存服务端，不写入 `DeskPetSettings`/localStorage。
- 狗只 `play('ball')`（`hunt` 对狗退化为吠叫，不用）；猫可 `play('hunt')`/`play('ball')`。
- 同一 `pairId` 只触发一次玩闹动作（防 8s 轮询重放）；「一起玩」与自动访友 `friends[0]` 互斥。
- 提交：中文 conventional；只 `git add` 本任务文件，不扫并行改动；不提交 `wwwroot`。
- `dotnet build/test` 前先停运行中的 `LubanAgentWebHost`（否则 bin 锁）。

## File Structure
- 后端新增：`LubanAgentCore/Entities/DbPet.cs`、`LubanAgentCore/Repositories/PetRepository.cs`、`LubanAgentWebHost/Services/WebPetService.cs`、`LubanAgentWebHost/Services/WebPetInviteService.cs`、`LubanAgentWebHost/Controllers/PetController.cs`、`LubanAgentWebHost/Controllers/PetSocialController.cs`、`LubanAgentWebHost/Models/PetSocialContracts.cs`。
- 后端修改：`LubanAgentCore/Infrastructure/DatabaseInitializer.cs`（建表）、`LubanAgentWebHost/Services/WebPetPresenceService.cs`（Name/Query 过滤/IsOnline）、`LubanAgentWebHost/Models/PetPresenceContracts.cs`（DTO 加 Name）、`LubanAgentWebHost/Services/WebAuthService.cs`（删账号清宠物）。
- 前端新增：`web/src/pet/socialClient.ts`（邀请/查询客户端）。
- 前端修改：`web/src/pet/friendship.ts`（PetFriend 加 name）、`web/src/pet/DeskPet.tsx`（菜单「在线宠物」+邀请弹窗+一起玩+`applyFriends` 互斥+`MENU_W/H`）、`web/src/pet/pet.css`（列表/弹窗样式）、`web/src/pages/settings/DeskPetTab.tsx`（名字栏+在线入口）、14 个 `web/src/i18n/locales/*.ts`。
- 测试：新增 `LubanAgent.Tests/WebPetServiceUnitTest.cs`、`WebPetInviteServiceUnitTest.cs`；修改 `LubanAgent.Tests/WebPetPresenceServiceUnitTest.cs`。

## Review Focus（spec 隐含、易被忽略且会伤到用户的行为，逐条落到任务里的测试）
1. 名字大小写/空白：`"Tom"` 与 `" tom "` 视为同一名字被拒（Task 2/1 测）。
2. 未取名/关访友的用户：不进他人列表、不可被邀请（Task 3 测）。
3. 邀请边界：不能邀自己、离线目标、重复邀请、拒绝后清理（Task 4 测）。
4. 一起玩：8s 轮询不重复触发动作，`pairId` 只播一次；配对 TTL/Leave 后 `setFriend(false)`（Task 8 CDP）。
5. 未登录/离线：申请/邀请静默失败，桌宠本体不受影响（Task 6/8 验证）。

---

### Task 1: 数据层 `DbPet` + `PetRepository` + 建表

**Files:**
- Create: `LubanAgentCore/Entities/DbPet.cs`
- Create: `LubanAgentCore/Repositories/PetRepository.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
- Test: `LubanAgent.Tests/WebPetServiceUnitTest.cs`

**Interfaces:**
- Produces: `DbPet { string UserId; string Name; string NameKey; ... } : EntityBase`；`PetRepository.GetByUserIdAsync(string) : Task<DbPet?>`、`GetByNameKeyAsync(string) : Task<DbPet?>`、`UpsertAsync(string userId, string name) : Task<DbPet>`、`IsNameKeyTakenAsync(string nameKey, string exceptUserId) : Task<bool>`、`DeleteByUserAsync(string) : Task<int>`。

- [x] **Step 1: 写失败的测试**（`WebPetServiceUnitTest.cs`，`[TestClass]`）

```csharp
[TestMethod]
public async Task Upsert_新的名字_可读回()
{
    var repo = new PetRepository();
    var saved = await repo.UpsertAsync("u1", "Tom");
    Assert.AreEqual("Tom", saved.Name);
    Assert.AreEqual("tom", saved.NameKey);
    Assert.AreEqual("Tom", (await repo.GetByUserIdAsync("u1"))!.Name);
    await repo.DeleteByUserAsync("u1");
}

[TestMethod]
public async Task Upsert_大小写或空白重复_抛冲突()
{
    var repo = new PetRepository();
    await repo.UpsertAsync("u1", "Tom");
    await Assert.ThrowsExactlyAsync<InvalidOperationException>(() => repo.UpsertAsync("u2", "  tom "));
    await repo.DeleteByUserAsync("u1");
}
```

> 说明：该测试需真实 SQLite（`LuBanOrm` 已由测试环境初始化，与其它 Repository 测试一致）。若测试工程无 ORM 初始化，参照既有 `ManagementServiceUnitTest` 口径改用仓储接口缝。

- [x] **Step 2: 运行测试确认失败** — `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~WebPetServiceUnitTest"`，预期 `DbPet`/`PetRepository` 未定义编译失败。

- [x] **Step 3: 实现** `DbPet`（`[SugarTable("ai_pet","用户桌宠")]`，`UserId/Name/NameKey`，`NameKey` 加唯一索引特性或建表后建唯一索引）、`PetRepository : AgentRepository<DbPet>`（`NameKey = name.Trim().ToLowerInvariant()`；`UpsertAsync` 内 `IsNameKeyTakenAsync` 命中抛 `InvalidOperationException`，否则 insert/update；`DeleteByUserAsync` 硬删）。在 `DatabaseInitializer` 加 `new PetRepository().Context.CodeFirst.InitTables<DbPet>()` + `CREATE UNIQUE INDEX IF NOT EXISTS ux_ai_pet_namekey ON ai_pet(NameKey)`。

- [x] **Step 4: 跑测试确认通过** — 同上，预期 PASS。

- [x] **Step 5: 提交** — `git add LubanAgentCore/Entities/DbPet.cs LubanAgentCore/Repositories/PetRepository.cs LubanAgentCore/Infrastructure/DatabaseInitializer.cs LubanAgent.Tests/WebPetServiceUnitTest.cs`；`git commit -m "feat(pet): 宠物档案落库（名字唯一）"`。

---

### Task 2: `WebPetService` + `PetNameCache` + `PetController`

**Files:**
- Create: `LubanAgentWebHost/Services/WebPetService.cs`（含静态 `PetNameCache`）
- Create: `LubanAgentWebHost/Controllers/PetController.cs`
- Create: `LubanAgentWebHost/Models/PetSocialContracts.cs`（`PetClaimRequest`、`PetMineDto`）
- Test: `LubanAgent.Tests/WebPetServiceUnitTest.cs`（继续）

**Interfaces:**
- Consumes: `PetRepository`（Task 1）。
- Produces: `WebPetService.GetMine(string userId) : Task<PetMineDto?>`、`Claim(string userId, string name) : Task<PetMineDto>`（冲突→`InvalidOperationException`）、`PetNameCache.Set(userId,name)/Get(userId)/Remove(userId)`；控制器 `GET /Pet/Mine`、`POST /Pet/Claim {name}`（409/400）。

- [x] **Step 1: 写失败测试** — `Claim("u1","Tom")` 返回 name=Tom 且 `PetNameCache.Get("u1")=="Tom"`；`Claim("u2","tom")` 抛冲突；`Claim("u1","")`/超 10 字抛参数错。
- [x] **Step 2: 跑测试确认失败**。
- [x] **Step 3: 实现** `WebPetService`（`new PetRepository()`；`Claim` 校验长度 2~10、trim 非空、无控制符→`UpsertAsync`→`PetNameCache.Set`；`GetMine` 读库并回填缓存）、`PetNameCache`（`ConcurrentDictionary`）、`PetController`（`WebApi.UserId`，透传，冲突→409、参数→400）。
- [x] **Step 4: 跑测试确认通过**。
- [x] **Step 5: 提交** — `git commit -m "feat(pet): 申请/改名接口与名字缓存"`。

---

### Task 3: 扩展 presence（Name / Query 过滤未取名 / IsOnline）+ 改写既有测试

**Files:**
- Modify: `LubanAgentWebHost/Models/PetPresenceContracts.cs`（`PetPresenceDto` 加 `Name`）
- Modify: `LubanAgentWebHost/Services/WebPetPresenceService.cs`（`Report` 从 `PetNameCache.Get` 取 name；`Query` 跳过 `Name==""`；新增 `IsOnline(userId)`）
- Modify: `LubanAgent.Tests/WebPetPresenceServiceUnitTest.cs`

**Interfaces:**
- Consumes: `PetNameCache`（Task 2）。
- Produces: `PetPresenceDto(..., string Name, ...)`；`WebPetPresenceService.IsOnline(string) : bool`。

- [x] **Step 1: 改测试** — 既有的「未取名可见」断言（`:43/:183/:208-210`）改为「未取名被排除」：先 `PetNameCache.Set(u,"N")` 才期望其在 `Query` 里；未设名字的用户不出现。新增 `IsOnline` 用例。
- [x] **Step 2: 跑测试确认失败**（DTO 无 Name/新行为未实现）。
- [x] **Step 3: 实现** DTO 加 `Name`；`Report` 组装时 `Name = PetNameCache.Get(userId) ?? ""`；`Query` 里 `if (string.IsNullOrEmpty(value.Name)) continue;`；`IsOnline` 按 `Online` 字典 + 窗口判定。
- [x] **Step 4: 跑测试确认通过**。
- [x] **Step 5: 提交** — `git commit -m "feat(pet): presence 带名字、过滤未取名、IsOnline"`。

---

### Task 4: `WebPetInviteService` + `PetSocialController`

**Files:**
- Create: `LubanAgentWebHost/Services/WebPetInviteService.cs`
- Create: `LubanAgentWebHost/Controllers/PetSocialController.cs`
- Create/Modify: `LubanAgentWebHost/Models/PetSocialContracts.cs`（`InviteRequest`、`RespondRequest`、`PollDto`）
- Test: `LubanAgent.Tests/WebPetInviteServiceUnitTest.cs`

**Interfaces:**
- Consumes: `WebPetPresenceService.IsOnline`、`PetNameCache`。
- Produces: `WebPetInviteService.Invite(from,to)`、`Respond(userId,from,accept)`、`Poll(userId) : PollDto`（`invites/outgoing/plays`，含 `pairId/startedAt/role`）。

- [x] **Step 1: 写失败测试** — A 邀 B 后 B 的 Poll.invites 含 A；B 接受后双方 Poll.plays 各含对方且 `pairId` 相同；邀自己/离线目标/重复邀请不生效；TTL 过期清理。
- [x] **Step 2: 跑测试确认失败**。
- [x] **Step 3: 实现** 静态内存字典（invites: from→to+expires；pairs: pairId→{a,b,expires,startedAt}）；`Invite` 校验 `to!=from`、`IsOnline(to)`、无进行中配对；`Respond(accept)` 建 pair；`Poll` 组装 `invites/outgoing/plays`，按 30s/60s TTL 清理。`PetSocialController` 三个端点（`WebApi.UserId`）。
- [x] **Step 4: 跑测试确认通过**。
- [x] **Step 5: 提交** — `git commit -m "feat(pet): 邀请/接受/一起玩配对通道"`。

---

### Task 5: 账号删除清理宠物行

**Files:**
- Modify: `LubanAgentWebHost/Services/WebAuthService.cs`（`DeleteUserAsync`，`:418-460` 附近）
- Modify: `LubanAgent.Tests/WebPetServiceUnitTest.cs`

**Interfaces:**
- Consumes: `PetRepository.DeleteByUserAsync`（Task 1）。

- [x] **Step 1: 写失败测试** — 建 `DbPet("u9","X")` → 调删除用户的清理路径 → `GetByUserIdAsync("u9")` 为空、`NameKey` 可被他人重新占用。
- [x] **Step 2: 跑测试确认失败**。
- [x] **Step 3: 实现** 在 `DeleteUserAsync` 内 `await new PetRepository().DeleteByUserAsync(userId)`（硬删，释放名字）。
- [x] **Step 4: 跑测试确认通过**。
- [x] **Step 5: 提交** — `git commit -m "feat(pet): 删账号释放宠物名字"`。

---

### Task 6: 前端 设置页「宠物名字」申请/改名

**Files:**
- Modify: `web/src/pages/settings/DeskPetTab.tsx`
- Modify: `web/src/pet/storage.ts`（**不改字段**；确认无 name）
- Modify: 14 `web/src/i18n/locales/*.ts`（名字栏文案）

**Interfaces:**
- Consumes: `GET /Pet/Mine`、`POST /Pet/Claim {name}`（`lib/api` 的 `get/post`）。

- [x] **Step 1: 实现** 在表单加「宠物名字」输入 + 「申请/保存」：挂载时 `get('/Pet/Mine')` 回填；提交 `post('/Pet/Claim',{name})`，409→提示「名字已被占用」，成功→刷新；未登录/失败→禁用并提示。名字不写 localStorage。
- [x] **Step 2: 加 i18n 键**（`settings.deskPet.petName` / `.claim` / `.nameTaken` …）14 包按锚点插入。
- [x] **Step 3: 验证** — `npx tsc --noEmit`、`npm run build`、`npm run i18n:check` 全过；headless CDP：输入名字→保存→重进仍在→改重名报错。
- [x] **Step 4: 提交** — `git commit -m "feat(pet): 设置页申请/改名"`（只 add 相关文件）。

---

### Task 7: 前端 在线宠物列表 + 邀请入口

**Files:**
- Modify: `web/src/pet/friendship.ts`（`PetFriend` 加 `name`）
- Create: `web/src/pet/socialClient.ts`（`poll()` → `/PetSocial/Poll`）
- Modify: `web/src/pet/DeskPet.tsx`（右键菜单「在线宠物」+ `MENU_W/H` + 列表浮层 + 每项「邀请」；设置页入口）
- Modify: `web/src/pet/pet.css`（列表浮层样式）
- Modify: `web/src/pages/settings/DeskPetTab.tsx`（放「在线宠物」入口作 pointerInteract 关闭时的替代）
- Modify: 14 locales（在线宠物/邀请/空态文案）

**Interfaces:**
- Consumes: `GET /PetPresence/Friends`（含 name）、`POST /PetSocial/Invite {toUserId}`。

- [x] **Step 1: 实现** `friendship.ts` 类型加 `name`；`DeskPet.tsx` 菜单加「在线宠物」（同步调大 `MENU_W/MENU_H:42-43`），浮层列出 `friend.name + 物种 + 在线`，「邀请」`post('/PetSocial/Invite',{toUserId})`；空态「暂无在线宠物」；设置页也调用同一渲染入口。
- [x] **Step 2: 加样式** `.desk-pet-social*` 到 `pet.css`。
- [x] **Step 3: i18n** 14 包。
- [x] **Step 4: 验证** — tsc/build/i18n + CDP（两账号在线→列表出现→点邀请不报错）。
- [x] **Step 5: 提交** — `git commit -m "feat(pet): 在线宠物列表与邀请入口"`。

---

### Task 8: 前端 邀请弹窗 + 「一起玩」（球追逐，一次触发）

**Files:**
- Modify: `web/src/pet/DeskPet.tsx`（Poll 定时器、邀请弹窗、一起玩：`setFriend` + `play('ball')`，`pairId` 去重、TTL/Leave 收场；`applyFriends` 与一起玩互斥）
- Modify: `web/src/pet/socialClient.ts`（`respond(from,accept)`）
- Modify: `web/src/pet/pet.css`（弹窗样式）
- Modify: 14 locales（邀请弹窗/接受/拒绝文案）

**Interfaces:**
- Consumes: `POST /PetSocial/Respond`、`poll()`（`invites/outgoing/plays`）。

- [x] **Step 1: 实现** 每 8s `poll()`（`document.hidden` 跳过）；有 `invites`→弹「X 邀请一起玩」[接受]/[拒绝]→`respond`；有 `plays`→若有新 `pairId`（未触发集）则 `engine.setFriend(true, side, isDog)` + 猫 `play('hunt'|'ball')` / 狗 `play('ball')`，并记为已触发；配对消失→`setFriend(false)`；`plays` 存在时 `applyFriends` 不再驱动 `friends[0]`。
- [x] **Step 2: 加样式 + i18n**。
- [x] **Step 3: 验证** — tsc/build/i18n + CDP（A 邀 B→B 弹窗→接受→两端各 `setFriend` 一次、`play('ball')` 一次；再轮询不重复触发；TTL 后 `setFriend(false)`）。
- [x] **Step 4: 提交** — `git commit -m "feat(pet): 邀请弹窗与一起玩（球追逐）"`。

---

### Task 9: 全量验证收口

- [x] **Step 1** 停 `LubanAgentWebHost` 进程后：`dotnet build LubanAgent.slnx`（0 错）、`dotnet test LubanAgent.Tests`（presence 改写 + 新增 pet/invite 全过）。
- [x] **Step 2** `cd web`：`npx tsc --noEmit` / `npm run build` / `npm run i18n:check`（14 包同键同数）。
- [x] **Step 3** headless CDP 冒烟全链路：申请→改名→重名 409→在线列表带名→邀请→接受→对方宠物出现并玩一次球→TTL 消失；未登录/离线降级。
- [x] **Step 4** 提交任何验证期修补；**实机桌面观察未运行**，留人类验收。

## Self-Review（对 spec 逐条覆盖核对）
- §6.1 数据模型 → Task 1；§6.2 接口（Pet/Claim/Mine、presence、Invite/Poll）→ Task 2/3/4；账号删除（§8.6）→ Task 5；§6.3 前端（申请/改名、在线列表、邀请/接受、一起玩、互斥、菜单尺寸、设置页替代入口）→ Task 6/7/8；§6.4 i18n → Task 6/7/8；§7 验证 → Task 9。
- 名字大小写/空白（Review Focus 1）→ Task 1/2；未取名排除（2）→ Task 3；邀请边界（3）→ Task 4；一次触发/收场（4）→ Task 8；离线降级（5）→ Task 6/8/9。
- 比例：任务以「签名+测试断言+命令」为主，未铺完整函数体。

## 实施偏差 / 后续

计划原文按 `userId` 对外、按整表唯一索引、按「申请时即占名」设计；落地时因审查结论改了几处，逐条记在此处，读计划时以本节为准。

1. **对外一律用句柄，不用 `userId`**：好友列表、邀请、应答、配对全部改成 `handle`（`PetHandles`：进程密钥 + HMAC-SHA256 前缀，10/12/14 位逐级加长）。
   - 原因：`WebApi.UserId` = 小写登录名，直接把 `userId` 过网等于把账号名告诉同宿主的其它用户。
   - 影响：`InviteRequest.ToHandle` / `RespondRequest.FromHandle` / `PetFriendDto.Handle` / `InviteDto.FromHandle` / `OutgoingDto.ToHandle` / `PlayDto.PartnerHandle` 均为句柄；`PetSocialController` 里 `PetHandles.Resolve` 解析不到即视为「对方已下线或宿主重启过」。
   - 代价：句柄是进程级的，宿主重启后旧句柄全部失效（前端本来就在重启后重拉列表，可接受）。
2. **唯一索引改为部分唯一索引**：`ux_ai_pet_namekey` / `ux_ai_pet_userid` 都带 `WHERE is_delete = 0`，不再用实体上的 `UniqueGroupNameList`。
   - 原因：特性生成的是整表唯一索引，软删的历史行会继续占住 `UserId` 与 `NameKey`，删账号后同名永远不能再注册。
   - 影响：`DatabaseInitializer.EnsurePetTable` 显式建索引并清理旧版残留索引（`Index_ai_pet_user_id_Unique` / `pet_user_id_unique`），列名走 ORM 映射结果（`NameKey` → `name_key`），避免 `no such column` 静默失败。
3. **新增 `Stop` 端点与「已过期」状态**：`POST /PetSocial/Stop`（关桌宠 / 退出登录 / 前端关掉「一起玩」条）结束自己全部配对并清掉两个方向的待接受邀请；邀请 30 秒未处理由 `Poll` 顺带转成 `expired` 回执（保留 10 秒），发起方能看到结果而不是静默消失。
   - 前置校验同时收紧：发起方与接受方都必须「在线且已取名」，否则会生下对方看不见的单边配对。
   - 配额：单个用户 10 分钟内最多 20 条新邀请（同一目标重复邀请只刷新 TTL，不占额度）。
4. **轮询 8 秒**：`DeskPet.tsx` 的 `SOCIAL_POLL_MS = 8000`，与访友同频；页面隐藏时跳过本轮；`pairId` 只在首次出现时触发一次玩闹动作（睡眠 / 贴边 / 入场期间自动播让路、不消费该 `pairId`）。
5. **真实 SQLite 仓储集成测试仍未补**：`LubanAgent.Tests` 不初始化 `LuBanOrm`，`PetRepository` 的落库行为只经「接口缝」（`IPetRepository` + 内存假仓储）与唯一约束异常翻译（`PetRepository.AsNameConflictAsync`）覆盖，**未对真实 SQLite 建表 / 部分唯一索引 / 改名释放旧名跑集成测试**，这部分目前靠宿主启动时的手动冒烟。
6. **同形异码（homoglyph）仍是残余风险**：查重键是 `FormKC` + 小写，全角已被折成半角，但西里尔 `а` / 希腊 `ο` 与拉丁 `a` / `o` 视觉相同的名字仍可注册成两个；`PetNames` 已挡控制 / 格式 / 代理 / 私用字符，同形字需另行引入 confusable 表，本轮未做。
7. **实机桌面观察仍未运行**：Task 9 的 Step 3 / Step 4 已按「代码与自动化验证已收口」勾选，但双账号实机（两个浏览器 / 桌面端）的观感验收没有做过，清单见 `docs/实施设计-WebHost桌宠.md` §10.8「手动验收清单」，留人工执行。
8. **种类/品种改为落库、未申请不显示桌宠（2026-12-02 产品决定）**：`DbPet` 增加 `Species`/`Breed`，`POST /Pet/Claim` 与 `GET /Pet/Mine` 都带这两个字段；旧库先补 `TEXT NOT NULL DEFAULT ''` 列，旧行空值由前端用本地当前外观补写一次。设置页未申请时只渲染「名字 + 种类 + 品种 + 申请」，申请成功后才解锁其余设置；`PetMount` 先查 `/Pet/Mine`，确认有档案且用户没关显示才挂载桌宠，未申请时桌面不出现宠物。
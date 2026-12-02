# 设计 · 桌宠社交（申请取名 / 在线列表 / 邀请一起玩）

> 状态：待用户批准。方案已由用户选定 **A（在现有访友上增量扩展）**，并确认三点口径（见 §3）。流程：先本 spec → 深度审查（正确性/可行性）→ 用户决定 → writing-plans。
>
> 代码锚点基于当前工作区，以「文件+符号」为准、行号为辅。

## 1. 目标（意图与为什么）

让桌宠从「单机玩具」变成「同一宿主内、用户之间能互相看见并一起玩」：
- 每个用户**申请一只宠物**（选物种 + 取名，名字**全局唯一**）。
- 可**查看同宿主内其他在线用户的宠物列表**（带名字）。
- 可**邀请**某位在线用户，对方**接受后，其宠物来到我屏幕旁边一起玩一个动作**。

价值：利用已有的「访友在线注册表」低成本升级为可交互的轻社交，增强产品黏性。

## 2. 现状（可核）

- 前端访友：`web/src/pet/friendship.ts` —— 每 8s `POST /PetPresence/Report` + `GET /PetPresence/Friends`；`PetFriend` 有 `userId/species/scale/x/y/mood/action`，**无 name**。
- 后端在线注册表：`LubanAgentWebHost/Services/WebPetPresenceService.cs` —— **静态、进程内存** `ConcurrentDictionary<userId, PetPresenceDto>`，45s 心跳窗口；DTO 见 `Models/PetPresenceContracts.cs`（**无 name**）。范围「同宿主多用户」，多实例互不可见。
- 控制器：`Controllers/PetPresenceController.cs`（`/PetPresence/Report|Friends|Leave`，仅路由透传，身份取 `WebApi.UserId`）。
- 访友渲染：`DeskPet.applyFriends` 只取 `friends[0]` → `engine.setFriend(true, side, isDog)`（**单同伴**，注释明确「多好友不做并发渲染」）。
- 宠物外观：物种/品种/缩放在**浏览器 localStorage**（`web/src/pet/storage.ts`）；服务端**无宠物档案、无名字**。
- 持久化基建：实体 `[SugarTable("ai_xxx","...")]` + `AgentRepository<T>`（如 `LubanAgentCore/Repositories/GitCredentialRepository.cs`、`Entities/DbGitCredential.cs`）；建表在 `LubanAgentCore/Infrastructure/DatabaseInitializer.cs` 用 `Context.CodeFirst.InitTables<T>()` **显式**建（大库跳过自动 CodeFirst）。
- 设置页：`web/src/pages/settings/DeskPetTab.tsx` —— 表单式（visible/species/breed/… 即时写 localStorage + 广播 `deskpetchange`）。

## 3. 已确认口径（用户拍板）

1. **A 方案**（增量扩展访友）。
2. 「一起玩闹」= **轻互访**：我邀请 → 对方宠物来我屏幕旁边一起玩一个动作（不做共享场景/实时同步）。
3. **每人 1 只**宠物，**可改名**，名字**不与他人重复**；**在设置「桌面宠物」界面申请/改名**。
4. 范围**仅同一宿主内**（宠物数据落库，在线注册表仍进程内存）。

## 4. 目标 / 非目标 / 反目标

- 目标：宠物档案（userId→species+name，名字唯一）落库；在线列表带名字；邀请→接受→对方宠物到我身边一起玩。
- 非目标：跨宿主/公网可见；共享 3D 场景实时同步；好友关系持久化、聊天。
- 反目标：多人同屏喧宾夺主（只表现「一位来访/一起玩」的同伴）；名字唯一被绕过；离线/未登录时拖垮本地桌宠。

## 5. 方案对比（Approaches）

| 方案 | 内容 | 取舍 |
|---|---|---|
| **A（选）** 增量扩展 | 新增 `DbPet`+`PetRepository` 落库（名字唯一）；presence 补 name；新增邀请通道（内存+TTL）；复用 `setFriend` 做「来我身边一起玩」 | 复用现成访友/引擎，工作量可控；多宠渲染与邀请轮询需补 |
| B 轻量不落库 | 名字存 localStorage + presence 上报，仅在线时查重 | 改动最小；但**离线不占名、换设备丢名**，不满足「独一无二」 |
| C 完整社交 | 宠物档案+好友+邀请持久化+服务端权威房间+实时同步（可跨宿主） | 真社交但要做房间/实时协议/复杂 UI，超范围 |

选 **A**：唯一「名字必须不重复且可改名」需要落库，而轻互访足够，无需 C 的重同步。

## 6. 设计（怎么建）

### 6.1 数据模型（持久化）
- 新实体 `DbPet`：`SugarTable("ai_pet","用户桌宠")`，字段 `UserId`（**唯一**，一人一只）、`Name`（trim 后 **2~10 字符**，展示用，允许中英文/数字/常见符号，禁纯空白/不可见字符）、`NameKey`（= `Name` 的 FormKC + 小写规范化值，**唯一索引**）、`Species`（`cat`|`dog`）、`Breed`（种类内的品种白名单）、`CreateTime`/`UpdateTime`、`IsDelete`（沿用 `EntityBase`）。
  - **种类/品种落库**（2026-12-02 产品决定）：申请时与名字一起提交并持久化，换设备/重启后外观一致。品种必须属于所选种类（猫：black/white/tabby/golden/calico；狗：pomeranian/husky/golden/german/tugou）。
  - 旧库行没有这两列时为空串，首次保存/改外貌时按本地当前值补齐；新申请一定写入合法值。presence 上报的物种仍以客户端为准（与档案同步后一致）。
- 新仓储 `PetRepository : AgentRepository<DbPet>`（沿用 `GitCredentialRepository` 风格）：`GetByUserIdAsync`、`UpsertAsync(userId, name, species, breed)`（内部算 `NameKey`、校验种类/品种、改名/首次申请统一走它、撞唯一约束转 409）、`IsNameKeyTakenAsync(nameKey, exceptUserId)`、`DeleteByUserAsync(userId)`（删账号时硬删、释放名字，见 §8）。
- 建表：在 `DatabaseInitializer` 增加 `new PetRepository().Context.CodeFirst.InitTables<DbPet>()`（幂等）；旧表先补 `species`/`breed` 列（`TEXT NOT NULL DEFAULT ''`）再交给 CodeFirst，避免往非空表加 NOT NULL 列失败。
- **唯一性**：应用层按 `NameKey`（小写）查重；数据库对 `NameKey` 建**部分唯一索引**（`WHERE is_delete = 0`）——**并发同名由唯一约束兜底**（插入失败回 409）。

### 6.2 后端接口
- 新增 `Controllers/PetController.cs`（静态服务 `WebPetService`，与 `WebPetPresenceService` 同风格，身份取 `WebApi.UserId`）：
  - `GET /Pet/Mine` → 我的宠物 `{name, species, breed} | null`。
  - `POST /Pet/Claim` `{name, species, breed}` → 首次申请、改名或改外貌；名字被占 → 409；名字/种类/品种非法 → 400；成功返回 `{name, species, breed}`。`species`/`breed` 省略时沿用已有档案（旧调用方兼容）。
  - （可选）`GET /Pet/NameAvailable?name=` → 取名实时查重（UX 用，**最终以 Claim 的原子查重为准**）。
- `WebPetPresenceService` 扩展：DTO 加 `Name`。**`Report` 不直接查库**——读一个静态 `PetNameCache`（userId→name，由 `WebPetService` 在申请/改名/查询时填充，改名即时刷新），因此现有 presence 单测不会因 `LuBanOrm` 未初始化而炸；未填缓存时 name 为 `""`——**`Query` 只把「已取名」的在线宠物放进 `friends`（未取名不进列表、不可被邀请）**。新增 `IsOnline(userId)`（供邀请校验「目标须在线」）。
- 新增邀请通道 `WebPetInviteService`（静态、内存、同宿主，仿 presence）+ `PetSocialController`：
  - `POST /PetSocial/Invite` `{toUserId}` → 生成待接受邀请（TTL ~30s，去重）。
  - `POST /PetSocial/Respond` `{fromUserId, accept}` → 接受则建立「一起玩」配对（TTL ~60s），拒绝则清理。
  - `GET /PetSocial/Poll` → `{ invites:[{fromUserId,name,species}], outgoing:[{toUserId,state:'waiting'|'rejected'|'expired'}], plays:[{pairId,userId,name,species,role:'inviter'|'invitee',startedAt}] }`（每 8s 轮询，与访友同频）。`outgoing` 让发起方看到「等待/被拒/过期」，避免 30s 无反馈。
  - 校验：不能邀请自己；目标须在线；过期清理。

### 6.3 前端
- **申请/改名**（`pages/settings/DeskPetTab.tsx`）：新增「宠物名字」一栏，输入框 + 「申请 / 保存」按钮；进入时 `GET /Pet/Mine` 回填；`Claim` 成功后以服务端为准刷新本栏；409 提示「名字已被占用」。**名字只存服务端、不镜像进 `DeskPetSettings`/localStorage**（无 name 字段，不改存储结构；桌宠本体不显示名字标签，名字仅用于在线列表与设置栏）。未登录/离线时该栏禁用并提示。
- **在线列表 + 邀请**：右键菜单新增「在线宠物」入口（`DeskPet.tsx` 菜单现为 `喂食/洗澡/─/设置/静音/退出`，加「在线宠物」）。点开一个浮层列表：`名称 + 物种 + 在线点`，每项带「邀请」按钮；**只列已取名的在线宠物**（未取名不出现在列表、不可被邀请）。数据取 `friendship` 的 `PetFriends`（含新 name，且后端 `Query` 已过滤未取名）。
  - **配套**：加一项后须同步调大 `DeskPet.tsx:42-43` 的 `MENU_W/MENU_H`（现 136×118），否则末项被顶出视口；菜单入口受 `props.settings.pointerInteract` 约束（关闭「鼠标点击交互」时右键菜单不可用）——**给设置页「桌面宠物」也放一个「在线宠物」入口作为替代**，或明确该限制（本设计选：设置页同时放一个入口，避免关交互就永久无法邀请/被邀请）。
- **接收邀请**：轮询 `GET /PetSocial/Poll`；有 `invites` 则弹「X 邀请一起玩」[接受]/[拒绝]（小浮层）。接受后进入「一起玩」。
- **一起玩（轻互访，受同伴模型限制）**：有 `plays` 时，把对方宠物经 `engine.setFriend(true, side, isDog)` 请到身边（复用**单同伴**渲染，按自己所在半屏取对侧）。**同伴是简化模型**（`ensureFriend` 球体拼装，只做上下跳+点头，不能播完整动作）——所以「一起玩」= **我的宠物播一次玩闹动作**：猫 `engine.play('hunt')`（老鼠）/ `engine.play('ball')`（皮球）；**狗 `hunt` 会退化成吠叫**（`engineAdapter.ts:236-239`），故狗只用 `engine.play('ball')`。**同一 `pairId` 只在首次出现时触发一次**（用 `startedAt`/已触发集合防 8s 轮询重放）；同伴在配对 TTL 内保持在场（自带跳/点头）；配对结束（TTL 到期 / 任一方 `Leave` / 再次发起邀请）→ `setFriend(false)`。
- **与现有访友的关系**：普通轮询的 `friends` 仍可驱动「在线列表」；但**自动访友渲染（当前 `applyFriends` 取 friends[0]）与「一起玩」互斥**——有「一起玩」配对时以配对对象为准，不再随机展示 `friends[0]`，避免同屏两人打架。

### 6.4 i18n
新增文案（在线宠物/邀请/接受/拒绝/名字/已被占用/保存…）按锚点插入 **14 语言包**，`npm run i18n:check` 通过。

## 7. 验证口径
- `dotnet build LubanAgent.slnx` 0 错；`dotnet test LubanAgent.Tests`（先停 WebHost 释放 bin 锁）。
  - **必须改写既有 `WebPetPresenceServiceUnitTest`（12 例）**：其中 3 例断言「未取名用户也可见」→ 改为「未取名被排除」；若 `Report` 改异步则调用点同步改 `await`。
  - 新增 `WebPetServiceUnitTest`（申请/改名/名字冲突/大小写去重）与 `WebPetInviteServiceUnitTest`（邀请/接受/TTL/不能邀自己/离线校验）。涉及 `LuBanOrm` 的用例走「接口缝」或真库集成（见 §8）。
- `npx tsc --noEmit` / `npm run build` / `npm run i18n:check` 通过。
- headless CDP 冒烟：申请→改名→名字冲突 409→在线列表带名→邀请→接受→对方宠物出现在身旁并玩一个动作→TTL 后消失。
- 未登录/离线降级：桌宠本体不受影响，申请/邀请静默失败。

## 8. 风险 / 待确认
1. **名字唯一**：`NameKey`（= Name 小写）建唯一索引 + 应用层查重；并发同名由 `NameKey` 唯一约束兜底（插入失败回 409）；长度 2~10、trim、禁控制符。
2. **仓储取用与测试缝（重要）**：`WebPetService` 运行期 `new PetRepository()`（宿主启动已 `LuBanOrm.Init`）；但测试工程不建 `LuBanOrm`，故 `WebPetServiceUnitTest` 要么走**接口缝/内存 fake**、要么接真 SQLite 集成——不能像 presence 那样纯静态无库。`WebPetPresenceService.Report` **不查库、只读 `PetNameCache`**，因此既有 presence 单测不会因 ORM 未初始化而炸（但仍需改「未取名排除」断言）。
3. **presence 取名字**：`PetNameCache`（userId→name）由 `WebPetService` 在申请/改名/查询时填充并**即时刷新**；改名无旧名窗口。
4. **一起玩语义**：同一 `pairId` 只触发**一次**玩闹动作（`startedAt` + 已触发集合防 8s 轮询重放）；配对 TTL（~60s）内同伴在场；结束=TTL 到期 / 任一方 `Leave` / 再次发起邀请。**狗 `hunt` 退化为吠叫**（`engineAdapter.ts:236-239`）→ 狗只用 `ball`，猫可 `hunt`/`ball`。
5. **单同伴渲染**：`engine.setFriend` 只显示 1 位；「一起玩」与「自动访友 `friends[0]`」互斥（有配对以配对对象为准）。
6. **账号删除清理**：软删 `IsDelete` 不释放 `NameKey` 唯一索引 → 删账号时在 `WebAuthService.DeleteUserAsync`（`WebAuthService.cs:418-460`）连带 `PetRepository.DeleteByUserAsync` **硬删**宠物行，释放名字；避免离场用户永久占名。
7. **邀请约束**：同宿主、TTL 短、每人同时仅 1 个进行中配对；拒绝/过期清理；不能邀自己、目标须 `IsOnline`。
8. **菜单与入口**：加「在线宠物」须同步调大 `DeskPet.tsx:42-43` 的 `MENU_W/MENU_H`；右键菜单受 `pointerInteract` 约束 → 设置页「桌面宠物」**也放一个「在线宠物」入口**作替代（否则关交互即永久无法邀请/被邀请）。
9. **在线列表口径**：仅「访友开启 + 已登录 + 在线 + **已取名**」可见可邀；未取名/关访友不出现在列表。
10. **测试基建**：`dotnet build/test` 受运行中 WebHost 的 bin 锁影响（先停宿主）；本次须**改写既有 presence 12 例**（未取名-可见→排除；如异步化则加 `await`）+ 新增 pet/invite 用例。
11. **最大 UI 工作量**：在线列表浮层 + 邀请/接受浮层 + 名字输入与查重，是本需求的 UI 主体；后端相对轻。
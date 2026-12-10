# 桌宠狗博美花色改造设计

- 日期：2026-12-09
- 状态：花色改造已实施并通过前端/后端构建、单元测试与 8 花色截图验收；参考 Downloads 幼犬图的第二轮造型优化、狗尾巴转圈移除均已完成前端类型检查/构建，待手动冒烟后提交
- 关联文档：
  - `docs/实施设计-WebHost桌宠.md` §10.6「犬类造型 / 动作重做与 5 品种」
  - `docs/superpowers/specs/2026-12-01-pet-social-design.md` §6.1「数据模型（持久化）」

## 1. 背景与目标

当前桌宠狗在 `catSkins.ts` 中保留了 5 个品种：`pomeranian`、`husky`、`golden`、`german`、`tugou`。这些品种不仅切换毛色，还切换耳型、尾型、腿长、躯干长度、吻部长度和头部比例，导致哈士奇、金毛、德牧等造型差异较大。

本次改造的目标是：

1. **狗的基础体型只保留博美**：所有狗花色共用当前博美体型、立耳、卷尾、短吻和蓬松胸毛参数。
2. **狗品种选择改为常见花色选择**：第一版提供 8 款花色。
3. **旧数据统一回退奶油黄**：旧用户保存的 `pomeranian`、`husky`、`golden`、`german`、`tugou` 不再做近似花色映射，统一归一化为 `cream`。
4. **前后端与社交访客数据一致**：本地设置、`/Pet/Mine`、`/Pet/Claim`、在线 presence、访客引擎都不能再因为旧狗品种 ID 出现配置缺失。
5. **完成构建与视觉验收**：前端类型检查、i18n 校验、生产构建、后端测试，以及 8 款花色的坐 / 走截图验收。

## 2. 非目标

本次不做以下内容：

- 不重新引入哈士奇、金毛、德牧、田园犬等独立品种体型。
- 不做用户自定义十六进制颜色选择器。
- 不做数据库 schema 迁移，不批量 SQL 清洗 `ai_pet.Breed`。
- 不修改猫的 5 个品种：`black`、`white`、`tabby`、`golden`、`calico`。
- 不重做狗的步态、骨骼、尾巴动画、坐姿、躺姿或互动动作。
- 不重构整套毛发 shader；仅在截图证明现有花色字段无法表达时做最小补丁。
- 不改变桌宠狗的社交、邀请、在线 presence 协议结构，只更新品种白名单和归一化逻辑。

## 3. 用户已确认决策

| 决策点 | 结论 |
|---|---|
| 第一版花色数量 | 扩展 8 款：奶油黄、纯白、纯黑、黑白花、黄白花、棕白花、三花、银灰 |
| 旧狗品种数据 | 统一回退为奶油黄 `cream`，不做哈士奇→黑白花等近似映射 |
| 本轮推进方式 | 先落地设计文档并审查，再按「前端配置与 UI → 适配层和旧数据迁移 → 后端白名单与测试 → 构建和 8 花色截图验收」实施 |

## 4. 现状代码盘点

### 4.1 前端配置与持久化

| 文件 | 当前职责 | 本次影响 |
|---|---|---|
| `LubanAgentWebHost/web/src/pet/storage.ts` | 定义 `DogBreed`、`DEFAULT_SETTINGS.dogBreed`、`readDogBreed()`、`loadSettings()` | 替换联合类型、默认值和旧 ID 归一化 |
| `LubanAgentWebHost/web/src/pet/engine/core/catSkins.ts` | 定义 `DogBreedId`、`DogBreedConfig`、`DogTraits`、`DOG_BREEDS`、`DEFAULT_DOG_BREED` | 替换为 8 个花色配置，所有配置共用博美 `DogTraits` |
| `LubanAgentWebHost/web/src/pet/engineAdapter.ts` | `PetEngine.applySpecies()` 读取 `DOG_BREEDS[dogBreed]` 并调用 `setDogTraits()` | 增加未知 / 旧 ID 防御性兜底 |
| `LubanAgentWebHost/web/src/pages/settings/DeskPetTab.tsx` | 申请前草稿区和已领养设置区各有一份狗品种按钮；`loadProfile()` 回填 `/Pet/Mine` | 替换 UI 选项、增加花色提示、服务端旧值归一化与静默回写 |
| `LubanAgentWebHost/web/src/pet/DeskPet.tsx` | 本体引擎初始化 / 换皮；社交访客引擎在两个分支中使用 `play.breed` | 访客狗品种走统一归一化，避免旧在线数据直接强转 |
| `LubanAgentWebHost/web/src/i18n/locales/*.ts` | 14 个语言包各有 5 个旧狗品种文案 | 替换为 8 个花色文案和 1 个提示文案，保持键顺序一致 |
| `LubanAgentWebHost/web/src/styles.css` | `.segmented`、`.field-hint` 等设置页样式 | 如增加花色圆点，补充少量样式 |

### 4.2 后端与测试

| 文件 | 当前职责 | 本次影响 |
|---|---|---|
| `LubanAgentCore/PetSocial/PetProfile.cs` | 猫 / 狗品种白名单、默认值、`TryResolve()` 校验 | 狗白名单改为 8 个新 ID；狗旧 ID / 非法值归一化为 `cream` |
| `LubanAgentCore/Repositories/PetRepository.cs` | `UpsertAsync()` 调用 `PetProfile.TryResolve()` 后写入 `DbPet` | 不直接改；复用新的归一化规则 |
| `LubanAgentWebHost/Services/WebPetService.cs` | `GetMine()` 直接返回数据库中的 `Species` / `Breed`；`Claim()` 走仓储 | `GetMine()` 读取层归一化，避免旧库值直接下发 |
| `LubanAgentWebHost/Services/WebPetPresenceService.cs` | 在线心跳 `ReadBreed()` 维护独立狗白名单并回退 `pomeranian` | 改为新白名单 / `cream`，优先复用 `PetProfile` |
| `LubanAgent.Tests/WebPetServiceUnitTest.cs` | 现有狗品种测试使用 `husky`，并覆盖跨物种拒绝 | 更新为新花色、旧 ID 归一化和跨物种拒绝 |
| `LubanAgent.Tests/WebPetPresenceServiceUnitTest.cs` | 覆盖在线上报、查询、物种和 token 校验 | 补充狗花色 / 旧品种归一化测试 |

### 4.3 引擎与 shader 现状

- `catEngine3d.ts` 中没有硬编码 `husky`、`golden`、`german`、`tugou` 等品种 ID；狗体型由 `DogTraits` 驱动。
- `setDogTraits()` 会重建狗身体、耳朵、尾巴和吻部；本次所有花色传入相同 `DogTraits`，因此不会改变骨骼、步态和动画。
- 狗模式下 `uDogMask` 固定为 `1`，狗面罩 / 口鼻 / 脸颊浅色区域使用 `uLight`，其来源是皮肤配置的 `bellyBibColor`。因此：
  - 黑白花、黄白花、棕白花可通过浅色 `bellyBibColor` 得到白口鼻和白胸。
  - 纯黑款必须把 `bellyBibColor` 设为深色，避免狗面罩意外出现白色块。
  - `browMask` 全部为 `0`，不会出现哈士奇 / 德牧式眉点。
- `furShader3d.ts` 已支持 `solid`、`bicolor`、`tuxedo`、`calico` 等图案开关；第一版优先复用这些字段，不先改 shader。

## 5. 目标花色与初始配色

所有花色共用以下博美体型参数：

```ts
const POMERANIAN_DOG_TRAITS: DogTraits = {
  earStyle: 'erect',
  earScale: 0.84,
  tailStyle: 'curl',
  tailFluff: 1.0,
  legLength: 0.82,
  bodyLength: 0.90,
  bodyHeight: 0.92,
  tailLength: 0.94,
  mane: 1.0,
  muzzle: 0.95,
  headScale: 0.90,
  tongue: true,
  browMask: 0,
};
```

| 顺序 | 新 ID | 中文展示名 | 初始主色 | 初始辅色 / 胸毛 | 图案与面部策略 |
|---:|---|---|---|---|---|
| 1 | `cream` | 奶油黄 | `#E7B05A` | `#F7D9A4` / `#FBECCD` | 默认博美暖黄，浅色胸毛和口鼻 |
| 2 | `white` | 纯白 | `#F4F1EA` | `#FFFFFF` / `#FFFFFF` | 白色被毛，浅灰轮廓和耳内粉色 |
| 3 | `black` | 纯黑 | `#242322` | `#3A3734` / `#2B2927` | 深色胸毛避免白面罩，琥珀色眼睛保证面部可读 |
| 4 | `black_white` | 黑白花 | `#262524` | `#F6F2EA` / `#F8F5EE` | 黑背、白胸、白口鼻、白爪和尾尖 |
| 5 | `cream_white` | 黄白花 | `#E6B35F` | `#F8E3BD` / `#FFF4DD` | 奶油黄主体，白色胸毛、口鼻和爪 |
| 6 | `brown_white` | 棕白花 | `#7A4A2E` | `#F3E4D2` / `#F7EAD9` | 巧克力棕主体，白色胸毛、口鼻和爪 |
| 7 | `calico` | 三花 | `#F6F0E6` | `#3A3533` / `#C8793F` | 白底 + 黑 / 橙斑块，复用 `calico` 图案 |
| 8 | `silver` | 银灰 | `#9B9A96` | `#D8D6D0` / `#ECE9E2` | 银灰主体，浅灰胸毛、耳尖和尾尖 |

以上 hex 是首版配置值，最终以 8 花色截图验收为准；允许在不改变 ID 和数量的前提下微调颜色。

## 6. 前端详细设计

### 6.1 `storage.ts`：类型、默认值和本地迁移

将狗品种类型改为：

```ts
export const DOG_BREED_IDS = [
  'cream',
  'white',
  'black',
  'black_white',
  'cream_white',
  'brown_white',
  'calico',
  'silver',
] as const;

export type DogBreed = (typeof DOG_BREED_IDS)[number];
```

新增统一归一化函数：

```ts
const LEGACY_DOG_BREEDS = new Set([
  'pomeranian',
  'husky',
  'golden',
  'german',
  'tugou',
]);

export function normalizeDogBreed(value: unknown): DogBreed {
  if (typeof value === 'string' && (DOG_BREED_IDS as readonly string[]).includes(value)) {
    return value as DogBreed;
  }
  // 旧品种、空值、非法值、未知社交数据均统一回退奶油黄。
  return 'cream';
}
```

`DEFAULT_SETTINGS.dogBreed` 从 `pomeranian` 改为 `cream`。`readDogBreed()` 改为调用 `normalizeDogBreed()`，使 `loadSettings()` 自动完成本地旧配置迁移。

### 6.2 `catSkins.ts`：8 个花色配置

- `DogBreedId` 复用 `storage.ts` 导出的 `DogBreed`，避免两处联合类型漂移。
- `DEFAULT_DOG_BREED` 改为 `'cream'`。
- 删除旧的 `husky`、`golden`、`german`、`tugou` 配置；`pomeranian` 配置重命名 / 替换为 `cream`。
- 抽取 `POMERANIAN_DOG_TRAITS`，8 个 `DogBreedConfig.dog` 全部引用同一对象。
- 若 `ERECT_DOG` 在删除旧配置后无其他引用，则一并删除，避免保留死代码。
- 每个花色都必须提供 `CatSkinConfig` 必需的眼睛、鼻子、嘴、耳、尾和毛色字段，避免 `resolveCustomSkin()` 回退到猫默认色。

### 6.3 `engineAdapter.ts`：防御性兜底

`applySpecies()` 中狗配置读取改为：

```ts
const dog = DOG_BREEDS[dogBreed] ?? DOG_BREEDS.cream;
const base: CatSkinConfig = species === 'dog' ? dog : CAT_BREEDS[breed];
```

这样即使访客在线数据仍携带旧 ID，也不会因为 `DOG_BREEDS[dogBreed]` 为 `undefined` 而在 `dog.dog` 处抛错。

### 6.4 `DeskPetTab.tsx`：设置页 UI

`DOG_BREEDS_UI` 改为 8 项，每项包含新 ID 和对应 i18n key。申请前草稿区与已领养设置区继续共用该数组，避免两处选项不一致。

UI 调整：

- 区块标题使用 `settings.deskPet.dogBreed`，中文文案改为「狗花色」。
- 标题下新增提示 `settings.deskPet.dogCoatHint`：「所有花色均使用博美体型，仅切换毛色与花纹。」
- 推荐在按钮文字前增加小色块，颜色取 `DOG_BREEDS[breed.id].furColor`；深色块使用浅色描边，浅色块使用深色描边。
- 色块样式新增到 `styles.css`，例如 `.dog-coat-dot`，不改变现有 `.segmented` 布局。

`loadProfile()` 回填服务端档案时：

1. 狗物种使用 `normalizeDogBreed(mine.breed)`。
2. 若服务端返回旧 ID 或非法 ID，本地设置先归一化为 `cream`。
3. 当 `mine.breed` 与归一化结果不一致时，静默调用 `persistProfile('dog', 'cream', true)` 回写一次。
4. 猫物种逻辑保持不变。

### 6.5 `DeskPet.tsx`：本体与社交访客

- 本体引擎初始化和设置变化换皮仍使用 `props.settings.dogBreed`；该值已经由 `loadSettings()` 归一化。
- 两个访客引擎分支（已有访客换皮、新建访客引擎）都改为：

```ts
const breed =
  species === 'dog'
    ? normalizeDogBreed(play.breed)
    : (play.breed as CatBreedId) || DEFAULT_CAT_BREED;
```

- `skinKey` 仍为 `${species}|${catBreed}|${dogBreed}`，不需要改变换皮触发机制。

### 6.6 i18n

`src/i18n/check.mjs` 要求 14 个语言包的键数量、顺序和占位符与 `zh-CN.ts` 完全一致。因此必须：

1. 在 `zh-CN.ts` 中把旧的 5 个 `settings.deskPet.dogBreed.*` 键替换为 8 个新花色键。
2. 在 `settings.deskPet.dogBreed` 后插入 `settings.deskPet.dogCoatHint`。
3. 同步修改 `en`、`zh-TW`、`ja`、`ko`、`es`、`it`、`pt`、`ru`、`tr`、`az`、`id`、`pl`、`th`。
4. 运行 `npm run i18n:check`，确认 14 个语言包键数量和顺序一致。

## 7. 后端详细设计

### 7.1 `PetProfile.cs`：权威白名单与兼容归一化

- `DefaultDogBreed` 从 `pomeranian` 改为 `cream`。
- `DogBreeds` 白名单改为 8 个新 ID。
- 猫白名单保持不变。

`TryResolve()` 的狗物种规则调整为：

1. 物种必须是 `cat` 或 `dog`，否则返回 `false`。
2. 猫物种继续保持严格校验：输入品种不在猫白名单中则返回 `false`，例如 `cat + husky` 仍被拒绝。
3. 狗物种：
   - 输入品种是非空新 ID：使用该 ID。
   - 输入品种是旧狗 ID 或任意非空非法值：归一化为 `cream`，返回 `true`。
   - 输入品种为空：优先使用已有档案中的合法狗品种；旧库值不在新白名单时回退 `cream`。
4. 空物种仍按现有逻辑默认 `cat`，避免影响只传名字的旧调用方。

该规则意味着狗物种的旧客户端调用 `/Pet/Claim` 不会因旧品种 ID 得到 400，而是成功保存为 `cream`；跨物种组合仍被拒绝。

### 7.2 `WebPetService.GetMine()`：读取层归一化

`GetMine()` 目前直接返回数据库中的 `pet.Species` 和 `pet.Breed`。改造后在返回 DTO 前调用 `PetProfile.TryResolve()` 做读取归一化：

- 合法新值原样返回。
- 旧狗品种返回 `cream`。
- 极端情况下解析失败时，按物种回退到 `tabby` 或 `cream`。

该处理不写数据库，也不做 schema 迁移；下一次 `/Pet/Claim` 成功时会把 `cream` 写入 `ai_pet.Breed`。

### 7.3 `WebPetPresenceService.cs`：在线心跳白名单

- `DogBreedIds` 更新为 8 个新 ID，默认回退值改为 `cream`。
- 优先复用 `PetProfile.TryResolve()`，避免 `PetProfile` 与 presence 服务维护两份白名单。
- 若实现时发现静态依赖或测试构造不适合复用，则保留 `ReadBreed()` 私有白名单，但必须与 `PetProfile` 和前端 `DOG_BREEDS` 保持一致。
- 旧心跳中的 `husky` 等狗品种会在 presence 上报时归一化为 `cream`，访客前端不会拿到旧 ID。

### 7.4 数据库与仓储

- `DbPet.Breed` 为 `Length = 32` 的字符串列，8 个新 ID 均远短于 32，不需要迁移。
- `PetRepository.UpsertAsync()` 已通过 `PetProfile.TryResolve()` 校验，不需要改表结构。
- 不执行批量 SQL 更新；旧行在用户下次打开设置、切换花色或心跳 / 读取链路中逐步归一化。

## 8. 着色与渲染策略

### 8.1 第一版优先使用现有字段

| 花色类型 | 推荐配置 |
|---|---|
| 纯色款 | `pattern: 'solid'` + `furColor` + 必要的 `bellyBibColor` |
| 黑白花 / 黄白花 / 棕白花 | `pattern: 'bicolor'` 或 `tuxedo`，配合 `bellyBibColor`、`maskColor`、`pawColor`、`tailTipColor` |
| 三花 | `pattern: 'calico'` + `calicoPatchColor` + `maskColor` |
| 银灰 | 低饱和灰主色 + 浅灰胸毛、耳尖和尾尖 |

### 8.2 已知 shader 风险

- `uDogMask` 对所有狗模式固定开启，狗面罩颜色来自 `bellyBibColor`；纯黑款必须使用深色胸毛，否则会出现意外白口鼻。
- `bicolor` / `tuxedo` 会同时影响胸毛、口鼻、腿部和尾尖，可能产生比预期更多的白色区域；截图验收时需要重点检查白爪和白腿。
- `calico` 斑块位置最初按猫科头身坐标设计，套到狗的四足躯干后可能需要微调。
- 若现有 uniform 无法稳定表达狗花色，优先使用 `CatSpot` / `uSpotCount` 自定义斑点；只有该能力不足时才在 `furShader3d.ts` 增加狗专用掩码。

## 9. 测试计划

### 9.1 前端自动化

- `npx tsc --noEmit`
- `npm run i18n:check`
- `npm run build`

### 9.2 后端自动化

更新 `LubanAgent.Tests/WebPetServiceUnitTest.cs`：

- `Claim` 狗 `black_white` 后落库并可由 `GetMine()` 读回。
- 旧 ID `pomeranian`、`husky`、`golden`、`german`、`tugou` 调用 `Claim` 后均归一化为 `cream`。
- 狗空品种默认 `cream`；已有合法狗品种在空入参时保留。
- 猫物种传 `black_white` 等狗花色仍抛出 `ArgumentException`。
- `PetProfile.TryResolve()` 的狗旧值 / 非法值返回 `true` 且规范化为 `cream`，猫跨物种组合仍返回 `false`。

更新 `LubanAgent.Tests/WebPetPresenceServiceUnitTest.cs`：

- 狗 `black_white` 心跳上报后好友 DTO 保留该品种。
- 旧狗品种 `husky` 心跳上报后归一化为 `cream`。
- 非法狗品种回退 `cream`。
- 猫品种逻辑不回归。

运行：

```powershell
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests
```

### 9.3 视觉验收

使用临时 Vite 调试页和 `PetEngine` 真实适配层，对 8 款花色分别截取：

- 正面坐姿。
- 侧面坐姿。
- 朝左行走。
- 朝右行走。
- 必要时补充站立 / 转头帧。

重点检查：

1. 所有花色均为博美体型、立耳、卷尾，不出现金毛垂耳或德牧长身。
2. 纯黑款眼睛和面部清晰，没有意外白色面罩。
3. 黑白花、黄白花、棕白花的白胸、白口鼻、白爪位置自然。
4. 三花斑块没有明显猫科贴片感或错位。
5. 银灰款在浅色桌面背景上轮廓清晰。
6. 走 / 跑时狗颈、尾巴和躯干不回退到此前修复前的问题。
7. 设置页 8 个按钮、选中态、色块和提示文案正常。
8. 旧本地配置和旧服务端档案不会导致白屏、引擎异常或访客配置缺失。

调试页和截图仅用于验收，完成后删除临时文件并停止 Vite 后台任务。

## 10. 实施顺序

1. **前端配置与 UI**
   - `storage.ts` 类型、默认值、归一化函数。
   - `catSkins.ts` 8 个花色和共享博美参数。
   - `DeskPetTab.tsx` 选项、提示、色块和样式。
   - 14 个语言包同步。
2. **适配层和旧数据迁移**
   - `engineAdapter.ts` 兜底。
   - `DeskPet.tsx` 访客品种归一化。
   - `DeskPetTab.tsx` 服务端档案回填和静默回写。
3. **后端白名单与测试**
   - `PetProfile.cs`。
   - `WebPetService.cs` 读取归一化。
   - `WebPetPresenceService.cs`。
   - 更新单元测试并运行 `dotnet test`。
4. **构建和 8 花色截图验收**
   - 前端类型检查、i18n、生产构建。
   - 临时调试页截图。
   - 清理临时文件，交付修改后的源码文件。

## 11. 验收标准

- 前端 `tsc`、`i18n:check`、`build` 全部通过。
- 后端 `dotnet build` 和 `dotnet test` 通过。
- 设置页狗物种下只显示 8 个花色，不再出现旧品种名称。
- 选择任意花色后，本体桌宠和在线访客均能正确渲染。
- 旧 localStorage 狗品种刷新后变为 `cream`。
- 旧服务端 `ai_pet.Breed` 为旧狗 ID 时，`/Pet/Mine` 和 presence 下发 `cream`；下次 Claim 后数据库写入 `cream`。
- 8 款花色截图中没有明显体型串种、面部缺失、颈尾异常或花色贴片错误。
- 临时调试文件和后台进程清理干净。

## 12. 风险与回滚

| 风险 | 影响 | 缓解 |
|---|---|---|
| 旧狗 ID 仍被旧版前端或访客缓存使用 | 引擎配置表找不到品种 | `engineAdapter` 兜底 `cream`；presence 和 `GetMine` 读取归一化 |
| 狗花色 shader 图案不符合预期 | 黑白花 / 三花视觉异常 | 先截图验收；优先用现有字段和自定义斑点，必要时最小 shader 补丁 |
| i18n 键顺序或数量不一致 | `npm run i18n:check` 失败 | 按 `zh-CN.ts` 顺序同步 14 个语言包并运行校验 |
| 后端狗非法值从拒绝改为容忍 | API 行为变化 | 仅对狗物种放宽；猫跨物种组合仍拒绝，并补充测试 |
| 旧数据库行未物理迁移 | 数据库仍保留旧 ID | 不做 schema 迁移；读取层和下次 Claim 逐步归一化 |
| 视觉截图与真实 GPU 有差异 | 软渲染截图不能完全代表桌面端 | 截图用于发现结构性问题，最终以用户实际运行效果为准 |

回滚方式：

- 前端回滚 `storage.ts`、`catSkins.ts`、`engineAdapter.ts`、`DeskPetTab.tsx`、`DeskPet.tsx`、语言包和样式。
- 后端回滚 `PetProfile.cs`、`WebPetService.cs`、`WebPetPresenceService.cs` 和测试。
- 数据库无需回滚 schema；已写入的 `cream` 字符串兼容旧版本读取（旧版本会把未知狗品种回退默认 `pomeranian`，但不会崩溃）。

## 13. 实施前代码审查记录

已对照当前仓库结构完成审查，结论如下：

1. `LubanAgentWebHost` 通过 `ProjectReference` 引用 `LubanAgentCore`，`WebPetPresenceService` 可以复用 `PetProfile`。
2. `LubanAgent.slnx` 包含 `LubanAgentCore`、`LubanAgentWebHost`、`LubanAgent.Tests` 等项目；本机 .NET SDK 为 11.0.100，可使用 `dotnet build LubanAgent.slnx`。
3. `npm run i18n:check` 会比对 14 个语言包的键数量、顺序和占位符，新增 / 删除键必须全量同步。
4. `catEngine3d.ts` 不依赖具体狗品种 ID，只依赖 `DogTraits`；本次不需要改引擎几何和动画。
5. 狗模式 `uDogMask` 固定开启，`bellyBibColor` 会影响狗面罩颜色；纯黑款必须显式配置深色胸毛。
6. `DeskPet.tsx` 有两个访客引擎创建 / 更新分支，均需接入统一归一化。
7. `WebPetService.GetMine()` 当前原样返回数据库品种，需要读取层归一化。
8. `WebPetPresenceService.ReadBreed()` 维护独立白名单，需要同步或改为复用 `PetProfile`。
9. `PetProfile.TryResolve()` 当前对非空非法输入会返回 `false`；狗物种兼容旧 ID 需要显式改为归一化到 `cream`，同时保留猫物种严格校验。
10. `PetRepository` 已通过 `PetProfile` 统一校验，`DbPet.Breed` 长度足够，不需要数据库迁移。
11. `DeskPetTab.loadProfile()` 当前先执行 `const breed = mine.breed || localBreed` 并直接 `update()`；若服务端返回旧狗 ID，`update()` 会把旧值写入本地设置。实施时必须先经过 `normalizeDogBreed()`，再调用 `update()` 和静默回写。
12. `DeskPetTab.persistProfile()` 已支持 `silent` 参数，旧档案归一化回写可直接复用，不需要新增接口。
13. `WebPetPresenceService` 已引用 `PetProfile` 所在的 Core 程序集，且 `ReadBreed()` 现有字符集 / 长度校验可由白名单输出安全值替代；复用 `PetProfile.TryResolve()` 不会引入外部依赖。

审查结论：方案与现有项目结构、前端数据流、后端校验链路和测试方式匹配，无阻塞性问题，可按第 10 节顺序实施。

## 14. 实施与验收记录

### 14.1 已落地改动

- 前端配置与 UI：
  - `web/src/pet/storage.ts`：新增 `DOG_BREED_IDS`、`DogBreed`、`normalizeDogBreed()`，默认狗花色改为 `cream`。
  - `web/src/pet/engine/core/catSkins.ts`：删除旧 5 个狗品种配置，新增共享博美 `POMERANIAN_DOG_TRAITS` 与 8 个花色配置。
  - `web/src/pages/settings/DeskPetTab.tsx`：设置页改为 8 个花色按钮，增加花色提示与圆点；`loadProfile()` 先归一化服务端狗品种，再写入本地设置，并在旧值 / 非法值被迁移时静默回写。
  - `web/src/styles.css`：新增 `.dog-coat-dot`，调整分段按钮间距。
  - 14 个语言包同步新增 `dogCoatHint` 与 8 个花色文案。
- 适配层与旧数据迁移：
  - `web/src/pet/engineAdapter.ts`：狗花色运行时归一化，未知 / 旧 ID 兜底 `cream`。
  - `web/src/pet/DeskPet.tsx`：两个社交访客引擎分支均使用 `normalizeDogBreed()`，避免旧访客数据直接强转。
- 后端白名单与测试：
  - `LubanAgentCore/PetSocial/PetProfile.cs`：狗白名单改为 8 个新 ID；狗物种的旧 ID、空值和非法值统一归一化到 `cream`，猫跨物种组合继续拒绝。
  - `LubanAgentWebHost/Services/WebPetService.cs`：`GetMine()` 读取层归一化旧狗品种，不立即写库。
  - `LubanAgentWebHost/Services/WebPetPresenceService.cs`：`ReadBreed()` 复用 `PetProfile.TryResolve()`，删除独立旧白名单。
  - `LubanAgent.Tests/WebPetServiceUnitTest.cs`、`WebPetPresenceServiceUnitTest.cs`：覆盖新花色、旧 ID 迁移、数据库旧行读取、presence 归一化和猫跨物种拒绝。

### 14.2 截图验收中发现并修复的问题

首轮截图发现狗花色 `black`、`white`、`calico` 与猫内置皮肤 ID 重名，`resolveFurPalette3D()` 会命中猫内置预设，导致狗三花眼睛被猫预设覆盖为绿色、纯黑 / 纯白配色也可能被猫预设改写。

修复方式：

1. `CatSkinConfig` 与 `ResolvedSkin` 增加可选 `dog` 结构参数字段。
2. `resolveCustomSkin()` 保留 `dog` 字段。
3. `resolveFurPalette3D()` 对狗皮肤跳过猫内置 ID 预设，统一走狗花色自定义调色板。

修复后重新截取 8 个花色的正面坐姿、侧面坐姿和朝左行走画面，确认：

- 8 款花色均使用同一博美基础体型、立耳和卷尾。
- 纯黑款琥珀色眼睛与粉色舌头可读，无意外白色面罩。
- 黑白花、黄白花、棕白花的白胸、白口鼻、白爪和尾尖位置正常。
- 三花为白底 + 黑 / 橙斑块，眼睛恢复为配置的棕琥珀色。
- 银灰款在浅色背景上轮廓清晰。
- 猫三花 / 狸花行走回归截图未出现第四轮已修复的颈部鬼畜。

### 14.3 验证命令与结果

```powershell
# 前端
Set-Location LubanAgentWebHost/web
npx tsc --noEmit
npm run i18n:check
npm run build

# 后端
Set-Location <仓库根目录>
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests --no-build
```

结果：

- 前端 `tsc --noEmit` 通过。
- `npm run i18n:check` 通过：14 个语言包，各 1194 条文案。
- `npm run build` 通过，产物输出到 `LubanAgentWebHost/wwwroot/assets/`。
- `dotnet build LubanAgent.slnx`：0 个错误；警告为仓库既有警告。
- `dotnet test LubanAgent.Tests --no-build`：1290 个测试全部通过。

临时 Vite 调试页 `pet-debug.html` / `pet-debug.ts` 已删除，Vite 后台任务已停止；截图仅保存在 Agent 工作区用于验收，未放入项目交付目录。

## 15. 参考图第二轮造型优化（2026-12-09）

### 15.1 参考图与目标

用户提供 `D:\Users\yswenli\Downloads\狗-坐.png`、`狗-走.png`、`狗-跑.png`、`狗-睡.png`。参考图的共同特征是：大圆头、大棕眼、白色短吻与胸毛、宽而圆钝的立耳、短粗四肢、大圆白爪、紧凑身体；行走/奔跑时尾巴从臀后向后上方自然抬起，坐姿尾巴落在身后地面并在尾尖轻卷，睡眠时为趴卧/侧躺。

本轮只调整所有狗花色共享的几何与姿态参数，不改变 8 花色 ID、后端白名单、旧数据归一化和社交协议。

### 15.2 已落地修改

| 文件 | 修改 |
|---|---|
| `web/src/pet/engine/core/catSkins.ts` | 共享狗参数调整为：耳倍率 `0.78`、腿长 `0.68`、体长 `0.88`、体高 `0.88`、尾长 `0.96`、吻部 `1.04`、头倍率 `0.94`；尾型从 over-back `curl` 改为更接近参考图的 `plume` 后伸尾。奶油黄补充浅爪色，纯黑使用深色爪，银灰去掉白色尾尖以贴近参考灰狗。 |
| `web/src/pet/engine/core/catEngine3d.ts` | 立耳几何加宽并缩短；狗尾曲线改为后伸、尾尖微翘；行走/奔跑按步态抬尾，坐姿尾巴压低到身后；加粗动态颈并新增胸前蓬松毛领扁球；加粗腿半径、放大爪部；激活此前未被调用的狗吻部椭球 `setMuzzle(1)`，并增大吻部体积与前伸量。 |
| `web/src/pet/engine/core/catEngine3d.ts` | 狗睡眠不再叠加猫式整体 `sleepRoll` 和猫式头壳睡眠目标，避免头身分离；睡眠复用狗既有伏卧通道，仅保留小幅低头、尾巴收拢和闭眼/Z 字表现。 |

### 15.3 本轮验证

```powershell
Set-Location LubanAgentWebHost/web
npx tsc --noEmit
npm run build
```

结果：

- `npx tsc --noEmit` 通过。
- `npm run build` 通过，最新产物为 `wwwroot/assets/DeskPet-wEA8gPUN.js` 与 `wwwroot/assets/index-CIRse4eZ.js`。
- 本轮未改后端和 14 个语言包；此前后端 `dotnet build`、1290 个测试和 `npm run i18n:check` 结果继续有效。
- 临时调试页已再次删除，Vite 调试服务已停止。

### 15.4 已知边界

参考图中的完全侧躺睡眠需要独立的狗睡眠骨骼/身体旋转通道；当前狗身体组与头部 `headMount` 不是同一父子层级，直接叠加整体侧滚会出现头、躯干和四肢脱节。本轮优先保证睡眠状态稳定、不出现破碎几何，保留闭眼、低头、伏卧和尾巴收拢；完整侧躺睡姿建议作为下一轮独立姿态任务处理。

## 16. 移除狗尾巴转圈并改为摸头反馈（2026-12-09）

### 16.1 变更原因

狗点击尾巴原实现为 `triggerTailChase()`：躯干绕竖轴旋转两圈、四肢叠加碎步摆动，实际冒烟中动作容易出现头颈、躯干和四肢关系异常。用户要求移除该转圈行为，改为与摸头一致的反馈。

### 16.2 落地范围

| 文件 | 修改 |
|---|---|
| `web/src/pet/engineAdapter.ts` | `tailTap()` 在狗物种下不再调用 `triggerTailChase()`，改为复用 `petHead(scale)`，即 `triggerWagDemo(2.0 * scale)` 的摇尾 + 开心叫声；猫仍走 `applyRemoteTap('tail')`。删除无调用方的 `play('chase')` 分支。 |
| `web/src/pet/DeskPet.tsx` | 狗点击尾巴后的行为情绪从 `curious` 改为 `happy`，与摸头反馈保持一致；猫仍为 `angry`。 |
| `web/src/pet/engine/core/catEngine3d.ts` | 删除 `triggerTailChase()`、`dogChaseStart/dogChaseDur` 状态、物种切换重置，以及 `applyDogPose()` 中的 `chaseT/chaseEnv/chaseSweep/bodyYaw` 转圈和腿部碎步叠加；保留打滚、抖毛、摇尾、坐卧和睡眠通道。 |
| `web/src/pet/storage.ts` | 更新 `tailPrank` 注释，说明狗尾巴点击复用摸头反馈，不再包含追尾转圈。 |
| `docs/实施设计-WebHost桌宠.md` | 同步交互表和犬类动作通道说明，避免文档继续描述已删除的 `triggerTailChase`。 |

### 16.3 验证

- `npx tsc --noEmit` 通过。
- `npm run build` 通过，最新桌宠产物为 `wwwroot/assets/DeskPet-C1njRZwG.js`，主入口为 `wwwroot/assets/index-QmX1DHHp.js`。
- 本轮未改后端、语言包和 8 花色白名单；此前的后端构建、1290 个测试和 i18n 检查结果继续有效。

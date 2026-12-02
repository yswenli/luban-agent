# 实施计划 · 桌宠交互按物种分化 + 交互族设置项

> 依据：`docs/superpowers/specs/2026-12-01-pet-interaction-species-design.md`（已裁决）。
> 目录：`luban-agent/LubanAgentWebHost/web`（验证命令都在此执行）。
> 纪律：只按锚点插入，不重排既有代码（并发会话在改 `catEngine3d.ts` / `DeskPet.tsx` / i18n）；不新建依赖并发会话未提交 API 的调用；不升包版本、不发包、不 push。
> 现状基线：`bfac831` + 本会话已改的 `behavior.ts` / `engineAdapter.ts` / `species.ts`（未提交）。

## 批次 A · 设置项地基（T1~T3）

### 任务 1：数据层三处同改
- `pet/storage.ts`：
  - `DeskPetSettings` 增 `touchPet: boolean`、`tailPrank: boolean`、`dragPhysics: boolean`、`temperament: Temperament`。
  - 新增 `export type Temperament = 'gentle' | 'normal' | 'lively';`
  - `DEFAULT_SETTINGS` 增四字段（`true/true/true/'normal'`）。
  - 新增 `readTemperament(value: unknown): Temperament`；`loadSettings` 用 `readBool` + `readTemperament` 兜底（**漏这步等于开关无效**）。
- 验证：`npx tsc --noEmit` 无新错。

### 任务 2：设置页控件
- `pages/settings/DeskPetTab.tsx`：在 `edgeDock` 之后、`showShadow` 之前插入
  - 3 条 `check-row`（`touchPet` / `tailPrank` / `dragPhysics`），`pointerInteract` 为 false 时前两条加 `is-disabled` class 并 `disabled`。
  - `temperament` 三档分段控件（照 `behaviorRate` 的 `seg` 写法）。
- 样式：`web/src/styles` 中 `check-row` 已有定义处补 `.check-row.is-disabled { opacity: .5; pointer-events: none; }`（找不到就加到桌宠设置段所在样式文件，仅新增规则）。
- 验证：`npx tsc --noEmit` + 设置页截图（切物种不跳变）。

### 任务 3：i18n 7 条 × 14 包
- 键：`settings.deskPet.touchPet` / `.tailPrank` / `.dragPhysics` / `.temperament` / `.temperament.gentle` / `.temperament.normal` / `.temperament.lively`。
- 锚点：各包 `settings.deskPet.edgeDock` 之后一次性插入 7 条（单锚点，减少并发冲突面）。
- 验证：`npm run i18n:check` → 14 包 × 1020 条。

## 批次 B · 引擎（T4~T5）

### 任务 4：命中细分（猫狗通用）
- `engine/core/catEngine3d.ts` 新增 `public hitTestRegionAtClientPoint(clientX, clientY): { zone: CatHitZone; region: 'upper' | 'lower' }`。
- 口径：复用 `hitTestCatZoneAtClientPoint` 取 `zone`；非 `body` 直接返回 `upper`；`body` 时再 raycast `petMeshes` 取首交点，与躯干包围盒中线比较世界 y（狗用 `dogBodyGroup`，猫用 `bodyMesh`，`Box3.setFromObject` 每次点击算一次）。
- **不改 `CatHitZone`**，不改 `applyRemoteTap`。
- 验证：preview 探针点躯干上/下部，返回 `upper`/`lower` 正确。

### 任务 5：犬类新姿态通道 + 头同步
- 新增目标值字段与缓动（照 `dogSitTarget/dogSitAmt`）：`dogBellyUpTarget/dogBellyUpAmt`、`dogRollUntil`（一次性，`triggerRoll`）、`dogChaseUntil`（一次性，`triggerTailChase`）、`dogShakeUntil`（一次性，`triggerShake`）。
- 公开方法：`setDogBellyUp(amt)`、`triggerTailChase(durSec=2.2)`、`triggerRoll(durSec=1.6)`、`triggerShake(durSec=0.9)`（均 `species !== 'dog'` 时直接返回）。
- `applyDogPose` 内：侧躺 `rotation.z = 1.30 * bellyUp`、打滚 `rotation.z = -Math.PI*2*progress`、追尾 `rotation.y = 2π*2*progress`、抖毛 `rotation.y ± 0.10*sin(t*40)`；腿在侧躺/打滚时收短（复用现有 `scaleY` 通道）。
- **头同步**：新增 `dogHeadYaw` / `dogHeadRoll`，在 `placeHeadAndCollar` 里与 `dogHeadDrop`/`dogHeadPitch` 一起应用（必须，否则躯干转、头不动）。
- `setSpecies` 里复位四个新通道（照现有 `dogBarkUntil` 等复位写法）。
- 验证：preview 分别触发 4 个动作各截图；确认头随躯干、爪不穿地（探针复核爪底世界 y）。

## 批次 C · 接线（T6~T7）

### 任务 6：适配层按物种分派
- `pet/engineAdapter.ts`：
  - `hitTestRegion(clientX, clientY)` 转发。
  - `play(action)` 增 `bellyUp` / `roll` / `chase` / `shake` 四个动作名映射（狗专用；猫收到则回 `sit`）。
  - `petLowerBack()` 之类的语义方法按 `this.species` 分派：猫 `setPurrIntensity` 渐强（外部由 `petHead` 已带呼噜，不重复），狗 `triggerWagDemo`。
- 验证：`npx tsc --noEmit`。

### 任务 7：外壳手势分叉
- `pet/DeskPet.tsx:handleTap` 单击分支按 `props.settings.species` 分叉（头/鼻/下巴/身体/肚子/尾巴），尾巴分支前置 `tailPrank` 判断。
- 双击分支：猫保持现三选一（权重接 `temperament`），狗改 `triggerBarkDemo`（头）/ `roll`（身体）。
- 新增**长按**（pointerdown 后 450ms 未移动且未抬起 → 抚摸一次，期间每 300ms 续一次；`touchPet` 关闭则不注册）与**滚轮**（`wheel` 监听，`passive:false` + `preventDefault`，节流 200ms；`touchPet` 控制）。
- 拖拽：`setDragging(true)` 后按 `species` 给不同反馈；松手时 `dragPhysics` 为真才调 `shake`；`pointerInteract` 关闭不影响拖拽（保持现状）。
- `temperament` 参与 `headTapWeights` 与双击权重、动作时长倍率（`behavior.interactTransient` 的时长）。
- 验证：preview 逐项点击/滚轮/长按，比对猫狗差异；关闭开关后对应手势无反应。

## 批次 D · 验证与文档（T8）

### 任务 8：全量验证
- `npx tsc --noEmit`、`npm run i18n:check`、`npm run build`。
- 预览页 8 张对比截图（猫/狗 × 点肚子/双击身体/滚轮/拖拽）+ 开关关闭复验 2 张。
- 停 `LubanAgentWebHost` 进程后 `dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests`。
- 更新 `docs/实施设计-WebHost桌宠.md`：新增小节（交互矩阵、设置项、偏离、验证），刷新 §10.3 行号表。
- 清理预览临时文件；提交（只提交本任务文件；并发会话的改动不进本提交）。
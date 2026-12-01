# 设计 · 桌宠喂食与洗澡效果（v2）

> 状态：待用户评审（2026-12-01 选定：喂食 A 鱼干小宴 + B 罐头大餐；洗澡 B 水盆擦洗 + C 泡泡浴）。
> 范围：`LubanAgentWebHost/web` 桌宠前端。不动后端、不加持久化、不改设置项、不新增右键菜单项（因此不新增 i18n 文案）。
> 行号以 2026-12-01 当前工作区为准；`catEngine3d.ts` 有并发会话在改，实施前须重新核对符号位置。

## 1. 目标与非目标

**目标**：右键菜单的「喂食 / 洗澡」从「几乎无表现」升级为 3–7 秒的小演出，四个维度齐全（道具、动作、镜头、氛围）；同一动作在两套之间轮换，避免每次一模一样。

**非目标**（明确不做）：

- 不做饥饿度 / 清洁度数值与成长等级（需要新的本地持久化与 UI，属另一期）。
- 不做右键二级菜单（菜单结构、i18n、外壳状态机全部不动）。
- 不新增音频**资源文件**：音效只用 WebAudio 合成（可新增合成函数，见 §9），不引入 mp3/wav。
- 不同步桌面端（Avalonia）桌宠；它若复用同一引擎需另行验证。

## 2. 触发与轮换

- 菜单与外壳不变：`DeskPet.tsx` 的 `runMenu('feed' | 'bath')` 仍是入口，调用 `PetEngine.feed()/bath()`（`engineAdapter.ts:418/423`）。
- 轮换状态放引擎实例：`lastFeedStyle: 'fish' | 'can'`、`lastBathStyle: 'basin' | 'bubble'`。
  - 首次：喂食 = 鱼干（`fish`），洗澡 = 水盆（`basin`）。
  - 之后每次取「另一套」，保证连续两次不重复。
  - **不写 `DeskPetSettings`**：`storage.ts` 的 `loadSettings` 是逐字段白名单，新增字段要同时改三处，能不加就不加。
- 互斥：任一演出开始前先 `resetStageProps()`——清掉 `feedGroup`、`huntGroup`、洗澡道具组、`feedItem`/`hunt`/`bath` 通道，防止连续点击叠加。
- 贴边躲藏：演出前由**外壳**退出躲藏（`DeskPet.tsx` 已有同款写法，见 `:950-952`），再触发；不要在引擎内改 peek，外壳的 `peekEdge` 会不同步。
- 入口拆分：菜单的 `PetEngine.feed()` 改调新增的 `triggerFeedDemo()`；`triggerEatFishDemo()` 保留原语义给待机动作使用（`engineAdapter.ts:221`），否则待机吃鱼也会被交替。
- 前置：`privacyMode` 直接 return。`startFeed` 已有守卫（`catEngine3d.ts:3636`），**`triggerBathDemo` 目前没有**（`:3372`），本次一并补上，否则隐私模式仍会演出。

## 3. 喂食 A · 鱼干小宴（4.5s）

| 维度 | 设计 |
|---|---|
| 道具 | 小银鱼（复用现有 `feedFishMesh`；**不缩放共享网格**，避免连带改变待机吃鱼的尺寸）+ 矮瓷碟（新增：开口圆柱 + 盘沿，复用 `furSystem.createMaterial('PAW')`） |
| 动作 | 猫：嗅两下（头低 8°）→ 低头「叼起」（鱼随头抬起 0.15、停 0.1s 再落回碟面；不做挂头骨骼）→ 三口咀嚼 → 舔爪洗脸；狗：整条吞下 → 仰头快嚼 → 舔嘴 → 尾巴快摇 |
| 镜头 | 起手推近 8%（`camPush=-0.08`），抬头时回 0；狗吞咽瞬间 2 帧轻微下压 |
| 氛围 | 收尾嘴边 `sparkle` ×2；猫呼噜 0.6s（`setPurrIntensity(0.5, 'normal')`），狗咀嚼用 `playSoftLand`（新增可选 volume 参数，默认音量偏高） |

实现要点：

- 新增 `feedChewAmt`：咀嚼时头部小幅上下 + 耳朵轻颤（并入 `targetEarPressL/R`），复用 `feedLickPhase` 驱动，结束归零。
- 碟子与鱼同属 `fish` 这一套：在 `startFeed` 的可见性切换里补上碟子（`feedItem === 'fish'` 时显示），`water`/`bone` 的既有待机行为不动。
- 吃完抬头后 0.8s 内给 `triggerGroomDemo()` 的舔爪脉冲（猫）；狗改成 `triggerWagDemo(1.2)`。
- 碟子作为 `feedGroup` 子节点，随 `feedItemAmt` 一起淡入淡出，不另设包络。

## 4. 喂食 B · 罐头大餐（5.0s）

| 维度 | 设计 |
|---|---|
| 道具 | 罐身（圆柱 + 两圈标签色带）+ 罐盖（薄圆柱，开盖时弹起 0.25、旋转半圈后淡出） |
| 动作 | 猫：罐盖「啵」地弹开 → 低头小口舔食 → 眯眼 → 舔鼻；狗：开盖后把脸埋进罐口 → 抬头带一圈碎屑 → 打嗝 |
| 镜头 | 开盖瞬间抬升 5°（`camLift=+5`，略俯视）→ 舔食时保持 → 收尾回正 |
| 氛围 | 开盖用 `playBoopSneeze()` 加 volume 缩放近似；舔食期间每 0.7s 从罐口升 1 颗 `sparkle`（最多 3 颗，升 0.25、寿命 1.2s） |

实现要点：

- 扩展 `startFeed` 的 item 联合：`'fish' | 'water' | 'bone' | 'can'`，罐头道具走 `ensureFeedProp` 同样的惰性构建。
- 相位：0–12% 靠近；12–20% 开盖（盖子弹起 + 淡出）；20–82% 舔食（复用现有 `feedLick`）；82–100% 抬头 + 舔鼻/打嗝。
- 狗版 `feedAmt` 加深 15%（脸埋进罐口），抬头时 `dust` ×2 表示碎屑。
- 猫尾巴：复用 `triggerTailRaise(1.5)`（`catEngine3d.ts:3253`），不做左右慢摆。
- 「舔鼻」用现有 blep 舌片（`blepMesh`，`:651`）短脉冲，不新增口腔通道。

## 5. 洗澡 B · 水盆擦洗（6.0s）

| 维度 | 设计 |
|---|---|
| 道具 | 浅水盆（内径 ≥0.84、外沿 0.90、壁高 0.22、水面 y≈0.10；水面用同色 `MeshBasicMaterial`；现有水碗材质是 `ensureFeedProp` 内的局部常量，不能直接复用）+ 海绵（小方块）+ 毛巾（薄盒面片）+ 泡沫团（3–4 个白色低模球） |
| 动作 | 猫：盆从下方升起（scale 0.2→1）→ 用 `setProne(amt)` 压低身体进盆 → 背上落水 → 海绵沿脊背走两趟 → 甩水（挤压 + 急促摆头）→ 毛巾擦背 → 抖毛蓬松；狗：坐下/前倾进盆（`setDogSit`）→ 落水 → 搓背 → `triggerShake` 甩水 → 毛巾擦 → 抖毛；「前爪搭盆沿」没有对应姿势通道，首期不做 |
| 镜头 | 盆滑入时拉远 6%（看全盆）→ 洗时推近头部 6% → 甩水瞬间 2 帧 ±0.01 抖动 → 收尾回正 |
| 氛围 | 落水 `sweat` ×6–8 + 泡沫团；落水声 `playSoftLand(0.5)`、擦背 `playTailFlick(false)`、收尾 `playYawn(species)`；猫全程呼噜 0.6，结束释放 |

实现要点：

- 新道具组挂 `catRoot` 下独立 group（随 `catRoot` 的 0.90 缩放）；内径 ≥0.84 才能容下身体（body 最大半径 0.80，见 `:1280`），外沿 0.90、盆壁 ≤0.22。
- 盆后壁（z 负侧）降到 0.10 或留缺口：尾巴向后伸出约 0.8–1.0，全高后壁会穿模。
- 猫压低身体用已有的 `setProne(amt)`（`:3791`）；「耳后压」需把 `bathEarPress` 并入 `targetEarPressL/R`（`:5443-5444`），首期可不做。
- 毛巾擦背是「面片沿脊背掠过两次」，不做布料模拟。
- 甩水：狗复用 `triggerShake`；猫没有甩水通道，用 `sSquash` 脉冲 + `sYaw.kick()` 一次急促摆头近似（与现有 `triggerBathDemo` 同思路）。
- `powerSave` 降级：只保留落水 2 滴 + 甩水，跳过海绵/毛巾/泡沫。

## 6. 洗澡 C · 泡泡浴（6.5s）

| 维度 | 设计 |
|---|---|
| 道具 | 浴盆（同 B，壁 0.22）+ 泡沫环（6–8 个白球沿半径 0.85–0.95 的环摆放、y 0.25–0.55；**不要放进身体内部**，body 半径 0.80）+ 泡泡（新 FX `bubble`：半透明白环 + 高光）+ 小黄鸭（可选彩蛋：黄球 + 喙） |
| 动作 | 猫：踏进盆 → 泡沫堆浮起遮住下半身 → 泡泡持续上浮破裂 → 眯眼享受（新增 `bathSquint` 并入 `targetDozeLid`）→ 顶一团泡沫抬头；狗：前倾扑进盆（新增 `bathPounce`，复用 hunt 扑击的**形状**，不是跳跃）→ 泡沫炸开 → 甩头 |
| 镜头 | 抬升 6°（`camLift=+6`，看清泡泡上升）+ 推近 6%（`camPush=-0.06`），缓慢回正 |
| 氛围 | `bubble` 每 0.6s 1 颗（最多 8 颗，升 0.35、寿命 1.6s，末 20% 放大破裂）+ 间断 `heart`；入水 `playSoftLand(0.5)`、泡泡破裂 `playTailFlick(false)`（volume 缩放）、猫呼噜 |

实现要点：

- 新 FX `bubble` 要同时改四处：`Fx3D.kind`、`getFxTexture`、`spawnFx`、`updateTransientFx` 的分支（与 §7.2 一致）。
- 泡沫环是围绕身体的环，不是实心半球：球的中心必须落在半径 0.85–0.95 上，否则会被 body（半径 0.80）挡住；镜头抬高时用前侧补几颗球遮挡交线。
- 狗扑盆复用 hunt 的扑击脉冲**形状**，但要独立成 `bathPounce` 通道（`huntPounce` 只在 hunt 分支里计算，不能直接借）；道具不能挂到 `huntGroup`。
- `powerSave` 降级：泡泡减半、跳过小黄鸭。

## 7. 引擎实现要点（易错处）

1. **新增道具一律走包络**：`xxxAmt` 每帧缓动 + `group.visible = amt > 0.004` + `scale = amt`，与 `feedGroup` 同款；不要在 `update()` 外直接改 `visible`/`scale`。
2. **新 FX 四处联动**：`Fx3D.kind` 联合（`catEngine3d.ts:74`）、`getFxTexture` 的联合 + 绘制（`:176`）、`spawnFx` 的参数类型（`:5104`）、`updateTransientFx` 的分支（`:6879`）。漏 `kind` 是编译错误；漏 update 分支则粒子不淡出/不缩放（到寿命才被移除）。
3. **相机不要事后叠加**：拟合在 `camKey` 变化时一次性 `camera.position.set(...)`（`:5168-5181`）。三个新通道必须并入 `camKey` 与 `dist`：`camPush`（按 `dist` 乘数，<0 拉近 / >0 拉远）、`camLift`（仰角度数）、`camShake`（瞬时位移），否则下一帧被覆盖。
4. **互斥与收尾**：`resetStageProps()` 在每次演出开始时清场（组隐藏 + 相关 `amt` 归零 + `feedUntil`/`huntUntil` 置 -100）；喂食沿用 `startFeed` 的 `nextIdleAct` 重排（`:3651`），**洗澡目前没有重排**（`triggerBathDemo` 里没有），本次补上，否则演出结束立刻被待机动作打断。
5. **猫狗落点差异**：`feedGroup` 挂在 `catRoot`、鱼在 z≈0.42；狗头更低，罐头/碟子按 `species` 微调 y/z。
6. **眯眼通道**：`targetDozeLid` 是每帧算出来的（`catEngine3d.ts:5437`），新增 `bathSquint` 必须并入该计算；不要直接调 `triggerDozeDemo`，它会与待机打盹状态互相覆盖。
7. **时长不乘 temperament**：喂食/洗澡沿用现状的固定时长，不与 `temperamentScale()`（`DeskPet.tsx:121`）相乘。
8. **不穿模（尺寸基准）**：`catRoot` 缩放 0.90，body 最大半径 0.80（`:1280`），即世界半宽 0.72。食物道具主体放 z 0.42–0.50；盆类**内径 ≥0.84、外沿 0.90、中心 z≈0.08、壁高 ≤0.22**（外沿前沿 local z≈0.98，仍在 `reqHalfW 1.56` 取景内）；任何道具不得低于地面 y=0。泡沫/泡泡材质用 `transparent:true, depthWrite:false`，避免与毛皮材质排序冲突。
9. **粒子坐标要跟宠**：`spawnFx` 把精灵加到 `scene`（`:5120`），现有洗澡用写死的世界坐标（`:3384`）。`catRoot` 会因贴边/姿态移动（`:5738-5746`），新泡泡/泡沫必须用 `catRoot` 或 `headMount` 的矩阵换算成世界坐标，否则贴边时错位。
10. **低功耗开关**：`PetEngine.setPowerSave` 目前只调 `setRenderScale(0.75)` 与 `setDprCap(1)`（`engineAdapter.ts:101-104`），引擎没有低功耗特效标志；本次新增 `setLowFx(on)` 并让 `setPowerSave` 同步调用，§5/§6 的降级表才落得了地。
11. **不进设置**：交替状态留在引擎实例，不动 `storage.ts` 白名单。
12. **贴边状态由外壳收口**：`peekEdge` 是 `DeskPet.tsx` 的模块级状态（`:145`），引擎只接收 `setPeekEdge`；演出前在外壳里清掉（参照 `:950-952`），否则盆/道具会被画布裁切、且交互门禁仍处于躲藏分支。

## 8. 数据流与生命周期

菜单点击 → `runMenu`（关菜单、停 motion、记录活动）→ `PetEngine.feed()/bath()` → 引擎演出；无网络、无持久化。演出期间保持 `wakeRendering()`；标签页隐藏时引擎本就暂停，不做补偿。

## 9. 错误处理与退化

- 音频未解锁/解码失败：现有 `play*` 都先取上下文并在失败时静默返回（`audio.ts` 各 `getReadyContext()` 分支），演出继续（纯视觉）。
- 音效实现形态：`playSoftLand` / `playBoopSneeze` / `playTailFlick` / `playBark` 等是 **WebAudio 振荡器合成**（`audio.ts` 里 9 处 `createOscillator`，另有若干一次性 buffer 源），不需要音频资源；只有呼噜与语音走预解码 buffer。本节要求的水声/泡泡声可直接新增合成函数，或复用现成合成音 + 可选 `volume` 缩放参数（新增参数，不改资源）。
- WebGL 上下文丢失：`handleContextRestored`（`:1229-1232`）只恢复 chroma key 并唤醒渲染，GPU 资源由 three.js 自动重传；**不存在道具重建流程**，新道具沿用惰性 `ensure*` 构建即可。
- `powerSave`：需要 §7.10 的 `setLowFx` 落地后按 §5、§6 的降级表执行。
- 连续点击：新演出先重置上一场，不叠加。
- 并发改动：动手前 `git status` 确认 `catEngine3d.ts` / `engineAdapter.ts` / `DeskPet.tsx` 没有其他会话的未提交改动。

## 10. 验证口径

- `npx tsc --noEmit` 0 错误（2026-12-01 实测当前基线 exit 0）；`catEngine3d.ts` 有并发改动，实施前重跑一次再动手。
- `npm run build` exit 0。
- `npm run i18n:check` 同键同数（本设计不新增文案，结果应与改动前一致）。
- 手动：猫 × 4 套 + 狗 × 4 套 = 8 次触发，逐套在起手/中段/收尾截图；确认道具不穿模、镜头不出安全区、powerSave 降级生效、连续点击不叠加。
- `dotnet build LubanAgent.slnx` + `dotnet test LubanAgent.Tests`（构建前确认 WebHost 进程已停）。

## 11. 风险与已知偏离

- 无新音频资源：水声/泡泡声优先用现有合成音 + volume 缩放近似；若新增水花/泡泡合成函数（推荐，`audio.ts` 已是振荡器合成，成本约两个函数），听感更好但不引入资源文件。
- 猫没有甩水通道，甩水用「挤压 + 急促摆头」近似。
- 泡沫堆遮下半身是视觉近似，不是模型级隐藏；镜头抬高时仍可能看到盆内壁与后腿交线。
- 盆后壁与尾巴可能穿模：已设计后壁降到 0.10，若仍可见穿模，改为后侧开缺口（两段圆弧）。
- 桌面端桌宠不在范围：若复用同一引擎，需单独验证道具与相机通道。
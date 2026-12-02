# 桌宠喂食与洗澡效果（v2）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把右键「喂食 / 洗澡」从几乎无表现升级为 4 套 3–7 秒的小演出（喂食鱼干/罐头，洗澡水盆/泡泡），每套都有道具、动作、镜头、氛围，并在两套之间轮换。

**Architecture:** 纯几何道具集中到新文件 `stageProps.ts`；时间轴、姿态、镜头、粒子留在 `catEngine3d.ts`；`engineAdapter.ts` 只改入口接线，`DeskPet.tsx` 只负责在演出前退出贴边躲藏。不新增后端、持久化、设置项、菜单项与文案。

**Tech Stack:** TypeScript 5.7、three.js 0.187、SolidJS（外壳）、Vite 6。

**Spec:** `docs/superpowers/specs/2026-12-01-pet-feed-bath-design.md`

## Global Constraints

- 改动范围仅 `LubanAgentWebHost/web/src/pet/**`；不动后端、`DeskPetSettings`、i18n 文案、右键菜单结构。
- 不新增音频资源文件；音效只用 WebAudio 合成（可给现有 `play*` 增加可选 `volumeScale`）。
- 尺寸基准：`catRoot` 缩放 0.90；body 最大半径 0.80（`catEngine3d.ts:1280`）；盆内径 ≥0.84、外沿 0.90、壁高 ≤0.22、中心 z≈0.08；食物道具 z 0.42–0.50。
- 低功耗：`setLowFx(true)` 时粒子减半/跳过非必要道具（§5、§6 的降级表）；30fps 上限不变。
- 两种动作都必须有 `privacyMode` 守卫；贴边状态由外壳退出后再演出。
- **不做 git 提交**：`catEngine3d.ts` 当前有其它会话的未提交改动，`git add` 会把别人的工作扫进提交。每个任务以 `npx tsc --noEmit` + `npm run build` + 手动验收为完成条件；提交由人类在并发改动合并后决定。
- 前端没有自动化测试框架（`package.json` 只有 dev/build/i18n:check）；本计划用「编译 + 构建 + 手动触发截图」代替单测，这是仓库既有做法。

## Review Focus

1. 连续点击同一/不同动作：不能叠加道具或残留道具。
2. 贴边躲藏（peek）状态触发：先回中，道具不能被画布裁切。
3. `powerSave` 打开：粒子降级、无异常。
4. `privacyMode`：喂食与洗澡都不演出。
5. 音频未解锁、切换物种、窗口缩放：静默失败、道具跟随 `catRoot` 不错位。

---

### Task 1: 舞台基础设施（复位 / 镜头通道 / 低功耗 / 入口接线）

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（字段、`resetStageProps`、`triggerFeedDemo`、相机拟合）
- Modify: `LubanAgentWebHost/web/src/pet/engineAdapter.ts:418-424`（`feed()` 改入口）、`:101-104`（`setPowerSave`）
- Modify: `LubanAgentWebHost/web/src/pet/DeskPet.tsx:555-565`（`runMenu` 先退出贴边）

**Interfaces:**
- Produces: `public setLowFx(on: boolean): void`；`public triggerFeedDemo(style?: 'fish' | 'can'): void`；`private resetStageProps(): void`；私有字段 `camPush: number`、`camLift: number`、`camShake: number`、`lowFx: boolean`。
- Consumes: 现有 `startFeed(item, durSec)`、`wakeRendering()`、`setPeekEdge(edge)`。

- [ ] **Step 1: 增加复位方法**

在 `catEngine3d.ts` 中新增 `private resetStageProps(): void`：隐藏 `feedGroup`/`huntGroup`/`bathGroup`（后者 Task 4 创建，先判空），`feedItem='none'`、`feedUntil=-100`、`huntUntil=-100`，`feedAmt/feedLickAmt/feedItemAmt=0`；洗澡相关字段先留空实现。

- [ ] **Step 2: 入口方法**

`public triggerFeedDemo(style?: 'fish' | 'can'): void`：调用 `resetStageProps()` 后 `this.startFeed(style ?? 'fish', style === 'can' ? 5.0 : 4.5)`。

`engineAdapter.ts` 的 `feed()` 改为 `this.engine.triggerFeedDemo()`；`bath()` 暂不变。

- [ ] **Step 3: 低功耗开关**

`public setLowFx(on: boolean): void { this.lowFx = on; this.wakeRendering(); }`；`engineAdapter.setPowerSave` 里同步调用 `this.engine.setLowFx(on)`。

- [ ] **Step 4: 相机通道**

在 `update()` 的相机拟合（`:5162-5183`）中：
- `const effEl = el + (this.camLift * Math.PI) / 180;`
- `const dist = Math.max(baseDist, aspectFitDist) / Math.max(0.25, this.renderScale) * (1 + this.camPush);`
- `camKey` 追加 `this.camPush.toFixed(3)|this.camLift.toFixed(2)|this.camShake.toFixed(4)`。
- `camera.position.set(...)` 之后叠加抖动：`camera.position.x += Math.sin(this.elapsed * 61) * this.camShake; camera.position.y += Math.cos(this.elapsed * 47) * this.camShake;`。

- [ ] **Step 5: 外壳退出贴边**

`DeskPet.tsx` 的 `runMenu` 在 `stopMotion()` 之后：若 `peekEdge !== null`，置空并 `engine?.setPeekEdge('none')`（参照 `:950-952`）。

- [ ] **Step 6: 验证**

Run: `npx tsc --noEmit` → 期望 exit 0。
Run: `npm run build` → 期望 exit 0。
手动：右键喂食仍是鱼（4.5s）、洗澡行为与改动前一致；把宠物拖到屏幕边缘贴边后右键喂食，宠物应先回中再吃。

- [ ] **Step 7: 记录（不提交）**

`git status` 确认未新增误改文件；按全局约束不执行 `git add`。

---

### Task 2: 道具模块 + 喂食 A（鱼干小宴）

**Files:**
- Create: `LubanAgentWebHost/web/src/pet/engine/core/stageProps.ts`
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（`ensureFeedProp`、吃食姿态、特效）
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/audio.ts:1131`（`playSoftLand` 加可选 `volumeScale`）

**Interfaces:**
- Produces: `createPlate(material: THREE.Material): THREE.Group`（磁盘：开口圆柱 + 盘沿）。
- Produces: `catAudio.playSoftLand(volumeScale?: number): void`（默认 1）。
- Consumes: Task 1 的 `triggerFeedDemo`、`resetStageProps`。

- [ ] **Step 1: 写道具构造**

`stageProps.ts`：`export function createPlate(material: THREE.Material): THREE.Group`，圆柱半径 0.18、高 0.02、盘沿 Torus 半径 0.18、管径 0.012，全部 `castShadow=false`。用 `THREE.MeshBasicMaterial` 或传入的材质。

- [ ] **Step 2: 接入鱼套**

`ensureFeedProp` 增加 `feedPlateMesh`（惰性创建，材质复用 `this.furSystem.createMaterial('PAW')`）；`startFeed` 的可见性切换里加 `this.feedPlateMesh.visible = item === 'fish'`；鱼保持原尺寸（**不缩放**）。

- [ ] **Step 3: 咀嚼通道**

新增 `private feedChewAmt = 0`：在 `updateFeed` 的 `feedAmt` 包络内，`u∈[0.35,0.75]` 时给 `targetPitch` 加 `Math.sin(this.feedLickPhase * 0.5) * 0.03 * this.feedChewAmt`；`feedChewAmt` 以 `approach(9, dt)` 跟随包络。

- [ ] **Step 4: 镜头与收尾**

镜头：喂食开始 0–0.12 段 `camPush` 0→-0.08，抬头（u>0.86）回 0。
收尾（`since > fd + 1.2`）：猫 `triggerGroomDemo()`、狗 `triggerWagDemo(1.2)`；嘴边 `spawnFx('sparkle', ...)` 两次（位置用 `catRoot.localToWorld` 换算，参照引擎里 `headMount.matrixWorld` 的 `z` 特效写法）。
氛围：猫开始时 `setPurrIntensity(0.5, 'normal')`，1.2s 后 `setPurrIntensity(0)`。

- [ ] **Step 5: 音效音量**

`audio.ts` 的 `playSoftLand(volumeScale = 1)`：把三处 gain 常量（`0.08`、`0.0001`）乘以 `clamp(volumeScale, 0, 1)`；狗咀嚼调用 `playSoftLand(0.5)`。

- [ ] **Step 6: 验证**

Run: `npx tsc --noEmit`、`npm run build` → exit 0。
手动：只验证鱼干一套（轮换在 Task 3 接入）：观察磁盘、咀嚼、舔爪、sparkle、镜头推近回正；确认待机 `eat` 仍是原尺寸鱼。

---

### Task 3: 喂食 B（罐头大餐）+ 轮换

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/stageProps.ts`（新增 `createCan`）
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（`feedItem` 联合、开盖相位、轮换）

**Interfaces:**
- Produces: `createCan(material: THREE.Material): { group: THREE.Group; lid: THREE.Mesh }`。
- Produces: `private nextFeedStyle(): 'fish' | 'can'`。
- Consumes: Task 2 的 `feedChewAmt` 与 sparkle 写法。

- [ ] **Step 1: 罐头道具**

`createCan`：罐身圆柱半径 0.10、高 0.14；两圈标签用薄圆柱（半径 0.101、高 0.03）；罐盖薄圆柱半径 0.10、高 0.008，放进 `group` 但单独返回 `lid` 引用。

- [ ] **Step 2: 扩展 item 与相位**

`feedItem` 联合改为 `'none' | 'fish' | 'water' | 'bone' | 'can'`；`ensureFeedProp('can')` 建罐；`startFeed` 可见性补 `can`。开盖相位：`u∈[0.12,0.20]` 时 `lid.position.y = lidBaseY + 0.25 * ease`、`lid.rotation.y = Math.PI * ease`、`lid.material.opacity = 1 - ease`（材质 `transparent:true`），之后 `lid.visible=false`。`ease` 用 `smoothstep(0,1,u)`，不要用 `+=` 累加（每帧会漂）。

- [ ] **Step 3: 轮换**

`private lastFeedStyle: 'fish' | 'can' = 'can'`；`nextFeedStyle()` 取反并返回；`triggerFeedDemo(style?)` 改为 `const target = style ?? this.nextFeedStyle();`。

- [ ] **Step 4: 氛围与狗版**

开盖时 `playBoopSneeze(0.5)`（给 `audio.ts` 的 `playBoopSneeze(volumeScale = 1)` 同样加缩放）；舔食期间每 0.7s `spawnFx('sparkle', ...)`，最多 3 颗；狗 `feedAmt` 目标乘 1.15，抬头时两颗 `dust`。

- [ ] **Step 5: 镜头**

开盖段（u 0.12–0.20）`camLift` 0→+5，舔食保持，u>0.86 回 0。

- [ ] **Step 6: 验证**

`npx tsc --noEmit`、`npm run build` → exit 0。
手动：右键两次，确认鱼干↔罐头交替、罐盖弹起淡出、香味 sparkle 不超过 3 颗、狗脸埋更深。

---

### Task 4: 洗澡 B（水盆擦洗）

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/stageProps.ts`（`createTub`/`createSponge`/`createTowel`/`createFoam`）
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（bath 状态机）
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/audio.ts`（`playTailFlick` 追加 `volumeScale`）

**Interfaces:**
- Produces: `createTub(material: THREE.Material, wall: number): { group: THREE.Group; water: THREE.Mesh }`；`createSponge(material): THREE.Mesh`；`createTowel(material): THREE.Mesh`；`createFoam(material, opts: { lowFx: boolean; ringRadius?: number; ballRadius?: number; count?: number }): THREE.Group`（默认 ringRadius 0.86、ballRadius 0.15、count 4，球心落在环上、y 0.20–0.55）。
- Produces: `public triggerBathDemo(style?: 'basin' | 'bubble', durSec?: number): void`；`private nextBathStyle(): 'basin' | 'bubble'`。
- Consumes: Task 1 的 `resetStageProps`、`camPush/camLift/camShake`、`lowFx`。

- [ ] **Step 1: 盆与道具**

`createTub`：开口圆柱内径 0.86、外沿 0.90、壁高 0.22（后侧半圆降到 0.10，用两段圆柱拼接，留尾巴缺口）；底盘圆盘；水面圆盘半径 0.84、y=0.10，`MeshBasicMaterial` 同色半透明。`createSponge` 0.12×0.06×0.08 方块；`createTowel` 0.9×0.02×0.5 薄盒；`createFoam(material, { lowFx })` 4 个球（半径 0.15）沿半径 0.86 的环摆放、y 0.20–0.30，`lowFx` 时减到 2 个（球心必须在环上，不能放进 body 内部）。

- [ ] **Step 2: 状态机**

`triggerBathDemo(style = this.nextBathStyle(), durSec = style === 'bubble' ? 6.5 : 6.0)`：`privacyMode` 直接 return；`resetStageProps()`；建 `bathGroup`（挂 `catRoot`）与所选道具；`bathPhase = elapsed`、`bathUntil = elapsed + durSec`；狗 `setDogSit(0.35)`；猫 `setProne(0.55)`；结束时恢复 `setProne(0)`/`setDogSit(0)` 并重排 `nextIdleAct = elapsed + durSec + 4`。

盆升起点：`bathGroup.position.y = -0.15`，随 `bathAmt` 回到 0，避免从身体中间长出来。

相位（`u = (t-bathPhase)/(bathUntil-bathPhase)`）：0–0.10 盆升起（`bathAmt` 0→1，scale 0.2→1）；0.10–0.22 进盆；0.22–0.55 落水（`sweat` 6–8 滴，位置由 `catRoot.localToWorld` 换算）+ 海绵沿脊背两趟；0.55–0.70 甩水（狗 `triggerShake(0.7)`；猫 `sSquash.kick(0.9)` + `sYaw.kick()`）；0.70–0.88 毛巾擦两趟；0.88–1.0 `sparkle` ×3 + 道具淡出。

- [ ] **Step 3: 镜头与音效**

镜头：0.02–0.10 `camPush=+0.06`（拉远看全盆）；0.22–0.55 `camPush=-0.06`；0.55–0.60 `camShake=0.01`；结束全部回 0。音效：落水 `playSoftLand(0.5)`、擦背 `playTailFlick(false, undefined, 0.4)`（`audio.ts` 的 `playTailFlick(escalated=false, onYowlStart?, volumeScale=1)`）、结束 `playYawn(species)`；猫呼噜 `setPurrIntensity(0.6, 'normal')`，结束 `setPurrIntensity(0)`。

- [ ] **Step 4: 降级**

`lowFx` 时：落水只 2 滴、跳过海绵/毛巾、泡沫 2 球。

- [ ] **Step 5: 验证**

`npx tsc --noEmit`、`npm run build` → exit 0。
手动：右键洗澡两次，确认水盆升起、猫进盆、狗坐下、甩水/毛巾/蓬松；贴边时先回中；隐私模式不演出；powerSave 下粒子减少。

---

### Task 5: 洗澡 C（泡泡浴）

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（FX、泡沫堆、眯眼、扑盆）

**Interfaces:**
- Consumes: Task 4 的 `bathGroup` 与状态机。
- Produces: `bubble` FX kind；`private bathSquint: number`；`private bathPounce: number`。

- [ ] **Step 1: 新 FX（四处）**

`Fx3D.kind`（`:74`）加 `'bubble'`；`getFxTexture`（`:176`）加分支：画半透明白色圆环 + 左上高光；`spawnFx`（`:5104`）联合加 `'bubble'`；`updateTransientFx`（`:6879`）加分支：速度不衰减（通用 `addScaledVector` 已负责位移，分支里**不要再加 y**）、`x = baseX + sin(u*3.2)*0.05`、`u>0.80` 时 `scale *= 1 + (u-0.8)*3` 且 `opacity = 1 - smoothstep(0.85,1,u)`，否则 `opacity = 0.85`。

- [ ] **Step 2: 泡泡浴舞台**

`triggerBathDemo('bubble')`：盆同 B；泡沫环用 `createFoam` 扩到 `ringRadius 0.90`、`ballRadius 0.18`、`count 8`，前侧补 2 颗遮挡交线；每 0.6s 从 `catRoot` 矩阵换算后的位置 `spawnFx('bubble', ...)`（最多 8 颗，`lowFx` 减半）；猫 `bathSquint` 以 `approach(6,dt)` 到 0.6，结束归零；狗在 `u=0.20` 触发 `bathPounce`（前倾脉冲，形似 hunt 的 `huntPounce`，独立变量）。

- [ ] **Step 3: 眯眼合并**

在 `targetDozeLid`（`:5437`）计算之后加一行：`targetDozeLid = Math.max(targetDozeLid, this.bathSquint * 0.6);`。

- [ ] **Step 4: 镜头**

`camLift = +6`（0.10→0.20 升起）、`camPush = -0.06`（同段），结束回 0；狗扑盆瞬间 `camShake=0.006` 两帧。

- [ ] **Step 5: 验证**

`npx tsc --noEmit`、`npm run build` → exit 0。
手动：右键洗澡两次切到泡泡浴；确认泡泡上浮/破裂、猫眯眼、狗前倾、泡沫遮住下半身、powerSave 泡泡减半。

---

### Task 6: 验收矩阵

**Files:** 无新增（只验证，必要时回改上述文件）

- [ ] **Step 1: 静态检查**

Run: `npx tsc --noEmit` → exit 0。
Run: `npm run build` → exit 0。
Run: `npm run i18n:check` → `14 个语言包，各 1044 条`（不新增文案，数量不变）。

- [ ] **Step 2: 手动矩阵（猫/狗 × 4 套）**

在设置里开启桌宠与「指针交互」，右键菜单连续点击：
- 喂食两次：鱼干 → 罐头；
- 洗澡两次：水盆 → 泡泡浴；
每套截「起手 / 中段 / 收尾」三张，共 24 张；检查道具不穿模、镜头不出画、镜头回正。

- [ ] **Step 3: Review Focus 逐项**

1) 连续快速点击 5 次：无叠加、无残影；
2) 拖到屏幕边缘贴边后触发：先回中、盆不被裁切；
3) 打开省电模式：粒子明显减少、无报错；
4) 打开隐私模式：喂食/洗澡都不演出；
5) 静音/未解锁音频、切换猫狗、缩放窗口：不报错、道具跟随。

- [ ] **Step 4: 记录结果**

把截图与结论写进 PR/提交说明（提交本身按全局约束交给人类）；如发现穿模，按 §7.8 的尺寸基准微调，不改变状态机。
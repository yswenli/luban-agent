# 实施计划 · 桌宠体验打磨（犬坐/进出叫/显隐切换/右键菜单/音频缓存/道具）

> 依据设计 `docs/superpowers/specs/2026-12-01-pet-ux-polish-design.md`（已定稿，用户「全按推荐」并确认 3 项口径）。
> 约束：只改本任务文件；工作区有其它会话未提交改动（`DeskPet.tsx` 的 `setTemperament` 等），`git add` 只加本任务文件，绝不扫入他人改动。不 `git push`。

## 待办（按依赖排序）

### Task 1 · 犬坐姿加深 + 尾巴盘左 + 狗尾可点击（`catEngine3d.ts`）
1. `applyDogPose`：`sitTheta = -0.42*sit` → `-0.66*sit`；配套后腿收拢 / `dogBodyGroup` 下沉按加深量微调，防穿地。
2. 尾巴段（`dogTailPivot`）：按 `dogSitAmt` 混入「盘左」姿态（叠加偏航 + 侧倾把尾巴绕到左侧），行走/站立保持原摆动。
3. 狗尾命中：`hitTestCatZoneAtClientPoint` 中，狗物种时对 `dogTailPivot` 的尾网格射线检测（或屏幕距离），命中优先返回 `'tail'`（复用 `applyRemoteTap('tail')`）。
4. 验证：CDP 截图坐姿明显、尾巴在左、点击尾巴触发 `tail`（`tailPoke`/甩尾）。

### Task 2 · 进出叫声对称（`catEngine3d.ts` + `engineAdapter.ts` + `DeskPet.tsx`）
1. 引擎：新增 `exitGreet()`（只按物种播一声，猫 `cat-happy-mew` / 狗 `dog-happy-bark1`，带 `onFallback`，不改姿态）；`enterGreet` 复用 `triggerGreetDemo`。
2. 适配层：暴露 `enterGreet()/exitGreet()`（`entranceGreet` 兼容保留或改名）。
3. 外壳：`finishEntrance` 先 `behavior.start()` 再 `enterGreet()`（现状）；`playExit` 起始调 `exitGreet()`。
4. 验证：入场/退场各一声（猫/狗各一）。

### Task 3 · 关闭显示 / 切换宠物「先退再进」（`PetMount.tsx` + `DeskPet.tsx`）
1. `PetMount`：去 `<Show>` 即时卸载；状态机：未打开且隐藏→不挂载（懒加载）；`false→true`→挂载入场；`true→false`→保挂载、通知退场、`onExited` 后卸载；切物种→退场→换皮→入场不卸载。
2. `DeskPet`：读 `props.settings.visible` / `skinKey` 维护已呈现状态；`true→false` 走 `playExit`（`exitStarted` 去重，避免 `persist(visible:false)` 二次退场）；新增 `onExited` 回调 prop；首挂载 `visible=false` 不播入场。
3. 验证：关闭→退场后消失、再开→入场；切物种→退场→换皮→入场；右键退出仍正常。

### Task 4 · 右键菜单 分隔线/设置/静音（`DeskPet.tsx` + `pet.css` + i18n×14）
1. 菜单顺序：`喂食 / 洗澡 / ── / 设置 / 静音(或取消静音) / 退出`。
2. `runMenu` 扩 `settings`（`openSettings('desk-pet')`）、`mute`（`persist({sound:!sound})`）。
3. `pet.css` 增 `.desk-pet-menu-sep`。
4. i18n 14 包加 `settings.deskPet.menu.settings/mute/unmute`（中：设置/静音/取消静音）。
5. 验证：四项+分隔线渲染、设置定位到 desk-pet、静音切换 sound 且文案切换、`i18n:check` 通过。

### Task 5 · 音频页面缓存 Cache Storage 6h（`audio.ts`）
1. 新增 `fetchAudioWithCache(url, ttl=6h)`：命中未过期→`arrayBuffer`；否则 `fetch`→`ok` 才 `cache.put`（`x-cached-at` 头）→返回；并发去重；无 `caches`/配额失败降级。
2. `loadVoiceBuffer` 改用 `fetchAudioWithCache`。
3. 验证：第二次 reload 后 Network 不再请求 `/PetAsset`。

### Task 6 · 道具放大 ×1.8（`catEngine3d.ts`）
1. `ensureFeedProp`（鱼/碟/罐头/水碗/骨头）与 `ensureHuntProp`（老鼠/球）统一 ×1.8，按道具微调 `y/z` 防穿地/穿脸。
2. 验证：截图鱼/碗/骨头/老鼠/球明显变大不穿模。

### Task 7 · 验证收口
- `npx tsc --noEmit` 0；`npm run build` exit 0；`npm run i18n:check`（若存在）14 包同键同数。
- headless CDP 覆盖 Task 1–6 关键点；实机观察 **未运行**。
- 提交只含本任务源码 + spec/plan；不提交 `wwwroot`、临时验证台、他人改动。

## 风险 / 回滚
- 犬坐姿加深与尾巴盘左的角度需按 breed 微调（短腿 `pomeranian` 最易穿地）。
- Task 3 是最大回归面（入场/退场/切换/贴边/省电），先小步验证再合。
- 工作区并行改动：每步 `git add` 仅本任务文件。
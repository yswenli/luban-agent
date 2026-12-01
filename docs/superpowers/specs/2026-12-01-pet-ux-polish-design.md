# 设计 · 桌宠体验打磨（犬入场落座/进出叫声 · 显隐切换退进场 · 右键菜单 · 音频缓存 · 道具放大）

> 状态：待用户拍板。方案由用户「全按推荐」确定（1B / 2A / 3A / 4A / 5A），本文为落地 spec，写完先做**深度审查**（查可行性与正确性，有误即修、有疑即问），确认后再进 plan / 实现。
>
> 代码锚点均基于当前工作区；行号随编辑可能漂移，以「文件 + 符号」为准。

## 1. 目标

5 项打磨，全部落在桌宠前端（引擎 `catEngine3d.ts`、适配 `engineAdapter.ts`、外壳 `DeskPet.tsx`/`PetMount.tsx`、音频 `audio.ts`、i18n、`pet.css`），不碰后端：

1. 狗入场后坐下（与猫一致）；**进出场都按物种叫一声**（猫喵、狗旺）。
2. 关闭「显示宠物」与切换宠物（换物种）**先退场再进场**，与右键「退出」的退场动画一致。
3. 右键菜单在「退出」上方新增 `分隔线` / `设置` / `静音`。
4. 音频优先取**页面持久缓存**（默认 6 小时），不必每次从后端下载。
5. 猫的鱼/老鼠、狗的骨头/玩具等道具**太小**，放大到能看清。

## 2. 现状勘察（可核）

### 2.1 入场 / 退场 / 打招呼
- 入场 `playEntrance`（`DeskPet.tsx:451`）：`setGait(1)` 原地迈步 + 外壳位移缩放；结束 `finishEntrance`（`:490`）。
- `finishEntrance`：`setGait(0)` → `setFacing(0)` → `behavior.start()` → `engine.entranceGreet()`（`:499-504`）。
- `behavior.start()`（`behavior.ts`）→ `playAction('sit',0)` → 外壳 `play` 钩子 → `engine.play('sit')`。
- 适配 `PetEngine.play('sit')`（`engineAdapter.ts:280`）：`triggerWakeDemo()`；狗再 `setDogSit(1)`。
- 打招呼 `entranceGreet()`（`engineAdapter.ts:413`）→ `triggerGreetDemo`（`catEngine3d.ts:3339`）：猫「喵+竖尾+petting」；狗「旺叫 + 摇尾，保留坐姿」。
- **退场 `playExit`（`DeskPet.tsx:508`）全程无声音**；`play('walk') + setExitTurn(1)` 背对镜头走远。

### 2.2 犬「坐下」实测
- 用验证台实测（默认 `pomeranian`，`dogSitTarget`/`dogSitAmt`/`curAction`）：入场约 2.5s 起 `dogSitTarget=1`，约 3.5s `dogSitAmt=1`（完全坐下）。
- **结论：狗程序上确实会坐下**；但 `applyDogPose` 的 `sitTheta = -0.42*sit`（`catEngine3d.ts` `applyDogPose`）幅度较浅，短腿 `pomeranian` 尤其不明显 → 观感像「没坐」。属「坐姿幅度」，非「没触发」。

### 2.3 显隐 / 切物种
- `PetMount.tsx:36-37`：`<Show when={visible()}><DeskPet .../></Show>` —— 关闭开关 **立即卸载**，无退场动画。
- `DeskPet.tsx` 设置变化 `createEffect`（`:855-859`）：`species|breed` 变化 → `engine.applySpecies(...)` **原地换皮**，无退/进场动画。

### 2.4 右键菜单
- `DeskPet.tsx:1195-1218`：菜单项 `喂食/洗澡/退出`（`:1207/1210/1213`）；`runMenu`（`:555`）。
- i18n 键 `settings.deskPet.menu.feed|bath|exit`（`i18n/locales/zh-CN.ts:111-113`），共 14 个语言包。
- 设置打开入口：`openSettings(tabId)`（`lib/router`，`Settings.tsx:240` 有 `desk-pet` 页签）。

### 2.5 音频缓存
- `voiceUrl = /PetAsset/Asset?name=…`（`audio.ts:7`）；`fetchAudioArrayBuffer`（`:734`）直接 `fetch`。
- `loadVoiceBuffer`（`:1400`）用内存 `Map` `voiceBuffers`（`:54`）+ `voiceLoads`/`voiceRetryAt` 去重与 5s 重试；**刷新页面即重新下载**。

### 2.6 道具
- `ensureFeedProp`（`catEngine3d.ts:4090`）：鱼 `body.scale 0.115`、碟、罐头、水碗（wall 半径 0.150）、骨头（`:4157`）。
- `ensureHuntProp`（`:3873`）：老鼠 / 皮球。

## 3. 设计

### 3.1 犬入场落座 + 进出叫声（方案 1B：对称招呼通道）

- 新增引擎对称通道（`catEngine3d.ts`）：
  - `enterGreet()`：等价现 `triggerGreetDemo`（猫喵+竖尾 / 狗旺+摇尾，狗保留坐姿）。
  - `exitGreet()`：只播一声物种叫声（猫 `cat-happy-mew`、狗 `dog-happy-bark1`，带 `onFallback`），不改姿态。
  - 适配层 `engineAdapter.ts` 暴露 `enterGreet()/exitGreet()`（`entranceGreet` 改名/兼容保留）。
- 外壳接线（`DeskPet.tsx`）：
  - `finishEntrance` 继续先 `behavior.start()`（落座，狗 `setDogSit(1)`）再 `enterGreet()`——保持现有时序（先坐后叫）。
  - `playExit` 在 `engine?.play('walk')` 之前/之后调 `exitGreet()` 播一声。
- **犬坐姿加深**（已确认）：`applyDogPose` 的 `sitTheta` 由 `-0.42*sit` 加深到约 `-0.6~-0.7*sit`，前腿仍撑地、后躯下沉更明显；配套收拢后腿与降低 `dogBodyGroup`，避免加深后穿地。
- **犬坐姿尾巴盘左 + 可点击**（已确认）：
  - 坐姿时给 `dogTailPivot` 叠加基础偏航/侧倾，让尾巴绕到**左**侧贴着身体（叠加现有轻微摆动）；行走/站立时恢复原摆动。实现放在 `applyDogPose` 的尾巴段（`:7302-7310`），按 `dogSitAmt` 混入「盘左」姿态。
  - **可点击**：现 `tailHitMeshes`/`tailCurve` 只覆盖**猫尾**（`:685/786/5115-5121`），狗尾点击会被判成 `body`。需在 `hitTestCatZoneAtClientPoint` 中为**狗**新增尾命中：对 `dogTailPivot` 的尾巴网格做射线检测（这些网格已在 `petMeshes`，可单独取 `dogTailPivot.children` 射线）或按尾曲线附近的屏幕距离判定，命中返回 `'tail'`（复用现有 `applyRemoteTap('tail')` 反应）。
- 叫声受 autoplay 限制：首次需用户手势解锁（已有 `81a022f` 的手势解锁），入场第一声在没有手势前可能被浏览器拦住（预期内）。
- 猫尾原本就可点击（`tailCurve`/`tailHitMeshes`），本项不改变猫尾行为。

### 3.2 关闭显示 / 切换宠物：先退再进（方案 2A：外壳统一走退/进场动画）

- `PetMount.tsx`：去掉 `<Show when={visible()}>` 的**即时卸载**，改为「**退役完成再卸载**」的状态机（保留懒加载：隐藏且未打开时不挂引擎，避免空跑）：
  - `visible=false` 且未挂载 → 不渲染（保持懒加载，**不建引擎**）。
  - `visible` 由 `false→true` → 挂载 `DeskPet`，其首帧走 `playEntrance`（现状）。
  - `visible` 由 `true→false` → **保持挂载**，通知 `DeskPet` 播 `playExit`；退场动画结束（`onExited` 回调）后 `PetMount` 再卸载。
  - 切物种（已挂载时 `species|breed` 变化）→ `DeskPet` 先 `playExit` → `applySpecies` 换皮 → `playEntrance`（**不卸载引擎**）。
- `DeskPet.tsx`：
  - 读 `props.settings.visible` 与 `skinKey`，维护内部「已呈现」状态；`true→false` 走退出、`false→true` 走入场。
  - **首挂载若 `visible` 已为 false**（用户本就关了宠物）→ 不播入场、保持隐藏（由 `PetMount` 不挂载兜底，双保险）。
  - 右键退出 `playExit` 末尾 `persist({visible:false})` 会回写 `settings.visible=false` → 与「`true→false` 走退出」重合：用 `exitStarted` 门禁去重，**避免二次退场**。
  - 退/换皮/进场期间沿用 `entering()/exiting()/exitStarted` 屏蔽右键菜单与重复触发。
  - 新增 `onExited?: () => void` 回调 prop，供 `PetMount` 在退场结束后卸载。
- 省电/隐藏标签页语义不变（`document.hidden` 只停渲染，不触发退场）。

> 与 `playExit` 现状的差异：现 `playExit` 只用于右键退出且末帧 `persist({visible:false})`；改造后它成为「关闭显示/切换宠物」的统一退场，`persist` 时机不变，卸载交由 `PetMount` 依据 `onExited`。

### 3.3 右键菜单新增 分隔线 / 设置 / 静音（方案 3A）

- 菜单 DOM（`DeskPet.tsx:1207-1215`）顺序改为：`喂食 / 洗澡 / ──分隔线── / 设置 / 静音 / 退出`。
- `runMenu` 入参扩为 `'feed'|'bath'|'settings'|'mute'|'exit'`：
  - `settings` → `openSettings('desk-pet')`（`lib/router`）。
  - `mute` → `persist({ sound: !props.settings.sound })`；菜单项文案随状态：音效开时显示「静音」，已静音显示「取消静音」。
  - `exit` → `playExit()`（不变）。
- 分隔线：新增 `<div class="desk-pet-menu-sep" />`，样式加进 `pet.css`（细线 + 上下间距）。
- i18n：14 语言包各新增 `settings.deskPet.menu.settings` / `.mute` / `.unmute`（中文：设置 / 静音 / 取消静音）。

### 3.4 音频页面缓存（方案 4A：Cache Storage，默认 6h TTL）

- 在 `audio.ts` 新增 `fetchAudioWithCache(url, ttlMs = PET_AUDIO_CACHE_TTL_MS)`：
  - 安全上下文且 `typeof caches !== 'undefined'`：`const cache = await caches.open('pet-audio-v1')`；`const hit = await cache.match(url)`；命中且响应头 `x-cached-at` 距今 < TTL → `await hit.arrayBuffer()`。
  - miss/过期/无缓存能力：`const resp = await fetch(url)`；**`!resp.ok` 直接走失败重试（不缓存错误响应，401/500 绝不入缓存）**；`ok` 时取 `await resp.clone().arrayBuffer()`，`await cache.put(url, new Response(buf, { headers: { 'content-type': resp.headers.get('content-type') ?? 'audio/mpeg', 'x-cached-at': String(Date.now()) } }))`（`put` 抛异常如配额满 → 忽略，仍返回 buf）；最后返回 buf。
  - 并发去重：同一 url 在途用一个 `Map<url, Promise<ArrayBuffer>>` 合并，避免重复下载。
  - 失败走现有 5s 重试（`voiceRetryAt`）。
- `loadVoiceBuffer`（`:1414`）把 `fetchAudioArrayBuffer(voiceUrl(name))` 换成 `fetchAudioWithCache(voiceUrl(name))`。
- 常量：`PET_AUDIO_CACHE_TTL_MS = 6h`、缓存名 `pet-audio-v1`（升级用 v2 处理失效）。
- 非安全上下文（无 `caches`）直接联网，行为与现状一致。

### 3.5 道具放大（方案 5A：统一 ×1.8）

- `ensureFeedProp`：鱼 `body.scale` 0.115→约 0.207、鱼鳍/碟/罐头同步；水碗 `wall` 半径 0.150→约 0.27、`bottom/water` 半径同比；骨头（`:4157`）同比放大。
- `ensureHuntProp`：老鼠 / 皮球 同比 ×1.8。
- 同步微调：放大后各道具的 `position.y`（贴桌面）与 `position.z`（避免穿嘴/穿脸）需按比例上调，避免「变大后沉进地/戳进脸」。按道具分别核对一次。
- 上限：以「能一眼认出、且不超出爪/嘴活动范围」为准；若 1.8× 仍偏小再转 5B 逐项精调。

## 4. 验证口径

- `npx tsc --noEmit` 0 错误；`npm run build` exit 0；`npm run i18n:check`（若存在）14 包同键同数（+3 键）。
- headless Edge + CDP：
  - 犬入场：`dogSitTarget→1`、`dogSitAmt→1`、`enterGreet` 播叫声；退场 `exitGreet` 播叫声（猫/狗各一）。
  - 关闭显示 → 观察退场动画后再消失；再开启 → 入场动画。
  - 切物种 → 退场 → 换皮 → 入场（无硬切）。
  - 菜单：四项 + 分隔线渲染；`设置` 打开到 `desk-pet` 页签；`静音` 切换 `settings.sound` 且菜单文案切换。
  - 音频缓存：第二次 reload 后 Network 不再请求 `/PetAsset`（`caches.match` 命中）。
  - 道具：截图确认鱼/碗/骨头/老鼠/球明显变大且不穿模。
- 实机桌面观察 **未运行**（以实机验收为准）。

## 5. 已确认口径（用户 2026-12-01 拍板）

1. **犬坐姿**：加深（-0.42→约 -0.6~-0.7）；**尾巴盘到左侧 + 可点击**（新增狗尾命中返回 `tail`）。
2. **关闭显示资源策略**：**退场动画播完再卸载引擎**（`true→false` 走 `playExit`，`onExited` 后卸载；再次打开重新入场）。
3. **音频缓存**：Cache Storage、6h TTL、到点先播旧再后台静默刷新。
4. **道具**：先统一 ×1.8，按嘴/爪/地面微调 `y/z`；不够再 5B 精调。

## 6. 风险

- 犬坐姿加深后与地面/后腿的穿插需按 breed（尤其短腿 `pomeranian`）微调；尾巴盘左的偏航/侧倾角度需实测调，避免穿身/穿地。
- 狗尾命中新增的射线/屏幕距离判定要与身体命中区分开（尾巴在身体前方时优先判 `tail`），避免抢走 body 点击。
- 显隐/切物种改造涉及 `PetMount`↔`DeskPet` 协调与 `playExit` 的去重门禁，回归面覆盖入场/退场/切换/贴边/省电。
- 音频缓存在非安全上下文（无 `caches`）自动降级；`cache.put` 配额失败不影响播放。
- 工作区含其它会话的未提交改动（如 `DeskPet.tsx` 的 `setTemperament`），提交时只 add 本任务文件。
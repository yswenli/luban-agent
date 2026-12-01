# 实施计划 · 桌宠体验二次重设计（第一批：入场 / 右键 / 后台 / 音效 / 头尾）

> 依据：`docs/superpowers/specs/2026-12-01-pet-behavior-v2-design.md`（已裁决，方案 B）。
> 目录：`luban-agent/LubanAgentWebHost/web`（验证命令都在此执行）。
> 范围：只做第 1/2/3/5/6 项。第 4 项的抓球 / 啃骨头 / 睡姿与第 7 项品种几何参数**不在本批**。
> 纪律：按锚点插入，不重排既有代码；不升包版本、不发包、不 push。
>
> 状态：已实现（2026-12-01）。下文为按实际落码修正后的版本，与初稿的差异已在各任务内注明。

## 任务 1：引擎比例与音效门控（`pet/engine/kuro/catEngine3d.ts`）

- 狗头缩小 10%（`applyContourGeometry`）：狗模式下 `ctrlPts` 中 `y >= 1.32` 的点整体 ×0.9，**缩放轴取 `HEAD_CY`（y=1.56）**——与 `headMount` 的缩放轴一致，避免头壳与脸相向不同轴缩放导致眼/鼻/耳浮离或陷进头里（初稿的「以颈部 1.32 为轴 + 位置补偏移」因此废弃）；`headMount.scale` 在同处按物种设 0.9。
- 狗尾加长 15%（`buildDogBody`）：`curlPts` / `plumePts` 的 `y`、`z` 乘 `DOG_TAIL_LENGTH = 1.15`，球半径表不动（变长不变粗）。尾根点相对枢轴只偏移 0.02，×1.15 后位移 3mm，仍有首球半径包住，不会脱体。
- 「竖尾巴」通道：新增 `tailHappyPts`（贴背后竖直上扬）、`tailRaiseAmt` / `tailRaiseUntil`、`public triggerTailRaise(durSec = 2.8)`（狗内部 no-op，走摇尾通道）；更新循环按 `tailRaiseUntil` 缓动 `tailRaiseAmt`，在尾巴点位插值里**紧跟** `sleepAmt` 之后叠加（被摸/被戳等既有通道仍可覆盖）；睡着、被拎、生气时自动让位。
- 入场招呼：新增 `public triggerGreetDemo(durSec = 2.6)`——猫喵叫 + 竖起尾巴；狗**保留坐姿**（不清 `dogSitTarget`）叫两声 + 摇尾。
- 洗澡：新增 `public triggerBathDemo(durSec = 1.4)`——背上落数滴 `sweat` 特效，狗接甩水通道、猫用清醒抖动的挤压弹簧近似；不新建浴盆/泡沫几何、不发声。
- 音效门控：`idleSec > 30` 的空闲呼噜 / 喘气加 `restVoice` 条件——`idleAct === null && feedAmt < 0.02 && huntAmt < 0.02 && gait.amt < 0.02`。走动、进食、抓猎、有待机小动作时不再无条件出声；坐/躺/睡仍可出声（睡眠呼噜/鼾声走 `sleepingVoice` 分支，不受影响）。

## 任务 2：适配层（`pet/engineAdapter.ts`）

- `entranceGreet()`：转发 `triggerGreetDemo`（猫喵叫竖尾 / 狗坐姿叫+摇尾）。
- `feed()`：`triggerEatFishDemo()`（猫鱼 / 狗暂用同一通道，骨头道具留第二批）。
- `bath()`：`triggerBathDemo()`（水滴 + 甩毛）；不发声、不新建浴盆。

## 任务 3：外壳（`pet/DeskPet.tsx`）

- **入场**：`playEntrance()` 在首帧 `engine.start()` 后调用：
  1. 宿主叠加 `scale 0.62 → 1`、纵向 `dy → 0`（`transition` 信号 + 逐帧 rAF，`transform-origin: 50% 100%` 保证脚底不动）；同列上方空间不足时压缩 `dy`；
  2. `engine.setGait(1, GAIT_WALK)` 原地迈步（不调 `play('walk')`，避免触发漫游位移抢坐标）；
  3. `ENTRANCE_MS` 后 `setGait(0)` → `setFacing(0)` → 先 `behavior.start()`（内部落座）→ 再 `entranceGreet()`；顺序不能反——`behavior.start()` 的 `play('sit')` 会走猫的 `triggerWakeDemo` 清掉 petting 通道，放在招呼之后会把刚开的呼噜/眯眼冲掉；
  4. 入场期间宿主 `pointer-events: none`，动画不被打断；`prefers-reduced-motion` 时跳过位移/缩放但仍落座 + 招呼；已贴边躲藏（`peekEdge !== null`）时整段跳过，避免声音从屏幕外传来。
  - 入场只在组件挂载时播（spec §5：每次加载都播）。
- **右键菜单**：`menu` 信号存视口坐标（按 `MENU_W/MENU_H` 夹进视口）；`onContextMenu` `preventDefault + stopPropagation`，`pointerInteract` 关闭时不弹自绘菜单；`onPointerDown` / `onPointerUp` 对非左键直接返回，右键不会顺带唤醒宠物或抢指针；菜单容器拦截 `pointerdown` / `contextmenu`，避免穿透成拖拽或单击；`window` 冒泡阶段 pointerdown、Esc、窗口失焦关闭。三项：喂食 / 洗澡 / 退出。
- **退出**：1.2s 内宿主 `scale → 0.45`、上移、`opacity → 0`，到点 `persist({ visible: false })`，由 `PetMount` 卸载；`prefers-reduced-motion` 直接隐藏。
- **后台**：tick 只在 `powerSave && (document.hidden || !windowFocused)`（或拖拽中）跳过；非省电时失焦不再 `engine.stop()`，`visibilitychange` 只在 `!powerSave || windowFocused` 时 `start()`；设置页切换省电开关即时同步引擎启停。隐藏标签页的 rAF 由浏览器挂起，属硬限制（spec §3.3）。
- **音效一致性**：删除头部单击的两处 `catAudio.playSoftLand()`；删除身体单击 / 双击身体的 `catAudio.playTailFlick(false)`；**尾巴点击的外壳 `playTailFlick(false)` 也删除**——引擎 `applyRemoteTap('tail')` 内部已按连击次数播甩尾声/长嚎，外壳再补一次会叠音（初稿「尾巴点击保留」因此修正）。

## 任务 4：样式（`pet/pet.css`）

- 宿主 `transform-origin: 50% 100%`（脚底为轴）；入退场缩放/位移由 `DeskPet.tsx` 的 `transition` 信号写进 `transform`，CSS 只负责 `will-change` 与过渡节奏。
- `.desk-pet.entering` / `.desk-pet.exiting`：`pointer-events: none`；退场额外 `transition: none`，避免 CSS `opacity` 过渡与逐帧写值叠加。
- `.desk-pet-menu`（`position: fixed`、`z-index: 46`、深色圆角浮层、`backdrop-filter`）/ `.desk-pet-menu-item`（悬停高亮）/ `.danger`（退出用告警色）。
- `prefers-reduced-motion` 下取消 `.desk-pet` 过渡；JS 在 `prefersReducedMotion()` 时跳过入退场位移/缩放，但入场仍保留落座与招呼。

## 任务 5：i18n 3 键 × 14 包

- 键：`settings.deskPet.menu.feed` / `.bath` / `.exit`。
- 锚点：各包 `settings.deskPet.hint` 之后一次插入 3 条。
- 验证：`npm run i18n:check` → 14 包 × 1040 条。

## 验证

- 已运行（2026-12-01，最终状态）：`npm run i18n:check`（14 包 × 1040 条，exit 0）、`npm run build`（`✓ built in`，exit 0）、`dotnet build LubanAgent.slnx`（0 错误；`PluginPackageDir` + `OutDir` 重定向到临时目录，绕开运行中的宿主进程锁；因全量重编译出现 8 条既存 MSTest 分析器警告）、`dotnet test LubanAgent.Tests --no-build`（919/919，exit 0；正常输出目录被运行中的 `LubanAgentWebHost` 锁住，故复用同一份已构建程序集）。
- `npx tsc --noEmit`：本批源文件无错误；未跟踪的调试脚本 `web/src/pet/__quadpreview.ts` 有 2 条既存错误（`CAT_SKINS` 不存在、`HTMLDivElement` 传给 canvas），不属本批改动，未修。该文件与 `web/quad-preview.html`、`web/vite-quad.err|log` 为遗留调试产物，未删除。
- 实机（需用户确认）：刷新看入场；右键三项；切走窗口 / 省电开关对比；摸头/摸身体/点尾巴不再叠音；狗头尾比例。
- 未实机运行的项在交付说明里写「未运行」。

## 审查修复（2026-12-01 第二轮）

- 坐标竞争（审查 P2-1）：新增 `cancelGlide()`，并在 `startMotion` / `glideTo` / `onPointerDown` / `onPointerMove` 拖拽起手四处统一调用。原先仅 `startMotion` 取消缓动，`onPointerDown` 与拖拽起手只调 `stopMotion()`，缩放回位缓动（260ms）会与拖拽的 `setPos` 互相覆盖，表现为拖拽首帧回弹。
- 视口尺寸变化（审查列出的范围外问题，经确认补齐）：`onMount` 新增 `resize` 监听——先 `engine.resize()`，再 `clampPos` 收回视口；拖拽中与退场中跳过（坐标各有接管者），入退场期间直接落位（`setPos`）避免与 `transition` 缓动叠加，其余情况走 `glideTo` 并落盘 `x/y`。`onCleanup` 对应移除。
- 验证（本轮，全绿）：`npx tsc --noEmit` exit 0（调试残留 `__quadpreview.ts` 已由用户清理，原先 2 条既存错误随之消失）、`npm run build` exit 0、`npm run i18n:check` 14 包 × 1040 条 exit 0、`dotnet test LubanAgent.Tests` 919/919 exit 0。
- 仍需实机确认（未运行）：缩小窗口后宠物是否平滑收回；缩放缓动期间立即拖拽是否不再回弹。

## 审查修复（2026-12-01 第三轮：本批引入的两处视觉回归）

- **狗眼/鼻/嘴内陷**（`catEngine3d.ts` `surfaceZ()`）：狗头按 `DOG_HEAD_SCALE` 以 `HEAD_CY` 为轴缩 0.9 后，`radiusAtY()` 返回的已是缩小后的半径，而面部贴片的局部 `x/y` 仍是未缩坐标、贴片本身又在 `headMount` 下被缩同样倍率，导致算出的 `z` 偏小约 0.05（世界单位），整组五官陷进头壳。修法：`species === 'dog' && ly >= 1.32` 时把 `R` 除以 `DOG_HEAD_SCALE` 还原成未缩半径；`x` 与 `z` 同倍率缩放，按贴片局部坐标求的深度与头壳严格同轴。
- **猫走路头型不跟随**（`furShader3d.ts` `CAT_BODY` / `catEngine3d.ts` `deformCatBody`）：站姿只把 `headMount` 下移 `stanceHeadDrop = stance * 0.34`，但 Lathe 头段留在 1.32–1.98，脸滑到脖子上。修法：`setBodyDeform` 增加 `stanceDrop` 入参 → 新增 `uStanceDrop` uniform，顶点按头部权重 `headW` 整体平移头壳（头骨区不变形、颈段平滑过渡），旋转枢轴改为 `HEAD_CY - uStanceDrop`，保证 `rel` 与下沉前的相对坐标一致；`uStanceDrop = 0` 时逐帧与旧行为等价。
- 验证（2026-12-01，实机截图）：Edge headless + Vite 验证台截取 猫坐/猫走（正、侧）/狗坐/狗走 正常倍率与 2x；确认狗眼、鼻、嘴、腮红浮出毛面，猫走姿头脸随头壳整体下沉、无错位。`npx tsc --noEmit` exit 0、`npm run build` exit 0、`npm run i18n:check` 14 包 × 1040 条 exit 0、`dotnet test LubanAgent.Tests` 919/919 exit 0（`-p:OutDir` 指向 `LubanAgent.Tests/bin/review-out` 绕开运行中宿主的 `bin` 锁）。
- 实机观感项（未运行，需用户过目）：入场与退场衔接、右键菜单、狗颈肩台阶、竖尾。
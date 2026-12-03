# 桌宠动作代码深度审查规格（2026-12-03）

## 1. 背景与范围

- 用户要求：再次深度审查桌宠各种动作代码，确保无误；本轮只审查、先不改代码。
- 审查对象（当前工作区 + 最近提交 `1fd5808`、`5e35a86`）：
  - `LubanAgentWebHost/web/src/pet/DeskPet.tsx`
  - `LubanAgentWebHost/web/src/pet/behavior.ts`
  - `LubanAgentWebHost/web/src/pet/engineAdapter.ts`
  - `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`（sing/dance、音符 FX、名牌、待机小动作）
  - `LubanAgentWebHost/web/src/pet/petIntent.ts`
  - `LubanAgentWebHost/web/src/pet/command.ts`
  - `LubanAgentWebHost/web/src/pet/reminder.ts`
  - `LubanAgentWebHost/web/src/pages/Chat.tsx`（「宠物名，动作」入口）
  - `LubanAgentWebHost/web/src/pet/pet.css`、14 个语言包
- 不在范围（并行会话）：`LubanAgentCore/PetSocial/PetIntentMatcher.cs`、`LubanAgent.Tests/PetIntentMatcherUnitTest.cs`、`PetController`/`Program`。

## 2. 已核验基线（无问题项）

- `node node_modules/typescript/bin/tsc --noEmit`：退出码 0，无输出。
- `npm run i18n:check`：通过，14 个语言包各 1101 条文案。
- 动作时长对齐：`behavior.ts` 的 `ACTION_DURATION_MS` 与 `catEngine3d.ts` 各 `trigger*Demo` 默认时长一致（groom 3.4s、scratch 3.8s、yawn 2.5s、stretch 2.7s、knead 4.0s、eat 5.2s、drink 4.4s、hunt 6.0s、ball 5.4s、chew 4.6s、bark 1.4s、wag 2.6s、sniff 2.8s、sing 5.2s、dance 5.6s）。
- 访客静音链：`PetEngine(quiet)` → `engine.sfx()` 门控一次性音效、持续声槽不写、dispose 不释放共享纹理（`engineAdapter.ts:43-54`、`catEngine3d.ts:1010-1012`、`7039-7041`、`2958-2964`）。
- 名牌纹理生命周期：访客独立缓存键、`setOwnName` 换名释放、`dispose` 释放（`catEngine3d.ts:199-218`、`3971-3998`、`2958-2964`）。
- 配对交互锁：`visitingRole` 已为信号，配对结束立即重算 `.paired`，无需刷新页面（`DeskPet.tsx:249`、`1307`、`2374-2381`；提交 `1fd5808`）。
- 访客入退场站位冻结：`guestAnchor` 快照、resize 时只做视口夹取、缩放变化时刷新（`DeskPet.tsx:298-310`、`1082-1101`、`1756-1767`、`2044-2049`、`2366`）。
- sing/dance 引擎演出：音符触发序号、节拍 sparkle、嘴型与摇头通道均按包络运行，访客实例不发声（`catEngine3d.ts:6294-6333`、`6863-6888`）。

结论：大部分通道正确；发现 3 个可复现缺陷与 2 条观察项。

## 3. 问题清单

### P1［中］walk / run / travel / lie 不清理进行中的待机小动作

- 证据链：
  - `engineAdapter.ts:200-206` 的 `play()` 对 `walk`/`run`/`lie`/`travel` 跳过「复位持续通道」分支。
  - `catEngine3d.ts:4440-4448` 的 `setGait()` 只处理步态与睡眠唤醒，不清 `idleAct`。
  - `catEngine3d.ts:6202-6204`、`6294-6333` 的待机包络（groom/scratch/knead/yawn/stretch/doze/sing/dance）与步态无关，继续推进。
- 复现路径：
  1. 舔毛/抓痒/唱歌/跳舞期间输入「<宠物名>，跑」或「<宠物名>，走」：`petIntent.ts:179-187` → `behavior.interactTransient` → `engine.play('run'/'walk')`。
  2. 唱歌/跳舞期间隐藏桌宠：`DeskPet.tsx:739-740` 的 `runExitTransition` 直接 `engine.play('walk')`；此时行为层被 `exitStarted` 拦住，不会补 `play('sit')` 清场。
  3. 访客退场：`DeskPet.tsx:1198` 的 `leavingGuest.play('walk')` 同样可能落在双宠动作包络中段。
- 现象：边走边舔/边唱（嘴型、音符、sparkle 继续），或退场动画期间仍在表演。
- 方案：
  - A（推荐）：引擎新增 `cancelIdleAct()`（`idleAct = null`、`singNoteIndex = 0`、`danceBeat = -1`），在 `PetEngine.play()` 开头调用；包络沿既有平滑通道衰减，不硬切。
  - B：4 个动作改调 `triggerWakeDemo()`；复位范围过大（宠物抚摸、睡姿、道具等全清）。
  - C：在 `setGait()` 内统一清 `idleAct`；会影响入场、转身停顿、逃跑等所有步态入口，语义外溢。

### P2［中］做客中隐藏桌宠会闪回静止画面

- 证据链：
  - `DeskPet.tsx:1234-1247` `startAway()` 动画结束时写入 `opacity: 0` 并 `engine.stop()`。
  - `DeskPet.tsx:1974-1984` 设置隐藏时先 `endAway({ instant: true })`，随后走 `playExit`。
  - `DeskPet.tsx:1254-1268` `endAway()` 的 instant 分支提前 `return`，不重启引擎。
  - `pet.css:35-38` 的 `.desk-pet.away` 只关指针事件，不做视觉隐藏；`DeskPet.tsx:745` 的 `playExit` 把 `opacity` 拉回 1。
- 现象：隐藏瞬间宠物以最后一帧静止画面出现，再缩小淡出约 1.2s。
- 方案：
  - A（推荐）：隐藏时若处于做客态，`endAway({ instant: true })` 后直接 `persist({ visible: false })` + `props.onExited?.()`，跳过 `playExit`。
  - B：`endAway` 后重启引擎再播完整退场。
  - C：给 `.away` 增加视觉隐藏并调整 `playExit` 的起点。

### P3［低］入场动画期间执行指令会被 `finishEntrance` 覆盖

- 证据：`DeskPet.tsx:1548-1553` 的 `onPetCommand` 只守卫 `exitStarted`/`pairScene()`；`DeskPet.tsx:702-718` 的 `finishEntrance()` 无条件 `behavior.start()` + `entranceGreet()`。
- 现象：入场 1.6s 内执行的指令动作会被落座/招呼打断。
- 方案：
  - A：`onPetCommand` 增加 `entering()` 拒绝（指令落回普通聊天，不推荐）。
  - B（推荐）：检测 `entranceActive` 时先 `cancelEntrance()` + `setTransition(null)`，再执行指令。
  - C：把指令排队到 `finishEntrance` 后执行（复杂度高）。

### 观察项（默认不修改）

- O1：首次跳舞/唱歌经 `interactTransient(..., 'happy')` 会先触发 `mood('happy')` → `triggerHappyDemo`/`triggerWagDemo` 发声（`catEngine3d.ts:3314-3339`），与提交 `5e35a86` 中「dance 不发声」的表述不完全一致；是否保留开场情绪音需产品确认。
- O2：`getSleepStatus().sleepAfterSec` 返回 18（`catEngine3d.ts:3216-3222`），而内部入睡判定为 20（`catEngine3d.ts:6037`）；当前无调用方使用该字段，建议顺手对齐或删除。

## 4. 修复任务

批准后按 `tasks.md` 执行；未批准前不改代码。

## 5. 验证方式

- 静态：`node node_modules/typescript/bin/tsc --noEmit`、`npm run i18n:check`、`npm run build`（工作目录 `LubanAgentWebHost/web`）。
- 手动冒烟：
  - 待机舔毛/抓痒时输入「<名字>，跑/走」：小动作立即停止，只有跑/走姿态。
  - 唱歌/跳舞中隐藏桌宠：退场只走，不再张嘴/冒音符。
  - 做客中隐藏桌宠：不出现静止画面闪回，直接消失。
  - 入场 1.6s 内输入指令：指令动作完整播放，不被落座覆盖。
- 回归：双宠配对入退场、贴边指令回贴、访客静音与名牌显示。

## 6. 审批要求

- 需用户确认修复范围（推荐 P1 + P2 + P3；O1/O2 可选）。
- 未经确认不修改任何源码，也不重新生成 `wwwroot` 产物。

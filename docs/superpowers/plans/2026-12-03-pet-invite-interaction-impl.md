# 桌宠邀请互动优化 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复邀请一起玩后的瞬移入退场、访客持续叫、双宠各玩各的，并为正常显示的桌宠增加随机互动提醒气泡。

**Architecture:** 纯前端改动。访客引擎（`quiet`）扩展为完全静音；做客入退场复用显示开关的 `playExit` / `playEntrance`；双宠由外壳按「轮流主演 + 每 3 轮同步」编排，配对期间锁定主人互动；提醒气泡由新的场景清单模块按开关过滤、30–60 秒随机弹出。

**Tech Stack:** SolidJS + TypeScript + Vite；three.js 桌宠引擎；i18n 14 语言包（zh-CN 为键真源）。

**Spec:** `docs/superpowers/specs/2026-12-03-pet-invite-interaction-design.md`

## Global Constraints

- 只改前端：`LubanAgentWebHost/web/src/pet/**` 与 14 个语言包；不改后端、不改邀请/配对协议。
- 双宠动作池只能选无一次性音效的动作：猫 `hunt/ball/stretch/scratch/groom`；狗 `ball/chew/stretch/scratch`；同步动作 `stretch/scratch`；观看方只用 `mood('curious')`。
- 提醒气泡频率：首次 30s，之后 30–60s 随机；显示约 4.5s。
- i18n：`zh-CN.ts` 是键真源，14 个语言包键序一致、占位符一致，`npm run i18n:check` 必须通过。
- 仓库无前端单测运行器；每个任务的验证口径为 `npx tsc --noEmit`、`npm run build`、必要时 `npm run i18n:check`。
- 不改包版本、不执行 git commit / push。

## Review Focus

1. 主人是猫、访客是狗时，访客不再因 `hunt` 映射成吠叫而持续发声。
2. 「隐藏桌宠」「切皮肤」「做客」「配对结束」四条动画路径交叉时不叠加两套 rAF。
3. 配对期间主人点不到宠物，但底部状态条与关闭按钮仍可操作。
4. 提醒气泡在贴边、配对、睡眠、页面隐藏、窗口失焦、弹窗打开时都不出现，且尊重点击/抚摸/好友/贴边开关。
5. 14 个语言包键序与 `{name}` 占位符一致；长文案气泡不超出视口、可换行。

---

### Task 1: 访客引擎完全静音

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`

**Interfaces:**
- Consumes: 现有 `quiet` 字段（构造参数 `{ embedded, quiet }`）。
- Produces: `quiet === true` 时所有一次性音效被跳过；持续声槽逻辑不变。

- [ ] **Step 1: 新增一次音效统一入口**

在 `catEngine3d.ts` 类内新增：

```ts
/** 访客实例（quiet）不发声：一次性音效统一从这里走。 */
private sfx(play: () => void): void {
  if (!this.quiet) play();
}
```

- [ ] **Step 2: 把所有一次性音效调用改为 `this.sfx(() => ...)`**

覆盖 `catAudio` 的 `playVoice` / `playBark` / `playHiss` / `playSoftLand` / `playBoopSneeze` / `playBoopSneezeSynth` / `playDizzy` / `playTailFlick` / `setCanPop` 类一次性调用（`playVoice` 共 20 余处，含 `triggerBarkDemo`、`triggerWagDemo`、`triggerGreetDemo`、`exitGreet`、`triggerSniffDemo`、`triggerScruffDemo` 等）。
`setPurrIntensity` / `setLoopVoice` 的渲染循环分支已有 `if (this.quiet) {}` 门控，保持不动。

- [ ] **Step 3: 类型检查**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit`
Expected: 0 error。

---

### Task 2: 做客离场 / 回场复用显示开关动画

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/DeskPet.tsx`

**Interfaces:**
- Consumes: 现有 `playExit(onDone, resetOnDone)`、`playEntrance()`、`behavior.setSuspended`。
- Produces: `startAway()` 走完整退场动画后暂停行为并停引擎；`endAway({ instant })` 走完整入场动画恢复行为；隐藏桌宠时用 `instant: true` 不播回场。

- [ ] **Step 1: 抽出退场动画主体**

把 `playExit` 中的动画主体抽为：

```ts
function runExitTransition(onDone: () => void, resetOnDone: boolean): void
```

`playExit` 保留 `exitStarted` 守卫后调用它；行为与现在一致（关菜单、停位移、唤醒、`exitGreet`、调头走开、1200ms 缩小上移淡出）。

- [ ] **Step 2: 改写 `startAway`**

```ts
function startAway(): void {
  if (awayVisiting() || exiting() || exitStarted) return;
  cancelEntrance();          // 取消入场 rAF，避免两套动画叠加
  setAwayVisiting(true);
  runExitTransition(() => {
    behavior?.setSuspended(true);
    engine?.stop();          // 隐身期间不渲染，避免空跑
  }, true);
}
```

`runExitTransition` 内已有 `prefersReducedMotion()` 分支，沿用。

- [ ] **Step 3: 改写 `endAway`**

```ts
function endAway(options?: { instant?: boolean }): void {
  if (!awayVisiting()) return;
  setAwayVisiting(false);
  setTransition(null);
  engine?.setExitTurn(0);
  engine?.setFacing(0);
  engine?.setGait(0);
  if (options?.instant) return;   // 隐藏/贴边收场：交给后续 playExit 或保持挂起
  engine?.start();
  behavior?.setSuspended(false);
  playEntrance();                 // 完整入场动画，落座后 behavior.start + 招呼
}
```

- [ ] **Step 4: 隐藏桌宠时不做回场动画**

设置变化 effect 中：

```ts
if (!settings.visible && awayVisiting()) endAway({ instant: true });
```

配对在贴边期间收场也改用 `endAway({ instant: true })`。

- [ ] **Step 5: 类型检查与构建**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run build`
Expected: 0 error，构建成功。

---

### Task 3: 双宠轮流主演编排与互动锁定

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/DeskPet.tsx`
- Modify: `LubanAgentWebHost/web/src/pet/pet.css`

**Interfaces:**
- Consumes: Task 2 的 `endAway`；`PetEngine.play/mood/setFacing/setGait/setExitTurn`；`PetBehavior.setSuspended`。
- Produces: `startDuo(play)` / `stopDuo()` / `duoShowTime()`；配对场景 `paired` 状态；访客入退场动画。

- [ ] **Step 1: 删除旧轮播，定义动作池**

删除 `interactionTimer`、`startInteraction`、`playAction`；新增：

```ts
const DUO_TURN_MS = 7000;
const DUO_SYNC_EVERY = 3;
const DUO_ACTIONS: Record<PetSpecies, PetAction[]> = {
  cat: ['hunt', 'ball', 'stretch', 'scratch', 'groom'],
  dog: ['ball', 'chew', 'stretch', 'scratch'],
};
const DUO_SYNC_ACTIONS: PetAction[] = ['stretch', 'scratch'];
```

- [ ] **Step 2: 实现 `startDuo` / `duoStep` / `stopDuo`**

```ts
function startDuo(play: PetSocialPlay): void   // 本体 sit + 暂停行为 + 面向访客；访客 sit + 面向本体；2s 后起循环
function duoStep(): void                       // 偶数轮单主演、第 3 轮同步；观看方 mood('curious')，1.5s 后回坐
function stopDuo(): void                       // 清 setTimeout，重置轮次
```

规则：单主演按**各自物种**取 `DUO_ACTIONS`；同步轮两只同时做 `DUO_SYNC_ACTIONS` 并 `pushBubble(midX, midY, '💞'|'♪')`；`document.hidden`、`peekEdge !== null`、非 inviter 时直接跳过本轮。

- [ ] **Step 3: 访客入退场动画**

`startVisit` 创建引擎后：访客宿主初始 `transform: translateY(-70px) scale(0.7); opacity: 0`，下一帧过渡到 `translateY(0) scale(1); opacity: 1`（1000ms），期间 `guestEngine.play('walk')`，700ms 后 `play('sit')`，然后 `startDuo(play)`。
`endVisit`：先 `stopDuo()`；访客 `play('walk')` + `setExitTurn(1)`，宿主过渡到 `translateY(-120px) scale(0.5); opacity: 0`（1200ms）后销毁引擎；本体 `behavior.setSuspended(false)`、`setFacing(0)`、`setExitTurn(0)`。

- [ ] **Step 4: 配对期间锁定主人互动**

新增：

```ts
const pairScene = () => visitingRole !== null || activePlay() !== undefined;
```

宿主加 `classList={{ paired: pairScene() }}`；`pet.css` 增加：

```css
.desk-pet.paired { pointer-events: none; }
```

`onPointerDown` / `onContextMenu` / `onWheel` / `handleTap` / `startPetting` 开头统一 `if (pairScene()) return;`；窗口悬停命中宠物时不再 `behavior.recordActivity`。

- [ ] **Step 5: 「一起玩」按钮改为双宠小节目**

`activePlay()` 且 `role === 'inviter'` 时按钮保留，点击调用 `duoShowTime()`（本体 `ball`、访客歪头、中间心形气泡、重置计时）；`role === 'invitee'` 时隐藏按钮，只保留文案与关闭。

- [ ] **Step 6: 交叉场景收场**

- 隐藏桌宠时若 `visitingRole === 'inviter'`，先 `endVisit()` 再 `playExit`；
- 切皮肤时：inviter 走「退场→换皮→入场」后重新 `behavior.setSuspended(true)` 并 `startDuo`；invitee 只 `swap()`，保持离场；
- 新增/确认 `endAway({ instant: true })` 在贴边配对收场分支使用。

- [ ] **Step 7: 类型检查与构建**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run build`
Expected: 0 error，构建成功。

---

### Task 4: 互动提醒气泡

**Files:**
- Create: `LubanAgentWebHost/web/src/pet/reminder.ts`
- Modify: `LubanAgentWebHost/web/src/pet/petBubble.tsx`
- Modify: `LubanAgentWebHost/web/src/pet/pet.css`
- Modify: `LubanAgentWebHost/web/src/pet/DeskPet.tsx`
- Modify: `LubanAgentWebHost/web/src/i18n/locales/{zh-CN,zh-TW,en,ja,ko,es,pt,it,ru,pl,tr,th,id,az}.ts`

**Interfaces:**
- Produces:
  - `reminder.ts`: `ReminderId`、`ReminderContext`、`pickReminder(ctx, random?, lastId?): ReminderScene | null`、`REMINDER_TEXT_KEY: Record<ReminderId, MessageKey>`。
  - `pushBubble(x, y, emoji, text?, options?: { ttlMs?: number })`。

- [ ] **Step 1: 新建 `reminder.ts`**

8 个场景：`feed` / `nameFeed`（需 `hasName`）/ `pet`（需 `pointerInteract && touchPet`）/ `tap`（需 `pointerInteract`）/ `bath` / `invite`（需 `showFriends`）/ `dock`（需 `edgeDock`）/ `settings`。按权重随机，排除 `lastId`；无可用场景返回 `null`。emoji 分别用 `🍖` / `🐾` / `🤍` / `👆` / `🛁` / `🐕` / `📌` / `⚙️`。

- [ ] **Step 2: 扩展气泡 TTL 与换行**

`PetBubbleItem` 增加 `ttlMs: number`（默认 3000）；清理按 `now - createdAt >= b.ttlMs`；`PetBubbles` 内联 `animation-duration: ${b.ttlMs}ms`。
`pet.css` 的 `.desk-pet-bubble` 改为 `max-width: min(280px, 70vw); white-space: normal; text-align: center; line-height: 1.45;`。

- [ ] **Step 3: DeskPet 调度提醒**

在 `onMount` 的 1s tick 内调用 `maybeShowReminder()`：

```ts
let nextReminderAt = Date.now() + 30_000;
let lastReminderId: ReminderId | null = null;
```

不满足条件时 `nextReminderAt = now + 5_000`；满足时取场景、`pushBubble(x, y, emoji, t(REMINDER_TEXT_KEY[id], id === 'nameFeed' ? { name: ownName() } : undefined), { ttlMs: 4500 })`，再排 `now + 30_000 + Math.random() * 30_000`。
出现条件：`!document.hidden && windowFocused && !peekEdge && !awayVisiting() && visitingRole === null && !activePlay() && !entranceActive && !exitStarted && !dragging() && !menu() && !socialOpen() && !activeInvite() && !behavior?.asleep && behavior?.tier !== 'sleep'`。
位置：`x = clamp(pos.x + w/2, 140, innerWidth - 140)`，`y = max(56, pos.y + round(h * 0.16))`。

- [ ] **Step 4: 补 8 个 i18n 键 × 14 语言包**

在 `settings.deskPet.playingWith` 之后按固定顺序插入：
`settings.deskPet.reminder.feed` / `.nameFeed`（含 `{name}`）/ `.pet` / `.tap` / `.bath` / `.invite` / `.dock` / `.settings`。
zh-CN 文案：

```
主人，我饿了，右键「喂食」给我吃点东西吧
主人，输入「{name}」跟我说话，也能喂我哦
摸摸我的头嘛，我会咕噜咕噜～
点我的脑袋、肚子和尾巴，反应都不一样哦
我有点脏了，右键「洗澡」帮我洗香香吧
右键「在线宠物」，邀请小伙伴来一起玩吧
把我拖到屏幕边缘，我会躲起来偷看你
在设置里可以给我换名字和样子
```

其余语言包按同义意译，`nameFeed` 保留 `{name}`。

- [ ] **Step 5: 类型检查、i18n 校验与构建**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run i18n:check; npm run build`
Expected: 三条命令均成功，i18n 输出「校验通过」。

---

### Task 5: 整体验证

**Files:** 无新增。

- [ ] **Step 1: 前端全量校验**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run i18n:check; npm run build`
Expected: 全绿。

- [ ] **Step 2: 手动冒烟（同宿主双账号，若环境可用）**

1. A 邀请 B → B 接受：B 的宠物按退场动画消失；A 屏幕访客按入场动画出现并坐好。
2. 观察 3 轮：轮流主演、第 3 轮同步 + 心形气泡；访客全程无声；A 无法点击/拖拽/右键自己的宠物；底部条可用。
3. 关闭配对 / 等 TTL：访客退场动画离开；B 的宠物按入场动画回来。
4. 正常显示 30–60s：随机出现提醒气泡；贴边、配对、睡眠、页面隐藏时不出现；关闭「鼠标点击交互」后不再出现点击类提醒。
5. 隐藏桌宠、切皮肤与配对交叉操作，无动画叠加/残留宠物。

- [ ] **Step 3: 记录结果**

未运行 `dotnet build`（本次不改后端）；如手动冒烟因环境缺失无法执行，在交付说明中写明「未运行」及原因。

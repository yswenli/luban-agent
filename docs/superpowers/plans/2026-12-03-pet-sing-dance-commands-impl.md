# 桌宠唱歌/跳舞与输入框指令 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为桌宠新增唱歌/跳舞动作，并支持右键菜单与「宠物名+动作」输入框指令本地驱动，同时补充提醒气泡。

**Architecture:** 引擎新增 `sing/dance` 两个待机演出与音符 FX；适配层注册动作；输入框由 `parsePetCommand` 本地解析，通过带 `accept()` 回调的窗口事件交给 `DeskPet`，桌宠不接受时消息照常发送；提醒场景与 14 语言包同步。

**Tech Stack:** SolidJS + TypeScript + three.js 引擎；MSTest 不涉及（纯前端）。

**Spec:** `docs/superpowers/specs/2026-12-03-pet-sing-dance-commands-design.md`

## Global Constraints

- 唱歌/跳舞只在本体触发；访客 `quiet` 引擎保持全静音。
- 输入框指令**不发送给 LLM**；舍去不了时（桌宠未挂载/配对/退场）不拦截，走普通发送。
- 词表必须整词匹配（去尾缀「吧/呀/啊/哦/嘛」后精确匹配），不能误判普通聊天。
- 唱歌复用现有喵/汪录音做变调；跳舞不新增音源；不新增音频文件。
- i18n：14 个语言包键序一致，`npm run i18n:check` 必须通过。
- 不改后端 `PetIntent.cs` / PetReact；不改包版本；不执行 git commit（除非用户明确要求）。

## Review Focus

1. 普通聊天以宠物名开头但不是动作词时，不能被本地解析吞掉。
2. 桌宠未挂载、配对中、退场中时，指令不能被吞，应继续发送。
3. 唱歌/跳舞被点击/切物种/贴边打断后，不能卡在张嘴或倾斜姿态。
4. 访客引擎不得因新增唱歌音效发声。
5. 「叫一声」对猫必须有反馈（喵叫 + 动作），不能只有狗生效。

---

### Task 1: 引擎唱歌/跳舞演出

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`

**Interfaces:**
- Produces: `triggerSingDemo(durSec = 5.2): void`、`triggerDanceDemo(durSec = 5.6): void`、新 FX 类型 `'note'`。

- [ ] **Step 1: 扩展动作联合与计数**

`IdleAct3D['kind']` 增加 `'sing' | 'dance'`；`durMap` 补 `sing: 5.2, dance: 5.6`；`blockingSleep` 数组加入 `sing/dance`。

- [ ] **Step 2: 新通道与复位**

新增字段：`singAmt`、`danceAmt`、`dancePhase`、`singNoteIndex`、`danceBeat`。在 `triggerWakeDemo`、`setPeekEdge`、`applySpecies` 的复位段清零这些字段与 `idleAct`。

- [ ] **Step 3: 触发方法**

```ts
public triggerSingDemo(durSec = 5.2): void
public triggerDanceDemo(durSec = 5.6): void
```

两者都走 `startIdleVignette(kind, durSec)`，并重置 `singNoteIndex/dancePhase/danceBeat`。

- [ ] **Step 4: 包络与姿态**

在 idle act 分支：
- `sing`：`targetSing` 用 8Hz 正弦开合；`singAmt` 平滑；嘴部 `mouthOpen = max(yawnAmt, tailYowlAmt, singAmt)`，`isYowl` 同步；`targetRoll` 轻摇头，`targetPitch` 轻抬。
- `dance`：`targetDance` 包络；`dancePhase += dt * 5.2`；在 `bend.x` 叠加 `sin(dancePhase)*0.11*danceAmt`、`bend.squash` 叠加 `(0.02+0.05*|sin(2*dancePhase)|)*danceAmt`；`targetRoll/targetYaw` 做节拍摆动。

- [ ] **Step 5: 音符 FX**

`getFxTexture` 类型和绘制加入 `'note'`（♪，金色/白字深描边）；`spawnFx` 类型加 `note`；`fxList` 更新分支做上浮 + 左右摆 + 淡出。唱歌分支按 `actU` 阈值（0.08/0.28/0.48/0.68/0.86）各生成一个音符，并 `this.sfx(() => catAudio.playVoice(...))` 播变调喵/汪（`rate` 从 0.86 递增到 1.1，gain ≤0.3）。

- [ ] **Step 6: 验证**

Run: `cd LubanAgentWebHost/web; node node_modules/typescript/bin/tsc --noEmit`
Expected: 0 error。手动/浏览器冒烟：唱歌嘴动 + 音符 + 变调声；跳舞摆身 + sparkle；点击后回坐正常。

---

### Task 2: 适配层与行为动作

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/engineAdapter.ts`
- Modify: `LubanAgentWebHost/web/src/pet/behavior.ts`

**Interfaces:**
- Consumes: Task 1 的 `triggerSingDemo/triggerDanceDemo`。
- Produces: `PetAction` 增加 `'sing' | 'dance'`；`play('sing'|'dance')` 生效；猫的 `play('bark')` 有喵叫反馈。

- [ ] **Step 1: 扩展动作类型**

`behavior.ts` 的 `PetAction` 加 `'sing' | 'dance'`；`ACTION_DURATION_MS` 补 `sing: 5_200, dance: 5_600`。

- [ ] **Step 2: 适配层映射**

`engineAdapter.ts` `play()`：
```ts
case 'sing': this.engine.triggerSingDemo(); return;
case 'dance': this.engine.triggerDanceDemo(); return;
case 'bark':
  if (dog) this.engine.triggerBarkDemo();
  else this.engine.triggerGreetDemo(1.6);
  return;
```

- [ ] **Step 3: 验证**

Run: `node node_modules/typescript/bin/tsc --noEmit`
Expected: 0 error。

---

### Task 3: 前端意图与输入框解析

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/petIntent.ts`
- Create: `LubanAgentWebHost/web/src/pet/command.ts`
- Create: `LubanAgentWebHost/web/src/pet/petProfile.ts`

**Interfaces:**
- Produces:
  - `PetIntent` 增加 `'run' | 'walk' | 'bark' | 'sing' | 'dance'`；`INTENT_META` 同步（run/walk 无气泡，bark/sing/dance 有 emoji）。
  - `parsePetCommand(text: string, petName: string): PetIntent | null`。
  - `petName` 信号、`applyPetName(name)`、`ensurePetName(): Promise<string>`。

- [ ] **Step 1: 扩展 PetIntent 与执行**

`ALL_INTENTS`、`INTENT_META`、`executeIntent` 加：
```ts
case 'run': behavior.interact('run', 'happy'); break;
case 'walk': behavior.interact('walk', 'happy'); break;
case 'bark': engine.play('bark'); behavior.recordActivity('curious'); break;
case 'sing': behavior.interactTransient('sing', 5200, 'happy'); break;
case 'dance': behavior.interactTransient('dance', 5600, 'happy'); break;
```
`suspended` 守卫加入 `run/walk`。

- [ ] **Step 2: 命令解析器**

`command.ts`：必须以宠物名开头（名字后允许 `,，、:：` 或空白）；剩余部分去标点与尾缀「吧/呀/啊/哦/嘛」后整词匹配词表：
`唱歌/唱首歌→sing`、`跳舞/跳个舞→dance`、`跑起来/跑一圈/快跑→run`、`走起来/散步→walk`、`叫一声/汪汪/喵喵→bark`、`坐下→sit`、`过来→come`、`睡觉/晚安→sleep`、`吃饭/喂食→feed`、`洗澡→bath`、`摸摸/抱抱→pet`、`玩/玩球→play`、`打招呼/你好→hello`、`醒醒/起床→wake`、`表扬/好棒→praise`、`道歉/对不起→apologize`、`安慰/没事→comfort`。不命中返回 null。

- [ ] **Step 3: 共享宠物名**

`petProfile.ts`：模块级 `createSignal('')`，`applyPetName` 去空白写入；`ensurePetName` 仅在为空时请求 `/Pet/Mine`（`blockOnAuth:false`），缓存进行中的 Promise。

- [ ] **Step 4: 验证**

Run: `node node_modules/typescript/bin/tsc --noEmit`
Expected: 0 error。

---

### Task 4: 聊天拦截与桌宠执行

**Files:**
- Modify: `LubanAgentWebHost/web/src/pages/Chat.tsx`
- Modify: `LubanAgentWebHost/web/src/pet/DeskPet.tsx`
- Modify: `LubanAgentWebHost/web/src/pet/PetMount.tsx`
- Modify: `LubanAgentWebHost/web/src/pet/pet.css`（如需菜单高度无样式改动则跳过）

**Interfaces:**
- Consumes: Task 3 的 `parsePetCommand`、`petName`、`ensurePetName`、`PetIntent`。
- Produces: 窗口事件 `deskpet:command`，detail 为 `{ intent: PetIntent; accept: () => void }`。

- [ ] **Step 1: 名字写入共享模块**

`DeskPet.loadOwnName` 与 `PetMount.checkProfile` 成功后 `applyPetName(name)`；Chat 挂载时 `void ensurePetName()`。

- [ ] **Step 2: Chat 拦截**

`submit()` 在附件校验之后、`rememberComposerInput` 之前：
```ts
const command = parsePetCommand(text, petName());
if (command) {
  let accepted = false;
  window.dispatchEvent(new CustomEvent('deskpet:command', {
    detail: { intent: command, accept: () => { accepted = true; } },
  }));
  if (accepted) { composerApi?.clear(); closeMention(); return; }
}
```
未接受则继续原发送流程。

- [ ] **Step 3: DeskPet 执行**

`onMount` 注册/清理 `deskpet:command` 监听：`exitStarted`/`pairScene()` 直接返回不 accept；贴边时临时解除躲藏；`accept()`；`executeIntent(...)`；除 run/walk 外按 `INTENT_META` 弹气泡。

- [ ] **Step 4: 右键菜单**

菜单在「洗澡」后加「唱歌/跳舞」；`runMenu` 联合类型加 `sing/dance`，执行 `stopMotion(); behavior.recordActivity('happy'); engine.play(...)`；`MENU_H` 由 200 调 260 并更新注释。

- [ ] **Step 5: 验证**

Run: `node node_modules/typescript/bin/tsc --noEmit`
Expected: 0 error。手动：输入「名字，唱歌」只动宠物不进对话；普通聊天未被拦截；配对中同名指令按普通消息发送。

---

### Task 5: 提醒气泡与 i18n

**Files:**
- Modify: `LubanAgentWebHost/web/src/pet/reminder.ts`
- Modify: `LubanAgentWebHost/web/src/i18n/locales/*.ts`（14 个）

- [ ] **Step 1: 新增提醒场景**

`ReminderId` 加 `sing/dance/command`；场景要求 `hasName`；权重 2/2/1.5；emoji 🎤/💃/🐾；`REMINDER_TEXT_KEY` 同步。

- [ ] **Step 2: 14 语言包**

在 `settings.deskPet.menu.bath` 后插入 `settings.deskPet.menu.sing` / `.dance`；在 `settings.deskPet.reminder.settings` 后插入 `.reminder.sing` / `.dance` / `.command`。中文文案按设计稿；其余语言意译，`.command` 保留 `{name}`。

- [ ] **Step 3: 校验**

Run: `npm run i18n:check`
Expected: 通过，各 1101 条（1096 + 5）。

---

### Task 6: README 与整体验证

**Files:**
- Modify: `README.md`、`README.en.md`

- [ ] **Step 1: README 同步**

中英文桌宠功能列表补充唱歌/跳舞与「宠物名+动作」输入指令；提醒条目补充唱/跳/指令提示。

- [ ] **Step 2: 全量校验**

Run: `cd LubanAgentWebHost/web; node node_modules/typescript/bin/tsc --noEmit; npm run i18n:check; npm run build`
Expected: 三条全部成功；`wwwroot` 产物更新。

- [ ] **Step 3: 手动冒烟**

右键唱歌/跳舞；输入「名字，唱歌/跳舞/跑起来/走起来/叫一声/坐下」；普通聊天不被拦截；贴边时先探头再执行；配对中指令按普通消息发送；访客宠物不发声；提醒出现新场景。引擎动画属视觉改动，必须实际看效果；若环境不允许，在交付说明中写明未运行。

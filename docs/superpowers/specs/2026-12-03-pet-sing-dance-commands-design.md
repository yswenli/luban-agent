# 设计 · 桌宠唱歌/跳舞与输入框动作指令

> 状态：待用户批准。已由用户选定：唱歌/跳舞采用**引擎新增动作**；输入框指令采用**本地执行、不发送给 LLM**。

## 1. 意图

- 新增两个可观赏动作：唱歌、跳舞；可从右键菜单触发。
- 用户可在聊天输入框输入「宠物名，动作」直接驱动桌宠，消息不进入对话、不调用模型。
- 互动提醒气泡补充唱歌、跳舞与「输入名字+动作」提示。

## 2. 现状（可核）

- 引擎没有唱歌/跳舞：`IdleAct3D` 只有 `tilt/ear/slowBlink/look/tail/doze/yawn/stretch/groom/knead/scratch`（`catEngine3d.ts` `IdleAct3D`）。
- 右键菜单 6 项（喂食/洗澡/设置/在线宠物/静音/退出），`MENU_H = 200`（`DeskPet.tsx` 菜单常量与 `runMenu`）。
- 聊天发送入口集中在 `Chat.tsx` `submit()`；附件未传完、未归属会话等前置判定已有。
- 桌宠名字只在 `DeskPet`/`PetMount`/设置页各自请求 `/Pet/Mine`，没有共享给聊天页。
- 提醒场景在 `reminder.ts`，已有 8 类；提示文案走 14 语言包。

## 3. 目标 / 非目标 / 反目标

- 目标：右键可唱/可跳；输入「名字，唱歌/跳舞/跑起来/走起来/叫一声/坐下/过来/睡觉/吃饭/洗澡/摸摸/玩/打招呼/醒醒/表扬/道歉/安慰」立即生效；不发送给模型；气泡提醒覆盖新动作。
- 非目标：不做新的音频资源；不扩展后端 PetReact 意图；不做多人同步唱歌跳舞。
- 反目标：指令被吞掉却没有动作；输入普通聊天被误判为宠物指令；唱歌/跳舞让访客引擎发声；引擎卡在唱歌/跳舞姿态。

## 4. 方案（已选）

| 决策 | 选择 | 理由 |
|---|---|---|
| 唱歌/跳舞视觉 | **A 引擎新增动作** | 组合现有动作会显得假；引擎已有 `idleAct`/包络/FX/弹簧通道，扩展成本可控 |
| 输入框指令 | **B 本地执行 + 不发送** | 即时、确定、不消耗 token；用户明确选择 |
| 指令词范围 | 全部已有意图 + 唱/跳/跑/走/叫 | 用户说「等等内容」，一次补齐 |
| 唱歌音效 | 复用现有喵/汪录音做变调轻唱 | 不新增音频文件；跳舞不新增音源 |

## 5. 设计

### 5.1 引擎：唱歌 / 跳舞

`catEngine3d.ts`：

- `IdleAct3D['kind']` 增加 `'sing' | 'dance'`；`durMap` 补 `sing: 5.2`、`dance: 5.6`；**不加入自动待机动作池**。
- 新增 `triggerSingDemo(durSec = 5.2)` / `triggerDanceDemo(durSec = 5.6)`：调 `startIdleVignette`，重置音符/节拍计数；`blockingSleep` 列表加入两者，演出中不入睡。
- 新连续通道：
  - `singAmt`：随节拍开合的嘴部包络（`mouthOpen = max(yawnAmt, tailYowlAmt, singAmt)`；`isYowl` 判定同步纳入）。
  - `danceAmt` / `dancePhase`：躯干左右摆 + 上下起伏（叠加到 `bend.x` / `bend.squash`），头部轻摆（`targetRoll`/`targetYaw`）。
- 唱歌表现：张嘴随节拍开合 + 头部轻摇；每 ~0.9 秒从头顶飘一个 `♪` 音符（新增 FX 类型 `note`），并按节拍播 4–5 声变调喵/汪（`catAudio.playVoice` + `rate`，走 `this.sfx`，访客静音）。
- 跳舞表现：4 拍循环的左右摆 + 弹跳 + 摇头 + 每拍在身体两侧冒 sparkle；不发声。
- 新增 `note` FX：`getFxTexture` 画音符，`spawnFx` 类型补 `note`，`fxList` 更新分支做上浮 + 左右摆 + 淡出。
- `triggerWakeDemo`、`setPeekEdge`、`applySpecies` 等复位路径清空 `singAmt/danceAmt` 与计数，避免切物种/贴边后残留姿态。
- 验收口径：唱歌嘴动、音符可见、有变调叫声；跳舞有节拍摆动与 sparkle；打断后能正常回坐。

`engineAdapter.ts` / `behavior.ts`：

- `PetAction` 增加 `'sing' | 'dance'`；`ACTION_DURATION_MS` 补 5200 / 5600。
- `play('sing') → triggerSingDemo`；`play('dance') → triggerDanceDemo`。
- `play('bark')` 对猫改为 `triggerGreetDemo`（喵一声），狗保持 `triggerBarkDemo`，让「叫一声」两类都有反馈。

### 5.2 右键菜单

- `DeskPet.tsx` 菜单在「洗澡」后新增「唱歌」「跳舞」；`runMenu` 动作联合类型加 `sing/dance`，执行 `stopMotion(); behavior.recordActivity('happy'); engine.play('sing'|'dance')`。
- `MENU_H` 从 200 调到 260，并更新注释里的项数。
- i18n：`settings.deskPet.menu.sing` / `settings.deskPet.menu.dance`，14 语言包同序插入。

### 5.3 输入框指令（本地执行、不发送）

- 共享宠物名：新增 `web/src/pet/petProfile.ts`，模块级 `petName` 信号 + `applyPetName`；`DeskPet.loadOwnName` 与 `PetMount.checkProfile` 写入；`Chat` 挂载时若为空则 `ensurePetName()` 补一次 `/Pet/Mine`。
- 解析器：新增 `web/src/pet/command.ts` `parsePetCommand(text, petName): PetIntent | null`。
  - 必须**以宠物名开头**，名字后可跟 `, ， 、 : ：` 或空白；其余部分归一化（去首尾标点、去「吧/呀/啊/哦/嘛」）。
  - 词表：唱歌/跳舞/跑起来/走起来/叫一声/坐下/过来/睡觉/吃饭/洗澡/摸摸/玩/打招呼/醒醒/表扬/道歉/安慰（含常见别名）。
  - 不匹配则返回 null，普通聊天不受影响。
- `Chat.tsx submit()`：在附件校验之后、写入历史/发送之前解析；命中则派发 `deskpet:command` 事件，事件 detail 带 `intent` 与 `accept()` 回调。
  - 桌宠接受（调用 `accept()`）→ 清空输入框并 return，**不调用 `chat.send`**。
  - 桌宠未挂载/配对中/退场中不接受 → 继续正常发送，避免消息被吞。
- `DeskPet.tsx`：`onMount` 监听 `deskpet:command`：
  - `exitStarted` 或 `pairScene()` 时不接受；
  - 贴边中先临时解除躲藏（清 `peekEdge`、`engine.setPeekEdge('none')`、`behavior.setSuspended(false)`），保证动作可见；
  - 调 `accept()`，复用 `executeIntent` 驱动动作；
  - 除 `run/walk` 外，按 `INTENT_META` 在宠物头顶弹一个短气泡（跑/走会移动，气泡会留在原地，所以不弹）。
- 扩展前端 `PetIntent`：`run | walk | bark | sing | dance`；`INTENT_META` 与 `ALL_INTENTS` 同步；`executeIntent`：
  - `run/walk` → `behavior.interact('run'|'walk','happy')`（走/跑的容器位移由既有 hook 启动）；
  - `bark` → `engine.play('bark')` + `recordActivity('curious')`；
  - `sing/dance` → `behavior.interactTransient('sing'|'dance', 5200/5600, 'happy')`。
- 后端 PetReact 与 C# `PetIntent` **不改**：本地指令不经过服务端；LLM 现有 13 个意图保持不变。

### 5.4 提醒气泡

`reminder.ts` 新增 3 个场景（均要求 `hasName`）：

| id | emoji | 文案（zh-CN） | 权重 |
|---|---|---|---|
| sing | 🎤 | 想听我唱歌吗？输入「{name}，唱歌」试试 | 2 |
| dance | 💃 | 看我的舞蹈！输入「{name}，跳舞」试试 | 2 |
| command | 🐾 | 输入「{name}，跑起来」或「{name}，叫一声」，我会听你的 | 1.5 |

i18n：`settings.deskPet.reminder.sing` / `.dance` / `.command`，14 语言包同序插入。`REMINDER_TEXT_KEY`、`ReminderId` 同步。

### 5.5 README

中英文桌宠功能列表补充：唱歌/跳舞右键与「名字+动作」输入指令；提醒条目补充唱/跳/指令提示。

## 6. 边界与风险

1. 指令命中但桌宠未挂载 / 配对 / 退场：不 accept，消息按普通聊天发送，避免被吞。
2. 贴边时执行指令：临时探头，不修改用户持久化的贴边设置。
3. 唱歌/跳舞与入睡、贴边、两宠互动冲突：`blockingSleep` 阻止入睡；配对期间不接受指令；贴边先解除。
4. 引擎演出中断：`play('sit')`/用户点击/切物种走 `triggerWakeDemo`，需清空新通道，防止卡在张嘴/倾斜姿态。
5. 唱歌音效只走本体（`quiet` 访客静音），不新增音频资源。
6. 词表必须整词匹配，避免「旺财，跑步机怎么用」被误判为跑。
7. 改动涉及引擎视觉，必须手动看唱歌/跳舞效果；类型检查与构建不能替代视觉验收。

## 7. 验证口径

- `npx tsc --noEmit`、`npm run i18n:check`（14 语言包同序、占位符一致）、`npm run build`。
- 手动：右键唱歌/跳舞；输入「名字，唱歌/跳舞/跑起来/走起来/叫一声/坐下」；普通聊天不被拦截；贴边/配对/桌宠隐藏时指令不被吞；提醒气泡能出现新场景；访客宠物不发声。
- 不改后端，不跑 `dotnet build`；提交前确认 `wwwroot` 已重建。

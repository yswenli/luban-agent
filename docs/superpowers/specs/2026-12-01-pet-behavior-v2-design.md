# 设计 · 桌宠体验二次重设计（入场 / 右键 / 后台 / 时间轴 / 音效 / 头尾 / 品种）

> 状态：已裁决（用户 2026-12-01 选定**方案 B 分两次交付**）。第一批 = 第 1/2/3/5/6 项；第二批 = 第 4 项的抓球/啃骨头/睡姿 + 第 7 项品种几何参数。
> 范围：`luban-agent/LubanAgentWebHost/web`（Web 端桌宠）。不动桌面插件、不升包版本、不发包、不 push。
> 依据：用户本轮 7 项口头要求；**无 PRD 等上游设计依据**。沿用上一轮已确认口径：睡觉是终态（睡到用户交互）、走/跑必须侧身、不许瞬移。

## 1. 目标

- 体验闭环：首次加载有入场；右键能互动（喂食 / 洗澡 / 退出）；页面非激活时按省电开关决定是否继续；声音只在情绪/动作匹配时出现。
- 内容与辨识度：待机时间轴改为「走动 → 无聊 → 发呆 → 睡觉」并补足动作；狗头缩小、尾巴加长；品种有体型/脸型/瞳色差异。

非目标（明确不做）：

- 不做移动端长按替代右键（长按已绑定抚摸，避免手势冲突）。
- 不新录音频文件：只用现有 13 个 mp3 + 合成音，缺素材的动作宁可不发声。
- 不新增用户可见设置项（本批 7 项全部走既有开关语义），避免设置页继续膨胀。

## 2. 现状勘察（可核）

| # | 现状 | 定位 |
|---|---|---|
| 1 | 无入场：首帧后仅 `setLoaded(true)`，CSS 只做 `opacity` 160ms 淡入；无位移/缩放/叫声 | `pet/DeskPet.tsx:527-531`、`pet/pet.css` 的 `.desk-pet` / `.desk-pet.loaded` |
| 2 | 无右键菜单：宿主只有 pointer 事件；全 `web/src` 的 `contextmenu` 仅在 `components/WorkspacePanel.tsx` | `pet/DeskPet.tsx:940-963` |
| 3 | 后台必停：`document.hidden` 或窗口失焦都 `engine.stop()`，tick 也直接 return；`stop()` 取消 rAF | `pet/DeskPet.tsx:536-557`、`engine/kuro/catEngine3d.ts:2572-2584` |
| 4 | 时间轴顺序为 活跃→发呆→无聊→走动→睡觉，与用户要求相反 | `pet/behavior.ts:13`、`stageFor` `behavior.ts:273-284`、`IDLE_POOL` `behavior.ts:19-37` |
| 5 | 音效存在明显不匹配：头部单击放落地音；空闲 >30s 无条件呼噜/喘气（走、抓、吃时也响） | `pet/DeskPet.tsx:895,899`；`engine/kuro/catEngine3d.ts:5602-5620` |
| 6 | 狗头复用猫 `headMount`，无缩放；狗尾由 `curlPts`/`plumePts` 固定点串成球，无长度参数 | `catEngine3d.ts:1317`、`3602-3763`（尾 3707-3758） |
| 7 | 狗 `DogTraits` 有腿长/体长/体高/吻长/颈毛，但猫品种无 `bodyChubbiness`/`headWidth` 覆盖；瞳色只有 `eyeColorTop/Bottom` + `pupilColor` | `engine/kuro/catSkins.ts:487-510`、`406-476` |

已存在的可复用通道（决定实现规模）：

- 动作：`groom / yawn / sleep / scratch / eat(鱼) / drink(水碗) / hunt(老鼠) / stretch / knead / bark / wag / sniff / bellyUp / roll / chase / shake`（`catEngine3d.ts:2939-3211`、`engineAdapter.ts:190-280`）。
- 道具：钓鱼式 `ensureFeedProp('fish'|'water')`（`catEngine3d.ts:3388`）、`ensureHuntProp()`（`3343`）、行李箱（`3312`）。
- 睡姿：只有单一 `sleepAmt` 姿态（头前倾 + 尾换 `tailSleepPts`），无变体（`catEngine3d.ts:5308-5310`、`5738-5740`）。
- 引擎自带待机轮播已被上一轮关闭（`setIdlePacingEnabled`，`catEngine3d.ts:3465`），动作权在行为层。

## 3. 设计

### 3.1 首次加载入场

流程（`DeskPet.tsx` 内新增 `playEntrance()`，仅在组件挂载后执行一次）：

1. 从最终 `pos()` 出发：宿主额外叠加 `translateY(dy)` 与 `scale(0.62)`（`transform-origin: 50% 100%`），`dy` 取「同列上方可用的位移」，最多 160px、最少 70px；用 rAF 在 1.6s 内缓动到 `scale(1)`、`translateY(0)`，脚底不动。
2. 同时 `engine.setGait(1, GAIT_WALK)` + `engine.setFacing(0)`（正对屏幕原地迈步）；**不走** `engine.play('walk')`，避免触发漫游位移器和入场动画抢坐标。
3. 到位后：`setGait(0)` → `setFacing(0)` → 先 `behavior.start()`（内部落座）→ 再 `engine.entranceGreet()`（`triggerGreetDemo`）：
   - 猫：`cat-happy-mew` 喵叫 + `triggerTailRaise` 竖尾 + 短时 petting（呼噜/眯眼）。
   - 狗：保留坐姿，`cat-happy-bark*` 连叫 + `dogWagUntil` 摇尾。
   - 顺序不能反：`behavior.start()` 里的 `play('sit')` 会走猫的 `triggerWakeDemo` 清掉 petting 通道，放在招呼之后会把刚开的呼噜冲掉。
4. 入场期间宿主 `pointer-events: none`，动画不被打断；`prefers-reduced-motion: reduce` 时跳过位移与缩放，但仍保留落座与招呼；已贴边躲藏（`peekEdge !== null`）时整段跳过，避免声音从屏幕外传来。
5. 入场只在组件挂载时播一次；`PetMount` 重新挂载（从设置页重新显示）会再播。

尾巴竖直：在 `catEngine3d.ts` 增加 `tailHappyPts`（比 `tailRestPts` 抬高、收拢）与 `tailRaiseAmt` / `tailRaiseUntil`，更新循环里按 `tailRaiseAmt` 与「静息/睡姿插值结果」二次插值（与现有 `sleepAmt` 同一写法）；对外暴露 `triggerTailRaise(durSec)`。被摸/被戳/被拎/生气等既有通道会覆盖该值。

### 3.2 右键菜单（喂食 / 洗澡 / 退出）

- 宿主加 `onContextMenu`：`preventDefault + stopPropagation`，在光标处打开自绘菜单；菜单按视口夹取（`MENU_W/MENU_H`），点空白处 / Esc / 窗口失焦关闭。样式加在 `pet/pet.css`，不新增依赖。
- 右键不再走 `onPointerDown` 的拖拽/唤醒流程（`event.button !== 0` 直接返回），避免右键顺带把宠物叫醒或抢指针。
- 菜单项受 `pointerInteract` 控制（与左键互动一致；关闭后只留拖拽）。菜单自身拦截 `pointerdown` / `contextmenu`，防止点击穿透成拖拽或单击。
- 喂食：猫 `triggerEatFishDemo()`（现有鱼道具）；狗在第一批**暂用同一鱼道具通道**（骨头道具随第二批 `triggerChewDemo` 落地）。两者都计入一次交互（`behavior.recordActivity('happy')`）。
- 洗澡：新增 `triggerBathDemo(durSec)`：7 滴 `sweat` 特效沿背部下落 + 复用现有抖毛/甩水通道（狗 `dogShake`，猫用清醒抖动的挤压弹簧近似），结束后回到坐姿。**不做**浴盆/泡沫等新几何，不发声。
- 退出：播放退场 1.2s（`scale 1→0.45` + 向上位移 + 持续迈步 + `opacity 1→0`）→ `props.onChange({ ...props.settings, visible: false })`。`PetMount` 已在监听 `deskpetchange` 并卸载浮层（`pet/PetMount.tsx`）；恢复入口 = 设置页「显示桌宠」。
- i18n 新增 3 键（`settings.deskPet.menu.feed/bath/exit`），14 个语言包同步。

### 3.3 页面非激活时不暂停（省电模式除外）

- `powerSave === true`：完全保持现状（隐藏/失焦即 `stop()`，tick 跳过）。
- `powerSave === false`：
  - `window blur` 不再停引擎；只有 `document.hidden` 停渲染。
  - tick 跳过条件改为 `if (powerSave && (document.hidden || !windowFocused)) return;`，即非省电时后台仍推进时间轴与动作状态。
  - `visibilitychange` / `focus` 恢复时 `engine.start()`，从行为层当前状态继续，不重置时间轴。
- **浏览器硬限制（必须明说）**：标签页完全隐藏时浏览器暂停 `requestAnimationFrame`，后台定时器也被节流到约 1 次/秒，因此隐藏标签页里**看不到**流畅动画；能保证的是状态/时间轴继续推进，回到页面后接着播。窗口失焦但页面可见时 rAF 正常，宠物会继续动。若坚持隐藏标签页也持续渲染，只能改成 `setTimeout` 驱动渲染（≤1 FPS 且更耗电），不建议。

### 3.4 待机时间轴重排 + 新动作

新顺序（时间递增）：`active → wander(走动) → bored(无聊) → daze(发呆) → sleep`，睡觉仍是终态。

- `behavior.ts`：`IdleTier` 联合类型顺序调整；`stageFor` 判定改为 `sleep > daze > bored > wander`；池子重排：

| 阶段 | 猫 | 狗 |
|---|---|---|
| 走动 | `walk`（好奇走动）、`hunt`（抓老鼠）、`ball`（抓球玩） | `walk`、`hunt`（吠叫示警）、`ball` |
| 无聊 | `groom`（舔毛）、`eat`（吃鱼）、`drink`（喝水）、`scratch`（抓痒）、`chew`（啃骨头） | `groom`（摇尾）、`chew`、`drink`、`scratch`、`sniff` |
| 发呆 | `sit`、`lie`、`yawn` | `sit`、`lie`、`yawn` |
| 睡觉 | 3 种睡姿随机 | 3 种睡姿随机 |

- 阈值语义互换（`storage.ts:19-41`、`normalizeIdleMinutes:208-223`）：改为 `wander + 1 ≤ bored`、`bored + 1 ≤ daze`、`daze + 1 ≤ sleep`；默认值建议 `wander 3 / bored 8 / daze 12 / sleep 20`。
- 设置页滑块顺序改为 走动 → 无聊 → 发呆 → 睡觉（`pages/settings/DeskPetTab.tsx:67-76`），`idleHint` 文案同步。
- 存量数据：localStorage 里 `idleDazeMinutes` / `idleWanderMinutes` 语义对调，用户会看到「发呆」与「走动」分钟数互换；不做迁移脚本，允许用户自行重调（写入 spec 以防误判为 bug）。
- 引擎新增动作：
  - `triggerBallDemo`：复用 `hunt` 的 `huntAmt/huntPounce/huntUntil` 通道，道具换成小皮球（球身前来回弹跳，猫狗都用前爪拍）。
  - `triggerChewDemo`：复用 `startFeed` 的入场/退场/低头通道，道具换成骨头；咀嚼 = 头部小幅上下 + 嘴部开合。
  - 睡姿：新增 `sleepPose: 'curl' | 'side' | 'sprawl'`，入睡时随机；在 `sleepAmt` 姿态上叠加躯干旋转/四肢收放（参考狗 `dogBellyUp` 侧躺的既有写法），不改 `triggerSleepDemo` 的终态语义。

### 3.5 声音与情绪/动作一致

原则：**只有当前动作或情绪能解释的声音才响**；找不到对应就不响。

| 场景 | 现状 | 改为 |
|---|---|---|
| 猫头部单击（眯眼/开心） | `playSoftLand()` 落地音 | 去掉；由 `petHead`/`headTap` 触发轻呼噜（`setPurrIntensity` 短时） |
| 猫身体/尾巴单击 | 外壳补 `playTailFlick(false)`，尾巴与引擎内部甩尾声叠成两层 | 外壳两处补音都去掉；尾巴点击的声音完全交给引擎 `applyRemoteTap('tail')` 按连击次数播 |
| 空闲 >30s | 无条件呼噜 / 喘气，走/抓/吃时也响 | 引擎内部门控 `restVoice`：`idleAct === null` 且 `feedAmt/huntAmt/gait.amt` 均 < 0.02 才允许；坐/躺/睡不算，睡有单独 `sleepingVoice` 分支 |
| 睡觉 | 呼噜 / 鼾声 | 保留（`sleepAmt > 0.45` 才响）；**且须静止**——叠加 `gait.amt < 0.02` 门，迈步/残留期不鼾（见 §3.10） |
| 呵欠 | `playYawn` | 保留 |
| 叫 / 哈气 / 低吼 / 哭 / 受惊 / 打喷嚏 / 落地 / 晕眩 | 已有动作对应 | 保留 |
| 抓球 / 啃骨头 / 洗澡 | 无 | 默认**不发声**；若后续有素材再补 |

同时把 `setIdlePurrEnabled(true)`（`DeskPet.tsx:509`）改为跟随新开关语义：非静止动作时强制 0。

### 3.6 狗头与尾巴比例

- 头：`headMount.scale.setScalar(this.species === 'dog' ? 0.9 : 1)`；`applyContourGeometry` 里狗的头段控制点**以 `HEAD_CY`（1.56）为轴**缩 0.9（`r *= 0.9`、`y = HEAD_CY + (y - HEAD_CY) * 0.9`），与 `headMount` 的缩放轴一致，避免头壳与脸各缩各的导致五官浮离/陷入。缩放本身**不动** `headMount.position`——同轴缩放不需要补偏移（头的前移是另一件事，见 §3.9，那里确实要改 `headMount.position.z`，且只对头壳与五官施加同一量）。
- 尾：`buildDogBody` 生成 `curlPts/plumePts` 时把每个点的 y、z 乘 `DOG_TAIL_LENGTH = 1.15`，球半径与 `tailFluff` 不动，做到「变长不变粗」。尾根首球相对枢轴只偏移 0.02，放大后位移约 3mm，仍被首球半径包住，不会脱体。品种级 `tailLength` 夹取留到第二批（随品种几何参数一起做）。

### 3.7 品种差异

猫（`CAT_BREEDS`，`catSkins.ts:406-476`）：

| 品种 | 现状 | 改动 |
|---|---|---|
| 狸花 | 默认体型，绿黄眼 | `bodyChubbiness: 0.97`（匀称）+ 深黄瞳 `#d9a520` / `#f2c94c` |
| 金渐层 | 默认体型，绿眼 | `bodyChubbiness: 1.08`（更胖）+ `headWidth: 1.03` |
| 黑猫 | 黄绿眼 `#d4f044` | 瞳色待裁决（见 §5） |
| 白猫 / 三花 | 蓝眼 / 琥珀眼 | 保持，仅复核与「瞳色随品种」一致 |

狗（`DOG_BREEDS.dog`，`catSkins.ts:539-760`）：

| 品种 | 现状 | 改动 |
|---|---|---|
| 博美 | 腿 0.82 / 体高 1.0 | 体高 0.92、体长 0.90（娇小）+ 头宽 0.95（脸更圆）+ 短吻 0.95 |
| 金毛 | 体长 1.06 / 颈毛 0.5 | 体长 1.12、体高 1.04、颈毛 0.7（「多毛更大」） |
| 德牧 | 体长 1.10 | 体长 1.14、体高 1.03 |
| 哈士奇 | 1.02 | 保持 |
| 田园犬 | 基准 | 保持 |
| 全局 | — | 狗吻长整体 ×1.1（用户要「狗嘴更长」） |

### 3.8 贴边躲藏 = 全面静默

贴边态（`peekEdge !== null`，`DeskPet.tsx` `finishDrag()` 吸附分支）此前只拦位移，时间轴、轮播、Agent 情绪、空闲发声仍在跑：会原地迈步、放道具、到点入睡、呼噜。改为「贴边即挂起」：

1. **静默范围**：停时间轴与轮播、Agent 情绪与动作、鼠标跟随与悬停反应、访友同伴、空闲呼噜/喘气/鼾声；**保留**呼吸、眨眼与探头姿态（不停渲染循环）。
2. **交互仍响应**：点击、长按抚摸、滚轮、右键喂食/洗澡/退出照常生效；做完不恢复轮播，继续躲着；贴边期间不发声（含抚摸呼噜）。
3. **贴边即复位**：进入贴边时收起道具（老鼠/皮球/骨棒/鱼/水碗）、醒睡、清步态/躺卧/旅游/狗坐姿，只留探头姿态，不等当前动作播完。
4. **松手即恢复**：拖离边缘或关掉「边缘停靠」后立即解除挂起，时间轴从「活跃」重新计时并落座（活跃档不轮播，不主动落座会一直站着）。
5. **持久化同口径**：`settings.edge` 刷新后仍贴边（`DeskPet.tsx` 挂载分支）同样挂起，入场只跳过招呼，不再放坐姿。

落点：行为层 `PetBehavior.setSuspended()`（`behavior.ts`）承担状态与早退（`tick()` / `onAgent()` / `updateOptions()` / `start()`），引擎侧 `engineAdapter.resetIdlePose()` 负责姿态复位，`catEngine3d.ts` 在 `peekEdge !== 'none'` 时早退 `onWindowCursor()` 并压掉发声通道。

### 3.9 行走姿态：侧身朝向、犬头前移、竖尾

三处都不是渲染抖动，而是姿态通道缺失或写死；改动全在 `catEngine3d.ts`（外壳 `DeskPet.tsx` 的位移恒沿水平 X，未改）。

1. **猫站姿行走必须整体侧身 ±90°**：旧版 `gaitYaw` 在站姿时用 `mix(π/2, 38°, stanceAmt)`，站起后只转 38°，而外壳位移恒沿水平 X —— 横向分量 `cos38°≈0.79`，身体朝向与行进方向差约 52°，四腿沿身体轴前后摆，看起来是横着滑走。现改为 `this.roamFacing * (π/2) * peekCalm`，与位移方向一致。犬模式本来就走 90°（`species === 'cat'` 才吃 `stanceAmt`），不受影响。
2. **犬头前移**：头壳与五官复用猫的直立梨形头，`headMount` 锚点 z=0 落在躯干中段；而犬身沿 Z 轴更长（前腿枢轴 z=+0.27、胸口 z=+0.5*bodyLength），头就整个缩在胸口之后，像长在背上。Lathe 是绕 Y 轴的旋转体，无法单独平移头段，故新增 `dogHeadFwd(y) = DOG_HEAD_FWD(0.22) * smoothstep(1.02, 1.42, y)`，在 `applyContourGeometry` 的顶点循环里把 Lathe 上半段按高度前移（相当于给脖子加前伸），`placeHeadAndCollar` 的 `headMount.z`、项圈的 z 施加同一量，五官才跟着头壳走。`buildDogBody` 的颈部球同步前移放大（`[0, 1.34, 0.16]`、`[0.30, 0.30, 0.44]`）接住头底。**副作用**：`hop`（行走/叫的起落）本来只进 `dogBodyGroup` 与 `bodyMesh`，头在 `headMount` 上会与头壳错开，故 `headDropTarget` 补 `+ hop`。
3. **竖尾**：`plume` 尾型（金毛/德牧/哈士奇）控制点本身向下，`applyDogPose` 只给 `rotation.y/z` 的左右摆，行走时拖地。新增 `dogTailLift`，按 `tailStyle === 'plume' ? 1.35 * gait : 0` 抬 `dogTailPivot.rotation.x`（起 8 / 落 5 两种趋近速率，停步回落）；`curl` 品种（博美/田园犬）本来就上卷，恒为 0。切回猫时清零。

已知未修（另案，见 §7）：吻部椭球与脸只有**切点相接**，3/4 侧视可见吻/鼻与脸之间一圈背景，像悬空。

### 3.10 睡眠与步态互斥（杜绝「睡姿滑行 + 边走边打鼾」）

现象：猫/狗在睡眠态未退出时迈步，出现**闭眼、头低垂、躯干带睡姿却四腿走、还打鼾**——头与躯干观感完全脱节。根因是睡眠通道与步态通道**没有互斥**：

- 步态入口不唤醒：`setGait`、`play('walk'/'run'/'travel')`、`flee` 都只推步态，不调 `wake`。
- `wake` 只清 `asleep`，不清 `sleepAmt`（按 6.5/s 衰减，醒后残留约 0.12s）。
- 鼾声 `sleepingVoice = sleepAmt > 0.45` 不看步态；`restVoice` 的 `gait.amt < 0.02` 门只护住空闲呼噜，没护鼾声。
- 睡姿变形（`sleepSquash/belly/roll`）按 `sleepAmt`、睡头姿态按 `asleep`，走路时仍叠加。

改法（方案 A，源头互斥，猫狗共用，均在 `catEngine3d.ts`）：

1. **迈步即清醒**：`setGait` 里 `gait.amt > 0.02 && asleep` 时调 `wake('gentle')`。一处堵死所有步态入口（漫游/旅游/入场/逃跑/未来新增），`asleep` 立即清零 → 睡头姿态与闭眼即刻退出，`sleepAmt` 随之自然衰减（睡姿变形平滑消退，不硬切避免跳变）。
2. **鼾声步态门**：`sleepingVoice = sleepAmt > 0.45 && gait.amt < 0.02`，与 `restVoice` 同阈值。兜住「唤醒后 `sleepAmt` 尚未衰减完」的残留窗口，迈步期间一律不出鼾声。猫分支与狗分支共用该判据，故狗同步生效。

狗无独立睡眠躯干通道（`applyDogPose` 躯干只由 sit/lie/bark/wag/gait 驱动），睡眠表现走共用的 `asleep` 头姿态、闭眼、`sleepRoll` 与鼾声分支，故同一套修复覆盖。

### 3.11 走/跑「露颈 + 直身 + 完整摆尾」（猫狗几何重塑）

现象：猫走/跑看不到脖子、身子短圆不直；狗走/跑头直接装在身上、尾巴被裁出画面且不摆。根因与改法（均在 `catEngine3d.ts`，着色器在 `furShader3d.ts`）：

1. **头埋低/缩肩后 → 看不到脖子**：原猫 `stanceHeadDrop=0.34` 把头心压到颈球心之下、且猫头无前移（`dogHeadFwd` 对猫返回 0），头缩在前腿之后埋进肩。改：
   - 猫新增 `CAT_HEAD_FWD=0.40`，经新着色器通道 `uCatHeadFwd`（随 `stanceAmt`，坐姿为 0）与 `headMount.z`/项圈同量前移，头探到肩前；`stanceHeadDrop` 改为 `stance*-0.13`（头抬到背线之上）。
   - 狗 `DOG_HEAD_FWD` 0.22→0.42、`stanceHeadDrop` 常量 `-0.12`（头前移 + 抬到背线之上）。
   - 猫/狗颈球收窄前移（猫 `[0,1.38,0.32]/[0.15,0.24,0.26]`、狗 `[0,1.40,0.36]/[0.16,0.24,0.36]`），比头与躯干都窄，填在头底与肩之间形成颈部收窄。
   - **贴合约束**：头壳前移/上抬必须与 `headMount`（五官载体）同量，故走 `uStanceDrop`/`uCatHeadFwd` 同一套「着色器 + headMount 同步」机制，避免脸裂开。
2. **猫身短圆不直**：`buildCatQuadBody` 躯干半长 `L` 0.72→0.92（拉长），腰腹包络 `waist` 0.88→0.95、鼓包系数收小（背线拉直，去掉中段下凹）。
3. **狗尾被裁**：plume 尾行走抬 1.35 rad 后水平后伸，尾尖超出相机视锥（实测 NDC x≈−1.10）。改：相机 `reqHalfW` 按 `dogTailLift` 平滑加余量（`tailRoom=0.34*lift/1.35`）拉远取景，尾尖回到画内（实测 ≈−0.91）；卷尾/猫/停步不受影响。
4. **狗尾不摆**：`applyDogPose` 尾摆幅原只有 `wag/bark` 项，走/跑时近乎僵直。加步态项：`amp += gait*0.30`、相位 `+= gait*3.0`，与猫尾的步态摆动对齐。

## 4. 方案比选

| 方案 | 内容 | 代价 / 风险 | 适合 |
|---|---|---|---|
| **A. 一次做完，内部拆 4 批** | 7 项全做：先地基（3.3/3.4 阈值/3.5/3.6/3.7 参数），再入场与菜单，再引擎新动作（球/骨头/洗澡/睡姿） | 引擎改 5 处、UI 3 处、14 语言包；一次验收项多，回归面大 | 用户想一次看到完整效果 |
| **B. 分两次交付** | 第一批 1/2/3/5/6（不碰新动作）；第二批 4 的球/骨头/睡姿 + 7 的几何参数 | 两次验收、两次提交；第一批无抓球/啃骨头 | 想尽快实机确认体验闭环 |
| **C. 最小改动（降级）** | 4 的「抓球」复用 `hunt`、「啃骨头」复用 `eat`；7 只调现有 `DogTraits` 数值，不加 `bodyChubbiness`；不做洗澡新通道（复用 `triggerShake`） | 改动最小、风险最低；但抓球仍是抓老鼠、啃骨头仍是吃鱼，观感不达标 | 只想先修「顺序与比例」 |

推荐 **A**：7 项里用户对动作辨识度（抓球 / 骨头 / 睡姿）和品种差异都提得很具体，用 C 的降级等于没做；B 会让第一批的「时间轴重排」出现「走动档没有抓球」的空档，验收观感割裂。

## 5. 待裁决 / 默认口径

按以下默认值执行，除非用户明确改：

1. **入场频率**：每次页面加载（刷新 / 桌宠重新挂载）都播；不做 `localStorage` 只播一次。
2. **右键退出**：退场动画后隐藏桌宠（`visible: false`），入口在设置页「显示桌宠」。
3. **黑猫瞳色**：「黑瞳」按**虹膜近黑 + 保留高光**处理（`#1a1a1a` / `#2b2b2b`，瞳孔 `#000`）；不改瞳孔形状。
4. **「多毛体型更大」**：指金毛与德牧（长毛/大体型），哈士奇只微调。
5. **后台限制**：接受「隐藏标签页只推进状态、无法看见动画」；不做 `setTimeout` 低帧渲染。
6. **洗澡**：水滴 + 甩毛，不做浴盆/泡沫。
7. **新声音**：抓球 / 骨头 / 洗澡默认静音。

## 6. 验证口径

- `npx tsc --noEmit` 0 错误。
- `npm run i18n:check`：14 包同键同数（新增 3 个菜单键）。
- `npm run build` exit 0。
- `dotnet build LubanAgent.slnx` 0 警告 0 错误；`dotnet test LubanAgent.Tests`（先停 `LubanAgentWebHost` 进程，避免锁 `bin\Debug\net10.0`）。
- 实机清单（猫 / 狗各一遍）：刷新看入场；右键喂食 / 洗澡 / 退出；切到别的窗口看是否继续动；省电模式开/关对比；把四段阈值调小观察 走动→无聊→发呆→睡觉 顺序与动作；听一遍摸头/摸身体/空闲是否有不匹配音；看狗头尾比例；切 5 猫 5 狗看体型与瞳色；拖到左右边缘观察是否完全静默（无迈步/道具/呼噜/情绪变化）、拖出后是否恢复轮播，刷新后是否仍静默。
- 行走姿态（§3.9）：猫走/跑时看是否整体侧身（不再横滑）；狗走时看头是否落在前腿之上、颈肩是否有断缝、起落时五官是否跟头壳同步；金毛/德牧/哈士奇走动时尾是否离地，停步后是否落回；坐/伏卧/嗅地时犬头是否越出前爪。
- 睡眠/步态互斥（§3.10，猫 / 狗各一遍）：先入睡，再触发走/跑/旅游/逃跑，确认**立刻睁眼抬头、无鼾声、无睡姿滑行**；正常唤醒后立刻走，残留期也不鼾。 awake 稳定走姿头身同轴无回归。
- 露颈/直身/摆尾（§3.11，猫 / 狗各一遍）：走/跑侧视看**头是否探到前腿之前、抬到背线之上、头与躯干间有颈部收窄**（不再头埋肩上/直接装身上）；猫身是否拉长、背线平直；狗羽状尾是否**完整入画**（尾尖不被裁）且**随步态摆动**；坐/卧/入场头颈不架空、五官不裂开。
- 未运行项必须写明「未运行」，不得口头声称通过。

## 7. 风险

- `catEngine3d.ts` 约 6100 行且 `play()` 会先复位 gait/prone/travel；新动作必须走「目标值 + 每帧缓动」通道，不能在外壳改 `rotation`。
- 狗耳/头/颈在同一 `headMount`，缩头会牵动胡须、鼻子、眼睛与行李箱位置，需要整组缩放而不是单独缩脸。
- 犬头前移是对 Lathe 顶点做的按高度偏移，`surfaceZ` / `outlineSamplePts` 仍按未偏移的半径算：面部贴片靠「头壳与 `headMount` 同量前移」保持贴合，后续若单独改头壳或五官的 z，两者会立刻错开。
- **已知缺陷（未修）**：`ensureMuzzleMesh` 把吻部椭球放到 `surfaceZ + 0.024 + snout - rz`，后端只压缩到 0.55rz，导致椭球后缘落在脸面前方约 0.018（局部），与脸仅切点相接；3/4 侧视能看到吻/鼻像悬在脸外一圈。修法是加大 `rz`（0.092 → 约 0.125）让后端埋进脸里，前端位置不变。
- 时间轴字段语义互换会影响存量用户读数，属预期而非 bug。
- i18n 14 包必须按锚点插入，禁止整文件重写。
- 自动浏览器可能因合成音/WebAudio 自动播放策略静音，实机验证需一次用户手势（点击页面）。
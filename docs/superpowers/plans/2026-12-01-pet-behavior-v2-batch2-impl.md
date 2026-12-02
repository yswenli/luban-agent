# 实施计划 · 桌宠体验二次重设计（第二批：时间轴重排 / 抓球 / 啃骨头 / 多睡姿 / 品种几何）

> 依据：`docs/superpowers/specs/2026-12-01-pet-behavior-v2-design.md`（方案 B，第 4 项 + 第 7 项）。
> 目录：`luban-agent/LubanAgentWebHost/web`（验证命令都在此执行）。
> 范围：只做第 4 项（待机时间轴 + 抓球 / 啃骨头 / 多睡姿）与第 7 项（品种几何参数）。不碰第一批已交付的入场 / 右键 / 后台 / 音效 / 头尾。
> 纪律：按锚点插入，不重排既有代码；不升包版本、不发包、不 push。
>
> 状态：**待裁决，未开始**。§8 三个口径需用户确认后再落码。

## 先行修复（2026-12-01，已落码）：退场调头

- 现象：退场时宠物正对镜头向上缩小，读成「倒着走」。
- 修法：引擎新增 `exitTurn` 通道（`catEngine3d.ts` 字段 + `setExitTurn()`），在 `catRoot.rotation.y` 上叠加 `exitTurn * Math.PI`，进给 `approach(12, dt)` 快于步态朝向，先转头再走；外壳 `DeskPet.tsx` 的 `playExit()` 里 `setFacing(0)` → `play('walk')`（顺带收起躺卧与狗坐姿持续通道）→ `setExitTurn(1)`。
- 复位：桌宠由 `PetMount.tsx` 的 `<Show when={visible()}>` 整体卸载，隐藏后再打开会重建引擎，`exitTurn` 自然回 0，无需额外复位。
- 验证（实机截图）：猫/狗退场、猫躺卧退场、狗坐姿退场四组 Edge headless 截图均为背对镜头走开；`npx tsc --noEmit` exit 0。

## 前置事实（已核对当前代码）

- `IdleTier` 仍是旧顺序 `'active' | 'daze' | 'bored' | 'wander' | 'sleep'`，动作池里没有 `ball` / `chew`（`pet/behavior.ts` `IdleTier`、`IDLE_POOL`、`IDLE_POOL_DOG`）。
- `PetAction` 联合类型没有 `ball` / `chew`（`pet/agentBridge.ts` `PetAction`）。
- 抓猎通道已存在：`triggerHuntDemo()` + `ensureHuntProp()` + `huntAmt/huntPounce/huntUntil`（`engine/core/catEngine3d.ts` 同名符号）；道具是老鼠几何，挂在 `catRoot`。
- 进食通道已存在：`startFeed(item, durSec)` + `ensureFeedProp(item)` + `feedAmt/feedLickAmt/feedItem`；`feedItem` 类型为 `'none' | 'fish' | 'water'`。
- 睡姿只有单一 `sleepAmt`（入睡时 `squash` 抬升 + `tailSleepPts` 换尾），无变体（`triggerSleepDemo()`、`tailSleepPts`、`bend.bellySwell` 的 `sleepAmt` 项）。
- 猫品种字段 `headWidth` / `bodyChubbiness` **已存在且已被 `applyContourGeometry()` 使用**（`catSkins.ts` `CatSkinConfig`、`catEngine3d.ts` `radiusAtY()`→`outlineSamplePts`）；`CAT_BREEDS` 里 5 个品种都没填，走默认值。所以第 7 项的猫侧主要是**填参数 + 瞳色**，不是新增管线。
- 狗已有 `DogTraits`（腿长/体长/体高/颈毛/吻长/尾型/尾蓬松），`setDogTraits()` 会 `rebuildDogBody()` + 重建侧影/吻部，品种参数天然支持热切换。狗尾长度目前是全局常量 `DOG_TAIL_LENGTH = 1.15`（第一批引入），品种级长度留到本批。

## 任务 1：待机时间轴重排（`pet/behavior.ts`、`pet/storage.ts`、`pet/agentBridge.ts`、`pages/settings/DeskPetTab.tsx`、14 语言包）

1. `IdleTier` 改为 `'active' | 'wander' | 'bored' | 'daze' | 'sleep'`；`IdleStageTier` 自动跟随。
2. `stageFor()` 判定改为 `sleep > daze > bored > wander`（时间递增：走动→无聊→发呆→睡觉）。
3. 动作池按 spec §3.4：

| 阶段 | 猫 | 狗 |
|---|---|---|
| wander | `walk`、`walk`、`run`、`travel`、`hunt`、`ball` | `walk`、`walk`、`run`、`travel`、`hunt`、`ball` |
| bored | `groom`、`eat`、`drink`、`scratch`、`chew`、`yawn` | `groom`、`chew`、`drink`、`scratch`、`sniff`、`yawn` |
| daze | `sit`、`lie`、`yawn` | `sit`、`lie`、`yawn` |

4. `storage.ts` 阈值链改为 `wander + 1 ≤ bored`、`bored + 1 ≤ daze`、`daze + 1 ≤ sleep`；`DEFAULT_IDLE_MINUTES` 改 `{ wander: 3, bored: 8, daze: 12, sleep: 20 }`。`normalizeIdleMinutes()` 的夹取顺序与四段上限回填一并改。
5. `PetAction` 增加 `'ball'`、`'chew'`；`behavior.ts` 的 `ACTION_DURATION_MS` 增加 `ball: 3200`、`chew: 3000`。
6. 设置页四个滑块改为 走动 → 无聊 → 发呆 → 睡觉（`DeskPetTab.tsx` 的 `IDLE_STAGES` 与 `idleHint` 文案）；i18n 键名不变，仅中文/英文文案顺序与措辞对齐。
7. 存量数据：`idleDazeMinutes` / `idleWanderMinutes` 语义对调，不迁移、不写迁移脚本（spec §3.4 已写明）。

## 任务 2：抓球（引擎 + 适配层 + 行为池）

1. `catEngine3d.ts`：把 `ensureHuntProp()` 拆成「道具容器 + 两套网格」——同一个 `huntGroup`，新增 `huntBallMesh`；`huntMouseMesh` 与 `huntBallMesh` 由新的 `huntPropKind: 'mouse' | 'ball'` 互斥显示。
   - 球几何：低面数 `SphereGeometry` + 两道环带（`TorusGeometry` 或扁平环），双色材质，直径约老鼠体长的 0.8（约 0.09）；不新建独立 group，避免和 `huntAmt` 的缩放/显隐逻辑重复。
2. 新增 `public triggerBallDemo(durSec = 5.4)`：与 `triggerHuntDemo()` 同一套复位（`wake('gentle')`、清 `idleAct`、`privacyMode` 拦截），只把 `huntPropKind` 设为 `'ball'`；弹跳幅度沿用 `huntPounce`，球的高频小弹跳用 `huntPhase` 的 2 倍频。
3. `engineAdapter.ts` `play()`：新增 `case 'ball'` → `triggerBallDemo()`。
4. 行为池已由任务 1 加入 `ball`；不新增声音（spec §3.5）。

## 任务 3：啃骨头（引擎 + 适配层 + 行为池）

1. `feedItem` 类型扩展为 `'none' | 'fish' | 'water' | 'bone'`；`startFeed()` / `ensureFeedProp()` 的 `item` 参数同步。
2. 骨头道具：`feedBoneMesh` —— 一根两端膨大的骨棒（中间圆柱 + 两端各两个小球），侧躺放在身前；材质走 `furSystem.createMaterial('PAW')` 后改色为米白，避免新增材质通道。
3. 新增 `public triggerChewDemo(durSec = 4.6)`：走 `startFeed('bone', durSec)`，但咀嚼节奏与舔食区分——`feedLickPhase` 在 `feedItem === 'bone'` 时降频（约 5.2 rad/s），头部上下幅度减半、下颌开合用 `jawAmt` 的既有通道（没有就复用 `mouthOpen` 弹簧，取现有最小改动）。
4. `engineAdapter.ts` `play()`：新增 `case 'chew'` → `triggerChewDemo()`。
5. 行为池已由任务 1 加入 `chew`；默认静音。狗不再借鱼道具（第一批的临时降级在本批收口）。

## 任务 4：多睡姿（引擎）

1. 新增 `private sleepPose: 'curl' | 'side' | 'sprawl' = 'curl'`；`triggerSleepDemo()` 进入睡眠时按 `Math.random()` 三等分随机一次，睡到用户交互为止（与 `asleep` 同生命周期）。
2. 三种睡姿都在现有 `sleepAmt` 姿态上叠加，**不新增几何**，参数化到更新循环里：
   - `curl`（现状微调）：保持 `squash 0.20` + `tailSleepPts` 绕身；头 `pitch` 略低、`yaw` 向尾侧偏。
   - `side`（侧躺）：`catRoot.rotation.z` 叠加 ±0.30（按 `sleepAmt` 权重与 `peekCalm`），`squash` 提高到 0.26、`bellySwell` 提到 0.15；前爪收向胸前（`tmpPawLocal` 的 sleep 分支）。
   - `sprawl`（摊平）：`squash` 0.30、`bellySwell` 0.20，前爪外展（`paw.side * 0.34`），头贴地 `pitch` 加大。
3. 权重一律乘 `sleepAmt * peekCalm`，不得覆盖 `scruff` / `dizzy` / `peek` 通道；`triggerWakeDemo()` 醒来时 `sleepPose` 回 `curl` 默认值。
4. `getStateSummary()` 增加 `sleepPose` 字段（验证台与排查用）。

## 任务 5：品种几何参数（`catSkins.ts` + 引擎）

猫（`CAT_BREEDS`，字段已存在）：

| 品种 | 改动 |
|---|---|
| 狸花 | `bodyChubbiness: 0.97`；瞳色加深黄 `#d9a520` / `#f2c94c` |
| 金渐层 | `bodyChubbiness: 1.08`、`headWidth: 1.03` |
| 黑猫 | 瞳色近黑：`eyeColorTop: '#1a1a1a'`、`eyeColorBottom: '#2b2b2b'`、`pupilColor: '#000000'`，保留高光 |
| 白猫 / 三花 | 不动（仅复核蓝眼/琥珀眼） |

狗（`DOG_BREEDS[...].dog`）：

| 品种 | 改动 |
|---|---|
| 博美 | `bodyHeight 0.92`、`bodyLength 0.90`、`tailLength 0.94`、`muzzle 0.95`（配合全局 ×1.1） |
| 金毛 | `bodyLength 1.12`、`bodyHeight 1.04`、`mane 0.7` |
| 德牧 | `bodyLength 1.14`、`bodyHeight 1.03` |
| 哈士奇 | 保持 |
| 田园犬 | 保持 |
| 全局 | 吻长统一 ×1.1：在 `setDogTraits()` 里用常量 `DOG_MUZZLE_GLOBAL = 1.1` 乘 `traits.muzzle`（覆盖后续新增品种，不改 5 份数值） |

1. `DogTraits` 增加 `tailLength: number`（默认 1.15），`buildDogBody()` 里 `y/z` 的倍率从 `DOG_TAIL_LENGTH` 常量改为 `this.dogTraits.tailLength`；常量保留为默认值来源。
2. `headWidth` 同时作用于侧影与 `surfaceZ()`（`radiusAtY` 走 `outlineSamplePts`），面部贴片 x 不变、z 自动贴合——**不要**再给 `headMount` 加单独缩放，避免重演第一批的错位缺陷。
3. 狗头全局 `DOG_HEAD_SCALE = 0.9` 不动；品种 `headWidth` 只调侧影宽度，`surfaceZ()` 的狗分支已按未缩半径求深度，两者叠加仍成立（`radiusAtY` 先把 `headWidth` 折进 `outlineSamplePts`）。

## 任务 6：验证

- `npx tsc --noEmit` 0 错误。
- `npm run i18n:check`：14 包同键同数。
- `npm run build` exit 0（输出到 `wwwroot`，不得 `--outDir` 绕开）。
- `dotnet test LubanAgent.Tests` 919/919（宿主进程在跑时用 `-p:PluginPackageDir=<临时目录> -p:OutDir=<临时目录>` 复用已构建程序集）。
- 视觉验证：用 Edge headless + Vite 验证台（本轮已验证可行的 `--headless=new --use-angle=swiftshader --screenshot` 方式）截 猫/狗 × 坐/走/睡 × 每种睡姿；核对抓球球体、骨头、侧躺不脱体、品种体型差异一眼可辨。
- 实机清单：四段阈值调小后看 走动→无聊→发呆→睡觉；抓球/啃骨头/三种睡姿各看一遍；切 5 猫 5 狗看体型、脸型、瞳色；狗吻长是否明显变长。

## 风险

- 睡姿改 `catRoot.rotation.z` 会与 `scruff` 摆锤、`peek` 贴边共用 root 变换，必须严格乘 `sleepAmt * peekCalm`，并在 `peek`/`scruff` 时让位。
- 抓球复用 `hunt` 通道后，`huntAmt` 的命中判定与道具朝向在球/老鼠间共用；球的旋转要单独算，避免沿用老鼠的 `rotation.y` 翻转（会看起来在「抖」）。
- 骨头复用 `feed` 通道会让 `feedItemAmt` 的淡入淡出对两个道具同时生效；两套网格必须互斥 `visible`。
- 品种 `headWidth` 改变会牵动胡须起点与腮红位置（都算 `surfaceZ`），改完必须逐一目视 5 个猫品种。
- 时间轴字段语义互换：存量用户读数会「颠倒」，属预期，不得当 bug 修。

## 8. 待确认口径（落码前需拍板）

1. **睡姿随机粒度**：每次入睡随机一种（推荐，符合「多睡姿」的观感）还是按品种/情绪固定？
2. **抓球道具**：新建「双色皮球」几何（推荐，辨识度高）还是只把老鼠换色并放大？
3. **品种参数幅度**：按上表数值执行，还是先只做猫的 `bodyChubbiness` + 狗吻长，其余（狗尾长、博美/金毛/德牧体型）留到第三批？

以上三项均按推荐执行：每次入睡随机一种睡姿、新建双色皮球几何、品种参数按上表全做。

## 9. 落地偏差（实测后调整，与本计划正文不一致处以本节为准）

1. **球尺寸与环带**：正文写「直径约 0.09、两道环带」，落地为半径 `0.082`（直径 `0.164`）、只保留一道斜环带。原因：0.09 在实机相机下只有约 10 CSS px 不可辨；两道正交环带正面读作「+」，球感差。
2. **道具材质**：骨棒与皮球用 `MeshBasicMaterial`，未按正文用 `furSystem.createMaterial('PAW')`——骨棒/球几何没有 `rest`/`along` 属性，毛发材质改色通道不适用。
3. **道具落点整体前移**：坐姿前爪目标 z 已到 0.5–0.75，贴地贴脚会被爪子遮住大半。`huntGroup` 老鼠 `z 0.60→0.86`、球 `z 0.70→0.95`、喂食骨棒 `z 0.78`；鱼 `0.42`、水碗 `0.44` 未动（既有缺陷，见第 6 条）。
4. **啃骨头复用 `feed` 通道**：无独立 `jawAmt` 通道，只有 `feedLickPhase` 降频（约 5.2 rad/s）与头部幅度 ×0.45，未新增下颌驱动。
5. **黑猫瞳色**：`furShader3d.ts` 的 `black` 手调预设与 `catSkins.ts` 的黑猫皮肤两处同步改为近黑虹膜 `#1a1a1a`/`#2b2b2b` + 瞳孔 `#000`；预设是 3D 实际生效路径，只改 `catSkins.ts` 不生效。闭眼弧 `lid`/`squintLine` 一并改为中性灰 `#2a2a2e`/`#8f8f96`，否则漆黑眼球配荧光绿闭眼线过跳。
6. **范围外既有缺陷（未修，仅记录）**：喂食道具鱼（`z 0.42`）与水碗（`z 0.44`）基本埋进腹部，`act=eat` 坐姿下几乎不可见；老鼠道具颜色与猫爪同色，前移后仍是一小块。

## 10. 审查修复（第二批深度审查后追加）

针对 `d93cb6c` 的审查结论修 3 处缺陷，并顺带统一同源的时长错配：

1. **睡觉中 Agent 事件重放入睡**（`behavior.ts` `onAgent`）：睡眠中只更新 `lastActivityAt`，不再把 `idleTier` 改回 `active`。否则下一个 `tick()` 会判定「刚离开睡觉」，重放 `triggerSleepDemo()` 并重掷睡姿，与「睡觉期间只切情绪」冲突。
2. **行为层动作时长对齐引擎演示**（`behavior.ts` `ACTION_DURATION_MS`）：`ball 5400`、`chew 4600`、`hunt 6000`、`eat 5200`、`drink 4400`、`groom 3400`、`scratch 3800`、`yawn 2500`、`stretch 2700`、`knead 4000`。任务 1 第 5 条给的 `ball 3200` / `chew 3000` 作废——短于演示时长会在没播完时被「回坐」截断。
3. **引擎新增 `endPropDemos()`**（`catEngine3d.ts`）：道具通道（`huntAmt` / `feedAmt`）是持续量，单靠姿态复位不会停。由 `triggerWakeDemo()` 与 `engineAdapter.play()`（换成道具类以外的动作时）调用，立即收起老鼠/皮球/骨棒/鱼/水碗。这同时消除了 `hunt` / `eat` / `drink` 的同类残留。
4. **狗回坐也走唤醒路径**（`engineAdapter.ts` `case 'sit'`）：原来只 `setDogSit(1)`，睡眠中关自动轮播会停在「睡姿 + 坐姿目标」叠加态；改为先 `triggerWakeDemo()` 再 `setDogSit(1)`。

验证：`npx tsc --noEmit` 0 错误、`npm run i18n:check` 14 包 × 1043 条、`npm run build` exit 0、`dotnet test LubanAgent.Tests` 919/919。浏览器内实测（临时验证台，用后已删）：球/骨棒演示中调 `play('sit')` 后 `huntAmt` / `feedAmt` 立即归零、道具组 `visible=false`；狗睡眠中 `play('sit')` 后 `asleep=false`、`sleepAmt=0`、`dogSitTarget=1`。

仍留待处理（本轮未动）：`getSleepStatus().sleepAfterSec` 与 `update()` 的入睡阈值 18/20 不一致（仅 `.asleep` 被消费，无行为影响）；11 个非三语 locale 的 `idleHint` 待并行工作流收尾后补顺序文案。

## 11. 贴边静默（用户追加需求，方案 A：行为层挂起）

口径见设计 §3.8：贴边即全面静默、保留呼吸眨眼、交互仍响应、贴边瞬间复位、松手即恢复。落点：

1. **`behavior.ts` `setSuspended(on)`**：切换时重置 `lastActivityAt / idleTier='active' / nextIdleActAt / actionUntil / sleeping / curAction='sit'` 并 `applyMood('idle')`；解除挂起再 `playAction('sit', 0)` 落座（活跃档不轮播，不落座会一直站着）。`tick()` 与 `onAgent()` 首行早退；`start()` 挂起时只落状态不 `playAction`；`updateOptions()` 的换物种/关轮播两处回坐加 `suspended` 守卫，避免把狗摆回坐姿。
2. **`engineAdapter.ts` `resetIdlePose()`**：`setGait(0)` + `setProne(0)` + `setTravel(0)` + `setDogSit(0)` + `triggerWakeDemo()`（内部 `endPropDemos()` 收道具、醒睡、复位情绪通道）。不复用 `play('sit')`，否则狗会被落到坐姿。
3. **`catEngine3d.ts`**：`onWindowCursor()` 在 `peekEdge !== 'none'` 时只记录坐标并早退（停注视、悬停探头与蹭头抚摸）；发声分流首个分支加 `peekEdge !== 'none'`，贴边期间呼噜/喘气/鼾声全停。
4. **`DeskPet.tsx`**：`finishDrag()` 吸附分支 `setPeekEdge` → `resetIdlePose` → `setSuspended(true)` → `setFriend(false)`；非吸附分支、拖出边缘（`onPointerMove`）、关掉边缘停靠（设置 effect）均 `setSuspended(false)`；挂载恢复持久化贴边时同样复位 + 挂起；`applyFriends()` 贴边时直接收起同伴；`playEntrance()` 的贴边分支不再 `play('sit')`。

验证：`npx tsc --noEmit` 0 错误、`npm run i18n:check` 14 包 × 1043 条、`npm run build` exit 0、`dotnet test LubanAgent.Tests` 919/919。实机贴边观察（迈步/道具/呼噜/刷新保持）**未运行**，待实机验收。
## 12. 行走姿态（用户反馈：猫走像侧滑 / 狗头位置不对 / 狗尾应竖起）

口径与根因见设计 §3.9，全部落在 `catEngine3d.ts`：

1. **猫站姿朝向 `gaitYaw`**：删掉 `mix(π/2, 38°, stanceAmt)`，站姿恒 `roamFacing * π/2 * peekCalm`。外壳位移恒沿 X，38° 时朝向与行进差 52°，侧滑的根因就在这里。
2. **犬头 `dogHeadFwd(y)`**：Lathe 顶点循环里按高度前移 `DOG_HEAD_FWD(0.22) * smoothstep(1.02, 1.42, y)`；`placeHeadAndCollar` 的 `headMount.z` 与项圈 z 同量前移；`buildDogBody` 颈部球改 `[0, 1.34, 0.16] / [0.30, 0.30, 0.44]`。坐/卧/嗅地/翻肚仍走原 `dogHeadDrop`/`dogHeadOff*` 通道。
3. **起落同步**：`headDropTarget` 补 `+ hop`（原来只有 `dogBodyGroup` / `bodyMesh` 吃 `hop`，五官与头壳会错开）。
4. **竖尾**：新增 `dogTailLift`，`plume` 品种按 `1.35 * gait` 抬 `dogTailPivot.rotation.x`（起 8 / 落 5），`curl` 品种恒 0；切回猫清零。

验证：`npx tsc --noEmit` 0 错误；`npm run build` exit 0；headless Edge + CDP 截图（临时验证台 `web/__walkreview.ts`，用后已删）对照改动前后的侧视：猫由 38° 横移改为整体侧身、犬头由躯干中段移到前腿之上且颈部连续、金毛羽状尾由拖地改为斜向上。实机走/跑观察 **未运行**，待实机验收。

吻部椭球与脸只有切点相接（侧视像悬空）为**既有缺陷**，本轮按要求只报告未修，修法记在设计 §7。

## 13. 睡眠/步态互斥（用户反馈：头躯不协调 + 边走边打鼾；方案 A，猫狗同修）

口径与根因见设计 §3.10。两处均在 `catEngine3d.ts`：

1. **迈步即清醒**：`setGait` 内 `gait.amt > 0.02 && this.asleep` → `this.wake('gentle')`。堵死所有步态入口（漫游/旅游/入场/逃跑），`asleep` 立即清零，睡头姿态与闭眼即刻退出，`sleepAmt` 自然衰减（睡姿变形平滑消退，不硬切）。
2. **鼾声步态门**：`sleepingVoice = this.sleepAmt > 0.45 && this.gait.amt < 0.02`（与 `restVoice` 同阈值）。猫/狗分支共用，兜住唤醒后残留窗口，迈步期间不鼾。

狗无独立睡眠躯干通道，睡眠走共用 `asleep` 头姿态/闭眼/`sleepRoll`/鼾声分支，故同套生效。

验证：`npx tsc --noEmit` exit 0；`npm run build` exit 0；headless Edge + CDP 复现（临时验证台 `web/__realpet.tsx`，用后已删）：入睡后直接走，猫/狗均由「闭眼耷拉头 + 鼾声」变为**睁眼抬头清醒走姿**，`asleep` 迈步瞬间清零、残留期 `sleepingVoice` 因步态门为 false；正常清醒走姿稳定帧 `headFwd≈bodyFwd`、`sleepAmt=0` 无回归。实机桌面观察 **未运行**，待实机验收。

## 14. 走/跑露颈 + 直身 + 完整摆尾（用户反馈：猫看不到脖子/身不直，狗头装身上/尾被裁且不摆；方案 A）

口径与根因见设计 §3.11。改动集中在 `catEngine3d.ts` + `furShader3d.ts`：

1. **猫头前移 + 抬高**：新增 `CAT_HEAD_FWD=0.40` 与着色器 `uCatHeadFwd`（随 `stanceAmt`，坐姿 0），`setBodyDeform` 增参、`deformCatBody` 传入、`placeHeadAndCollar` 的 `headMount.z`/项圈 z 同量；`stanceHeadDrop` 猫 `stance*-0.13`。头探到前腿之前、抬到背线之上。
2. **狗头前移 + 抬高**：`DOG_HEAD_FWD` 0.22→0.42；`stanceHeadDrop` 狗常量 `-0.12`。
3. **颈球收窄前移**：猫 `[0,1.38,0.32]/[0.15,0.24,0.26]`、狗 `[0,1.40,0.36]/[0.16,0.24,0.36]`，形成颈部收窄。
4. **猫躯干拉长拉直**：`buildCatQuadBody` `L` 0.72→0.92、`waist` 0.88→0.95、鼓包系数收小；前腿枢轴 z 0.20→0.18（落在头后肩下）。
5. **狗尾取景**：相机 `reqHalfW += tailRoom`（`0.34*dogTailLift/1.35`，仅狗），`camKey` 纳入 `tailRoom`，抬尾时平滑拉远容纳整条尾。
6. **狗尾步态摆**：`applyDogPose` `amp += gait*0.30`、`dogWagPhase += dt*gait*3.0`。
7. **深度审查修复·头旋转枢轴**：头壳前移后若仍绕 z=0 转、而 `headMount`（五官）绕自身转，转头会裂脸。新增 `uHeadPivotZ`（猫=站姿前移量、狗=`DOG_HEAD_FWD`），着色器旋转 `rel.z` 先减 `uHeadPivotZ*headW`、转完加回，绕前移后的头心转，与 `headMount` 贴合。

验证：`npx tsc --noEmit` exit 0；`npm run build` exit 0；headless Edge + CDP（临时验证台 + 剪影 ASCII，用后已删）：猫/狗走姿头世界坐标移到前腿之前、抬升，颈球收窄；狗尾尖 NDC 由 ≈−1.10（被裁）回到 ≈−0.91（入画），尾摆幅随步态增大；猫躯干拉长、背线平直。坐/卧回归：猫坐姿头居中四足隐藏、狗坐/卧头由颈球接住不架空。**因当前环境无法读图，最终观感以实机验收为准（未运行实机桌面观测）。**

## 15. 音频手势解锁（用户反馈：音效开却全无声；根因 autoplay 策略）

现象：控制台报 `The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture`，声音全无。根因（纯前端，与后端 `/PetAsset` 无关——后端/素材/鉴权实测均正常）：浏览器 autoplay 策略要求 AudioContext 必须在**用户手势内**创建/resume；本工程的声音触发点（入场问候、延时 250ms 的单击反应、行为轮播）**都不在手势调用栈**，`safeResume` 里的 `ctx.resume()` 被拒 → 上下文长期 `suspended` → 全无声。偶发「上午有声」是某次 resume 恰好落在手势有效窗口内。

改法（`audio.ts`，单文件）：
- 新增 `attachGestureUnlock()`：在 `window` 的 `pointerdown/keydown/touchstart` **capture 阶段**挂一次性监听（`passive`），在手势内 `ensureAudioContext()` + `safeResume()` 并播一帧静音缓冲彻底激活；`ctx.state==='running'` 后移除三个监听。
- `setEnabled(true)` 时调用 `attachGestureUnlock()` 挂上（声音开启即武装）；`setEnabled(false)` 不变。

验证：`npx tsc --noEmit` exit 0；`npm run build` exit 0；headless Edge + CDP（**不加 autoplay 绕过**、真实 `Input.dispatchMouseEvent` 手势）：`after-load ctx=suspended` → 点击后 `ctx=running` → 延时 `playVoice` 成功（`fell=false、cached=1`）。实机桌面/真实浏览器观察 **未运行**。

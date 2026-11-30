# WebHost 桌宠（3D）· 设计

作者：yswenli + Agent　日期：2026-11-30　状态：待评审

## 1. 意图

`LubanAgentWebHost` 托管的浏览器端目前是纯功能区：顶栏 + 会话 + 设置浮层。用户希望在页面上出现一只能自由活动、有情绪反应的 3D 宠物（猫 / 狗），把「Agent 正在思考 / 出错 / 干完了」这类状态从纯文字变成可感知的存在，同时也能被点、被拖、被摸。

为什么现在做：现有的 `ToolStatus`、流式回合、待确认请求这些状态都已有出口（`stores/chat.ts`），但用户只能靠盯文字判断 Agent 在干什么；桌宠是这条状态链上成本最低的可视化出口，且不涉及后端主流程。

参考实现为 `D:\WorkBench\Walle\KuroCat`（MIT，`Copyright (c) 2026 KuroCat Contributors`），其 3D 引擎 `src/catEngine3d.ts`（6745 行）为 three.js 程序化建模，**无任何 .glb/.gltf/贴图资源**，可裁剪后复用。

## 2. 目标

- 登录后的主界面上常驻一只 3D 宠物（默认显示），猫 / 狗二选一。
- 桌宠具备 11 个动作与 7 种情绪，动作可由「自动轮播」与「Agent 事件」两条路径触发。
- 支持鼠标交互：单击 / 双击（按命中区域给不同反馈）、拖拽（含拖到视口边缘自动停靠）。
- 大小可调（0.1~5 无级滑块，默认 1.0），选择持久化，刷新后保持。
- 3D 循环默认启用；页面失焦或切标签页即暂停；帧率上限 30 fps；设置里提供「省电模式」开关。
- 音效默认开启：3 个真实 mp3（呼噜 + 2 个喵叫）+ 新增动作用 WebAudio 合成补足。

## 3. 非目标

- 不做移动端（`LubanAgentCli` TUI、`LubanAgentCodex` Avalonia 桌面端）的桌宠。
- 不做键盘 / 触控板 / 游戏手柄 / 桌垫 / 名牌 / 零食投喂这些桌面语义（KuroCat 原有，本项目用不上）。
- 不做宠物皮肤编辑器、不做自定义配色上传。
- 不做跨浏览器标签页的宠物状态同步（同浏览器两个标签会各有一只）。
- 不改 Agent 主流程、不改 `AgentSseFrame` 协议。

## 4. 反目标（技术上能做，但算失败）

- 桌宠导致会话主流程掉帧、流式输出卡顿、SSE 断流。
- 页面切到后台仍在持续渲染（耗电）。
- 拖拽后位置丢失，或拖到边缘后穿出视口。
- 桌宠遮挡输入区 / 发送按钮，影响正常输入。
- 新增依赖导致主 bundle 体积失控（未实测就上线）。
- 拷入 KuroCat 代码但丢失 MIT 声明。

## 5. 约束

- **技术栈**：前端 `web/src/` 为 SolidJS 1.9 + Vite 6.1 + TS 5.7；KuroCat 为 Vite 6.0 + TS 5.7 + three 0.187，**同一版本线**，无冲突。
- **静态资源 MIME**：SAEA 静态通道的页面资源白名单为 `.html .htm .css .js .png .jpg .jpeg .gif .svg .ico .txt`（`Hosting/WebPluginPaths.cs:177-183`，注释原文「白名单外的扩展名在静态通道里拿不到可用 MIME」）；`vite.config.ts` 同向注明「不产出 .json / .webmanifest」。**因此 mp3 不能走 wwwroot 静态托管**。
- **音频下发路径**：宿主控制器可显式指定 contentType 下发二进制——`Services/WebFileService.cs:98` 用 `new FileResult(...)`，`:107` 用 `new BigDataResult(stream, contentType, ...)`。`.mp3 → audio/mpeg` 映射已存在（`Services/WebFileKinds.cs:113`），但属**文件预览**通道（`WebFileKinds.Classify` `:129` → `WebFileService.cs:73`），需新端点复用同一映射。
- **KuroCat 的猫只有坐姿躯体**：后爪「tucked cleanly beside lower thighs」（`catEngine3d.ts:1503`），前爪「tuck neatly onto front belly when idle」（`:1810`），躯干是一整片坐姿梨形网格「Mochi-Pear Silhouette / BODY_SLICES」（`:1461`）。全文无步态逻辑。
- **站姿须新建**：`catEngine3d.ts` 的 `catRoot` 在构造函数里 `position.copy(this.homePos)`、`scale.setScalar(0.90)`（`:1417` 起），走/跑所需的站立网格与四肢骨骼不存在，需新建。
- **渲染器参数**：`alpha: true`、`premultipliedAlpha: true`、`powerPreference: 'low-power'`、`setPixelRatio(min(1.5, dpr))`、`setClearColor(0x000000, 0)`（`catEngine3d.ts:1428-1435`），可直接沿用，透明画布是必须的。
- **裁剪基线**：`catEngine3d.ts` 的本地 import 分布在 `:8-38`（非单一区段），其中 `handoverStage` / `siameseHandover` / `handoverLite/cast` / `handoverLite/yowl.json` / `treatTypes` / `catNameTag` / `catNameTag3d` / `trackpad` / `tailKeyTypes` / `keyboardLayout` 全部删除；`petInteraction`（`:12`）摘类型后删除；**`keyboard3d` 不能整文件删**（含被主引擎高频引用的数学/几何导出，见 §9.2）；`catEngine` 只取 `CatHitZone` / `PeekEdge` 两个纯类型；`audio` 只保留最小子集。
- **i18n 真源**：`web/src/i18n/locales/zh-CN.ts` 导出 `MessageKey`，其余 13 个语言包缺键即编译失败（`web/src/i18n/check.mjs`，该校验同时要求**键顺序一致**与**占位符一致**，不止比键数量）。
- **localStorage 键风格**：`luban.web.*`（如 `lib/theme.ts:12` 的 `luban.web.theme`、`lib/sidebar.ts:9-12`）。
- **设置页签机制**：`pages/Settings.tsx:38-51` 的 `tabs: TabDef[]` + `:214-250` 的 `<Match when={activeTab().id === '…'}>`；`labelKey` 类型为 `MessageKey`，模块级常量不得存已翻译字符串（`:24-25` 注释）。
- **挂载点**：`App.tsx` 已登录分支的 `<div class="app">`（`App.tsx:95`）内，与 `SettingsOverlay` / `PluginsOverlay` / `FilePreviewDialog` 同级：设置浮层挂在 `App.tsx:116`（`<Show when={settingsTab()}>`），文件预览在 `App.tsx:120`。
- **许可**：KuroCat 为 MIT，拷贝源码与资源必须携带声明。

## 6. 用户已定的决策

| 项 | 结论 |
|---|---|
| 渲染方案 | B · three.js 3D（非 Canvas 2D、非双档） |
| 代码来源 | ① 直接裁剪 KuroCat 源码拷入仓库，保留 MIT 声明 |
| 性能策略 | 3D 循环默认启用；页面失焦 / 切标签页暂停；帧率上限 30 fps；设置里给「省电模式」开关 |
| i18n 范围 | 只翻界面骨架（页签名、开关、大小、种类等）；动作名与情绪名用中文或图标 |
| MIT 声明位置 | 仓库根 `THIRD-PARTY-NOTICES.md` |
| 动作范围（首版） | 坐 / 躺 / 走 / 跑 / 舔毛 / 打呵欠 / 睡觉 / 伸懒腰 / 踩奶 / 歪头 / 慢眨眼（11 个）。抓痒、抓老鼠、吃鱼、喝水、旅游放二期 |
| 物种 | 猫 + 狗，均为首版；狗 = 皮肤参数（方脸 / `folded` 垂耳 / `wide` 鼻 / 圆瞳 / 毛色 / `tailFluffy`）+ 引擎 `setMuzzle` 新增的吻部几何。**躯干未替换成独立狗几何**（用户确认「引擎加吻部几何」方案） |
| 访友 | 首版做；同宿主多用户（内存注册表）；通道走**轮询端点**，复用 `WebFileKinds` 的 `audio/mpeg` 映射新增音频端点 |
| 音频 | 3 个真实 mp3（`purr.mp3`、`handover_yowl.mp3`、`tail_poke_yowl.mp3`）+ 新增动作用 WebAudio 合成补足；`typing/` 下 21 个键盘鼠标音**不拷** |
| 情绪集 | 7 种：发呆 / 专注 / 开心 / 愤怒 / 无聊 / 好奇 / 哭（「生气」已并入「愤怒」，空出的槽位给「好奇」；「哭」由用户定为常驻情绪，非一次性动作表现） |
| 走/跑姿态 | 在 `catEngine3d.ts` 内新增 `gait` 通道驱动四爪对角步态 + 躯干起伏；视口位移由外壳平移容器（用户确认「引擎加步态通道」）；**未新建站姿躯干几何**，形体仍沿用坐姿梨形轮廓，靠四肢摆动表达行走 |
| 显示范围 | 仅登录后的主界面；登录页、启动加载页、鉴权失败页均不显示 |
| 交付方式 | 一次做完，统一验收（不分两段） |
| 旅游表现 | 拖着小行李箱沿视口底边绕一圈再回来（二期） |
| 访友互动 | 与另一用户的宠物互动（舔毛、打闹等） |
| 大小控件形态 | 0.1~5 无级滑块（默认 1.0），非离散档位 |
| 音效默认状态 | 默认开启（非默认静音） |
| 情绪↔事件映射 | 用户输入 / `streaming` → 专注；`confirmation` / `pendingQuestion` → 好奇；工具失败 → 愤怒；回合结束 → 开心 |
| 情绪时间轴 | 3 分钟无活动 → 发呆（吃鱼 / 喝水二期到位后补入）；5 分钟无活动 → 无聊 / 打呵欠 / 睡觉；10 分钟以上无活动 → 原地徘徊（旅游 / 访友二期到位后补入） |
| 头部鼠标交互 | 单击头 → 眯眼 / 开心 / 打呵欠；双击头 → 哭 / 生气 / 逃跑（逃跑 = 原地快跑几步后停下发抖再恢复）。头部不做独立的「按住摸头」，只保留单击 / 双击 |

## 7. 我按常见做法定的（未经用户逐条确认，可推翻）

- 桌宠参数持久化用 `localStorage`，键 `luban.web.deskPet`，存 `{ species, scale, sound, powerSave, x, y, edge }` 一个 JSON；沿用 `luban.web.*` 命名风格，与 `lib/theme.ts` 一致不做服务端同步。
- 大小滑块 0.1~5，`step 0.1`，默认 1.0；`scale` 只作用于**画布容器的 CSS 尺寸 + `renderer.setSize()`**，不写进 `catRoot.scale`（KuroCat 内部 `scale.setScalar(0.90)` 在 `catEngine3d.ts:1444`，且被 `resetSeatedRestPose()` `:3128-3130` 每次重置，外部改写会被覆盖）。**`setRenderScale` 不是渲染分辨率**：它改的是**相机距离**（`:5224` 的 `dist = max(baseDist, aspectFitDist) / max(0.25, renderScale)`），内部钳制 `clamp(scale, 0.2, 2.0)`（`:3528`），因此**只用于省电模式，不参与大小滑块**。0.1 端需保证仍有可命中的点击区（命中判定用 CSS 像素，不随缩放失真）。
- 默认位置在视口右下角，距底边留 8px、距右边留 16px；拖拽后位置记住。
- 头部不实现独立的「按住摸头」（用户已去掉），按下时长不参与判定，只保留单击 / 双击，缩短判定闭环。
- 边缘停靠只处理左右两侧（沿用 `setPeekEdge('left' | 'right')`，`catEngine3d.ts:3721`），不做顶部 / 底部停靠。
- 情绪与 Agent 事件的映射（用户已定）：用户输入 / `streaming()` 为真 → 专注；`confirmation()` 或 `pendingQuestion()` 非空 → 好奇；`ToolStatus === 'failed' | 'denied'` → 愤怒；流式回合正常结束 → 开心。信号出口在 `stores/chat.ts:411`（`streaming`）、`:413`（`confirmation`）、`:414`（`pendingQuestion`）、`:21`（`ToolStatus`）。
- 无活动时间轴（用户已定）：3 分钟 → 发呆；5 分钟 → 无聊 / 打呵欠 / 睡觉；10 分钟以上 → 原地徘徊。「吃鱼 / 喝水 / 旅游 / 访友」属二期，动作落地后再补进对应档位（用户已定不提前到首版）；「无活动」取「无会话活动」（沿用本节原文口径，不含指针静默判定）。
- 「省电模式」的行为：**保持 `setFpsCap(30)`**（不能传 15——`:2792-2794` 实现是 `this.fpsCap = cap === 30 ? 30 : cap === 60 ? 60 : 0`，15 会被折成 0 即**完全不限帧**，与意图相反）+ `setRenderScale(0.75)`（`:3528`，钳制 0.2~2.0，作用是拉远相机而非降分辨率）+ 关闭毛发着色器的额外层。开启后仍停止响应「走/跑」等持续位移动作（改为原地待机），避免长时间 GPU 占用。若确需 15 fps，须先改 `catEngine3d` 让 `fpsCap` 接受任意正数（属引擎改动，需另行确认）。
- 音效默认开启（用户已定）。浏览器自动播放策略仍要求首次发声发生在用户手势之后：页面加载后先行解码但保持 `AudioContext` 挂起，首个真实手势（点击 / 按键）时 `resume()`，此后再按开关状态发声。
- 桌宠 z-index 位于消息列表之上、浮层（设置 / 对话框）之下，保证不遮挡弹窗。
- 访友轮询间隔 8 秒，页面隐藏时暂停轮询。

## 8. 方案比选

### 8.1 渲染方案（用户已定为 B，此处保留比选记录）

| | A Canvas 2D 程序化 | B（采用）three.js 3D | C 双档 |
|---|---|---|---|
| 依赖 | 0 | three + @types/three + KuroCat 源码 | 两套渲染器 |
| 视觉上限 | 中 | 高（毛发着色器现成） | 高 |
| 常驻开销 | 极低 | 中高（GPU / 电量） | 可控 |
| 代价 | 手绘 700~1000 行，精细度不够 | 需裁剪 6745 行 + 新建站姿 + 狗建模 | A+B 双份维护 |

用户选 B，理由是视觉优先；性能风险由第 9.7 节的暂停 / 限帧 / 省电三件套兜底。

### 8.2 走 / 跑的站立姿态

| | A 接受近似（坐姿挪动） | B（采用）新建站姿躯干 | C 走/跑放二期 |
|---|---|---|---|
| 做法 | 保持坐姿网格，加位移 + 前爪摆动 | 另建站立躯干与四肢骨骼，切换网格 | 首版只做 9 个动作 |
| 代价 | 低 | 高（等于再做一个物种的建模） | 低 |
| 风险 | 视觉上明显是「坐着滑」，与需求不符 | 新旧网格切换需处理接缝与影子 | 需求 1 的「走、跑」首版缺失 |
| 结论 | 否 | 采用 | 否 |

### 8.3 访友通道

| | A 独立 SSE 长连接 | B（采用）轮询端点 | C 首版不做 |
|---|---|---|---|
| 做法 | 新增常驻 SSE 推 presence 帧 | 前端每 8 秒 GET 在线宠物列表 | 只交付本地单宠 |
| 代价 | 每条在线连接占一个长请求 | 实现最简单 | 0 |
| 风险 | 与现有 SSE 的单轮次语义并列，需另立生命周期管理 | 延迟 8 秒；多标签页放大请求 | 需求不满足 |
| 结论 | 否 | 采用 | 否 |

现有 SSE 不能复用的依据：`Hosting/SsePump.cs` 的帧类型写死为 `AgentSseFrame`，且带 `MaxLifetime`（30 分钟）由 `GuardLifetime` 强制断开、前端按 `fromSeq` 续接重放——是「单轮次」语义，与「多用户长期在线」相反。

### 8.4 mp3 下发路径

| | A（采用）宿主新增音频端点 | B base64 内联进 bundle | C WebAudio 全合成 |
|---|---|---|---|
| 做法 | 新控制器用 `FileResult`/`BigDataResult` 显式下发 `audio/mpeg` | mp3 转 base64 塞进 JS | 全部程式化合成 |
| 代价 | 后端 +1 控制器 | 主 bundle 体积上升（量级需实测） | 需重写所有音色 |
| 风险 | 新增端点需过访问门禁 | 体积不可控，首屏变慢 | 音色不如真实录音 |
| 结论 | 采用（`WebFileService.cs:98/:107` 已证明该下发方式可行） | 否 | 部分采用：仅新增动作用合成补足 |

## 9. 实现要点

### 9.1 目录规划

新增代码全部落在 `LubanAgentWebHost/web/src/pet/` 下，与现有 `components/`、`lib/`、`pages/` 平级，避免污染既有目录：

```
web/src/pet/
  engine/kuro/        # 裁剪后的 KuroCat 3D 引擎（保留原文件名与版权头）
    catEngine3d.ts    # 裁剪：删桌面语义 import 及调用点（含 this.desk 18 处）
    math3d.ts         # 新：从 keyboard3d.ts 摘出的 clamp/mix/approach/smoothstep/Spring1D/Spring3D
    tube3d.ts         # 新：从 keyboard3d.ts 摘出的 TaperTube3D/mergeStaticGeometries
    tapTypes.ts       # 新：从 petInteraction.ts 摘出的 PetInteractionEvent/PetTapZone
    furShader3d.ts    # 原样搬入
    catSkins.ts       # 原样搬入（猫的配色/轮廓）
    peekTypes.ts      # 新：从 catEngine.ts 摘出的 CatHitZone / PeekEdge
  engine/kuro/catEngine3d.ts  # 在原引擎内新增三个默认关闭的通道（gait / prone / muzzle），不另建站姿文件
  species.ts          # 物种注册：cat / dog 各自的引擎工厂与默认配置
  behavior.ts         # 动作/情绪状态机（含自动轮播、优先级、互斥）
  agentBridge.ts      # Agent 事件 → 情绪/动作 的适配层（订阅 stores/chat.ts）
  audio.ts            # 3 个 mp3 播放 + WebAudio 合成音
  storage.ts          # localStorage 读写（键 luban.web.deskPet）
  i18n.ts             # 动作名 / 情绪名的图标 + 中文标签表（不进 14 语言包）
  DeskPet.tsx         # Solid 组件：canvas、指针事件、拖拽、边缘停靠
  pet.css             # 该组件样式（局部，不改 styles.css 主体）
```

### 9.2 引擎裁剪

- **`keyboard3d.ts` 不能整文件删**：它除桌面语义（`KeyboardAndMouse3D`、`GamepadInputState`）外，还导出主引擎高频依赖的数学与几何基础——在 `catEngine3d.ts` 中的实测引用次数：`clamp` 104、`mix` 98、`approach` 58、`smoothstep` 54、`Spring1D` 21、`TaperTube3D` 13、`mergeStaticGeometries` 9、`Spring3D` 3（`SimpleLimb3D.fill` 即基于 `TaperTube3D`，见 `catEngine3d.ts:97`）。照字面整文件删除会让主引擎 400+ 处引用断链。
- 裁剪方式：把这 8 个符号摘到新文件 `engine/kuro/math3d.ts`（`clamp` / `mix` / `approach` / `smoothstep` / `Spring1D` / `Spring3D`）与 `engine/kuro/tube3d.ts`（`TaperTube3D` / `mergeStaticGeometries`），主引擎改为从新文件 import；`keyboard3d.ts` 中**只删** `KeyboardAndMouse3D` 与 `disposeKeyboardCaches`。
- 删除的 import 与调用点：`handoverStage`、`siameseHandover`、`handoverLite/cast`、`handoverLite/yowl.json`、`treatTypes`、`catNameTag`、`catNameTag3d`、`trackpad`、`tailKeyTypes`、`keyboardLayout`；`petInteraction`（`:12`）的 `PetInteractionEvent` / `PetTapZone` 仅被被删的 tap 链路（`:1353`、`:4128`）使用，摘类型到 `engine/kuro/tapTypes.ts`；`catEngine` 只保留 `CatHitZone` / `PeekEdge` 两个纯类型（`catEngine.ts:62-63`，原为 `import type`，编译期可擦除）；`audio` 只保留最小子集。
- **`this.desk` 字段与全部引用必须一并删除**：实例化在 `:1438`（`this.desk = new KeyboardAndMouse3D(this.scene)`），全文共 **18 处**引用：`:2816`（`dispose()` 内）、`:2987-2988`、`:3385-3386`、`:3394-3395`、`:3415`、`:3453`、`:3461`、`:3467-3468`、`:3498`、`:3556`、`:3641`、`:4071`、`:4083`、`:4191`；另 `dispose()` 中 `:2815` 的 `this.nameTag3d.dispose()` 随名牌一并删除。
- 随之删除的公开方法（按 `catEngine3d.ts` 现有签名逐条移除）：`setKeyboardConfig` `:3452`、`setTrackpad` `:3460`、`onTrackpad` `:3466`、`setTailKeyConfig` `:3515`、`setGamepadActive` `:3392`、`onGamepadState` `:3414`、`setNameTag` `:3278`、`getNameTagConfig` `:3293`、`hitTestNameTagAtClientPoint` `:3297`、`onNameTagPointerMove` `:3308`、`callCatByName` `:3315`、`startTreatMode` `:4584`、`stopTreatMode` `:4617`、`setTreatFlavor` `:4633`、`setTreatPointer` `:4639`、`setTreatAutoDemo` `:4650`、`getTreatStatus` `:4661`、`onKeyDown` `:4183`、`onKeyUp` `:4242`、`isHandoverActive` `:3050`、`cancelHandover` `:3071`、`onDesktopStageCancelled` `:2750`。
- 保留的公开方法（桌宠需要）：`start` `:2754`、`stop` `:2763`、`resize` `:2721`、`renderSnapshot` `:2746`、`dispose` `:2809`、`isContextLost` `:2800`、`setFpsCap` `:2792`、`setRenderScale` `:3527`、`setCatSkin` `:2976`、`transitionToSkin` `:3220`、`setCollar` `:3267`、`setEyeGazeMode` `:2796`、`addOrbitDelta` `:3577`、`resetOrbit` `:3583`、`setPeekEdge` `:3721`、`setPeekPreview` `:3745`、`getPeekEdge` `:3757`、`setDragging` `:3774`、`updateDragVelocity` `:3807`、`hitTestCatZoneAtClientPoint` `:4086`（**唯一由外壳使用的点击入口**，纯判定无副作用）、`onCatTapAtClientPoint` `:4121`（保留供引擎内部复用，外壳不直接调用——它内含 `applyRemoteTap` 即时副作用，见 §9.5）、`onPointerMove` `:4424`、`onWindowCursor` `:4354`、`getStateSummary` `:4519`，以及全部 `trigger*Demo` 系列。
- `embedded: true` 构造（`catEngine3d.ts:1417` 的 `options.embedded`）跳过 `HandoverStage` 创建，正是网页所需，直接沿用。
- 桌面构图（键盘 + 桌垫，`keyboard3d.ts` 共 102087 字节）删除后，猫不再站在桌垫上；相机与地面参照重设为：猫立于视口底边。`catShadow` 保留作为接地阴影——`makeSoftShadowTex()`（`:400`，运行时生成 `CanvasTexture`，不读外部文件）与 `catRoot.add(catShadow)`（`:1459`）均不依赖 `this.desk`，但删掉桌垫后**阴影落点需按新构图重算**。

### 9.3 步态 / 躺卧 / 吻部（最终实现：引擎内新增三个通道）

初版设计打算新建 `standing.ts` / `dog/dogEngine3d.ts`，实测后改为**在 `catEngine3d.ts` 内部新增三个默认值为 0 的通道**。理由：`update()` 每帧无条件重写 `catRoot.position`（`:5772`）、`catRoot.rotation.z`（`:5773`）、`bend` 四分量（`:5725-5729`）与 `hindPaws` 三轴位置（`:5792-5796`），外部写入会被立刻覆盖；只有进引擎才能生效。三个通道在取 0 时与原始坐姿逐帧等价，不改变上游行为。

- **`gait`（走 / 跑）**：`private gait = { amt, phase, speed }` + 公开方法 `setGait(amt, speed?)`。相位在 `update()` 内按 `speed` 推进；贡献三处——躯干左右摇摆与上下起伏（叠加进 `bend.x` / `bend.squash`）、`catRoot.rotation.x/z` 与 `position.y` 的起伏、前爪（`updatePaw` 新增 `GAIT_W > 0.12` 分支）与后爪（`hindPaws` 循环内加反相摆动）的对角步态。
- **`proneAmt`（躺）**：`private proneAmt` + `setProne(amt)`。贡献：`bend.squash += prone*0.22`、`bend.bellySwell += prone*0.10`、`catRoot.rotation.x = -1.32*prone`、`position.y -= 0.16*prone`、`position.z += 0.30*prone`、后爪后伸外展、`targetPitch += prone*0.95`（头部抬起避免脸朝地）。`rotation.x` 在引擎内无其它写入点，故无条件赋值（通道为 0 时即归零）。
- **`muzzleAmt`（狗吻部）**：`private muzzleMesh` + `setMuzzle(amt)`，惰性构建一个沿 Z 前突的椭球 mesh 挂到 `headMount`，材质复用 `furSystem.createMaterial('PAW')`（该 part 自带 `along` 属性，避免毛皮着色器缺属性报错）。猫不调用则不产生几何开销。
- **视口位移仍由外壳负责**：`DeskPet.tsx` 的 `setRoam()` 用 `requestAnimationFrame` 平移 canvas 容器（走 `WALK_SPEED=42`、跑 `RUN_SPEED=130` px/秒 × `scale`），碰左/右边界折返；遇到其它动作或拖拽立即 `stopRoam()`。引擎只负责四爪步态，不承担位移。
- 物种差异仍在 `storage.ts` 的 `SPECIES_SKIN` 里配置（方脸、`folded` 垂耳、`wide` 鼻、圆瞳、毛色、`tailFluffy`），吻部由 `setMuzzle` 补足；**未替换躯干 `LatheGeometry`**，形体仍是猫的梨形轮廓。

### 9.4 动作与情绪的映射

动作分两类：

- **位移类**（走、跑、旅游）：改变宠物在视口内的坐标，受边界与停靠逻辑约束。
- **原地类**（坐、躺、舔毛、打呵欠、睡觉、伸懒腰、踩奶、歪头、慢眨眼）：只动骨骼，不移位。

KuroCat 已提供的动作（直接调用）：舔毛 `triggerGroomDemo` `:3713`、打呵欠 `triggerYawnDemo` `:3705`、睡觉 `triggerDozeDemo` `:3701` / `triggerSleepDemo` `:3626`、伸懒腰 `triggerStretchDemo` `:3709`、踩奶 `triggerKneadDemo` `:3717`、歪头与慢眨眼由 `IdleAct3D.kind` 的 `tilt` / `slowBlink`（`:89`）驱动。需新建的两个：躺、走 / 跑（见 9.3）。**「躺」必须走形变通道，不能直接改 `catRoot.rotation` / `scale`**：`resetSeatedRestPose()`（`:3127` 起，其中 `:3128-3130` 重置 `catRoot.scale`、`:3131-3134` 重置 `bend.x/z/squash/bellySwell`）在每次姿态切换/每帧被调用，外部写入会被覆盖。两种实现：(a) 扩展 `bend` 通道，新增 `bend.prone`（0~1），在 rest pose 之后叠加 −80° 俯仰与 0.75 压扁；(b) 在引擎内新增独立 `poseOverride` 通道，优先级高于 `resetSeatedRestPose`。推荐 (a)，改动面小且与现有呼吸/侧倾逻辑同构。

情绪是叠加层，不占用动作槽：每个情绪提供一组参数偏置（耳朵角度、尾巴频率、瞳孔、眉毛、呼吸幅度），与动作并行。例如「专注」= 瞳孔收窄 + 耳朵前倾 + 尾巴低速；「愤怒」= 耳朵后压 + 尾巴快速拍打 + 眉毛下压；「无聊」= 耳朵半垂 + 呼吸变慢 + 动作间隔拉长；「哭」= 眼角泪滴粒子 + 耳朵下垂 + 呼吸抽动 + 尾巴收拢。

状态机放在 `behavior.ts`，规则：

- 优先级：鼠标交互（单击 / 双击 / 拖拽）> Agent 事件 > 自动轮播。
- 互斥：位移类动作不可与「睡觉」并存；「睡觉」期间所有 Agent 事件只切情绪、不切动作，直到用户交互唤醒。
- 自动轮播：待机时每 8~20 秒随机挑一个原地动作，权重按情绪调整（「无聊」拉长间隔、「开心」偏向舔毛与踩奶）。
- 无活动时间轴：由 `behavior.ts` 维护 `lastActivityAt`（用户输入 / 流式回合计为活动），按 §7 的 3 / 5 / 10 分钟三级递进切换情绪与动作组；任一次用户交互立即清零并回到「专注 / 好奇」。首版各档位只取已实现动作（见 §7），二期动作落地后补入。

### 9.5 鼠标交互

- 点击（用户已定）：命中区判定用 `hitTestCatZoneAtClientPoint` `:4086`（**纯判定、无副作用**）。**不能直接用 `onCatTapAtClientPoint` `:4121`**——它内部立即调 `applyRemoteTap(zone)`（`:4124`）产生即时反馈，没有「延迟等双击」的机制，照用会出现「单击效果先触发、双击再叠加一次」。正确做法：`pointerup` 时只调命中判定；落入 300ms 双击窗口则挂起待定，窗口内无第二次点击才执行单击效果，有则执行双击效果并丢弃单击。**头部单击** → 眯眼 / 开心 / 打呵欠（三选一随机，权重按当前情绪）；**头部双击** → 哭 / 生气 / 逃跑（逃跑 = 原地快跑几步后停下发抖再恢复）。判定阈值：两次 `pointerup` 间隔 ≤ 300ms 且位移 ≤ 6px。
- 点击（区域反馈，沿用）：除头部外的区域按 `CatHitZone` 给不同反馈（戳尾 → 甩尾 + 喵；戳肚 → 翻躺）。头部只保留单击 / 双击，不实现按住摸头。
- 「哭」为第 7 种常驻情绪（用户已定）：触发后进入该情绪，保持到下一次情绪转移为止，与 §9.4 的参数偏置表对应；「逃跑」= 原地快速跑几步后停下发抖，再恢复（用户已定，不涉及边缘停靠状态机）。
- 拖拽：`pointerdown` 记录起点 → 移动超过 6px 进入拖拽态，调 `setDragging(true)` `:3774` 与 `updateDragVelocity` `:3807`；`pointerup` 落到目标点。
- 边缘停靠：拖拽结束点距视口左 / 右边 ≤ 40px 时，调 `setPeekEdge('left'|'right')` `:3721`，宠物进入「只露头和爪」的躲藏态；鼠标离开边缘 1.5 秒后自动恢复。
- 头部按下不额外判定时长（与单击同义，用户已去掉独立摸头）；原 `triggerChinScratchDemo` `:3978` / `triggerBoopDemo` `:3942` 不再由头部交互触发。

### 9.6 设置页签

- `pages/Settings.tsx:38-51` 的 `tabs` 数组新增 `{ id: 'desk-pet', labelKey: 'settings.tab.deskPet', icon: 'spark', scoped: false }`。
- 同文件 `:214-250` 的 `<Switch>` 内新增 `<Match when={activeTab().id === 'desk-pet'}><DeskPetTab /></Match>`。
- 新增 `pages/settings/DeskPetTab.tsx`，控件四项：种类（猫 / 狗）、大小（`<input type="range" min="0.1" max="5" step="0.1">`，默认 1.0，右侧实时显示当前倍数）、音效开关（默认开）、省电模式开关。全部即时生效并写入 localStorage。
- **i18n 收敛**：只新增 6 个键（`settings.tab.deskPet`、`settings.deskPet.species`、`.size`、`.sound`、`.powerSave`、`.preview`），14 个语言包各补同一块；动作名与情绪名走 `pet/i18n.ts` 的中文标签 + 图标，不进语言包（依用户决定）。**注意 `check.mjs` 实际校验 4 项**：①键数量一致 ②**键顺序完全一致** ③**占位符一致**（逐个比对 `{name}` 形态）④zh-CN 不得有重复键、值不得为空。因此新增键必须在 14 份语言包的**同一位置**插入，不是「各补一行」那么随意；带占位符的键要一一对应。

### 9.7 性能与暂停

- 帧率：`setFpsCap(30)`（`:2792`）为默认；省电模式**仍用 `setFpsCap(30)`** + `setRenderScale(0.75)`（`:3527`）。`setFpsCap` 实现只认 30/60，其它值一律折成 0（不限帧）——`:2792-2794` 为 `this.fpsCap = cap === 30 ? 30 : cap === 60 ? 60 : 0`，**传 15 会变成完全不限帧**。若确需 15 fps，须先改引擎让 `fpsCap` 接受任意正数（需另行确认）。另：`setRenderScale` 是**相机距离**（`:5224`）而非渲染分辨率，内部钳制 `clamp(scale, 0.2, 2.0)`（`:3528`）。
- 暂停：监听 `document.visibilitychange` 与 `window.blur` / `focus`，失去焦点即 `stop()`（`:2763`），恢复焦点再 `start()`（`:2754`）。KuroCat 自身也有 idle pacing，但不替代显式暂停。
- 上下文丢失：监听 `webglcontextlost`，用 `isContextLost()` `:2800` 判定，恢复后调 `resize()` `:2721` 重建尺寸；无法恢复时降级为静态首帧 + 提示文案。
- 卸载：组件 `onCleanup` 里必须 `dispose()` `:2809`，否则切换会话会累积 WebGL 上下文（浏览器上限约 16 个）。

### 9.8 音频

- 3 个 mp3（`purr.mp3`、`handover_yowl.mp3`、`tail_poke_yowl.mp3`）从 KuroCat `src/assets/audio/` 拷到 `web/src/pet/audio/`，**不放在 wwwroot**。
- 新增宿主控制器 `Controllers/PetAssetController.cs`。**路由形态受框架约束**：SAEA.MVC 只按 `/{controller}/{action}` 派发（`LubanAgentWebHost.csproj` 注释；全仓 `[Route` 零命中、94 处 `[HttpGet]/[HttpPost]` 均为特性式），因此**不能写 `/pet-asset/{name}`**，实际形态为 `GET /PetAsset/Asset?name=purr`。白名单只放这三个文件名（防目录穿越），用 `new BigDataResult(stream, "audio/mpeg", ...)` 下发（与 `WebFileService.cs:107` 同一写法）；`vite.config.ts` 的 `apiPrefixes` 数组追加 `'/PetAsset'` 供开发代理。
- 前端用 `fetch` + `decodeAudioData` 加载，不用 `<audio src>`（避免缓存与 Range 行为差异）。
- 新增动作（喝水、吃鱼、抓痒等二期动作）用 WebAudio 合成：`OscillatorNode` + `BiquadFilter` 生成短促水声 / 咀嚼声，不新增文件。
- 默认开启（用户已定）；受自动播放策略约束，首个用户手势前不实际发声，手势后自动 `AudioContext.resume()`。

### 9.9 访友（轮询）

- 后端：新增 `Controllers/PetPresenceController.cs` + `Services/PetPresenceService.cs`。**必须用静态类，不能走 DI**：本项目控制器一律 `public sealed class XxxController : Controller`、无构造函数注入（`public \w+Controller\(` 零命中）；`Hosting/WebApi.cs` 注释明确写 SAEA 用 `BaseType.FullName == "SAEA.MVC.Controller"` 收集控制器、**控制器与 `Controller` 之间不能插入自定义基类**，公共逻辑只能做成静态方法。`Program.cs` 里的 `services.AddSingleton` 服务于 `LubanAgentCore` 内部容器（`AgentWebRuntime`），控制器不参与。因此写成 `public static class PetPresenceService` + `static ConcurrentDictionary<string, PetPresence>`（与 `WebFileService.cs:25` 的静态风格一致），条目含 `userId`、`species`、`skin`、`x`、`y`、`lastSeen`。接口按 `/{controller}/{action}` 形态：`POST /PetPresence/Heartbeat`（上报自身）、`GET /PetPresence/List`（取同宿主其他在线宠物）。`lastSeen` 超过 30 秒视为离线并剔除。
- **身份必须取登录态**：`WebApi.UserId` 的取值是 `(HttpContextBase.Current as GatedHttpContext)?.UserId ?? Runtime.UserId`——鉴权未命中的请求会**回退成宿主身份**，若端点不走登录态，所有未登录请求会被并进同一条在线记录。两个端点都必须要求登录上下文，未登录直接拒绝。
- 前端：`pet/presence.ts` 每 8 秒心跳一次并拉列表；页面隐藏时暂停（`document.hidden`）。
- 互动：检测到访客宠物进入自身 120px 内，触发「舔毛 / 打闹」互动动作（复用本地动作，不新增网络交互）。
- 前提：同宿主多用户（用户已定 Q9=A），不做跨实例。

### 9.10 许可与声明

- 新建仓库根 `THIRD-PARTY-NOTICES.md`，写明：KuroCat（MIT，`Copyright (c) 2026 KuroCat Contributors`，来源仓库路径与所拷文件清单）、three.js（MIT）。
- 每个从 KuroCat 拷入的源文件**保留原版权头**，并在文件顶部加一行：`// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md`。

## 10. 验收

1. 登录后主界面右下角出现宠物；刷新后种类、大小、位置、开关状态全部保持。
2. 设置 → 桌宠页签可切换猫 / 狗、拖动大小滑块（0.1 / 1.0 / 5 三处取值均可见且可点击）、音效、省电模式，切换即时生效并持久化。
3. 11 个动作均可触发（自动轮播能各自出现一次；走/跑可见四爪摆动 + 容器平移；躺明显区别于坐：躯干前倾 −1.32 rad、位置下压 0.16 并前移 0.30）。
4. 7 种情绪可观察到视觉差异（含双击头部进入的「哭」）；对话中发起一次流式回合，情绪切到「专注」；制造一次工具失败，切到「愤怒」；回合正常结束，切到「开心」；静置 3 / 5 / 10 分钟分别进入对应时间轴档位（首版为发呆 / 无聊·打呵欠·睡觉 / 原地徘徊）。
5. 头部单击（眯眼 / 开心 / 打呵欠）、头部双击（哭 / 生气 / 逃跑）、身 / 尾区域点击各给不同反馈；快速双击不误触单击效果；按住头部不产生额外动作。
6. 拖拽宠物到左侧或右侧边缘 40px 内松手，进入躲藏态；鼠标离开 1.5 秒后恢复。
7. 切到其他浏览器标签页 ≥ 10 秒，回到页面时宠物没有「跳跃式」进度（说明已暂停）；`chrome://gpu` 或性能面板确认帧率上限 30 fps（不开省电模式时恒定 30）；开启省电模式后帧率仍封顶 30 fps，但相机距离拉远（`setRenderScale(0.75)`）、毛发额外层关闭，`renderer.info.memory` 的几何体数量下降。
8. 切换会话 10 次以上，WebGL 上下文数量不增长（`about:gpu` 或 `renderer.info.memory`）。
9. 音效默认开启：页面首次点击后单击 / 双击头部能听到对应音效；在设置里关闭后完全静音。
10. 访友：两个浏览器（同一宿主、不同账号）分别登录，30 秒内各自看到对方的宠物；关闭一个页面，30 秒后离线。
11. 构建验证：`cd luban-agent/LubanAgentWebHost/web && npm run build` 通过；`npm run i18n:check` 通过；`cd luban-agent && dotnet build LubanAgent.slnx` 通过；`dotnet test LubanAgent.Tests` 通过（新增的 presence / 音频端点需补单测）。
12. 浅色 / 深色主题下桌宠均不遮挡输入区，`.app` 其余布局无位移。

## 10.1 实现记录（2026-11-30）

- 引擎改动仅在 `web/src/pet/engine/kuro/catEngine3d.ts`：新增 `gait` / `proneAmt` / `muzzleAmt` 三个私有字段（默认 0）与 `setGait` / `setProne` / `setMuzzle` 三个公开方法与私有 `ensureMuzzleMesh`；`update()` 内插入步态/躺卧的形态与根节点姿态项；`updatePaw` 内新增步态分支；`hindPaws` 循环加入反相摆动。通道为 0 时与原行为等价。
- 适配层 `web/src/pet/engineAdapter.ts`：`play()` 映射 `walk`→`setGait(1,1.6)`、`run`→`setGait(1,3.4)`、`lie`→`setProne(1)`，其余动作先复位两个通道；`mood()` 同样复位；`applySpecies()` 中 `dog` 调 `setMuzzle(1)`。
- 外壳 `web/src/pet/DeskPet.tsx`：新增 `setRoam` / `stopRoam`（rAF 平移容器、边界折返、拖拽即停、仅在真正移动过时落盘）。
- 行为层 `web/src/pet/behavior.ts`：`daze` 池加 `lie`，`bored` 池加 `lie`，`wander` 池改为 `['walk','run']`。
- 验证方式与结果：`npx tsc --noEmit`（pet 目录 0 错误；其余 29 条错误均在他人未完成的 `WorkspacePanel.tsx` / `CodeEditor.tsx`）、`npm run build` exit 0、`npm run i18n:check` 通过（14 包 × 961 条）、`dotnet test` 869 通过 0 失败；另用临时 vite 预览页读取引擎内部字段实测：`walk` → `gait.amt=1` 且相位递增、`run` → 相位速率为走的两倍、`lie` → `prone=1` 与 `rot.x=-1.32/pos.y=-0.16/pos.z=0.28`、`dog` → `muzzleAmt=1` 且 `muzzleMesh.visible=true`、`cat` → `muzzleMesh=null`，基线（未触发动作）各通道均为 0。预览文件已删除，未留在仓库。

### 10.2 行号漂移说明（重要）

本轮在 `catEngine3d.ts` 的 `triggerKneadDemo`（现 `:3737` 之后）插入了约 50 行公开方法与私有方法，因此**本文档 §9.1~§9.9 中原标定的行号在插入点之后整体后移**：

| 位置 | 原文档行号 | 当前实际行号 | 漂移 |
|---|---|---|---|
| `setCatSkin` / `start` / `stop` / `resize` / `setFpsCap` / `setRenderScale` / `setEyeGazeMode` / `isContextLost` / `dispose` / `triggerGroomDemo` 等（插入点之前） | 原值 | 不变 | 0 |
| `setPeekEdge` 及之后全部公开方法 | 3721 起 | **+50** | +50 |
| `update()` 内 `catRoot.position.set(...)` / `rotation.z` | 5706 / 5707 | **5772 / 5773** | +66 |
| `update()` 内 `bend.x` 起四分量 | 5720~5724 | **5725~5729** | +5 |
| `update()` 内 `hindPaws` 循环 | 5759~5769 | **5784~5799** | +25/+30 |

引本文档的前述行号时，请按上表换算，或直接用当前源文件复核。这是「文档行号可核」的已知代价，不是笔误。

## 11. 风险与未决

- **「走」是四肢摆动 + 容器平移的组合，不是真正的站姿行走**：最终实现未新建站立躯干（见 §9.3），猫仍是坐姿梨形体，靠前爪/后爪对角摆动 + 躯干起伏 + 外壳平移表达行走。近看仍能看出「坐姿动物在滑行」，这是当前实现的已知视觉上限，非缺陷遗漏。
- **狗的躯干仍是猫的梨形轮廓**：只多了吻部 mesh 与皮肤参数，未替换 `LatheGeometry` 侧影。若要真正的狗体型，需重做 `BODY_SLICES` 侧影曲线，属未做项。
- **three.js 打包体积未实测**：`three` + 引擎源码进主 bundle 后的大小、以及是否需要拆 chunk 才能让 SAEA 正常托管 `.js`，都要在实现后实测；若体积失控需回到方案层。
- **mp3 静态 MIME 的最终一环未直证**：我未拿到 SAEA 静态 MIME 表的确切内容（`SAEA.MVC.dll` 字符串表里连 `text/html` 都没有，应查 `SAEA.Http`；反射加载失败：`Could not load file or assembly 'SAEA.Http'`）。因此「mp3 不能走静态托管」的结论依据是两条独立注释 + 白名单本身，属推断。本设计用新增音频端点绕开该不确定性，无论推断是否成立都能工作。
- **毛发着色器的性能**：`furShader3d.ts`（1016 行）在桌面端 Tauri 下表现良好，但在浏览器里与聊天主界面共享 GPU 进程，笔记本上可能发热。第 9.7 节的限帧 / 暂停 / 省电是兜底，实测仍需确认。
- **KuroCat 音频授权**：用户已确认（Q11）。MIT 只声明代码，`assets/audio/` 下 mp3 的来源由用户确认可用；若后续发现第三方素材主张，只需替换这三个文件，不影响架构。
- **访友的内存注册表**：单实例部署成立；若宿主将来多实例，需改外部共享状态（Redis 等），本次不做。
- **14 语言包新增 6 个键**：`zh-CN.ts` 为真源，其余 13 份必须同步，缺键直接编译失败；`check.mjs` 同时校验**键顺序**与**占位符**，新增键必须插在 14 份的同一位置；`npm run i18n:check` 会拦截。
- **`styles.css` 改动**：只加 `pet.css` 并在 `index.tsx` 或组件内导入，不改 `styles.css` 主体，避免触碰主题令牌一致性。

### 11.1 本轮评审已定稿（原 4 项待确认，用户已裁决）

1. **无活动时间轴**：定为 (a)——首版只让已实现的动作参与轮播（3 分钟 → 发呆；5 分钟 → 无聊 / 打呵欠 / 睡觉；10 分钟以上 → 原地徘徊），吃鱼 / 喝水 / 旅游 / 访友属二期，动作落地后再补进对应档位，不提前到首版。
2. **「哭」的情绪定位**：定为常驻情绪，情绪集由 6 种扩为 7 种（发呆 / 专注 / 开心 / 愤怒 / 无聊 / 好奇 / 哭）；§6 情绪集行、§9.4 参数偏置表、§10 验收第 4 条已同步更新。
3. **「逃跑」的表现**：定为 (b)——原地快速跑几步后停下发抖，再恢复；不涉及边缘停靠状态机。
4. **摸头去留**：定为去掉独立摸头（等同单击处理），头部只保留单击 / 双击，按下时长不参与判定；§2、§7、§9.5、§10 已同步更新。

### 11.2 代码审查轮修正（已落实）

文档初稿引用的行号与行为已逐条对照源码核验。以下 10 项偏离已修正：

| # | 问题 | 修正 |
|---|---|---|
| 1 | `keyboard3d` 被当作纯桌面语义整文件删除 | `keyboard3d.ts` 同时导出被主引擎高频引用的数学/几何符号（`clamp` 104 次、`mix` 98、`approach` 58、`smoothstep` 54、`Spring1D` 21、`TaperTube3D` 13、`mergeStaticGeometries` 9、`Spring3D` 3），改为摘到 `math3d.ts` / `tube3d.ts`，只删 `KeyboardAndMouse3D` 与 `disposeKeyboardCaches`（§9.2） |
| 2 | `this.desk` 字段与 18 处引用未列入裁剪 | 已逐行列出行号并纳入删除范围（§9.2） |
| 3 | `setFpsCap(15)` 用于省电模式 | 实现只认 30/60，15 会折成 0（不限帧）；改为省电仍用 30，靠 `setRenderScale(0.75)` 降负载（§7、§9.7、§10.7） |
| 4 | 大小滑块写「改 `renderScale`」 | `setRenderScale` 改的是**相机距离**而非分辨率，内钳 0.2~2.0；改为只改容器 CSS 尺寸 + `renderer.setSize()`（§7） |
| 5 | 访友注册表用 `AddSingleton` DI | 本项目控制器无构造注入、不能插自定义基类，改为 `public static class` + `static ConcurrentDictionary`；并补「必须取登录态，否则回退宿主身份」（§9.9） |
| 6 | 音频端点路由写 `/pet-asset/{name}` | SAEA 只按 `/{controller}/{action}` 派发，改为 `GET /PetAsset/Asset?name=xxx`；`apiPrefixes` 同步为 `/PetAsset`（§9.8） |
| 7 | 双击抑制单击未说明实现路径 | `onCatTapAtClientPoint` 内部立即 `applyRemoteTap` 有副作用，改为先调纯判定的 `hitTestCatZoneAtClientPoint`，自行控制 300ms 窗口（§9.5） |
| 8 | 「躺」直接改 `catRoot.rotation`/`scale` | 会被 `resetSeatedRestPose()` 覆盖，改为走 `bend` 通道（新增 `bend.prone`）（§9.4） |
| 9 | 行数分别误为 6316 / 961 / 9046 | 改为实测 6745 / 1016 / 9779；`keyboard3d` 改为具体字节数 102087（§1、§8.1、§9.2、§11） |
| 10 | `petInteraction` import、`App.tsx` 挂载点行号、`check.mjs` 校验项缺失 | 已分别补入 `tapTypes.ts` 摘类型、`App.tsx:95/116/120`、键顺序与占位符校验（§5、§9.1、§9.6） |

以下引用经逐行比对**确认准确**（实现时可直接沿用）：KuroCat 侧 `catSkins.ts:12-18` / `:361`、`catEngine3d.ts` 的 `:89`、`:97`、`:1417`、`:1428-1435`、`:1443-1444`、`:1461`、`:1503`、`:1810`、`:2754`、`:2763`、`:2792`、`:2800`、`:2809`、`:3527`、`:3127-3134`、`:3721`、`:3745`、`:3757`、`:3774`、`:3807`、`:4086`、`:4121`、`:4424`、`:4354`、`:4519`、全部 `trigger*Demo` 系列；项目侧 `Hosting/WebPluginPaths.cs:177-183`、`Services/WebFileKinds.cs:113`、`WebFileKinds.Classify:129`、`WebFileService.cs:73/98/107`、`Program.cs:171/180`、`pages/Settings.tsx:38-51/214-250/22-33`、`stores/chat.ts:21/411/413/414`、`lib/theme.ts:12`、`lib/sidebar.ts:9-12`、`Hosting/SsePump.cs:34/39/72`、`Hosting/WebHostSettings.cs:56`。
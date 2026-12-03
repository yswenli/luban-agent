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
| 音频 | 2 个真实 mp3（`purr.mp3`、`tail_poke_yowl.mp3`）+ 交互音用 WebAudio 合成补足；`typing/` 下 21 个键盘鼠标音**不拷**（交接音 `handover_yowl.mp3` 随交接动画一并删除） |
| 情绪集 | 7 种：发呆 / 专注 / 开心 / 愤怒 / 无聊 / 好奇 / 哭（「生气」已并入「愤怒」，空出的槽位给「好奇」；「哭」由用户定为常驻情绪，非一次性动作表现） |
| 走/跑姿态 | 在 `catEngine3d.ts` 内新增 `gait` 通道驱动四爪对角步态 + 躯干起伏；视口位移由外壳平移容器（用户确认「引擎加步态通道」）；**未新建站姿躯干几何**，形体仍沿用坐姿梨形轮廓，靠四肢摆动表达行走 |
| 显示范围 | 仅登录后的主界面；登录页、启动加载页、鉴权失败页均不显示 |
| 交付方式 | 一次做完，统一验收（不分两段） |
| 旅游表现 | 拖着小行李箱沿视口底边绕一圈再回来（二期） |
| 访友互动 | 与另一用户的宠物互动（舔毛、打闹等） |
| 大小控件形态 | 0.1~5 无级滑块（默认 1.0），非离散档位 |
| 音效默认状态 | 默认开启（非默认静音） |
| ~~情绪↔事件映射~~ | **已移除**：原桌宠响应 Agent `streaming` / `confirmation` / `tool.failed` / 回合结束事件切换情绪，这条链路价值重估后删除（前端 `agentBridge.ts` 及其依赖已全部移除） |
| 情绪时间轴 | 3 分钟无活动 → 发呆（吃鱼 / 喝水二期到位后补入）；5 分钟无活动 → 无聊 / 打呵欠 / 睡觉；10 分钟以上无活动 → 原地徘徊（旅游 / 访友二期到位后补入） |
| 头部鼠标交互 | 单击头 → 眯眼 / 开心 / 打呵欠；双击头 → 哭 / 生气 / 逃跑（逃跑 = 原地快跑几步后停下发抖再恢复）。头部不做独立的「按住摸头」，只保留单击 / 双击 |

## 7. 我按常见做法定的（未经用户逐条确认，可推翻）

- 桌宠参数持久化用 `localStorage`，键 `luban.web.deskPet`，存 `{ species, scale, sound, powerSave, x, y, edge }` 一个 JSON；沿用 `luban.web.*` 命名风格，与 `lib/theme.ts` 一致不做服务端同步。
- 大小滑块 0.1~5，`step 0.1`，默认 1.0；`scale` 只作用于**画布容器的 CSS 尺寸 + `renderer.setSize()`**，不写进 `catRoot.scale`（KuroCat 内部 `scale.setScalar(0.90)` 在 `catEngine3d.ts:1101`，且 `update()` 每次姿态计算都会重置该缩放，外部改写会被覆盖）。**`setRenderScale` 不是渲染分辨率**：它改的是**相机距离**（`:4022` 的 `dist = max(baseDist, aspectFitDist) / max(0.25, renderScale)`），内部钳制 `clamp(scale, 0.2, 2.0)`（`setRenderScale` 在 `:2715`），因此**只用于省电模式，不参与大小滑块**。0.1 端需保证仍有可命中的点击区（命中判定用 CSS 像素，不随缩放失真）。
- 默认位置在视口右下角，距底边留 8px、距右边留 16px；拖拽后位置记住。
- 头部不实现独立的「按住摸头」（用户已去掉），按下时长不参与判定，只保留单击 / 双击，缩短判定闭环。
- 边缘停靠只处理左右两侧（沿用 `setPeekEdge('left' | 'right')`，`catEngine3d.ts:3184`），不做顶部 / 底部停靠。
- 情绪时间轴（用户已定）：3 分钟 → 发呆；5 分钟 → 无聊 / 打呵欠 / 睡觉；10 分钟以上 → 原地徘徊。「吃鱼 / 喝水 / 旅游 / 访友」属二期，动作落地后再补进对应档位（用户已定不提前到首版）；「无活动」取「无会话活动」（沿用本节原文口径，不含指针静默判定）。**已不再从 Agent 事件（streaming / confirmation / toolFailed / roundDone）推进情绪——2026-12-02 移除。**
- 「省电模式」的行为：**保持 `setFpsCap(30)`**（不能传 15——`:2427` 实现是 `this.fpsCap = cap === 30 ? 30 : cap === 60 ? 60 : 0`，15 会被折成 0 即**完全不限帧**，与意图相反）+ `setRenderScale(0.75)`（`:2715`，钳制 0.2~2.0，作用是拉远相机而非降分辨率）+ `setDprCap(1)`（`:2432`，像素比上限 1.5 → 1）。毛发是单层着色器，**没有可关闭的额外层**，省电只降帧率与像素比。开启后仍停止响应「走/跑」等持续位移动作（改为原地待机），避免长时间 GPU 占用。若确需 15 fps，须先改 `catEngine3d` 让 `fpsCap` 接受任意正数（属引擎改动，需另行确认）。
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
  engine/core/        # 裁剪后的 KuroCat 3D 引擎（保留原文件名与版权头）
    catEngine3d.ts    # 主引擎：猫体几何/毛发/表情动作 + 步态/躺卧/吻部/抓痒/喂食/抓老鼠/旅游/访友通道
    audio.ts          # WebAudio 合成音 + 录音下发（purr / tail_poke_yowl）
    catSkins.ts       # 猫的配色/轮廓
    furShader3d.ts    # 毛发着色器
    math3d.ts         # 新：从 keyboard3d.ts 摘出的 clamp/mix/approach/smoothstep/Spring1D/Spring3D
    tube3d.ts         # 新：从 keyboard3d.ts 摘出的 TaperTube3D/mergeStaticGeometries
    tapTypes.ts       # 新：从 petInteraction.ts 摘出的 PetInteractionEvent/PetTapZone
    peekTypes.ts      # 新：从 catEngine.ts 摘出的 CatHitZone / PeekEdge
  species.ts          # 物种注册：cat / dog 各自的引擎工厂与默认配置
  behavior.ts         # 动作/情绪状态机（含自动轮播、优先级、互斥）
  agentBridge.ts      # Agent 事件 → 情绪/动作 的适配层（订阅 stores/chat.ts）
  engineAdapter.ts    # 引擎公开 API → 动作/情绪原语 的适配层
  friendship.ts       # 访友轮询（上报自身 + 拉同宿主好友）
  storage.ts          # localStorage 读写（键 luban.web.deskPet）
  DeskPet.tsx         # Solid 组件：canvas、指针事件、拖拽、边缘停靠
  PetMount.tsx        # 挂载点（懒加载 + 引入 pet.css）
  pet.css             # 该组件样式（局部，不改 styles.css 主体）
```

`pet/i18n.ts` **未建**：动作名 / 情绪名没有展示给用户的 UI（设置页文案走 14 语言包），建表也无消费方。

### 9.2 引擎裁剪（最终结果）

裁剪目标是把 KuroCat 的桌面语义全部摘掉，同时保住主引擎高频依赖的数学与几何基础。实际处理分三类：

- **保留并抽出的纯计算**：`keyboard3d.ts` 不能整文件删——它除 `KeyboardAndMouse3D` / `GamepadInputState` 外，还导出主引擎高频使用的 `clamp` / `mix` / `approach` / `smoothstep` / `Spring1D` / `Spring3D` 与 `TaperTube3D` / `mergeStaticGeometries`（`SimpleLimb3D.fill` 即基于 `TaperTube3D`）。这 8 个符号已摘到 `math3d.ts` / `tube3d.ts`，主引擎改从新文件 import；`keyboard3d.ts` 本身整文件删除。
- **整体删除的桌面子系统**：`KeyboardAndMouse3D` 与 `this.desk` 全部引用、桌面构图（键盘 + 桌垫）、名牌 `catNameTag*`、手柄 `gamepadTypes`、触控板 `trackpad`、尾键 `tailKeyTypes` / `keyboardLayout`、点击链路 `petInteraction`（只把 `PetInteractionEvent` / `PetTapZone` 摘到 `tapTypes.ts`）、换班交接 `handoverStage` / `siameseHandover` / `handoverLite/**` 与 `handover_yowl.mp3`、喂猫条 `treatTypes` 及其五阶段状态机与道具。
- **只保留最小子集的音频**：删除键盘 / 鼠标打字音（含 `./assets/audio/typing/*.mp3` 的 glob 依赖）、喂猫条三段音效、未接入的 Agent 提示音；保留 `setEnabled` / `setPurrIntensity`、合成音（boop 喷嚏、眩晕、轻落、甩尾）与两个录音（`purr` / `tail_poke_yowl`）。

细节约定：

- `embedded: true` 构造沿用，但其语义只剩「睡眠 / 哈欠时序」与「全屏光标判定」——交接舞台已删除，不再创建 `HandoverStage`。
- `paws`（`PawTrack3D`）保留：`setPrivacyMode` 仍要置 `paws.L/R.down = false`，`onPointerMove` 仍写 `paws.L.lastActive`，但不再有全局鼠标驱动的桌面键盘联动。
- 桌面构图删除后猫不再站在桌垫上，相机与地面参照改为「猫立于视口底边」；`catShadow` 保留为接地阴影（`makeSoftShadowTex()` 运行时生成 `CanvasTexture`，不读外部文件），落点按新构图重算。
- 删除后 `catEngine3d.ts` 的公开 API 只剩桌宠实际消费的部分（见 §9.3~§9.5 引用的方法与 `trigger*Demo` 系列）。

### 9.3 步态 / 躺卧 / 吻部（最终实现：引擎内新增三个通道）

初版设计打算新建 `standing.ts` / `dog/dogEngine3d.ts`，实测后改为**在 `catEngine3d.ts` 内部新增三个默认值为 0 的通道**。理由：`update()` 每帧无条件重写 `catRoot.position`（`:4532` / `:4540`）、`catRoot.rotation.x`（`:4545`）、`bend` 四分量（`:4493` 起）与 `hindPaws` 三轴位置（`:4553-4564`），外部写入会被立刻覆盖；只有进引擎才能生效。三个通道在取 0 时与原始坐姿逐帧等价，不改变上游行为。

- **`gait`（走 / 跑）**：`private gait = { amt, phase, speed }` + 公开方法 `setGait(amt, speed?)`。相位在 `update()` 内按 `speed` 推进；贡献三处——躯干左右摇摆与上下起伏（叠加进 `bend.x` / `bend.squash`）、`catRoot.rotation.x/z` 与 `position.y` 的起伏、前爪（`updatePaw` 新增 `GAIT_W > 0.12` 分支）与后爪（`hindPaws` 循环内加反相摆动）的对角步态。
- **`proneAmt`（躺）**：`private proneAmt` + `setProne(amt)`。贡献：`bend.squash += prone*0.22`、`bend.bellySwell += prone*0.10`、`catRoot.rotation.x = -1.32*prone`、`position.y -= 0.16*prone`、`position.z += 0.30*prone`、后爪后伸外展、`targetPitch += prone*0.95`（头部抬起避免脸朝地）。`rotation.x` 在引擎内无其它写入点，故无条件赋值（通道为 0 时即归零）。
- **`muzzleAmt`（狗吻部）**：`private muzzleMesh` + `setMuzzle(amt)`，惰性构建一个沿 Z 前突的椭球 mesh 挂到 `headMount`，材质复用 `furSystem.createMaterial('PAW')`（该 part 自带 `along` 属性，避免毛皮着色器缺属性报错）。猫不调用则不产生几何开销。
- **视口位移仍由外壳负责**：`DeskPet.tsx` 的 `setRoam()` 用 `requestAnimationFrame` 平移 canvas 容器（走 `WALK_SPEED=42`、跑 `RUN_SPEED=130` px/秒 × `scale`），碰左/右边界折返；遇到其它动作或拖拽立即 `stopRoam()`。引擎只负责四爪步态，不承担位移。
- 物种差异在 `species.ts` 的 `SPECIES_SKIN` 里配置（方脸、`folded` 垂耳、`wide` 鼻、圆瞳、毛色、`tailFluffy`；`storage.ts` 转出该常量供 `engineAdapter.ts` 使用），吻部由 `setMuzzle` 补足；**未替换躯干 `LatheGeometry`**，形体仍是猫的梨形轮廓。

### 9.4 动作与情绪的映射

动作分两类：

- **位移类**（走、跑、旅游）：改变宠物在视口内的坐标，受边界与停靠逻辑约束。
- **原地类**（坐、躺、舔毛、打呵欠、睡觉、伸懒腰、踩奶、歪头、慢眨眼）：只动骨骼，不移位。

KuroCat 已提供的动作（直接调用）：舔毛 `triggerGroomDemo` `:2880`、打呵欠 `triggerYawnDemo` `:2872`、睡觉 `triggerDozeDemo` `:2868` / `triggerSleepDemo` `:2805`、伸懒腰 `triggerStretchDemo` `:2876`、踩奶 `triggerKneadDemo` `:2884`、歪头与慢眨眼由 `IdleAct3D.kind` 的 `tilt` / `slowBlink`（`:63`）驱动。需新建的两个：躺、走 / 跑（见 9.3）。**「躺」不能直接改 `catRoot.rotation` / `scale`**：`update()` 每帧都会重写 `catRoot.rotation.x` 与 `catRoot.position`，外部写入会被覆盖。实际实现是新增 `proneAmt` 通道（`setProne` `:3149-3150`，钳制 0~1），在 `update()` 内叠加：`bend.squash += prone * 0.22`、`bend.bellySwell += prone * 0.10`（`:4505-4507`）、`catRoot.rotation.x = prone * -1.32 + ...`（`:4545`）、`catRoot.position.y -= prone * 0.16` / `position.z += prone * 0.30`（`:4548-4549`），与呼吸 / 侧倾同一套叠加方式，不另建覆盖通道。

情绪是叠加层，不占用动作槽：每个情绪提供一组参数偏置（耳朵角度、尾巴频率、瞳孔、眉毛、呼吸幅度），与动作并行。例如「专注」= 瞳孔收窄 + 耳朵前倾 + 尾巴低速；「愤怒」= 耳朵后压 + 尾巴快速拍打 + 眉毛下压；「无聊」= 耳朵半垂 + 呼吸变慢 + 动作间隔拉长；「哭」= 眼角泪滴粒子 + 耳朵下垂 + 呼吸抽动 + 尾巴收拢。

状态机放在 `behavior.ts`，规则：

- 优先级：鼠标交互（单击 / 双击 / 拖拽）> Agent 事件 > 自动轮播。
- 互斥：位移类动作不可与「睡觉」并存；「睡觉」期间所有 Agent 事件只切情绪、不切动作，直到用户交互唤醒。
- 自动轮播：待机时每 8~20 秒随机挑一个原地动作，权重按情绪调整（「无聊」拉长间隔、「开心」偏向舔毛与踩奶）。
- 无活动时间轴：由 `behavior.ts` 维护 `lastActivityAt`（用户输入 / 流式回合计为活动），按 §7 的 3 / 5 / 10 分钟三级递进切换情绪与动作组；任一次用户交互立即清零并回到「专注 / 好奇」。首版各档位只取已实现动作（见 §7），二期动作落地后补入。

### 9.5 鼠标交互

- 命中判定：`catEngine3d.ts` 的 `hitTestRegionAtClientPoint`（`:4166`）为**纯判定、无副作用**，返回 `{ zone, region }`；`region` 只有 `zone === 'body'` 时有意义（命中点与躯干包围盒中线比高低：上 = 背 / 肩，下 = 肚子）。`engineAdapter.ts` `hitTestRegion`（`:297`）透传。**不能直接用** `onCatTapAtClientPoint`（`:4186`）——它内部立即调 `applyRemoteTap`，会出现「单击效果先出、双击再叠一次」。
- 单击 / 双击：`DeskPet.tsx` `handleTap`（`:670`）在 300ms 窗口（`DOUBLE_TAP_MS`）+ 6px 位移（`TAP_SLOP_PX`）内延迟执行单击；窗口内第二次点击命中则丢弃单击。**头部单击**猫为眯眼 / 开心 / 打呵欠三选一（权重按情绪 + 反应强度），狗为摇尾；**头部双击**猫为哭 / 生气 / 逃跑三选一，狗为低吼。
- 反应按物种分派：`engineAdapter.ts` 的 `petHead`（`:312`）/ `headTap`（`:319`）/ `headDoubleTap`（`:325`）/ `petChin`（`:331`）/ `bodyTap`（`:337`）/ `bellyTap`（`:343`）/ `tailTap`（`:349`）/ `bodyDoubleTap`（`:355`）/ `shake`（`:361`）/ `petStroke`（`:372`）在适配器内判 `species`，外壳只传反应强度倍率 `scale`。完整矩阵见 §10.7。
- 长按 / 滚轮抚摸：`startPetting`（`DeskPet.tsx:536`）+ `onWheel`（`:444`），受 `pointerInteract` + `touchPet` 双重门控；续播间隔按 `temperamentScale` 缩放（温和 ×1.2、标准 ×1、活泼 ×0.8）。长按期间抬手不触发单击。
- 尾巴互动：`tailPrank` 关闭时，命中尾巴的单击 / 双击直接返回，不播任何反馈。
- 拖拽：`pointerdown` 记录起点 → 位移超过 6px 进入拖拽（`onPointerDown` `:562`）；`dragPhysics` 关闭时只下发 0.2 倍拖拽速度、松手不抖毛。松手落地按物种分叉：狗 `triggerShake` 甩水，猫 `triggerWakeDemo` 轻抖；两者都播落地音。
- 边缘停靠：拖拽落点距视口左 / 右边 ≤ 40px 时 `setPeekEdge('left'|'right')`（`engineAdapter.ts:405`），身体移出屏幕、只留头部贴边；指针离开边缘 1.5 秒后自动恢复。猫狗共用同一通道，视觉上自然分化为「猫露头 + 前爪、狗只露头」。
- 「哭」为第 7 种常驻情绪（用户已定）：触发后保持到下一次情绪转移，与 §9.4 的参数偏置表对应；「逃跑」= 原地快速跑几步后停下发抖再恢复（`engineAdapter.ts` `flee` `:383`，`setGait(1,3.4)` 1.2 秒 → `setGait(0)` + `triggerDizzyDemo(0.8)`）。
- 头部按下不额外判定时长（与单击同义，用户已去掉独立摸头）；原 `triggerChinScratchDemo` / `triggerBoopDemo` 不再由头部交互触发。

### 9.6 设置页签

- `pages/Settings.tsx:52` 的 `tabs` 数组新增 `{ id: 'desk-pet', labelKey: 'settings.tab.deskPet', icon: 'pet', scoped: false }`。
- 同文件 `:240-241` 的 `<Switch>` 内新增 `<Match when={activeTab().id === 'desk-pet'}><DeskPetTab /></Match>`。
- 新增 `pages/settings/DeskPetTab.tsx`，控件五项：显示桌宠开关、种类（猫 / 狗）、大小（`<input type="range" min="0.1" max="5" step="0.1">`，默认 1.0，右侧实时显示当前倍数）、音效开关（默认开）、省电模式开关。全部即时生效并写入 localStorage，同时广播 `deskpetchange` 事件让浮层即时跟随。**本节为最初设计记录；控件后续经 §10.5（12 项）/ §10.6（狗品种）/ §10.7（3 开关 + 1 档位）扩至 22 项，当前清单以 `storage.ts` 的 `DeskPetSettings` 为准。**
- **i18n 收敛**：实际新增 **10 个键**——`settings.tab.deskPet`、`settings.deskPet.title` / `.enable` / `.species` / `.cat` / `.dog` / `.size` / `.sound` / `.powerSave` / `.hint`，14 个语言包各补同一块；动作名与情绪名没有展示 UI，因此 `pet/i18n.ts` 不再建表（由 `pet/storage.ts` 与 `behavior.ts` 直接持有标识）。**注意 `check.mjs` 实际校验 4 项**：①键数量一致 ②**键顺序完全一致** ③**占位符一致**（逐个比对 `{name}` 形态）④zh-CN 不得有重复键、值不得为空。因此新增键必须在 14 份语言包的**同一位置**插入，不是「各补一行」那么随意；带占位符的键要一一对应。

### 9.7 性能与暂停

- 帧率：`setFpsCap(30)`（`:2427`）为默认；省电模式**仍用 `setFpsCap(30)`** + `setRenderScale(0.75)`（`:2715`，相机距离拉远）+ `setDprCap(1)`（`:2432`，像素比上限从默认 1.5 降到 1）。`setFpsCap` 实现只认 30/60，其它值一律折成 0（不限帧）——`this.fpsCap = cap === 30 ? 30 : cap === 60 ? 60 : 0`，**传 15 会变成完全不限帧**。另：`setRenderScale` 是**相机距离**而非渲染分辨率，内部钳制 `clamp(scale, 0.2, 2.0)`；`dprCap` 在 `resize()`（`:2371`）内与 `devicePixelRatio` 取小。毛发是单层着色器，没有可关闭的「额外层」，省电只降采样与帧率。
- 暂停：监听 `document.visibilitychange` 与 `window.blur` / `focus`，失去焦点即 `stop()`（`:2401`），恢复焦点再 `start()`（`:2392`）。KuroCat 自身也有 idle pacing，但不替代显式暂停。
- 上下文丢失：监听 `webglcontextlost`，用 `isContextLost()` `:2443` 判定，恢复后调 `resize()` `:2371` 重建尺寸；无法恢复时降级为静态首帧 + 提示文案。
- 卸载：组件 `onCleanup` 里必须 `dispose()` `:2452`，否则切换会话会累积 WebGL 上下文（浏览器上限约 16 个）。

### 9.8 音频

- **两个**录音（`purr.mp3`、`tail_poke_yowl.mp3`）放在 `LubanAgentWebHost/Assets/pet-audio/`，**不放 wwwroot**（Vite 的 `emptyOutDir` 会清空 `wwwroot/assets`）；`LubanAgentWebHost.csproj` 用 `<Content Include="Assets\pet-audio\*.mp3" Link="wwwroot\pet-audio\%(Filename)%(Extension)" />` 在构建时链接到输出目录的 `wwwroot/pet-audio/`。`handover_yowl.mp3` 随交接动画一并删除。
- 新增宿主控制器 `Controllers/PetAssetController.cs`。**路由形态受框架约束**：SAEA.MVC 只按 `/{controller}/{action}` 派发（`LubanAgentWebHost.csproj` 注释；全仓 `[Route` 零命中、各控制器均为 `[HttpGet]/[HttpPost]` 特性式），因此**不能写 `/pet-asset/{name}`**，实际形态为 `GET /PetAsset/Asset?name=purr`。白名单只放这两个文件名（防目录穿越），用显式 `audio/mpeg` 的 `FileResult` 下发；`vite.config.ts` 的 `apiPrefixes` 数组追加 `'/PetAsset'` 供开发代理。
- 前端用 `fetch` + `decodeAudioData` 加载，不用 `<audio src>`（避免缓存与 Range 行为差异）。
- 合成音只覆盖现有交互：喷嚏（`playBoopSneeze`）、眩晕（`playDizzy`）、轻落（`playSoftLand`）、甩尾 / 尾戳 yowl（`playTailFlick` / `playTailPokeYowl`）与呼噜强度（`setPurrIntensity`）。吃鱼 / 喝水 / 抓痒等二期动作**没有单独音效**，不额外合成。
- 默认开启（用户已定）；受自动播放策略约束，首个用户手势前不实际发声，手势后自动 `AudioContext.resume()`。

### 9.9 访友（轮询）

- 后端（最终实现）：新增 `Models/PetPresenceContracts.cs`、`Services/WebPetPresenceService.cs`、`Controllers/PetPresenceController.cs`。**必须用静态类，不能走 DI**：本项目控制器一律 `public sealed class XxxController : Controller`、无构造函数注入；`Hosting/WebApi.cs` 注释明确写 SAEA 用 `BaseType.FullName == "SAEA.MVC.Controller"` 收集控制器、**控制器与 `Controller` 之间不能插入自定义基类**，公共逻辑只能做成静态方法。`Program.cs` 里的 `services.AddSingleton` 服务于 `LubanAgentCore` 内部容器（`AgentWebRuntime`），控制器不参与。因此写成 `public static class WebPetPresenceService` + `static ConcurrentDictionary<string, PetPresenceDto>`（与 `WebFileService` 的静态风格一致）。接口按 `/{controller}/{action}` 形态：`POST /PetPresence/Report`（上报自身）、`GET /PetPresence/Friends`（取同宿主其他在线宠物）、`POST /PetPresence/Leave`（主动下线）。`UpdatedAt` 超过 45 秒视为离线并剔除（清理有 30 秒最小间隔，避免每次查询全表扫描）。
- **入参校验**：物种只接受 `cat`/`dog`，缩放夹到 0.1~5，坐标夹到 0~20000，情绪/动作标识只允许 ASCII 字母数字与 `-`/`_` 且长度 ≤32，其余一律回落默认值。
- **身份必须取登录态**：`WebApi.UserId` 的取值是 `(HttpContextBase.Current as GatedHttpContext)?.UserId ?? Runtime.UserId`——鉴权未命中的请求会**回退成宿主身份**，若端点不走登录态，所有未登录请求会被并进同一条在线记录。三个动作全部走 `WebApi.RunGuardedAsync`（默认 `requireToken: true`）。
- 前端（最终实现）：`pet/friendship.ts` 的 `PetFriendship` 每 8 秒上报并拉列表；页面隐藏时跳过本轮（`document.hidden`）；任何网络失败静默降级，不影响本地桌宠。
- 互动：同伴由 `setFriendPresence(amt, side, isDog)` 在场景内渲染第二只简化宠物；站位按自己靠哪边决定站另一侧，双方各自播放自己的动作。**不做双方动作同步**（那需要双向事件通道，本次未做）。
- 前提：同宿主多用户（用户已定 Q9=A），不做跨实例。

### 9.10 许可与声明

- 新建仓库根 `THIRD-PARTY-NOTICES.md`，写明：KuroCat（MIT，`Copyright (c) 2026 KuroCat Contributors`，来源仓库路径与所拷文件清单）、three.js（MIT）。
- 每个从 KuroCat 拷入的源文件**保留原版权头**，并在文件顶部加一行：`// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md`。

## 10. 验收

1. 登录后主界面右下角出现宠物；刷新后种类、大小、位置、开关状态全部保持。
2. 设置 → 桌宠页签可切换猫 / 狗、拖动大小滑块（0.1 / 1.0 / 5 三处取值均可见且可点击）、音效、省电模式，切换即时生效并持久化。
3. 18 个动作均可触发（自动轮播能各自出现一次；走/跑可见四爪摆动 + 容器平移；躺明显区别于坐：躯干前倾 −1.32 rad、位置下压 0.16 并前移 0.30；抓痒可见后腿抬起挠身侧且左右换腿；吃鱼 / 喝水可见对应道具并低头舔食；抓老鼠可见老鼠窜动与前爪扑击；旅游可见叼行李箱沿底边往返）。
4. 7 种情绪可观察到视觉差异（含双击头部进入的「哭」）；对话中发起一次流式回合，情绪切到「专注」；制造一次工具失败，切到「愤怒」；回合正常结束，切到「开心」；静置 3 / 5 / 10 分钟分别进入对应时间轴档位（3 分钟 → 发呆·吃鱼·喝水·抓痒；5 分钟 → 打呵欠·睡觉·舔毛·抓老鼠；10 分钟 → 走·跑·旅游）。
5. 头部单击（眯眼 / 开心 / 打呵欠）、头部双击（哭 / 生气 / 逃跑）、身 / 尾区域点击各给不同反馈；快速双击不误触单击效果；按住头部不产生额外动作。
6. 拖拽宠物到左侧或右侧边缘 40px 内松手，进入躲藏态；鼠标离开 1.5 秒后恢复。
7. 切到其他浏览器标签页 ≥ 10 秒，回到页面时宠物没有「跳跃式」进度（说明已暂停）；`chrome://gpu` 或性能面板确认帧率上限 30 fps（不开省电模式时恒定 30）；开启省电模式后帧率仍封顶 30 fps，但相机距离拉远（`setRenderScale(0.75)`）、像素比上限降到 1（`setDprCap(1)`），`renderer.info.memory` 的纹理尺寸与绘制开销下降（毛发为单层着色器，没有额外层可关）。
8. 切换会话 10 次以上，WebGL 上下文数量不增长（`about:gpu` 或 `renderer.info.memory`）。
9. 音效默认开启：页面首次点击后单击 / 双击头部能听到对应音效；在设置里关闭后完全静音。
10. 访友：两个浏览器（同一宿主、不同账号）分别登录，30 秒内各自看到对方的宠物；关闭一个页面，30 秒后离线。
11. 构建验证：`cd luban-agent/LubanAgentWebHost/web && npm run build` 通过；`npm run i18n:check` 通过；`cd luban-agent && dotnet build LubanAgent.slnx` 通过；`dotnet test LubanAgent.Tests` 通过（presence / 音频端点单测已补：`WebPetPresenceServiceUnitTest` / `PetAssetControllerUnitTest`）。
12. 浅色 / 深色主题下桌宠均不遮挡输入区，`.app` 其余布局无位移。

## 10.1 实现记录（2026-11-30）

- 引擎改动仅在 `web/src/pet/engine/core/catEngine3d.ts`：新增 `gait` / `proneAmt` / `muzzleAmt` 三个私有字段（默认 0）与 `setGait` / `setProne` / `setMuzzle` 三个公开方法与私有 `ensureMuzzleMesh`；`update()` 内插入步态/躺卧的形态与根节点姿态项；`updatePaw` 内新增步态分支；`hindPaws` 循环加入反相摆动。通道为 0 时与原行为等价。
- 适配层 `web/src/pet/engineAdapter.ts`：`play()` 映射 `walk`→`setGait(1,1.6)`、`run`→`setGait(1,3.4)`、`lie`→`setProne(1)`，其余动作先复位两个通道；`mood()` 同样复位；`applySpecies()` 中 `dog` 调 `setMuzzle(1)`。
- 外壳 `web/src/pet/DeskPet.tsx`：新增 `setRoam` / `stopRoam`（rAF 平移容器、边界折返、拖拽即停、仅在真正移动过时落盘）。
- 行为层 `web/src/pet/behavior.ts`：`daze` 池加 `lie`，`bored` 池加 `lie`，`wander` 池改为 `['walk','run']`。
- 验证方式与结果：`npx tsc --noEmit`（pet 目录 0 错误；其余 29 条错误均在他人未完成的 `WorkspacePanel.tsx` / `CodeEditor.tsx`）、`npm run build` exit 0、`npm run i18n:check` 通过（14 包 × 961 条）、`dotnet test` 869 通过 0 失败；另用临时 vite 预览页读取引擎内部字段实测：`walk` → `gait.amt=1` 且相位递增、`run` → 相位速率为走的两倍、`lie` → `prone=1` 与 `rot.x=-1.32/pos.y=-0.16/pos.z=0.28`、`dog` → `muzzleAmt=1` 且 `muzzleMesh.visible=true`、`cat` → `muzzleMesh=null`，基线（未触发动作）各通道均为 0。预览文件已删除，未留在仓库。

### 10.2 二期实现记录（2026-11-30，抓痒 / 吃鱼 / 喝水 / 抓老鼠 / 旅游 / 访友）

本轮按用户确认顺序（抓痒 → 吃鱼·喝水 → 抓老鼠 → 旅游 → 访友）实现，全部在既有架构内扩展，未新建工程、未新增三方依赖。

**引擎（`catEngine3d.ts`，仍沿用「默认 0 = 原行为」原则）**

| 通道 | 入口 | 实现要点 |
|---|---|---|
| 抓痒 | `triggerScratchDemo()` | `IdleAct3D.kind` 追加 `'scratch'`；新增 `scratchAmt/scratchAmtL/scratchAmtR/scratchPhase`；包络内分两段（前 47% 挠一侧、后 37% 换另一侧）；`hindPaws` 循环内叠加抬起（`+0.30`）、内收、抖动与 `rotation.x -= 1.15`；头部偏向被抓侧 |
| 吃鱼 / 喝水 | `triggerEatFishDemo()` / `triggerDrinkDemo()` | 共用 `feed` 通道：`feedAmt`（俯身包络）、`feedLickAmt` + `feedLickPhase`（舔食点头）、`feedItem`（`fish` / `water`）；道具惰性构建后挂在 `catRoot`，鱼为拉长压扁球体 + 锥形尾鳍，水碗为圆锥开口壁 + 圆底 + 半透明水面；结束自动淡出收起 |
| 抓老鼠 | `triggerHuntDemo()` | 新增 `huntAmt/huntPhase/huntPounce`；老鼠（椭球身 + 圆耳 + 细尾）沿身前正弦窜动，`huntPounce` 取 `sin^6` 脉冲驱动前爪；`updatePaw` 新增 `activeForHunt` 分支（并加入 `wantTuck` 排除项）；头部与视线跟随老鼠 |
| 旅游 | `setTravel(amt)` | 行李箱（箱体 + 提手 + 双束带 + 两轮）挂在 `headMount` 上随嘴移动；`travelTarget` → `travelAmt` 平滑过渡；头部微低前倾。**视口位移由外壳负责** |
| 访友 | `setFriendPresence(amt, side, isDog)` | 场景内第二只简化宠物（基础几何体拼装，不复制毛发系统，避免再开 WebGL 上下文）；`friendAmt` 淡入淡出、`friendBounce` 点头、按站位转向；狗形态通过耳型压扁外撇区分 |

**适配层（`engineAdapter.ts`）**：`play()` 新增 `eat` / `drink` / `hunt` / `travel` 四个分支；新增 `setTravel`、`setFriend` 转发；`travel` 被加入「持续动作」排除列表（不触发通道复位）。

**行为层（`behavior.ts`）**：按用户定的 3 / 5 / 10 分钟时间轴重排动作池 —— `daze`（3 分钟）＝ 坐 / 躺 / 抓痒 / 吃鱼 / 喝水；`bored`（5 分钟）＝ 打呵欠 / 睡觉 / 躺 / 舔毛 / 抓痒 / 喝水 / 抓老鼠；`wander`（10 分钟）＝ 走 / 跑 / 旅游。

**外壳（`DeskPet.tsx`）**：新增 `startTravel` / `stopTravel`（沿视口底边走到对侧再折返，先落到 `maxY`，速度约 55 px/s，结束后落盘位置）；新增 `applyFriends`（取好友列表首位作为同伴，按自己位置靠哪边决定站在另一侧）；`onCleanup` 中调用 `friendship.stop()`。

**访友后端（新增，用户已定「同宿主多用户」）**

- `Models/PetPresenceContracts.cs`：`PetPresenceDto` / `PetPresenceReportRequest` / `PetPresenceListDto`
- `Services/WebPetPresenceService.cs`：`static` 类 + `static ConcurrentDictionary`（与 `WebFileService` 同风格——SAEA 控制器不参与内部 DI 容器）；45 秒在线窗口、30 秒最小清理间隔；入参对物种 / 缩放（0.1~5）/ 坐标 / 标识串做白名单校验
- `Controllers/PetPresenceController.cs`：`Report`(POST) / `Friends`(GET) / `Leave`(POST)，全部走 `WebApi.RunGuardedAsync` 要求登录态（`WebApi.UserId` 在公开页面会回退成宿主身份，不做校验会让未登录请求挤进同一条在线记录）
- 前端 `web/src/pet/friendship.ts`：`PetFriendship`，8 秒轮询、页面隐藏跳过、任何失败静默降级

**验证方式与结果（本轮实测）**

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit` | **0 错误** |
| `npm run build` | exit 0（裁剪前数值：`index` 1376.76 kB / gzip 401.22，`DeskPet` 895.63 kB / gzip 239.09；裁剪后见 §10.4） |
| `npm run i18n:check` | 通过，14 包 × 985 条 |
| `dotnet test LubanAgent.Tests -p:BuildProjectReferences=false` | **898 通过、0 失败** |
| `dotnet build LubanAgentWebHost` | C# **0 个 CS 错误**；仅 `MSB3021/MSB3027` 拷贝失败（`LubanAgentCore.dll` 被运行中的宿主进程 11092 锁定，环境原因） |

**真实渲染实测**（临时 vite 预览页读取引擎内部字段，验证后已删除，未留在仓库）：

| 动作 | 实测值 |
|---|---|
| 基线（未触发） | `gait.amt=0 / proneAmt=0 / scratchAmt=0 / feedAmt=0 / huntAmt=0 / travelAmt=0 / friendAmt=0`，`rotX=0` |
| 抓痒 | `scratchAmt=1.000`、`scratchL=0.987`、`phase` 由 0 → 15.14 → 43.51，`activeIdle='scratch'`，状态文案「后腿抓痒」 |
| 吃鱼 | `feedAmt=0.996→1.000`、`feedItem=fish`、`feedGroup.visible=true` |
| 喝水 | `feedAmt=0.998→1.000`、`feedItem=water`、`feedGroup.visible=true` |
| 抓老鼠 | `huntAmt=0.998→1.000`、`huntGroup.visible=true`、`pounce` 0.008 → 0.222（脉冲在动） |
| 旅游 | `travelAmt=1.000`、`travelGroup.visible=true`、`gait.phase` 11.572 → 36.256（边走边叼箱） |
| 访友 | `friendAmt=0.996→1.000`、`friendGroup.visible=true` |

### 10.3 行号漂移说明（重要）

`catEngine3d.ts` 前后经历两轮插入（一期约 50 行 + 二期约 470 行）、一轮裁剪（删除桌面键盘 / 名牌 / 手柄 / 交接 / 喂猫条，约 1900 行）、一轮物种/设置扩展（§10.5，约 140 行）、一轮犬类造型/动作重做（§10.6，约 440 行）与一轮交互分化（§10.7，约 250 行），因此**本文档 §9.1~§9.9 中按上游 KuroCat 原文件标定的行号已整体失效**。当前文件 **6234 行**（上游 6745 行）。

关键位置实测对照（以当前工作区源文件为准）：

| 位置 | 上游原行号 | 当前实际行号 |
|---|---|---|
| `triggerKneadDemo` | 3737 | **3056** |
| `triggerScratchDemo`（新增） | — | **3176** |
| `triggerEatFishDemo`（新增） | — | **3180** |
| `triggerHuntDemo`（新增） | — | **3190** |
| `setTravel`（新增） | — | **3211** |
| `setFriendPresence`（新增） | — | **3223** |
| `setGait` | — | **3431** |
| `setProne` | — | **3437** |
| `setMuzzle` | — | **3446** |
| `setSpecies`（新增，§10.5） | — | **3485** |
| `setEyesFollowCursor`（新增，§10.5） | — | **3527** |
| `setShadowEnabled`（新增，§10.5） | — | **3537** |
| `buildDogBody`（§10.6，原 `ensureDogBody`） | — | **3553** |
| `rebuildDogBody`（§10.6） | — | **3717** |
| `setDogTraits`（§10.6） | — | **3748** |
| `setDogSit`（§10.6） | — | **3061** |
| `setDogBellyUp` / `triggerBellyUp` / `triggerRoll` / `triggerTailChase` / `triggerShake`（§10.7） | — | **3114 / 3120 / 3133 / 3148 / 3163** |
| `hitTestRegionAtClientPoint`（§10.7） | — | **4166** |
| `setPeekEdge` | 3721 | **3764** |
| `getStateSummary` | 4519 | **4470** |
| `update()` 内 `bend.x` 起四分量 | 5720~5724 | **5119 起** |
| `update()` 内 `catRoot.position.set(...)` | 5706 | **5158**（peek 分支）/ **5166**（常驻分支） |
| `update()` 内 `catRoot.rotation.x` | — | **5174** |
| `update()` 内 `hindPaws` 循环 | 5759~5769 | **5187 起** |
| `applyDogPose`（§10.6） | — | **5987** |

引本文档的前述行号时，请直接用当前源文件复核，不要按上游数值换算差额——多轮插入与裁剪叠加后偏移量不再统一。这是「文档行号可核」的已知代价，不是笔误。

### 10.4 裁剪与验收补齐记录（2026-11-30，本轮）

按 §9 与 §10 逐条核对后，本轮补齐了 13 项未完成 / 偏离项。前三项（引擎与音频裁剪）按 3 个独立提交串行落地，其余随第 4 个提交一起进入。

**裁剪三提交**

| 提交 | 内容 |
|---|---|
| `refactor(pet): 裁剪 3D 引擎的桌面键盘、名牌与手柄子系统` | 删除 `KeyboardAndMouse3D` / `this.desk` / 名牌 / 手柄 / 触控板 / 尾键 / 桌面构图，把 `clamp`/`mix`/`approach`/`smoothstep`/`Spring1D`/`Spring3D` 与 `TaperTube3D`/`mergeStaticGeometries` 摘到 `math3d.ts` / `tube3d.ts`，点击类型摘到 `tapTypes.ts`，`CatHitZone`/`PeekEdge` 摘到 `peekTypes.ts`；删 2D `catEngine.ts` |
| `refactor(pet): 删除换班交接动画与交接音效` | 删 `handoverStage` / `siameseHandover` / `handoverLite/**` 与 `handover_yowl.mp3`，引擎内 film / stage / 交接状态机与音频 yowl 调度一并移除 |
| `refactor(pet): 重写最小音频并删除喂猫条链路` | 删 `treatTypes.ts`、喂猫条道具与五阶段状态机及其在口型 / 耳型 / 爪子 / 尾巴 / 头姿里的偏置；`audio.ts` 删打字音 / 键鼠音 / 喂猫条音效 / Agent 提示音，只留合成音与两个录音 |

**其余 10 项**

| # | 问题 | 本轮实现 |
|---|---|---|
| 4 | §9.7 缺 `blur` / `focus` 暂停 | `DeskPet.tsx` 监听 `window.blur/focus` 与 `visibilitychange`，失焦 `engine.stop()`、回焦 `engine.start()`；仅在窗口聚焦时渲染 |
| 5 | §9.7 缺 `webglcontextlost` 降级 | 监听 `webglcontextlost` 置 `contextLost` 信号，卸掉 canvas 显示 `.desk-pet-fallback` 占位；`webglcontextrestored` 后清信号并重建 |
| 6 | 省电模式不完整 | 除 `setFpsCap(30)` + `setRenderScale(0.75)` 外，引擎新增 `dprCap`（默认 1.5）与 `setDprCap`，省电时降到 1，`resize()` 与 `devicePixelRatio` 取小 |
| 7 | §9.5 头部单击非三选一 | 外壳 `DeskPet.tsx` 用 300ms 单击待定窗口（与双击阈值同一个 `DOUBLE_TAP_MS`）在「眯眼 / 开心 / 打呵欠」中按情绪加权选择，再调引擎原语 |
| 8 | §9.5 头部双击偏离 | 双击在「哭 / 生气 / 逃跑」中三选一；「逃跑」= `setGait(1,3.4)` 原地跑约 1.2 s → `setGait(0)` + `triggerDizzyDemo(0.8)`。行为调用先于 `engine.flee()`，避免 `play('sit')` 的 `setGait(0)` 立刻取消原地跑 |
| 9 | §9.5 边缘恢复时机 | 改为「指针离开边缘 1.5 s 后恢复」（`peekEdge` 信号 + 定时器），不再依赖松手时刻 |
| 10 | §9.4 `stretch` / `knead` 未接入 | `engineAdapter.play()` 新增 `stretch` → `triggerStretchDemo`、`knead` → `triggerKneadDemo`，并加入自动轮播池 |
| 11 | §9.10 版权头缺失 | `audio.ts` / `catEngine3d.ts` / `catSkins.ts` / `furShader3d.ts` 补 `// 裁剪自 KuroCat (MIT)，见仓库根 THIRD-PARTY-NOTICES.md`；通知文件改为当前实际保留的 8 个源文件 |
| 12 | §10.11 音频端点无单测 | 新增 `LubanAgent.Tests/PetAssetControllerUnitTest.cs`：白名单外 / 空名 / 路径穿越 / 带扩展名一律 404；命中文件返回 `audio/mpeg`；`handover_yowl` 已从白名单移除 |
| 13 | 临时文件残留 | 删除 `.luban-agent-temp-vite.log*` 与 `web/pet-verify.html` |

另修：默认位置从左上角改为右下角（`storage.ts` 新增 `placed`，首次落位后才持久化）；开发代理补 `/PetPresence`；§9.1 / §9.2 / §9.6 / §9.7 / §9.8 / §10.3 与实现漂移同步（含 §9.6 实际 10 键、`icon: 'pet'`、§9.8 两个录音路径）。

**验证结果（本轮实测）**

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | **0 错误** |
| `npm run i18n:check` | 通过，14 个语言包 × 985 条 |
| `npm run build` | exit 0；`DeskPet` chunk 从 895.63 kB 降到 **730.01 kB**（gzip 193.13），`index` 1376.53 kB |
| `dotnet build LubanAgent.slnx` | **0 个错误**（6 个既有警告） |
| `dotnet test LubanAgent.Tests --no-build` | **919 通过、0 失败** |

### 10.5 五项裁定与 12 项设置开关（2026-11-30，本轮）

上一轮遗留的 4 项需求 + 设置页缺项，用户已就 5 组方案逐项裁定，本轮按裁定落地。

**用户裁定**

| 项 | 裁定 | 实现落点 |
|---|---|---|
| 走 / 跑 | 四足贴地行走 | `catEngine3d.ts` `update()`：根节点 `rotation.x = GAIT_W*0.75` 前倾 + 抬高，前爪局部 `(0.10+lift*0.12, 0.52+swing*0.16)` 经 `attachLocal` 折算到世界高度 ≈ 0，后爪对角反相摆动（`hindPaws` 循环 4691 起） |
| 躺 | 仰躺露肚 | `rotation.order='YXZ'`；`rotation.y = prone*π`、`rotation.x = prone*-1.42`、`position.y += prone*0.52`、`position.z -= prone*0.42`；头部 `targetPitch += prone*0.95` 补回面部朝向 |
| 边缘停靠 | 永久挂边 | `DeskPet.tsx` 删 `PEEK_RESTORE_MS`/`updatePeekRestore`，`peekEdge` 非 null 期间禁漫游（`setRoam`）与旅游（`startTravel`），只有拖离边缘才退出并持久化 `edge:'none'` |
| 狗躯干 | 新建立体躯干 | `ensureDogBody()`（3257）用 `QUADRUPED` 毛发通道建腹部 / 胸腔 / 颈 / 尾，挂 `catRoot`；原 Lathe 只保留上半段头部，下半段收成颈部残段（`applyContourGeometry` 内按 `this.species` 压半径） |
| 设置页 | 12 项开关全选 | `DeskPetTab.tsx` 控件 + `storage.ts` 字段/兜底 + `DeskPet.tsx` 设置 effect 接线 |

**12 项设置开关**

| 开关 | 字段 | 默认 | 生效点 |
|---|---|---|---|
| 猫品种选择 | `catBreed` | `tabby` | `engineAdapter.applySpecies(species, breed)` 取 `CAT_BREEDS[breed]` 作基底 |
| 音量滑块 | `volume` | `1` | `catAudio.setMasterVolume` |
| 自动行为总开关 | `autoBehavior` | `true` | `PetBehavior.updateOptions`；关闭后强制回坐姿，`tick()` 不推进轮播 |
| 轮播频率 | `behaviorRate` | `normal` | `RATE_GAP_MS`（低 20~40 s / 中 8~20 s / 高 3~8 s） |
| Agent 情绪联动 | `syncAgentMood` | `true` | `PetBehavior.onAgent` 首行短路；`angry` 交给 `engine.mood()` 的 `triggerCrossDemo`，行为层不再叠 scratch |
| 鼠标点击交互 | `pointerInteract` | `true` | `handleTap` 直接返回 |
| 眼神跟随鼠标 | `eyeTrack` | `true` | 引擎 `eyesFollowCursor`；关闭时视线通道回正 |
| 访友显示 | `showFriends` | `true` | 关闭时 `friendship.stop()` + `setFriend(false)` |
| 拖拽锁定 | `lockPosition` | `false` | `onPointerMove` 不进入拖拽态 |
| 边缘停靠开关 | `edgeDock` | `true` | `finishDrag` 不吸附；关闭时立即退出躲藏态 |
| 落地阴影 | `showShadow` | `true` | `catShadow.visible` 三个写入点统一与 `shadowEnabled` 取与 |
| 帧率上限 | `fpsCap` | `30` | `engine.setFpsCap`（只认 30/60） |

**行为层调整**：`IDLE_POOL` 的 `daze` 档去掉进食类；`bored` 档补 `drink`/`hunt`/`knead`；`wander` 档 `travel` 降权（`walk`/`run` 各两项）；`ACTION_DURATION_MS` 给出各短暂动作时长，播完回坐；睡觉期间不轮播（`sleeping` 短路）。

**设置页选中态与复核修正（同日追加）**

- 选中态样式：`styles.css` 新增 `.segmented` 布局与 `.segmented .btn.active`（强调色底 + 描边 + 加粗）。此前模板只写了 `classList={{ active }}` 而没有对应 CSS，选中项与未选中项外观完全一致；同时给四组分段按钮补 `aria-pressed`。
- 复核修正 4 处：① 关「自动行为」时若正在走 / 跑，`tick()` 提前返回会让漫游停不下来 → `updateOptions` 立即回坐姿；② 改「轮播频率」原先要等旧等待时刻到期才生效，改为立即重排；③ 改「大小」后容器可能越出视口，设置 effect 按新尺寸收进视口并落盘；④ `applySpecies` 原本每次设置变化都重算轮廓与毛色材质（拖音量滑块会反复重建），改为仅在物种 / 品种变化时下发。
- 设置同步：`PetMount` 在桌宠自身落盘（拖动坐标 / 贴边方向）后回广播 `deskpetchange`，`DeskPetTab` 订阅该事件，避免设置页拿旧坐标把位置覆盖回去。

**验证结果（本轮实测）**

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | **0 错误** |
| `npm run i18n:check` | 通过，14 个语言包 × **1007** 条（新增 22 条 `settings.deskPet.*`） |
| `npm run build` | exit 0；`DeskPet` chunk **735.12 kB**（gzip 194.82），`index` 1396.71 kB |
| `dotnet build LubanAgent.slnx` | **0 个错误**（6 个既有警告；首次因运行中的宿主进程 16488 锁插件与 `LubanAgentCore.dll` 失败，停进程后重建通过） |
| `dotnet test LubanAgent.Tests --no-build` | **919 通过、0 失败** |

**未做 / 已知偏离**：走 / 跑仍复用坐姿梨形躯干（仅靠前倾 + 四爪摆动 + 位移表达四足行走），未新建站立躯干；狗躯干是基础几何体拼装，未重做 Lathe 侧影曲线；仰躺 / 挂边的最终视觉效果只做了静态代码核对，未在浏览器内截图复核。其中「狗躯干」与「狗造型」两项已被 §10.6 重做覆盖。

### 10.6 犬类造型 / 动作重做与 5 品种（2026-12-01，本轮）

上一轮的狗是「猫的梨形躯干 + 猫脸」换皮，用户判定不可接受，本轮按三项裁定整体重做。

**用户裁定**

| 项 | 裁定 | 实现落点 |
|---|---|---|
| 造型 | 引擎内犬模式 | `catEngine3d.ts` `buildDogBody()`（3431）按 species 生成第二套水平躯干 + 4 条真腿；`buildEarGeometry` 新增 `erect` 剖面替换猫的 `folded` 折耳；短吻 + 吐舌复用既有通道 |
| 动作 | 引擎犬姿态 + 专属动作 | 四足站立为基准、走 / 跑改对角小跑；坐 = 后腿坐前腿撑，躺 = 伏卧抬头（sphinx）；新增 `bark` / `wag` / `sniff` |
| 品种 | 配色 + 耳尾体型都区分 | `catSkins.ts` `DOG_BREEDS` 5 品种全量参数（主色 / 腹色 / 耳型 / 尾型 / 腿长 / 颈毛 / 吻长 / 体型） |

**5 品种**

| id | 名称 | 主色 | 耳 | 尾 | 体型 |
|---|---|---|---|---|---|
| `pomeranian`（默认） | 博美（黄） | 橙黄 | 立耳（`erect`，`earScale 0.84`） | 卷尾上扬 | 最小、胸毛最蓬 |
| `husky` | 二哈（黑+白） | 黑背 + 白腹/面罩 | 立耳 | 垂尾 | 中 |
| `golden` | 金毛（橙） | 橙金 | 垂耳（`floppy`） | 垂尾 | 大、长毛 |
| `gsd` | 德牧（黑+黄） | 黑背 + 黄腹/四肢 | 立耳 | 垂尾 | 最高 |
| `tugou` | 中华田园犬（黄+白） | 黄 + 白 | 立耳 | 卷尾 | 中 |

**造型实现要点**

- **躯干**：单个 `SphereGeometry(1,44,28)` 顶点包络变形——沿 z 按胸 / 臀两个高斯鼓包放大横截面、腰部收窄，再 `computeVertexNormals()`；不再用三球拼接。躯干总高 `0.97H + 0.37H`，须 ≤ 1.34H 才不顶穿 Lathe 头，故 `H ≤ 1.02`（博美 H=1.0）。
- **腿**：4 条真腿，`legR=0.145/sqrt(legLength)`、`baseY=0.95H`、`thighLen=baseY*0.97*legLength`；前腿 z=0.27、后腿 z=-0.72L，x=0.225/0.245。`applyDogPose` 按 `restDrop=0.95H*0.97*(1-legLength)` 同步下沉躯干，保证爪子始终落地。
- **耳**：`erect` 剖面重新按犬立耳标定（基部 0.300、高 0.528、向上收成略钝的尖，纯半圆收口会变「熊耳」）；犬耳整体压扁前后向（`group.scale.z = 0.66`，垂耳 0.55）。垂耳额外下移 0.05、放大 1.15、`rotation.y = -s*0.5`，挂在脸颊而非太阳穴。
- **吻 / 舌 / 鼻**：`faceSnoutZ = 0.13*muzzle`，吻部椭球 0.106/0.09/0.092，鼻整体 ×1.45 压扁；`blepMesh` 由 `dogTraits.tongue` 驱动吐舌。狗模式隐藏猫胡须与猫臂（`catArmVisible = species !== 'dog' || peek > 0.02`）。
- **毛色**：`furShader3d.ts` 的 `QUADRUPED` 通道新增 `uDogMask`（面罩：两颊 + 口鼻）与 `uDogBrow`（眉点），统一用 `bellyBib` 色；白斑下缘门控 `smoothstep(0.92,1.12,p.y)`。因犬腿 / 爪 / 尾是独立几何、局部坐标没有真实躯干高度，白斑必须按 `vQuadPart` 把这三类部件排除，否则每条腿正面会刷出白竖条。
- **不计入猫的**：胸口毛领椭球与胸前三撮毛尖已删除（会在浅色围兜中央顶出毛色「扣子 / 花」）。

**动作**

| 动作 | 犬类表现 | 实现 |
|---|---|---|
| 待机 | 四足站立 + 轻微呼吸起伏 | `applyDogPose` 无 sit / prone / gait 时的基准姿态 |
| 走 / 跑 | 对角小跑（左前 + 右后 / 右前 + 左后同相） | `applyDogPose` 内 `gaitPhase` 驱动 4 腿摆动与躯干起伏 |
| 坐 | 后腿坐下、前腿撑地 | `setDogSit(1)`；`applyDogPose` 绕前肩旋转 `sitTheta = -0.42*sit`，后腿 `scaleY *= 1-0.42*sit`，前腿保持全长 |
| 躺 | 伏卧抬头（sphinx），不仰躺露肚 | `applyDogPose` 的 prone 分支：躯干前倾 0.10 + 前腿 `-0.40*lie`、`scaleY = 1-0.58*lie` |
| 吠叫 `bark` | 前身下压 + 头前冲 + 短促叫声 | `triggerBarkDemo` + `audio.playBark()` |
| 摇尾 `wag` | 尾部左右快速摆动 | `triggerWagDemo` |
| 嗅地 `sniff` | 低头贴地小幅左右扫 | `triggerSniffDemo` |

行为层（`behavior.ts`）新增 `IDLE_POOL_DOG` 与三动作时长，`BehaviorOptions.species` 决定动作池；`engineAdapter.play()` 在狗模式下把猫动作重映射：`groom→wag`、`hunt→bark`、`knead→sniff`、`sit→setDogSit(1)`、`lie→prone`；`mood('happy')→wag`、`mood('angry')→bark`（生气只由引擎抱臂 / 吠叫演示驱动，狗不再叠猫的抓挠）。

**数据层**

- `storage.ts`：新增 `DogBreed` 类型与 `dogBreed` 字段（默认 `pomeranian`），`readDogBreed()` 兜底接入 `loadSettings`。
- `catSkins.ts`：`DogTraits`（含 `browMask`）、`DogBreedId`、`DogBreedConfig`、`ERECT_DOG`、`DOG_BREEDS`、`DEFAULT_DOG_BREED`；四个品种的 `eyebrowStyle` 改为 `'none'`（面罩眉点交给 shader），田园犬保留 `'thick'`。
- `engineAdapter.applySpecies(species, catBreed, dogBreed)`：固定顺序 `setSpecies → setCatSkin → setDogTraits → setMuzzle`；`DeskPet.tsx` 用 `species|catBreed|dogBreed` 组合 `skinKey`，仅在组合变化时下发。
- `DeskPetTab.tsx`：`DOG_BREEDS_UI` + 仅当「种类 = 狗」时显示的第二段品种控件。
- 14 个语言包各新增 6 条（`settings.deskPet.dogBreed` + 5 个品种名），锚点插在 `settings.deskPet.breed.calico` 之后，未整文件重写。

**验证结果（本轮实测）**

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | **0 错误** |
| `npm run i18n:check` | 通过，14 个语言包 × **1013** 条 |
| `npm run build` | exit 0；`DeskPet` chunk **749.02 kB**（gzip 199.44），`index` 1402.10 kB |
| `dotnet build LubanAgent.slnx` | **0 个错误**（7 个既有测试分析器警告） |
| `dotnet test LubanAgent.Tests` | **919 通过、0 失败** |

**未做 / 已知偏离**：造型复核是本机 vite 预览台 + swiftshader 软渲染截图（5 品种正 / 侧 + 博美坐 / 卧 / 走），与真实 GPU 下的毛发长度、抗锯齿存在差异，未在桌面端 Tauri 与浏览器实机复核；狗侧影仍复用 Lathe 头部（未重画 `BODY_SLICES`），颈与胸口的衔接靠躯干下沉与毛色过渡掩饰，正侧看仍有「头直接接在胸上」的感觉；尾巴是沿 Catmull-Rom 曲线撒球，近距离侧影可见轻微棱纹。

### 10.7 猫狗交互分化与反应强度（2026-12-01，本轮）

上一轮所有点击反馈都是猫的语言（蹭手、呼噜、炸毛），狗沿用同一套显得「用猫的肢体语言演狗」。本轮按物种重写交互分派，并把「怎么摸、摸哪里、拖拽手感」做成 4 个设置项。设计依据：`docs/superpowers/specs/2026-12-01-pet-interaction-species-design.md`（交互矩阵与设置项由用户 2026-12-01 逐条裁决）；实施计划 `docs/superpowers/plans/2026-12-01-pet-interaction-species-impl.md`。

**用户裁定**

| 项 | 裁定 |
|---|---|
| 交互矩阵 | 猫 / 狗逐区独立设计，全部采纳（下表） |
| 设置项 | 3 个开关 + 1 个档位：`touchPet` / `tailPrank` / `dragPhysics` / `temperament`；**不按物种隐藏**，文案物种中立 |
| 实现方案 | 方案 2：引擎加犬类动作通道 + 适配器按物种分派 + 外壳只做判定与设置门控 |

**交互矩阵（单击 / 双击 / 拖拽）**

| 交互 | 猫 | 狗 | 实现 |
|---|---|---|---|
| 单击头 | 蹭手 + 呼噜 | 摇尾（吐舌由品种驱动） | `petHead`：`applyRemotePet('head')` / `triggerWagDemo` |
| 单击鼻尖 | 后仰 + 喷嚏 | 同左 | `tapZone('nose')`（引擎内部 nose→chin 反射），未分物种 |
| 单击下巴 | 抬下巴 + 呼噜加强 | 眯眼轻嗅 | `petChin`：`applyRemotePet('chin')` / `triggerSniffDemo` |
| 单击背 / 肩（上半） | 舔毛蹭手 | 摇尾示好 | `bodyTap`：`triggerGroomDemo` / `triggerWagDemo` |
| 单击肚子（下半） | **禁区**：抱臂 + 哈气警告 | **翻肚皮侧躺** | `bellyTap`：`triggerCrossDemo` / `triggerBellyUp` |
| 单击尾巴 | 甩尾 + 喵 | 回头追尾转圈 | `tailTap`：`applyRemoteTap('tail')` / `triggerTailChase`；受 `tailPrank` 门控 |
| 双击头 | 哭 / 生气 / 逃跑三选一 | 低吼 | 外壳加权选择；生气 = `mood('angry')` + `triggerCrossDemo`；狗 `triggerBarkDemo` |
| 双击身体 | 哈气 + 跳开 | 就地打滚 | `bodyDoubleTap`：`flee()` + `playHiss` / `triggerRoll` |
| 长按 / 滚轮 | 呼噜渐强 | 摇尾 | `petStroke`：`applyRemotePet('head')` / `triggerWagDemo(1.6)` |
| 拖拽 | 速度驱动毛皮甩动；松手抖毛 + 落地音 | 同左，抖毛换甩水 | `dragPhysics` 关闭时速度 ×0.2 且不抖毛；`shake` 按物种分叉 |
| 拖到边缘 | 缩成一团挂边（露头 + 前爪） | 探头挂边（只露头） | 共用 `setPeekEdge`，头部贴边后身体移出屏幕 |

**引擎新增通道（`catEngine3d.ts`，当前 6234 行）**

- `hitTestRegionAtClientPoint`（`:4166`）：在 `hitTestCatZoneAtClientPoint` 之上补 `region`；躯干包围盒取 `dogBodyGroup`（狗）/ `bodyMesh`（猫），命中点与包围盒中线比 y，坐 / 卧 / 侧躺自动跟随，不写死高度。
- 犬类持续 / 限时通道：`setDogBellyUp`（`:3114`）、`triggerBellyUp`（`:3120`）、`triggerRoll`（`:3133`）、`triggerTailChase`（`:3148`）、`triggerShake`（`:3163`）；全部走「目标值 + 每帧 `approach` 缓动」，不直接改渲染节点。
- `applyDogPose`（`:5987`）新增翻转 / 追尾 / 抖毛三个通道：`bodyRoll = 1.30*belly - 2π*rollT`、`bodyYaw = 4π*chaseT + 抖动`，躯干绕 `pivotY = 0.55H` 旋转并同步补偿平移，避免整只狗绕脚下原点甩出去。
- Lathe 头不在 `dogBodyGroup` 内，`bodyMesh`（`:6081`-`:6086`）与 `dogHeadOffX/Y/Z`、`dogHeadYaw/Roll`（`:6123`-`:6131`）同步写入，侧躺 / 追尾时头壳与五官一起转。
- 一次性动作的时间戳初值为 0 而时长可能为 0，`rollT/chaseT` 会被钳到 1；必须按「已结束」取 0（`:6035`-`:6038`），否则静止姿态会带着 `-2π` 的翻滚 / `4π` 的偏航残留。

**外壳与设置（`DeskPet.tsx` / `DeskPetTab.tsx` / `storage.ts`）**

- `handleTap`（`DeskPet.tsx:670`）：先判双击窗口，再按 `zone + region` 分派；尾巴受 `tailPrank`、抚摸受 `touchPet`（`startPetting` `:536` / `onWheel` `:444`）门控。
- `temperament`：`temperamentScale`（`:69`）给动作时长乘 1.2 / 1 / 0.8；`headTapWeights`（`:40`）与 `doubleTapWeights`（`:60`）同步偏移三选一权重（温和偏眯眼 / 哭，活泼偏开心 / 生气 / 逃跑）。
- `dragPhysics`：`onPointerMove`（`:585`）按 `dragPhysics ? dx : dx*0.2` 下发拖拽速度，`onPointerUp`（`:610`）仅在开启时调 `shake()`。
- `storage.ts`：`Temperament`（`:16`）与四个字段（`:50`-`:56`）、默认值（`:95`-`:98`）、`readTemperament`（`:156`）白名单；`loadSettings`（`:190`-`:193`）逐字段兜底，旧数据缺字段不会回退成 JS 默认值。
- `DeskPetTab.tsx`：`touchPet`（`:277`）/ `tailPrank`（`:287`）/ `dragPhysics`（`:296`）三个 `check-row`（前两项在 `pointerInteract` 关闭时置灰），`temperament`（`:302`）为三段按钮；`.check-row.is-disabled`（`styles.css`）补禁用态。
- 14 个语言包各新增 7 条（`settings.deskPet.touchPet` / `.tailPrank` / `.dragPhysics` / `.temperament` + `.temperament.gentle|normal|lively`），统一锚在 `settings.deskPet.edgeDock` 之后，未整文件重写；`i18n:check` 校验总键数 1020。

**验证结果（本轮实测）**

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | **0 错误** |
| `npm run i18n:check` | 通过，14 个语言包 × **1020** 条 |
| `npm run build` | exit 0；`DeskPet` chunk **764.32 kB**（gzip 203.37），`index` 1409.14 kB |
| `dotnet build LubanAgent.slnx` | **0 警告、0 错误**（耗时 5.81 s） |
| `dotnet test LubanAgent.Tests --no-build` | **919 通过、0 失败、0 跳过** |
| 姿态数值验收（Edge headless + swiftshader 软渲染，临时预览探针） | `rest`：`bodyRot=[0,0,0]`、四爪 y≈-0.064；`belly`：`bellyAmt=1`、`bodyRot=[0,0,1.30]`、`bodyPos=[0.53,0.24,0]`、左侧两爪 0.05 / 0.04 近地、右侧两爪 0.45 / 0.46 抬起；`chase`：`bodyRot.y=0.17`（动画中）；`sit`：`bodyRot.x=-0.19`、`bodyPos=[0,-0.20,0.19]`；`lie`：`bodyRot.x=-0.10`、`bodyPos=[0,-0.51,0]`；`peek=left`：狗 `rootRot.z=-1.28`、头贴左边缘、身体全在屏幕外 |
| 截图复核 | 博美 `rest` / `sit` / `lie` / `belly` / `peek` 与狸花 `peek` 共 6 张；`belly` 为左侧躺、白肚朝上、四爪收拢；`peek` 猫露头 + 前爪、狗只露头 |

**未做 / 已知偏离**

- **猫的「炸毛」降级为哈气 + 跳开**：毛发着色器没有可单独放大的蓬毛通道，双击身体的猫版实现为 `playHiss` + `flee()`，不是竖毛。
- **狗「翻肚皮」实现为侧躺**：完全仰躺（`rotation.z≈π`）会让背部穿地且头部翻转 180°，改为 `rotation.z = 1.30` 的侧躺露肚，`triggerBellyUp` 时长 2.2 s。
- **狗戳尾另起通道**：没有复用并发的 `triggerTailPokeDemo`（那是「尾尖被戳」的甩尾 + yowl），新增 `triggerTailChase` 表达「回头追自己尾巴转圈」。
- **猫双击头的「生气」分支**：由 `play('scratch')` + `playFightYowl` 改为 `mood('angry')` → `triggerCrossDemo`（抱臂 + 哈气），音效已在引擎内，避免与外壳重复触发。
- **未接并发会话的语音 API**：本轮不依赖 `playVoice` / `setLoopVoice` / `voice.ts`，犬类动作的声音仍走 `audio.ts` 既有合成音。
- **挂边未按物种分两套几何**：共用 `setPeekEdge` 的「头贴边 + 身体出屏」，只是狗身比猫身紧凑，视觉上自然变成「只露头」。
- **伏卧前爪低于 y=0 约 0.2**：`lie` 时前爪沿地面向前伸出，数值上压到地面以下；本项目没有地面网格、只有接触阴影，截图中未见穿帮，属未修项。
- **软渲染验收**：截图来自 Edge headless + SwiftShader，毛发长度、抗锯齿与真实 GPU 有差异；未在桌面端 Tauri 与浏览器实机复核。

## 10.8 桌宠社交（取名 / 在线列表 / 邀请一起玩）（2026-12-01）

访友只解决「看见对方」，这一轮加的是「认得出是谁」与「能请过来一起玩」：宠物档案落库（名字唯一、可改名），在线列表带名字与会话内句柄，邀请→接受→一起玩走一条带 TTL 的内存通道。设计依据：`docs/superpowers/specs/2026-12-01-pet-social-design.md`（同宿主增量扩展，用户已定 A 方案）；实施计划与偏差：`docs/superpowers/plans/2026-12-01-pet-social-impl.md`。

### 数据模型

| 项 | 内容 |
|---|---|
| 表 | `ai_pet`（`DbPet : EntityBase`，含 `CreateTime/UpdateTime/IsDelete`） |
| 列 | `user_id`（一人一只）、`name`（展示名，保留原始大小写）、`name_key`（查重键）、`species`（`cat`/`dog`）、`breed`（种类内品种白名单） |
| 查重键 | `PetNames.Normalize` = `trim` → `NormalizationForm.FormKC` → `ToLowerInvariant`；全角「Ｔｏｍ」与「Tom」同键 |
| 名字规则 | `trim` 后按**文本元素**计 2~10；禁控制 / 格式 / 代理 / 私用字符（零宽空格、ZWJ、双向覆盖符、换行都在拦）；展示名不转小写 |
| 种类/品种 | `PetProfile.TryResolve` 校验：猫 `black/white/tabby/golden/calico`，狗 `pomeranian/husky/golden/german/tugou`；空值沿用已有档案再退回默认（猫 `tabby`、狗 `pomeranian`） |
| `ux_ai_pet_namekey` | 对 `name_key` 的**部分唯一索引**，`WHERE is_delete = 0` |
| `ux_ai_pet_userid` | 对 `user_id` 的**部分唯一索引**，`WHERE is_delete = 0` |

- **不用实体特性建唯一索引**：`UniqueGroupNameList` 生成的是整表唯一索引，软删行会继续占住 `user_id` 与 `name_key`，删账号后再也不能用同一个名字。索引由 `DatabaseInitializer.EnsurePetTable` 显式建，并顺手清掉旧版残留（`Index_ai_pet_user_id_Unique` / `pet_user_id_unique`）。
- **索引 DDL 的列名必须走 ORM 映射结果**（`NameKey` → `name_key`）：直接写属性名会 `no such column` 静默失败，旧版正是这样丢掉了名字唯一约束。
- **并发同名**：应用层先 `IsNameKeyTakenAsync` 给提示，真正兜底靠唯一索引；写入失败在 `PetRepository.AsNameConflictAsync` 翻译成 `InvalidOperationException`（上层映射 409），不会退化成 500。
- **改名即释放旧名**：改名是更新同一行而非另插一行，因此旧 `name_key` 立刻可被他人占用。
- **种类/品种落库**：申请时与名字一起写入；已领养后改种类/品种也会回写。旧库行缺这两列时先补 `TEXT NOT NULL DEFAULT ''`，首次保存/改外貌时按本地当前外观补齐；旧调用方只传名字时沿用已有值。
- **孤儿档案清理**：`DatabaseInitializer.SweepOrphanPets` 删掉 `ai_pet` 里 `user_id` 不在「`ai_user` 未删行」中的记录，避免已删账号（含软删）长期占名。

### 接口

| 路由 | 方法 | 说明 |
|---|---|---|
| `/Pet/Mine` | GET | 自己的档案 `{name,species,breed} \| null`；命中即回填名字缓存 |
| `/Pet/Claim` | POST | 申请 / 改名 / 改外貌 `{name,species,breed}`；成功返回 `{name,species,breed}`，被占 409、名字或品种非法 400；`species`/`breed` 可省略（沿用已有档案） |
| `/PetPresence/Friends` | GET | 在线宠物列表，`friends` 逐项为 `{handle,name,species}`（不含自己的、不含未取名的），另带在线总数 |
| `/PetSocial/Invite` | POST | `{toHandle}` 邀请；句柄解析不到 / 目标为空 / 邀自己 / 对方离线或未取名 → 400 |
| `/PetSocial/Respond` | POST | `{fromHandle,accept}`；邀请不存在或已过期 → 409，接受方未开启桌宠 / 未取名 → 409 |
| `/PetSocial/Poll` | GET | `{invites:[{fromHandle,name,species}], outgoing:[{toHandle,state}], plays:[{pairId,partnerHandle,name,species,role,startedAt}]}`；自己离线时三项皆空 |
| `/PetSocial/Stop` | POST | 结束自己的全部配对，并清掉两个方向的待接受邀请 |

- **`PetPresence/Friends` 是瘦身版**：只给 `handle/name/species`，不再下发 `x/y/scale/mood/action`。访客位置由接收方按自己靠哪边算，避免把别人的屏幕坐标当指令。
- **`state` 三态**：`waiting`（等待接受）/ `rejected`（被拒绝）/ `expired`（30 秒未处理自动作废）。
- 全部端点走 `WebApi.RunGuardedAsync` 要求登录态：`WebApi.UserId` 在公开页面会回退成宿主身份，不校验就会让匿名请求写进同一条档案 / 同一个邀请人。

### TTL 与约束

| 项 | 值 | 到期行为 |
|---|---|---|
| 邀请 | 30 秒 | 由 `Poll` 顺带清理并留一条 `expired` 回执给发起方 |
| 「一起玩」配对 | 60 秒 | 到期后双方都不再看到；对方离线时不再下发但条目留到 TTL |
| 拒绝回执 | 60 秒 | 窗口内再次邀请同一目标被挡回（「对方暂时不想被打扰」），过期后自动恢复 |
| 过期回执 | 10 秒 | 够发起方看到一次「已过期」即消失 |
| 邀请配额 | 10 分钟内 20 条 | 同一目标重复邀请只刷新 TTL、不占额度；超出告知「邀请过于频繁」 |

- 每人同时仅 1 对配对、1 条待接受邀请：发起新邀请先结束自己的配对并作废自己此前的邀请；接受时同时结束双方原有的配对。
- 配对建立后清掉双方之间的反向邀请，避免同一段关系被接受两次、玩闹动作触发两遍。
- 发起方与接受方都必须「在线且已取名」：否则会生下一条对方看不见（或认不出是谁）的单边配对。

### 句柄设计

- 前端与网络上一律只出现 `handle`，不出现 `userId`：`WebApi.UserId` 就是小写登录名，过网等于把账号名告诉同宿主的其它用户。
- `PetHandles.For(userId)` = `HMAC-SHA256(进程随机密钥, 身份)` 的十六进制前缀，先取 10 位（40 bit），撞车时同摘要逐级加长到 12 / 14 位，仍未解决时退回完整摘要。产物性质：不可反推、进程内稳定、**重启即换**。
- 反向解析只查正向缓存（`Owners`），所以「解析不到」与「对方已下线」对调用方是同一件事：邀请接口按 400、应答接口按 409 处理。
- 在线列表与邀请弹窗只展示 `#{handle.slice(0,4)}` 作为可区分的短标签，名字仍是主要标识。

### 名字缓存

- `PetNameCache`（userId → name，进程内）：心跳与访友查询每几秒读一次，不查库。
- 写入口径分两种：申请 / 改名为**覆盖**（`Set`，改名必须立刻生效）；读路径回源为**只补空洞**（`TryAdd`，防止慢查询把新名字覆盖回旧名字）。
- 心跳未命中名字时发起一次 `WarmNameAsync` 回源（不 await，异常吞掉），查不到则写 60 秒负缓存——未取名用户占在线人数多数，否则每次心跳都会为同一个「确实没有档案」的结论查一次库。
- **宿主重启后自愈**：缓存为空 → 心跳按未取名上报 → 后台回源补名 → 下一轮心跳带出名字。

### 账号删除清理

- 档案本体由核心层账号删除流程**硬删**（`UserAuthService` 调 `PetRepository.DeleteByUserAsync`），目的就是释放 `name_key`，让名字可以被重新申请。
- 宿主侧再清核心层看不到的进程内状态：`WebAuthService.CleanupPetSocialState` → `PetNameCache.Remove` + `WebPetPresenceService.Leave` + `WebPetInviteService.PurgeUser`（配对、两个方向的邀请、拒绝 / 过期回执、配额记录一起清）。
- 每一步各自兜异常：账号已经删掉了，清理失败不能反过来把成功操作报成 500，只记日志。

### 前端接线

- 设置页「桌面宠物」按档案状态分两段：**未申请**时只显示「名字 + 种类 + 品种 + 申请」，其余设置不渲染；申请成功后解锁全部设置，名字栏改为「保存」（改名）。已领养用户直接进入完整设置。
- 已领养后的设置分成「**宠物档案**」（名字 + 种类 + 品种）与「**显示与外观**」（显示桌宠、大小、声音、音量、行为等）两段，档案区置顶，显示/外观区后置。
- 申请、改名与改种类/品种的按钮统一为通用主样式（`FormActions` / `inline-actions` 里的 `btn primary`）；点击后除行内错误外，还用全局 toast 给出「申请成功 / 已保存 / 保存失败」等反馈，不再只有静默状态变化。
- 申请/改名/改种类品种都走 `POST /Pet/Claim`（名字 + `species` + `breed`），种类品种随档案落库；已领养后点种类/品种会先本地生效再回写，失败时下次加载以服务端为准。
- `PetMount` 先查 `GET /Pet/Mine`：确认有档案且用户没关「显示桌宠」才挂载桌宠；**未申请时桌面完全不出现宠物**。设置页申请成功后派发 `deskpet:profile-changed`，挂载点重新确认并立即显示（无需刷新）。读取失败重试两次，仍失败保持隐藏。
- `DeskPet.tsx` 右键菜单新增「在线宠物」入口（`MENU_W/MENU_H` 同步调大），设置页同时放一个入口作为 `pointerInteract` 关闭时的替代。
- `socialClient.ts` 每 `SOCIAL_POLL_MS = 8000` 轮询一次，页面隐藏跳过；任何失败静默（`blockOnAuth: false`，桌宠常驻任意页面，会话失效时不该弹「令牌已过期」）。
- 收到邀请弹「X 邀请一起玩」[接受]/[拒绝]（关闭弹窗等同拒绝）；有新 `pairId` 自动播一次玩闹动作（猫 `hunt`、狗 `ball`），同一 `pairId` 只播一次；关闭「一起玩」条时调 `/PetSocial/Stop`。
- **自动播让路**：睡眠（引擎或行为层任一认为在睡）、贴边躲藏、入场动画期间不自动播，且**不消费该 `pairId`**，下一轮还能补上——睡眠是时间轴终点，被访客叫醒会让行为层与引擎状态打架。手动点「一起玩」不受这些限制。

### 手动验收清单

| # | 步骤 | 预期 |
|---|---|---|
| 1 | 设置 → 桌面宠物，输入合法名字保存 | 提示成功；重进设置页名字已回填 |
| 2 | 改成另一个合法名字 | 成功，缓存与设置页立即是新名字 |
| 3 | 另一个账号申请同名（含全角 / 大小写变体） | 409「名字已被占用」，前端提示不写入本地 |
| 4 | 输入 1 字 / 11 字 / 含换行 | 400「名字不合法」 |
| 5 | 两个账号都开着桌宠并已取名 | 各自「在线宠物」列表出现对方，条目显示名字 + `#handle` 前 4 位 + 物种 |
| 6 | A 点「邀请」，B 侧 8 秒内弹窗 | B 弹「A 邀请一起玩」，A 侧显示「等待中」 |
| 7 | B 接受 | 双方各出现「与 X 一起玩」条，A 侧宠物播一次动作，B 侧也播一次；此后 8 秒轮询不重播 |
| 8 | B 拒绝 | A 侧显示「已拒绝」；60 秒内 A 再邀同一目标被挡，过后可再邀 |
| 9 | 邀请后 30 秒不处理 | A 侧看到一次「已过期」，B 侧弹窗消失 |
| 10 | 让 B 的宠物进入睡眠，再 A 邀请并接受 | 弹出「一起玩」条但不自动播动作；手动点「一起玩」才播 |
| 11 | 把 B 的宠物拖到边缘贴边，再接受邀请 | 同上：不自动播动作（身体大半在屏外） |
| 12 | B 关闭「访友显示」 | B 立即下线（前端 `stop()` 发 `/PetPresence/Leave`，最迟 45 秒心跳窗口过期）并从 A 的列表消失；A 邀 B 得到「对方已离线」 |
| 13 | 重启宿主，两个账号刷新页面 | 名字由心跳回源自动回填；在线列表重新出现（句柄换新，旧的邀请自然失效） |
| 14 | 删除 B 的账号，再用该名字申请 | 申请成功（档案硬删、名字已释放）；B 的邀请 / 配对 / 缓存均被清掉 |
| 15 | 用未申请的新账号登录 | 桌面**不出现宠物**；设置 → 桌面宠物只显示「名字 + 种类 + 品种 + 申请」 |
| 16 | 申请时选「狗 / 哈士奇」并提交 | 桌面立即变成哈士奇；刷新页面、换浏览器登录仍是哈士奇（种类品种已落库） |
| 17 | 已领养后改品种（如猫：狸花 → 金渐层） | 立即换肤；刷新后仍是新品质（回写成功） |
| 18 | 点「申请」或「保存」 | 按钮为主样式；成功弹「申请成功 / 已保存」，失败弹具体原因（撞名/非法/请求失败） |

### 测试与验证

| 项 | 结果 |
|---|---|
| `dotnet build LubanAgent.slnx -v q` | **0 个错误**（7 个既有警告） |
| `dotnet test LubanAgent.Tests` | **1021 通过、0 失败、0 跳过** |
| 单测落点 | `WebPetServiceUnitTest`（规范化 / 校验 / 申请 / 种类品种落库与白名单 / 改名释放旧名 / 负缓存 / 唯一约束异常翻译）、`WebPetInviteServiceUnitTest`（可见性 / 接受 / 拒绝 / 反向邀请消费 / 新配对结束旧配对 / 拒绝回执与邀请与配对三档 TTL / 名字清空后不下发 / 配额 / Stop）、`WebPetPresenceServiceUnitTest`（未取名排除 / 句柄 / 在线窗口）、`PetHandlesUnitTest`（稳定性 / 不可反推 / 往返解析） |
| TTL 测法 | `WebPetInviteService.Now` 是 `internal static Func<DateTime>`，用例直接推进时钟，不 sleep；`ResetForTests` 还原成真实时钟 |

**未做 / 已知偏离**

- **真实 SQLite 仓储集成测试未补**：测试工程不初始化 `LuBanOrm`，落库行为只经「接口缝」（`IPetRepository` + 内存假仓储）与唯一约束异常翻译覆盖；建表、部分唯一索引、改名释放旧名目前靠宿主启动后的手动冒烟（清单第 1~3、14 条）。
- **同形异码仍是残余风险**：`FormKC` 只折全角，西里尔 `а` / 希腊 `ο` 与拉丁 `a` / `o` 这类视觉相同的名字仍能注册成两个；要彻底解决需引入 confusable 表，本轮不做。
- **仍是单实例**：邀请与配对是进程内字典，多实例部署各实例互相不可见（与访友注册表同一前提）。
- **只表现一位同伴**：配对存在时以配对对象为准，不再随机展示 `friends[0]`，避免同屏两人打架。

## 10.9 宠物名字互动（PetReact）（2026-12-02）

取代原「情绪 ↔ Agent 事件映射」（§6 已标注移除）。桌宠不再跟随 Agent 运行状态，改为识别**用户在对话中对宠物说话**这一意图。

**链路**：

1. `WebAgentService.ChatAsync` 起轮次前解析工作区（`IAgentWorkspaceResolver`）并查桌宠档案（`WebPetService.GetMine`，静态仓储自管连接）。**LlmWiki 工作区不启用**：其工具组白名单不含 `pet`，且专属人设不能被覆盖。
2. 有档案时把「用户的桌宠」段落（名字 / 种类 / 品种 + intent 取值表）追加到 SystemPrompt——基线为前端 `input.System` 或 `NormalAgentProfile.SystemPrompt`；**无档案时传 `null`**，由框架按工作区 Profile 决定人设，不可用 Normal 顶替。
3. LLM 判断用户在对宠物说话时调用 `PetReact(intent)` 工具（`LubanAgentCore/Tools/PetReact/`，纯信号：后端不做业务，只回收尾文本），参数经 SSE `tool.started` 帧的 `arguments` 透出。
4. 前端 `DeskPet` 用 **`getChat(sessionId)` 会话池实例**监听 tool 块（不能用 `createChat`：那会另建不接 SSE 的空实例），按 `callId` 去重（`handledBySession`），只处理 `running` 状态。
5. `petIntent.executeIntent` 把 13 种 intent（wake/come/sit/pet/feed/bath/praise/apologize/play/comfort/sleep/hello/name_me）映射到 `PetEngine` + `PetBehavior` 现有通道；气泡由 `petBubble.pushBubble` 入队，`pet.css` 的 `@keyframes desk-pet-bubble-life` 负责 3 秒淡入淡出，JS 只做过期移除。`sit` 不弹气泡。

**已知边界**：`come` 不做视口位移（引擎步态通道不含位移，漫游需外壳配合），当前仅 `setEyeTrack` + 坐好；宠物改名经 `AgentBuildOverrides.Matches` 触发 Agent 重建，下一轮生效。

## 11. 风险与未决

- **猫的「走」仍是坐姿躯干前倾的近似**：猫未新建站立躯干（见 §9.3、§10.5），仍是坐姿梨形体，靠根节点前倾约 0.75 rad + 前爪/后爪对角摆动 + 躯干起伏 + 外壳平移表达四足行走。近看仍能看出「坐姿动物在滑」，这是当前实现的已知视觉上限，非缺陷遗漏。狗已在 §10.6 改为独立四足躯干 + 对角小跑，不受此限。
- **狗的侧影仍复用猫的 Lathe 头部**：§10.6 重做了躯干 / 腿 / 耳 / 吻，但头顶的球壳仍来自同一套 `BODY_SLICES` 上半段，因此「颈 → 胸」的过渡靠躯干下沉与毛色渐变掩饰；要彻底消除需重画 Lathe 上部曲线，而面部贴片依赖 `radiusAtY` / `surfaceZ`，改动风险高，属未做项。
- **二期新增道具均为程序化简化模型**：鱼 / 水碗 / 老鼠 / 行李箱 / 访友同伴全部由基础几何体拼装，造型是「一眼认得出是什么」的量级，达不到 KuroCat 本体（毛发着色器 + 精修轮廓）的精致度。要提升需要外部美术资源，属未做项。
- **访友的同伴渲染是简化体**：访客不使用毛发系统（避免为访客再开一次 WebGL 上下文与材质编译），所以访客比本体明显粗糙。若访客也用完整毛发系统，需评估同屏双份着色器的 GPU 开销。
- **访友只表现「有同伴在场」**：取好友列表首位渲染，不并发渲染多只（浮层会拥挤）。用户需求里的「舔毛、打闹等互动」目前是各自播放自己的动作，未做真正的双方动作同步（那需要事件双向通信，本次未做）。
- **three.js 打包体积未压缩**：`index` chunk 1376.53 kB（gzip 401 量级）、`DeskPet` chunk 730.01 kB（gzip 193.13）。桌宠已懒加载分离，但主 chunk 仍偏大，要再降需拆 vendor 分组（本次未做）。
- **mp3 静态 MIME 的最终一环未直证**：我未拿到 SAEA 静态 MIME 表的确切内容（`SAEA.MVC.dll` 字符串表里连 `text/html` 都没有，应查 `SAEA.Http`；反射加载失败：`Could not load file or assembly 'SAEA.Http'`）。因此「mp3 不能走静态托管」的结论依据是两条独立注释 + 白名单本身，属推断。本设计用新增音频端点绕开该不确定性，无论推断是否成立都能工作。
- **毛发着色器的性能**：`furShader3d.ts`（1016 行）在桌面端 Tauri 下表现良好，但在浏览器里与聊天主界面共享 GPU 进程，笔记本上可能发热。第 9.7 节的限帧 / 暂停 / 省电是兜底，实测仍需确认。
- **KuroCat 音频授权**：用户已确认（Q11）。MIT 只声明代码，`assets/audio/` 下 mp3 的来源由用户确认可用；若后续发现第三方素材主张，只需替换这**两个**文件（`purr.mp3` / `tail_poke_yowl.mp3`），不影响架构。
- **访友的内存注册表**：单实例部署成立；若宿主将来多实例，需改外部共享状态（Redis 等），本次不做。
- **14 语言包同步**：`zh-CN.ts` 为真源，其余 13 份必须同步，缺键直接编译失败；`check.mjs` 同时校验**键顺序**与**占位符**，新增键必须插在 14 份的同一位置；`npm run i18n:check` 会拦截。§10.5 新增 22 条、§10.6 新增 6 条、§10.7 新增 7 条 `settings.deskPet.*`（累计 44 条；总键数 1020）。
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
| 3 | `setFpsCap(15)` 用于省电模式 | 实现只认 30/60，15 会折成 0（不限帧）；改为省电仍用 30，靠 `setRenderScale(0.75)` 降负载（§7、§9.7、§10.5） |
| 4 | 大小滑块写「改 `renderScale`」 | `setRenderScale` 改的是**相机距离**而非分辨率，内钳 0.2~2.0；改为只改容器 CSS 尺寸 + `renderer.setSize()`（§7） |
| 5 | 访友注册表用 `AddSingleton` DI | 本项目控制器无构造注入、不能插自定义基类，改为 `public static class` + `static ConcurrentDictionary`；并补「必须取登录态，否则回退宿主身份」（§9.9） |
| 6 | 音频端点路由写 `/pet-asset/{name}` | SAEA 只按 `/{controller}/{action}` 派发，改为 `GET /PetAsset/Asset?name=xxx`；`apiPrefixes` 同步为 `/PetAsset`（§9.8） |
| 7 | 双击抑制单击未说明实现路径 | `onCatTapAtClientPoint` 内部立即 `applyRemoteTap` 有副作用，改为先调纯判定的 `hitTestCatZoneAtClientPoint`，自行控制 300ms 窗口（§9.5） |
| 8 | 「躺」直接改 `catRoot.rotation`/`scale` | 会被 `resetSeatedRestPose()` 覆盖，改为走 `bend` 通道（新增 `bend.prone`）（§9.4） |
| 9 | 行数分别误为 6316 / 961 / 9046 | 改为实测 6745 / 1016 / 9779；`keyboard3d` 改为具体字节数 102087（§1、§8.1、§9.2、§11） |
| 10 | `petInteraction` import、`App.tsx` 挂载点行号、`check.mjs` 校验项缺失 | 已分别补入 `tapTypes.ts` 摘类型、`App.tsx:95/116/120`、键顺序与占位符校验（§5、§9.1、§9.6） |

以下引用在**设计期**经逐行比对确认准确（KuroCat 原文件口径，裁剪后行号见 §10.3）：KuroCat 侧 `catSkins.ts:12-18` / `:361`、`catEngine3d.ts` 的 `:89`、`:97`、`:1417`、`:1428-1435`、`:1443-1444`、`:1461`、`:1503`、`:1810`、`:2754`、`:2763`、`:2792`、`:2800`、`:2809`、`:3527`、`:3127-3134`、`:3721`、`:3745`、`:3757`、`:3774`、`:3807`、`:4086`、`:4121`、`:4424`、`:4354`、`:4519`、全部 `trigger*Demo` 系列；项目侧 `Hosting/WebPluginPaths.cs:177-183`、`Services/WebFileKinds.cs:113`、`WebFileKinds.Classify:129`、`WebFileService.cs:73/98/107`、`Program.cs:171/180`、`pages/Settings.tsx:38-51/214-250/22-33`、`stores/chat.ts:21/411/413/414`、`lib/theme.ts:12`、`lib/sidebar.ts:9-12`、`Hosting/SsePump.cs:34/39/72`、`Hosting/WebHostSettings.cs:56`。
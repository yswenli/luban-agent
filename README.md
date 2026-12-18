# LuBan Agent

**基于 Microsoft Agent Framework 的完整 AI Agent 解决方案**

*一套核心运行时，三端统一：命令行 TUI + 桌面外壳（内嵌网页工作台）+ 本地 Agent 服务*

[![NuGet](https://img.shields.io/nuget/v/LuBan.AIAgent.svg)](https://www.nuget.org/packages/LuBan.AIAgent/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Terminal.Gui](https://img.shields.io/badge/Terminal.Gui-2.6.0-blue.svg)](https://gui-cs.github.io/Terminal.Gui/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2.1-blue.svg)](https://avaloniaui.net/)

[English](README.en.md) | 中文

---

## 🌟 什么是 LuBan Agent？

想象一下：你只需说一句"帮我查一下D盘下面有哪些目录"，AI 就能自动调用文件系统工具，列出所有目录。再说一句"帮我打开百度并搜索 LuBan Framework"，AI 就会自动启动浏览器，完成搜索。

这不是科幻，这就是 **LuBan Agent**。

本仓库是 LuBan Agent 的完整解决方案，包含共享核心库（内含传输协议与客户端 SDK）、两种客户端形态、统一的本地 Agent 服务（WebHost）、云效 Web 插件工程与自动化测试工程：

| 项目 | 形态 | 说明 |
|------|------|------|
| **[LubanAgentCore](LubanAgentCore/)** | 核心类库 | Agent 运行时、工具系统、技能系统、会话存储、LLM Wiki 检索、工作区管理、连接器（含云效）、插件宿主、传输协议（DTO/路由/SSE 帧）、客户端 SDK（HTTP 实现与子进程启动器） |
| **[LubanAgentCli](LubanAgentCli/)** | 命令行 TUI | 基于 Terminal.Gui v2 的全屏终端界面（Claude Code 风格），可安装为 dotnet tool |
| **[LubanAgentCodex](LubanAgentCodex/)** | 桌面外壳 | Avalonia + WebView 薄壳：把 WebHost 托管的网页工作台装进原生窗口，界面只有网页这一份 |
| **[LubanAgentWebHost](LubanAgentWebHost/)** | 本地 Agent 服务 | 基于 SAEA.MVC 的轻量高性能 HTTP/SSE 宿主：IOCP 完成端口、自宿主，不依赖 ASP.NET Core / Kestrel；把对话、会话、工作区、Git、知识库、Agent 管理、插件与桌宠能力暴露为本地接口，同时托管网页工作台 |
| **[LubanAgent.Plugin.YunXiao](LubanAgent.Plugin.YunXiao/)** | Web 插件 | 云效 DevOps 工作台插件：连接设置、项目列表、项目初始化、PRD 拆分、迭代看板与任务工作区；随构建铺到 Web 插件根，启用后出现在左侧栏 |
| **[LubanAgent.Tests](LubanAgent.Tests/)** | 测试工程 | MSTest 自动化测试（连接器、Skill/Rule 后端、传输协议、Git 管理、token 预算、会话投影、Agent 管理、桌宠与云效插件、桌面外壳导航判定等） |

> 📖 各项目的详细使用说明请查看：[LubanAgentCli README](LubanAgentCli/README.md) | [LubanAgentCodex README](LubanAgentCodex/README.md)

### 你是否遇到过这些问题？

- 😫 想让 LLM 调用工具完成任务，但 MCP / Function Calling 的实现细节令人头疼？
- 😤 Skill 管理、工具注册、会话持久化各自需要单独实现，维护成本高？
- 😖 模型 Provider 切换困难——从 Provider A 换到 Provider B 需要重写大量代码？
- 😩 命令行不够直观，想要图形界面，又不想重复造一套 Agent 基础设施？

**LuBan Agent 为你提供完整的 AI Agent 基础设施**——核心能力沉淀在 LubanAgentCore 中，CLI 与桌面外壳共用同一套运行时（外壳直接显示网页工作台），一次实现，处处可用。

---

## 📸 界面预览

> 截图取自本地临时实例，其中项目名、本地用户名与内部供应商标识已做马赛克处理。

![LuBan Agent 网页工作台主视图：左侧是按项目归置的工作目录、可展开的会话子树与功能入口，右侧是所选项目的会话时间轴](lubanagent.png)

*打开即见：左栏按项目列出工作目录，可搜索、拖拽排序，展开后可在原地看最近会话；往下是智能体、知识库、设置、插件，以及插件自带的页面入口；帮助与关于在顶栏右上角。右栏是所选项目的会话时间轴，按「今天 / 昨天 / 更早」分组，组头标会话数，每行标「时间 · N 条」；右上角可刷新、打开项目文件管理器或新建会话。*

### 对话：新会话空态

![对话页空态：居中的开始对话提示，底部是输入框、附件入口与模型、权限、思考强度、上下文预算档位](lubanagent-chat1.png)

*新会话空态：顶栏常驻已打开会话的标签（进行中带活动点，等待确认带提示点）；底栏是输入框、附件与命令入口、本会话的模型 / 权限 / 思考强度 / 上下文预算。Enter 发送，Shift+Enter 换行。*

### 对话：历史消息与 Markdown 渲染

![对话页：Agent 回复的 Markdown 正文与清单排版，标题左侧带返回按钮，右上角显示 token 计数](lubanagent-chat2.png)

*对话页：正文按 Markdown 渲染（清单、代码、表格都能正常排版），标题左侧可返回会话列表，右上角是 token 窗口用量环（悬停看本窗口与累计用量）、项目文件管理器与更多操作。*

### 对话与工作区双栏

![对话与工作区双栏：左侧是对话正文与输入框，右侧「项目管理器」上半部是工作区目录树、下半部是 AGENTS.md 预览，面板顶部为文件 / 待办 / git 管理三页签](lubanagent-chat-workspace.png)

*双栏：左半边继续对话，右半边随时翻工作区——目录树可展开、筛选、新建，文本可预览也能进编辑器改；面板顶部按条件出现「文件 / 待办 / git 管理」三个页签，有 Git 仓库时多出变更视图。*

### 知识库

![知识库页：三栏布局，右侧是当前知识库的页面、文件与维护入口](lubanagent-llmwiki.png)

*知识库页三栏：左栏项目树，中栏知识库菜单（「我的」/「公共」+ 分组），右栏是当前知识库的页面、文件与维护入口。作者可索引、重建、Lint、清空索引，并从页面卡片或「对话」进入该知识库的会话；公共知识库对他人只读可见、可对话。*

---

## 🖥️ 跟着界面走：从打开网页到完成第一次对话

不用另行安装网页客户端：浏览器打开 `LubanAgentWebHost` 就是你的 Agent 工作台，桌面外壳里显示的也是这一套页面。下面按你打开页面后会依次碰到的位置，逐一说清每个区域能做什么、怎么上手。

### ① 进入工作台

- **从终端入口进入**：宿主启动后，终端会打印入口地址 `https://<局域网 IP>:18080/e/<短码>` 与内置管理员的初始密码（仅首次创建时打印一次）。浏览器打开短链后，宿主先把短码换成带登录令牌的地址，再换发 Cookie 并跳回干净地址，随即落在登录页；用管理员账号登录即可进入工作台。页面开着时令牌由前端心跳自动续期，无需重复登录。
- **登录与注册**：首次使用内置管理员 `yswenli` 登录（初始密码看终端，也可用 `LubanAgentWeb:AdminPassword` 预先指定），随后在「设置 → 账号」改密；新成员可由任意已登录用户在用户菜单「复制邀请链接」获取邀请链接（管理员也可在「设置 → 邀请码」生成），在登录页切到「注册」填写邀请码即可创建账号；注册时可顺手填一个 2–10 字符的桌宠名称（全局唯一，填了即领养），从邀请链接进入时邀请码自动回填且不可修改。不开放无邀请码注册。
- **手机扫码访问**：终端入口下方给出局域网二维码，手机与电脑连同一局域网即可扫码打开同一实例；「关于」弹窗里的二维码与当前访问地址同源（经反向代理用域名访问时即该域名，本机 localhost 访问时回落到局域网地址）。二维码只编码短链（约 40 个字符），矩阵比直接编码令牌小得多，终端里是 33 列 × 17 行。
- **证书提示**：本机自签证书只装入当前用户受信任根，手机或首次访问的浏览器可能提示证书不受信任，手动信任或绕过警告即可，详见下文「[WebHost 访问令牌与安全](#-webhost-访问令牌与安全)」。
- **界面语言**：顶栏调色板按钮左侧的地球按钮可切换 14 种界面语言（简繁中文、英、日、韩、西、葡、意、俄、波、土、泰、阿塞拜疆、印尼语）；选择记入账号，换设备登录自动沿用，未登录时只作用于当前浏览器。
- **主题**：调色板按钮在「跟随系统 / 深色 / 浅色」之间切换，偏好存在当前浏览器（换设备不跟随）。

### ② 顶栏：会话标签与全局入口

顶栏从左到右是首页、搜索、会话标签、新建会话，右侧是用户菜单、语言与主题。

- **首页与搜索**：房子图标回到会话列表；放大镜同样是回首页，并把光标直接落到左栏的项目 / 会话搜索框。
- **会话标签**：打开的会话以标签常驻，与路由解耦——切到首页、知识库或设置时回合继续跑，点标签就能切回去；标签上以活动点提示「本轮进行中」，以强调点提示「等待工具确认」。标签可拖动排序、滚轮横向滚动，当前标签标题过长时自动跑马灯。关闭标签只是本地离开，服务端轮次继续，重开同一会话会自动续接；只有删除会话（或标签池超过 8 个、淘汰最久未用的实例时，且该实例没有在途回合）才会真正结束流程。
- **新建会话**：`+` 在当前选中的项目下开新会话；没有选中项目时禁用。
- **用户菜单**：显示名与登录名，菜单里是「复制邀请链接」（复制个人邀请链接，被用掉后下次点击自动换新）、「修改密码」（跳到设置账号页）与「退出登录」；内置管理员另有「日志管理」，可查看、下载与清理服务端日志（大文件分段读取，审计文件只读）。
- **语言与主题**：地球按钮选界面语言，调色板按钮选主题（见上一节）。

### ③ 首页：项目与会话

打开页面先落在会话列表：默认选中第一个项目，右栏按时间列出该项目的会话。

- **左栏 · 项目**：把工作目录按项目归类，顶部的搜索框可按项目名或会话标题过滤；点选某个项目即可在右栏查看它的会话。项目行显示会话数，点展开箭头（或再次点击已选中的项目）可在左栏就地展开最近会话，超过 8 条时给出「查看全部」；项目旁的「更多」按钮支持新建会话、重命名、删除。项目之间可拖动排序，顺序记在本机。打开某个会话后，左栏会自动选中并展开它所在的项目，并给当前会话整行加浅底、时间轴节点填强调色，返回会话列表即取消。侧栏可拖宽（双击接缝复位），收起后只留图标，手机窄屏改为横向排列。
- **未归属会话**：不属于任何项目的历史会话单独归到「未归属」分组，只能查看历史，不能继续对话。
- **新建项目**：三步向导——先选来源（本机已有目录 / git 仓库），再定位置与凭据（在管理员配置的根目录下选子目录或用目录浏览器逐级选，git 来源填 HTTPS 地址后点「验证」，手填的用户名与令牌在验证通过时自动存进「Git 凭据」，下次同域名直接带出），最后确认来源、根目录、目标路径与凭据。目标目录已存在时先提示「是否复用」并说明风险，不静默覆盖；目录已被别的用户登记过时提示「此工作区已被使用，是否共用」，确认后两人共用同一物理目录（会话与配置各自独立，文件改动互相可见）。新建位置受机器级「工作区根目录」白名单限制（默认 `~/.luban-agent`，管理员在「设置 → 工作区根目录」增删），普通用户只能选不能改根目录。SSH 地址暂不支持。
- **右栏 · 会话列表**：顶部是项目徽标、名称、路径（含 git 仓库标记）与会话总数，右侧依次是刷新、项目文件管理器与「新建会话」。会话按「今天 / 昨天 / 更早」分组，组头带该组会话数，每行显示标题与「时间 · N 条」；右侧「更多」菜单提供重命名、删除（未归属会话只有删除）。
- **项目文件管理器**：首页也能直接滑出当前项目的文件面板，与对话页共用同一个面板与宽度（详见下文「对话与工作区双栏」）。

![新建项目向导第一步：在「指定目录」与「指定 git 仓库」之间二选一，下方可填项目名称，下一步再定位置与凭据](lubanagent-newproject.png)

*新建项目：三步向导的第一屏只选来源与名称——本机已有目录，或从 HTTPS 地址克隆一个 git 仓库到根目录下的子目录。*

### ④ 对话：把想法交给 Agent

点进会话即进入对话页，输入框就在底部。

- **发送与换行**：`Enter` 发送，`Shift+Enter` 换行；输入框支持拖放与粘贴文件。`↑` / `↓` 可召回本地发送历史，`Esc` 退出历史浏览。
- **输入框左侧**：「+」菜单提供三项，并标注快捷键——「截图」`Ctrl+Shift+C`、「图片和文件」`Ctrl+Shift+F`、「命令」`Ctrl+Shift+/`。
- **截图标注**：点「截图」后浏览器抓取当前屏幕，框选区域即可进入标注：方框、椭圆、三种箭头（细尾 / 楔形粗尾 / 双向）、画笔、马赛克、文字，可调颜色、描边、填充、字号与马赛克块大小，支持撤销（`Ctrl+Z`）、取消（`Esc`）与完成（`Enter`）；确认后合成 PNG 作为本轮附件加入。抓屏要求安全上下文（https 或 localhost），否则菜单项标注「需 https」并禁用。
- **草稿优化**：输入框右上角的星标按钮把当前草稿改写成更清晰的需求表述（走 `/agent/optimize`，不装配工具、不读会话历史），改写结果直接回填输入框。
- **会话级开关**：输入框下方可切换本会话的模型、权限模式、思考强度与上下文预算档位；上下文按钮只在模型窗口已知时出现，单档模型点开可直接调整该模型的上下文窗口（写入模型能力，所有会话共用），多档模型选择预算档位。这些设置只影响当前会话，不牵动其他对话。
- **发送键的三种状态**：空闲时是「发送」；本轮进行中且输入框有内容时变成「加入发送队列」（本轮结束后自动发出，排队中的消息在对话流里标「排队中」，失败可重试或取消）；本轮进行中且输入框为空时变成「停止本轮」。
- **技能与命令**：输入 `@` 唤起当前可用技能候选（只含已启用项，按 id / 名称 / 描述 / 分类过滤，`↑`/`↓` 选择、`Tab`/`Enter` 插入）；输入 `/` 唤起斜杠命令菜单，带说明与用法。插入的 `@技能名` 只是文本，真正的调用由模型依据技能目录决定。
- **附件**：单轮最多 5 个；上传中与失败状态在输入框上方逐条显示，图片可点开大图；超限或类型不支持会给出提示，超大图片先在浏览器端缩放重编码。
- **过程可视化**：思考过程与工具调用以折叠块呈现，运行中的块带流光；每个回合末尾汇总思考次数、工具个数与累计耗时。工具卡片显示参数、结果摘要、状态与耗时，等待确认时标「等待确认」。正文里的代码块可一键复制，也能在弹层里预览（`Ctrl+` 点击则新标签页打开）；模型调用失败时会就地显示自动重试进度（第几次、最多几次）。
- **长耗时工具面板**：同一轮里有工具运行超过 1 分钟时，出现「N 个工具运行中」面板，可展开看每个工具的开始时间与参数，并逐个「停止该工具」——只停这一个调用，回合继续（模型会收到「已被用户停止」的结果）。
- **子代理进度**：触发编排时出现子代理面板，按子任务列出状态与活动，可单独「结束」某个子代理，其余子代理与本轮继续。
- **计划与压缩**：Agent 进入计划模式时顶部出现计划条；上下文自动压缩会在对话流中插入分隔条，标「正在压缩 / 已压缩 / 压缩未生效」。
- **交互确认**：需要确认的工具调用弹出确认框，可「允许 / 本轮全允许 / 本会话全允许 / 拒绝」，并显示倒计时（超时按拒绝处理）；来自编排子代理的确认会标注「来源：编排节点」。
- **交互提问**：模型提问时逐题显示（第 x / y 题），支持单选、多选与「其它答案」自由输入，可上一题 / 下一题 / 末题提交，也可跳过或等倒计时自动跳过；答复后本轮继续。
- **历史与页面操作**：会话较长时顶部有「加载更早」分页；标题左侧「返回列表」回会话列表，右上角是 token 用量、项目文件管理器与「更多」（重命名会话、清空消息、删除会话）。清空消息会先取消正在进行的这一轮并要求确认。

### ⑤ 对话与工作区双栏

对话页可与工作区并排：左侧继续看 Agent 的回复、思考过程与工具调用，右侧随时翻阅、编辑工作区文件，或查看待办与 Git 变更。

- **打开与收起**：标题栏点「项目文件管理器」，右侧滑出「项目管理器」面板；点面板右上角 × 或「关闭工作区」收起，左侧接缝可拖动调宽（双击复位）。面板一旦打开过就保持挂载，收起再展开时目录树与打开的标签都还在。
- **页签**：「文件 / 待办 / git 管理」按条件出现——待办在普通会话里常驻（知识库会话没有该工具，不显示），本轮进行中或有未完成清单时自动切到待办；git 管理仅在工作区内扫到仓库时出现。页签用图标 + 悬浮提示区分，支持左右方向键切换。有未解决冲突时 git 页签上带数字角标。
- **文件树**：目录按层级展开 / 折叠；顶部筛选框做全工作区模糊匹配（回车或点搜索触发，上限 100 万文件，结果给出总数与「条目过多」提示）；可切换「显示被忽略的目录」，刷新重读当前目录结构；文件树宽度可拖拽调整。工具栏可直接新建文件 / 目录、重命名、移到上级目录、删除（删除是移入工作区临时目录，可找回），也支持把文件拖进目录完成移动。
- **预览与编辑**：文本、图片、音视频可直接预览（文本上限 2MB、图片 10MB，超出或不支持的格式提示在本地打开）；文本文件可进编辑器（按需加载）——多标签页、未保存标记、查找 / 替换（区分大小写、上一个 / 下一个 / 全部替换、匹配计数）、保存确认；磁盘文件被外部改动时提示冲突，可选择重新加载或仍然覆盖；标签可关闭、关闭左侧 / 右侧 / 全部，有未保存内容时先确认。图片可点「适应窗口 / 原尺寸」，预览区可复制内容（文本复制内容、图片等复制路径）与下载。
- **待办**：按「待处理 / 进行中 / 已完成」列出本会话的任务清单、完成度（done/total）与状态，内容随服务端真值实时收敛，只读。
- **Git 管理**：按多仓库分组列出已暂存、未暂存、未跟踪与冲突文件，显示分支、是否游离 HEAD、与上游的领先 / 落后；点文件看双行号 diff 与增删行数，勾选文件后可填写提交信息（也能让模型按 diff 生成）、提交、拉取、推送、切换分支；冲突视图按块「取左侧 / 取右侧 / 都保留」，或全部取一侧、标记为已解决、中止合并，均带二次确认。仓库列表宽度可拖拽调整。
- **双栏联动**：左侧对话进行时右侧可同时翻找文件；会话里的相对链接与图片点击后也在该面板打开。

![git 管理页签：仓库卡片带当前分支与领先 / 落后提交数，旁边是拉取与推送；变更文件按未暂存 / 未跟踪分组，每行带勾选框与增删状态，底部填写提交信息](lubanagent-git.png)

*git 管理：一个工作区里有多个仓库时逐个列卡片，标分支、领先 / 落后与各分组文件数；勾选文件即加入本次提交，提交信息可手填，也能让模型按 diff 生成。*

### ⑥ 智能体：把常用角色固化下来

左栏「智能体」进入独立二栏页（中间接缝可拖动）。左栏按分组列出自己的智能体与他人共享的智能体，顶部「新建智能体」；右栏是智能体详情或对话创建。

- **对话创建**：说清这个智能体要负责什么、怎么回答，右侧草稿卡会随对话补全名称、分组、定义与关联能力；也可以跳过对话，直接在卡片上填完保存。保存后左栏立即出现。
- **详情与用量**：定义、关联的技能 / MCP / 连接器（标出启用、未连接、作者环境）、默认项目 / 模型，以及使用次数、会话数、累计 Token 与最近会话。
- **开始对话**：在默认项目下开新会话并记录智能体来源；之后每轮把智能体定义追加到系统提示词（不覆盖基础人设）。共享智能体或默认项目不可用时先选项目。
- **会话内切换**：在任意普通会话的输入框敲 `#` 弹出 Agent 选择器（自己的 + 他人共享的），选中后当前会话切换到该 Agent，从下一轮起生效；「使用默认 Agent」可清除。切换不改当前会话的模型与生成参数；共享 Agent 切换前会再次确认；知识库会话不支持。
- **分组与改名**：分组可重命名、删除（成员落到未分组），智能体可在分组间移动；改名 / 移动只改元数据，不重写定义与能力。
- **共享边界**：作者可发布为全站共享，他人只读且可复制到自己的智能体；共享定义会以使用者的工具与凭据运行，开始对话前会再次确认。取消共享后，他人的旧会话不再注入该定义。
- **v1 边界**：能力关联是声明与展示，不做强制隔离；知识库工作区不支持 Agent 会话；CLI / 桌面端不注入 Agent 定义。

### ⑦ 知识库：让 Agent 读懂你的文档

把散落的文档喂给知识库，对话时它会自己检索相关内容再作答。

- **管理知识库**：中栏新建、重命名（只改显示名）、移动分组或删除知识库；删除会一并清理该库的会话、索引与 `.luban-agent` 配置，磁盘资料不受影响。
- **公共与分组**：知识库默认私有；创建者可将自己的知识库设为公共，管理员可取消他人已公共的知识库。中栏分「我的」（自己的全部知识库，已公共的带标签）和「公共」（其他用户公开的知识库）；每区按分组折叠。他人公共知识库只读，可看统计/文件并开只读会话，不能索引、重建、清空、改名或浏览作者目录。
- **页面与统计**：顶部一条指标带展示 wiki 页面、已索引文件、已索引切块与「全部已索引」状态；目录未授权时先点「授权目录访问」，否则 Agent 读写不了。
- **页面浏览**：右栏主体是 wiki 页面卡片（类型、摘要、切块数与更新时间），点卡片直接查看正文；作者也可点开已索引文件。
- **索引与维护**：右栏「索引维护」里可填文件匹配规则（如 `**/*.md`）后点「索引」；「重建」按现状重新入库，「Lint」输出扫描页面数与发现项，「清空索引」移除文件与切块索引（磁盘资料保留，可重新索引）。
- **对话**：右栏「基于这个知识库提问」进入绑定该知识库的会话（未完成索引时禁用），问答自动带上检索增强。

### ⑧ 插件：给工作台扩展能力

插件页管理装在 Web 插件根下的扩展（与桌面端插件目录相互独立），是一个浮层，`Esc` 或右上角关闭。

![插件页：左侧「已安装」列表，右侧是所选插件的安装 / 启用 / 升级 / 卸载操作、标识与版本信息，以及技能、MCP 服务与页面入口三块清单](lubanagent-plugins.png)

*插件详情：标识、版本、作者与状态一目了然，下方分别列出它提供的技能、MCP 服务与页面入口——页面入口会挂到左侧栏底部。*

- **安装**：点「安装插件」上传浏览器选中的 ZIP 包，页面上直接给出包结构、`plugin.json` 最小示例与限制（清单必须在包根或唯一顶层目录、单包 ≤ 32MB、解压 ≤ 128MB、`webPage` 必须在包内 `web/` 下），安装成功后自动启用；同 id 请改用「升级」。
- **管理**：已安装插件可停用 / 重新启用；「升级」选择新版本 ZIP 覆盖安装；「卸载」删除插件目录与状态记录（程序集仍被占用时，残留文件下次启动宿主自动清理）。内置插件不支持升级与卸载。
- **详情**：展示插件标识、版本、作者、状态与上次启用失败的原因，以及它提供的技能、MCP 服务与页面入口；带页面入口的插件启用后会出现在左侧栏底部（同源 iframe 承载，只列已启用且页面可用的入口）。
- **隔离**：插件贡献的技能写成当前工作区文件（桌面端打开同一工作区也能看到），MCP 只在当前 Web 进程内生效；插件页面与宿主同源，只装可信来源。

### ⑨ 设置：十四个页签管全局与工作区

设置是覆盖在当前视图之上的浮层，×、`Esc` 或点遮罩即可关闭并回到原页面。左侧导航分 **全局** 与 **我的** 两组，顶部有「搜索设置」按名称过滤页签；需要作用域的页签在标题栏给出下拉，可在 **★ 全局** 与各工作区之间切换，非管理员落在全局作用域时只读。

![设置浮层：左侧是「全局 / 我的」两组共十四个页签与设置搜索框，右侧是所选页签的内容（图为数据与用量的会话统计与工作区缓存清理）](lubanagent-settings.png)

*设置：左栏两个分组十四个页签，右栏是页签内容；每页标题下标注作用域，非管理员落在「★ 全局」时只读。*

| 页签 | 能做什么 |
|------|----------|
| **用户**（仅管理员） | 查看全部账号、最后登录与锁定状态（连续 5 次密码错误锁 30 分钟）；重置成员密码（一次性新密码）、手动解锁、删除用户；内置管理员可在下拉里直接分配管理员 / 普通用户角色（不能改自己）；内置管理员与本人除外——本人改密走「账号」页 |
| **邀请码**（仅管理员） | 生成一次性注册邀请码（1–30 天，默认 7 天）、查看使用状态与使用者、作废未使用的码、删除记录、复制邀请码或邀请链接 |
| **工作区根目录**（仅管理员） | 维护允许新建项目的本机绝对路径白名单（机器级、所有用户共用）；可新增、修改、移除，必须填已存在的绝对路径，至少保留一项；移除后已登记的工作区仍可继续使用 |
| **技能** | 新建技能、导入 ZIP，按全局 / 工作区作用域管理；左侧按分类分组，右侧直接编辑名称、分类、描述、触发词与正文，保存只改 frontmatter、不移动目录 |
| **规则** | 新增文件型规则，配置动作类型 / 目标通配、放行（allow）或拦截（deny）、优先级与启用状态，可附加引导正文 |
| **MCP 服务** | 新建 MCP 服务器，传输方式支持 stdio（本地进程）、http（Streamable HTTP）与 sse（旧版 HTTP+SSE）；stdio 填启动命令与参数，http/sse 填服务地址，另可配请求头与环境变量（一行一条 KEY=VALUE） |
| **账号** | 修改本人显示名、界面语言与密码（改密后其他设备旧登录立即失效）；危险区可注销账号（需当前密码，Git 凭据一并删除，磁盘上的工作区与文件保留） |
| **Git 凭据** | 按仓库域名保存 HTTPS 用户名与密码 / 访问令牌，克隆与拉取时自动取用；同一用户同一域名只保留一条，重复保存即覆盖；密码明文存本机数据库，管理员可查看并删除所有用户的凭据 |
| **供应商** | 配置内置或自定义 OpenAI 兼容 Provider：选内置预设时标识与基址固定（个别需自填端点），选「自定义」自行填写标识、显示名、API Key、BaseUrl、网络超时与自定义模型；密钥只回传掩码 |
| **模型** | 按供应商浏览模型、刷新列表、设「新会话默认」，增删改自定义模型；每个模型可维护能力档案——思考档位（未知 / 不支持思考 / 指定档位三态）与上下文窗口（据此派生对话页的上下文预算档位） |
| **工作区** | 授权当前工作区目录、生成配置目录，并初始化 `AGENTS.md`：填 Agent 名称、输出模式（完整版 / 精简版）、业务场景（必填）、能力清单、工具 / API 与补充说明，可覆盖已有文件，生成结果可再编辑保存或复制校验提示词 |
| **通知** | 开关「任务完成 / 需要你操作 / 对话出错」三类提示音并可试听；偏好按账号同步（本机缓存用于首屏） |
| **桌宠** | 领养与改名（全局唯一）、物种与品种、大小、音效与音量、省电模式、自动行为与轮播频率、待机时间轴、点击 / 眼神 / 抚摸 / 尾巴 / 拖拽 / 贴边等交互开关、反应强度、落地阴影与帧率；在线宠物列表可发起「一起玩」邀请 |
| **数据与用量** | 默认按今天查看会话数、消息数、累计与日均 Token；按「全部工作区」或单个工作区清空会话数据（不删知识库内容）；另有工作区缓存清理——按保留期（1 / 7 / 30 天或不设）统计各工作区的临时文件、未引用与已引用附件，默认不动已被会话引用的附件（显式勾选后不可恢复），预览可回收空间后清理 |

### ⑩ 帮助与关于

- **帮助**：顶栏右上角「帮助」打开弹窗，仓库 README 直接渲染在弹窗内，命令、配置与接口说明随宿主构建同步。

![帮助弹窗：标题下方标注「LuBan Agent README（随宿主构建同步）」，正文从徽章、简介、项目表开始整篇渲染](lubanagent-help.png)

*帮助：弹窗里读到的就是仓库 README——徽章、项目表、命令与接口都跟着宿主构建走，不用另外翻文档。*

- **关于**：展示扫码二维码，以及宿主版本、LuBan.AIAgent 框架版本、.NET 运行时、操作系统、监听地址、数据目录、仓库地址、作者与许可信息。

![关于弹窗：顶部是扫码二维码，下方逐行列出宿主版本、框架版本、.NET 运行时、系统、监听地址、数据目录、仓库、作者与许可](lubanagent-about.png)

*关于：手机扫码即可打开本实例；下方几行把宿主版本、框架版本、运行时、系统、监听地址与数据目录一次列全，排查问题时先看这里。*
- **连不上宿主时**：启动失败页同样给「帮助」与「关于」两个入口，此时读不到 README，改为内置的排查步骤（重新打印入口、重启宿主、重置密码、停止实例、换端口）与安全提示。

---

## ✨ 核心特性

### 🤖 多模型路由
- **20+ 种 AI Provider 支持**：OpenAI、Azure、DeepSeek、Kimi、GLM、通义千问、豆包、Claude、Gemini、Ollama、MiniMax、字节方舟、阿里百炼、腾讯混元、小米 MiMo、百度文心一言(ERNIE)、xAI Grok、百度智能云千帆、腾讯云 TI 平台、华为云盘古、AWS Bedrock、OpenRouter，以及自定义 OpenAI 兼容 API
- **统一 `provider:model` 格式**：一键切换模型，无需修改代码
- **动态路由**：LuBanChatClient 根据前缀自动分发到对应 Provider

### 🛠️ 14 大内置工具组
| 工具组 | 能力 |
|--------|------|
| 🌐 **浏览器工具** | 导航、点击、输入、截图、获取内容（基于 Playwright） |
| 📁 **文件系统工具** | 读取、写入、编辑（单处/多处/全部替换）、列出目录、搜索、复制、移动、删除；工作区内直接放行，工作区外经确认 |
| 🌿 **Git 工具** | 状态、差异、日志、分支、暂存、提交、合并、变基、推送等 26 个细粒度工具 |
| 🔧 **脚本执行工具** | 执行 Shell、Lua、Python 脚本；长驻进程用 `runInBackground` 启动（`BashOutput` 读日志、`KillShell` 结束） |
| 🌍 **Web 工具** | 发送 HTTP 请求获取网页内容 |
| 🔍 **语义检索工具** | 索引本地代码/文档，按语义搜索相关片段 |
| 🗜️ **上下文压缩工具** | 压缩当前会话的对话历史，释放 token 预算（LLM 可主动调用） |
| 🧠 **本地记忆工具** | 长期记忆的存储、查询和管理 |
| 🔌 **MCP 外部工具** | 接入外部 MCP 服务器，将其工具并入 Agent 工具集 |
| 🧩 **编排工具** | 复合任务拆解为 DAG，调度 SubAgent 并行/串行执行 |
| 📚 **Wiki 知识库工具** | 读写/删除 wiki 页面、向量搜索、健康检查（opt-in，需显式启用） |
| 📜 **大日志分析工具** | 大日志文件聚合概览、正则检索、按行切片，恒定内存（默认启用） |
| 📨 **用户交互工具** | 向用户提出 1～4 个选择题（每题 2～4 个选项，支持多选与「其它」自由输入）并等待作答；默认启用，子代理/编排节点同样可提问，用户跳过按「已取消」返回 |
| 🖼️ **视觉伴侣** | 产品内置：浏览器面板展示界面草图、架构图与方案对比；HTML 写到返回的 `screen_dir` 即自动显示，用户点击记录在 `state_dir/events`。Web 宿主用自己的 HTTP 端口出面板；CLI/桌面端由本机 node 进程提供（需安装 Node.js，缺失时整组不注入） |

> 计数口径：上表 14 行是面向使用者的能力清单，其中「MCP 外部工具」指把外部 MCP 服务器的工具并入工具集，不是独立工具组。框架实际注册 16 个工具组、产品侧另加 `visual` 视觉伴侣组，另有 4 个管理类未单列——`SkillToolGroup`（列出/加载 Skill）、`SkillManageToolGroup`（写入删除 Skill）、`McpManageToolGroup`（写入删除 MCP 配置）、`ConnectorManageToolGroup`（连接器管理），见下文「对话式 Skill/MCP 管理」与「配置说明」。

### 🎯 Skill 系统
- 内置十大核心技能（头脑风暴、代码审查、文档生成、代码重构、测试生成、代码解释、调试助手、Git 提交、技能发现、AGENTS.md 规约生成），即插即用
- **内置 superpowers 技能包**：15 个流程型技能（头脑风暴、TDD、系统化调试、子代理驱动开发、并行子代理、写计划/执行计划、Git worktree、代码评审、写技能等，MIT 来源），整树随程序集发布；工作区初始化时播种到 `<工作区>/.luban-agent/skills`，只覆盖「宿主播种且用户未改过」的副本，用户改过的保留、删掉的不回填
- **文件化 Skill**：通过 SKILL.md 文件定义自定义 Skill，兼容 OpenCode 格式，项目级/用户级目录自动加载
- **对话式管理**：通过自然语言对话创建、使用和管理 Skill 与 MCP 服务器，无需手动编辑配置文件

### 🗣️ 对话式 Skill/MCP 管理
通过自然语言直接操作，零门槛上手：

| 功能 | 操作方式 |
|------|----------|
| 列出 Skill | "列出所有可用的 Skill" |
| 使用 Skill | "使用 code-review-v2 Skill" |
| 创建 Skill | "创建一个 Skill，名称是 my-helper，描述是通用助手" |
| 创建 MCP | "添加一个 MCP 服务器，名称是 my-api，命令是 node server.js" |

**特性**：
- ✅ 工作区技能文件可覆盖同名内置 Skill（文件优先于内置与 config 自定义）；纯内置（无同名目录）不可删除，保证系统稳定
- ✅ 设置页左侧按 `category` 分组、主文本为 `name`、小字为目录名；保存只改 frontmatter，不移动目录
- ✅ 技能支持 ZIP 导入（包内按 `<目录>/SKILL.md` 识别，同名目录以新导入为准）
- ✅ 写入/删除操作需用户确认（Default / AcceptEdits 必弹；Plan 模式仅记计划不落盘；Bypass 放行），防止误操作
- ✅ Skill 写入当轮即可用；MCP 配置下一轮对话生效（新客户端需重建 Agent 才连接），无需重启
- ✅ Skill ID 合法性校验，防止注入攻击

**存储位置**：
- Skill: `<工作区>/.luban-agent/skills/<skill-id>/SKILL.md`
- 内置技能包播种清单: `<工作区>/.luban-agent/skills/.seeded-superpowers.json`（逐文件哈希，用于区分宿主播种副本与用户改动）
- MCP: `<工作区>/.luban-agent/mcps/<mcp-name>.json`（外部 MCP；进程内连接器 MCP 由 config.json 声明解析，不落此目录）
- 连接器启用: `<工作区>/.luban-agent/connectors/<name>.json`

### 📎 附件支持（图片 + 文本文件）
- **两种附件类型**：图片（PNG/JPEG/GIF/WebP/BMP/TIFF/HEIC，需 vision 模型）与文本文件（代码、配置、日志等）
- **多入口添加**：CLI 支持 `@路径` 引用、`Ctrl+O` 文件选择器与终端拖拽；网页工作台（桌面外壳显示的也是它）用输入框「+」菜单选择图片与文件，也支持拖放与粘贴
- **截图标注**：网页工作台点「+ → 截图」（`Ctrl+Shift+C`）框选屏幕区域，用方框、椭圆、三种箭头、画笔、马赛克与文字标注后作为图片附件加入（需 https 或 localhost）
- **体积分级**：每条消息最多 5 个附件；≤50KB 的文本内联进消息，>50KB 仅注入路径指引，由模型按需用文件工具读取；**`.log` 附件（50KB–1GB）自动流式聚合出概览**（级别分布/时间范围/Top 错误签名），再由模型用 `log` 工具按需钻取
- **图片预处理**：本地缩放（最大边 2000px）后以 base64 `DataContent` 发送；非 vision 模型自动拦截并提示切换
- **轻量持久化**：会话仅保存路径与元数据（不存 base64），历史回放时从磁盘重建或显示占位

### 🛡️ 安全与规则引擎
- **路径访问规则**：工作区内路径直接放行，工作区外路径经用户确认后放行
- **危险操作确认**：工作区外访问、写入、删除、执行脚本前要求用户确认，支持本次/本轮/本会话三档授权
- **自定义规则**：支持通配符匹配，灵活控制工具行为

### 💾 会话持久化
- 对话历史自动保存到 SQLite 数据库
- 支持长对话压缩（SummarizingChatReducer），上下文永不丢失
- 会话统计、Token 计数一目了然

### 🔌 MCP 协议支持
- 内置文件系统 MCP 客户端
- 支持外部 MCP 服务器热加载
- 标准 JSON-RPC 协议，无缝对接生态

### 🎭 可复用 Agent
- **对话即创建**：说清职责即可生成名称、分组、定义与关联能力，草稿卡可逐项手改后再保存
- **分组与命名**：左栏按分组管理，支持改名、移动与批量改组；同名只在同一用户同一分组内查重
- **详情与用量**：定义、关联技能 / MCP / 连接器、默认项目与模型，以及使用次数、会话数、累计 Token、最近会话
- **共享**：可发布为全站只读、他人可复制；共享定义以使用者自己的工具与凭据运行，使用前有明确提示
- **调用方式**：从 Agent 开始对话时绑定会话，每轮把定义追加到系统提示词；知识库工作区不支持

### 🧩 多 Agent 任务编排
- **复合任务自动拆解**：主 Agent 识别复杂任务后自动拆解为 DAG 任务图谱
- **串行/并行混合编排**：基于拓扑分层，同层节点并行执行，跨层串行执行
- **SubAgent 调度**：每个 DAG 节点由独立 SubAgent 执行，支持工具组隔离
- **上下文传递**：节点间通过 `{dep:xxx}` 占位符引用前驱输出
- **记忆上下文注入**：编排入口统一构建工作区长期记忆与规则上下文，随每个 SubAgent 的系统提示词一并下发
- **编排扩展**：工作区 `.luban-agent/plans/*.json` 定义任务模板、`.luban-agent/roles/*.json` 定义自定义 SubAgent 角色

### 📂 工作区与知识库
- **工作区隔离**：每个工作区拥有独立的根目录、会话历史和配置目录（`.luban-agent/`）
- **工作区 ID 稳定**：工作区 ID 由归一化后的根路径派生，CLI 与网页工作台（含桌面外壳）在同一目录得到同一 ID，进而跨宿主共享长期记忆
- **LLM Wiki 知识库**：特殊工作区类型，支持文件索引与语义检索，自动检索增强问答；分组/可见性存于独立 `ai_llmwiki_meta` 表，不改工作区表
- **知识库地址唯一**：知识库与项目共用根路径判重，同一物理目录不能同时登记为项目或知识库
- **向量存储隔离**：不同工作区的索引数据完全隔离，互不串读
- **路径授权管理**：工作区内路径直接放行；工作区外路径经用户确认后放行，授权按路径所在根记忆（本次/本轮/本会话三档）

### 🐾 桌宠（Web 工作台）
- **完整 3D 宠物**：猫 5 种 / 狗 5 种品种，独立毛色与轮廓光；走、跑、扑猎、进食、洗澡、睡眠等动作，叫声与拟音优先播录音、缺录音时回落合成音
- **自主行为**：待机时间轴按发呆 → 无聊 → 走动 → 睡觉推进，睡觉是终态，需要用户交互才唤醒；在对话中提到宠物名字时，可由 PetReact 意图驱动对应动作
- **互动**：单击/双击分部位反应、长按与滚轮抚摸、尾巴恶作剧、拖拽抖毛与落地音；眼睛跟随鼠标
- **唱歌/跳舞与名字指令**：右键菜单可让宠物唱歌、跳舞；在输入框输入「宠物名，唱歌/跳舞/跑起来/走起来/叫一声/退下/躲起来/出来/停下/安静」等指令会立即执行对应动作（本地驱动，不发给模型）
- **互动提醒**：正常显示时每 30–60 秒随机在头顶弹一条玩法提示（喂食、名字对话、抚摸、分部位点击、洗澡、邀请、贴边、设置、唱歌、跳舞、名字动作）；贴边、配对、睡眠、弹窗与移动中不打扰，并按交互、好友、贴边与锁定位置开关过滤
- **贴边躲藏**：拖到屏幕边缘自动挂边静默，窗口尺寸变化后重新吸附，不再停在旧边缘
- **头顶名牌**：自己与访客宠物头顶显示昵称，深色描边底衬保证浅/深毛色下都可读，贴边时随本体隐藏
- **在线访友**：同宿主多用户可见，按 8 秒心跳上报位置与外观；在线列表可邀请其他宠物
- **一起玩**：邀请有效期 60 秒并带倒计时，未应答且未过期的邀请刷新页面后仍可见；接受后邀请方屏幕出现对方**完整 3D 模型**并显示名字牌，两只**轮流主演**玩闹动作（每 3 轮同步一次并冒心形/音符气泡），约 1 分钟后自动收场；访客实例全程静音，配对期间主人不能打断；被邀请方宠物按「显示桌宠」同一套退场/入场动画离开与回来
- **离线与省电**：未登录/宿主不可用静默降级；省电模式默认开启，窗口失焦即停止渲染、页面隐藏暂停渲染与心跳（已显式关闭的用户保持原设置）
- **设置**：设置页「桌宠」页签独立管理领养与改名、物种与品种、缩放、音量、帧率、省电模式、待机阈值、交互开关与贴边行为，并提供在线宠物列表发起「一起玩」邀请，改动即时生效

> 访友与「一起玩」只在**同一宿主进程**内可见，多实例部署互不相通；邀请、在线状态均为进程内短 TTL 状态，不落库。桌宠昵称存服务端档案，按登录用户归属。

---

## 🚀 快速开始

两种走法：**装安装包**（面向使用者，自带 .NET 运行时，装完即用）或**从源码运行**（改代码、做二次开发）。安装包目前只覆盖本地服务宿主 WebHost；命令行 TUI 与桌面外壳从源码运行，见方式二。

### 方式一：安装包（推荐）

到 [Releases](https://github.com/yswenli/luban-agent/releases) 下载对应平台的包。三平台都是自包含 .NET 10，目标机不需要装 SDK；包内已带 52 MB 检索模型（`bge-small-zh-v1.5`），首启不用联网下载。

当前版本 **3.26.12.181**，三个包直达（120–150 MB）：

- Windows 10/11 x64：[LubanAgentWebHost-3.26.12.181-win-x64.msi](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/LubanAgentWebHost-3.26.12.181-win-x64.msi)
- Ubuntu 22.04+ / Debian 12+ x64：[luban-agent-webhost_3.26.12.181_amd64.deb](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/luban-agent-webhost_3.26.12.181_amd64.deb)
- macOS 12+（Apple Silicon）：[LubanAgentWebHost-3.26.12.181-osx-arm64.tar.gz](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/LubanAgentWebHost-3.26.12.181-osx-arm64.tar.gz)

其他版本、`SHA256SUMS` 与更新记录都在 [Releases](https://github.com/yswenli/luban-agent/releases) 页面；下载后建议先对一遍校验和。

| 平台 | 包 | 安装方式 |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<版本>-win-x64.msi` | 双击，或 `msiexec /i LubanAgentWebHost-<版本>-win-x64.msi` |
| Ubuntu 22.04+ / Debian 12+ x64 | `luban-agent-webhost_<版本>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<版本>_amd64.deb` |
| macOS 12+（Apple Silicon） | `LubanAgentWebHost-<版本>-osx-arm64.tar.gz` | 解包后 `sudo ./install.sh`（`PREFIX=~/.local ./install.sh` 免 sudo） |

落点与差异：

- **Windows**：perUser 装到 `%LOCALAPPDATA%\Programs\LubanAgent`，不弹 UAC，开始菜单出现「Luban Agent WebHost」。
- **Linux**：程序在 `/opt/luban-agent`，数据在 `/var/lib/luban-agent`，以专用系统用户 `luban-agent` 注册 `luban-agent-webhost.service`；运行参数集中在 `/etc/default/luban-agent`（默认 `--http --port 18080`）。`apt remove` 保留数据，`apt purge` 才删。
- **macOS**：程序在 `/usr/local/lib/luban-agent`，启动器在 `/usr/local/bin/luban-agent-webhost`；加 `--agent` 会同时注册 LaunchAgent，登录即自启。若之前用 `sudo` 安装或启动过，`~/.luban-agent` 可能变成 root 所有，普通用户启动会报 `unable to open database file` / `Access denied`：重跑 `sudo ./install.sh` 会自动修回所有权，或手动 `sudo chown -R "$(id -un)" ~/.luban-agent`。
- **数据根**：Windows/macOS 的包不覆盖 `LUBAN_AGENT_HOME`，库、证书、插件都在 `~/.luban-agent`，与 CLI、桌面外壳共用同一份；卸载不会删。

#### 首次启动与登录

Windows 双击开始菜单快捷方式；Linux `systemctl start luban-agent-webhost`；macOS 执行 `luban-agent-webhost --http --port 18080`。

宿主启动后会打印浏览器入口和内置管理员 `yswenli` 的初始密码（只打印一次；Linux 上在 `sudo journalctl -u luban-agent-webhost | tail -50` 里）。打开入口即可登录；忘记密码先停实例，再执行 `LubanAgentWebHost --reset-password yswenli`。

协议取决于启动参数：Linux 服务固定 `--http`，TLS 交给外层反向代理；Windows/macOS 不加参数时是自签 HTTPS（证书落 `~/.luban-agent/webhost-cert.pfx`，启动时装入当前用户受信任根，`--no-trust-cert` 关掉、`--cert-path` 换位置），加 `--http` 则是纯 HTTP。浏览器令牌在页面持续发请求时自动续期（前端每 60 秒一次，唤醒时立即补一次），终端/二维码入口或勾选「保持登录」（默认勾选）后，从最后一次活动起算 24 小时内仍免登录；注册需要邀请码（任意用户在用户菜单「复制邀请链接」获取）。

> 三平台包的内部结构、卸载方式与已知限制（未签名、仅 x64/arm64 等）见 [`docs/发布手册-WebHost三平台安装包.md`](docs/发布手册-WebHost三平台安装包.md)。

### 方式二：从源码运行

#### 环境要求

- [.NET 10.0 SDK](https://dotnet.microsoft.com/download) 或更高版本
- 使用桌面外壳（LubanAgentCodex）时另需浏览器内核：Windows 需 WebView2 Runtime，Linux 需 WebKitGTK 4.1 或 WPE，macOS 用系统 WKWebView（详见 [LubanAgentCodex README](LubanAgentCodex/README.md)）

#### 1. 克隆仓库

```bash
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
```

#### 2. 准备 Playwright 浏览器（首次使用时自动安装）

浏览器驱动按需自动安装到 `~/.luban-agent/playwright-driver/{version}`，版本取自 `Microsoft.Playwright` 包声明，无需手工指定版本。若自动安装失败，按提示执行 `PlaywrightDriverResolver.GetInstallBrowsersHint()` 给出的命令兜底。

#### 3. 构建解决方案

```bash
dotnet build LubanAgent.slnx
```

#### 4. 选择你的客户端运行

##### 客户端 1：命令行 TUI（LubanAgentCli）

```bash
# 直接运行
dotnet run --project LubanAgentCli/LubanAgentCli.csproj

# 或安装为 dotnet 全局工具（推荐）
dotnet pack LubanAgentCli/LubanAgentCli.csproj -c Release -o ./artifacts
dotnet tool install -g LuBan.Agent.CLI --add-source ./artifacts

# 安装后在任意目录启动
luban-agent-cli
```

启动后进入 Terminal.Gui 全屏界面，输入普通文本直接与 Agent 对话，`/` 开头进入命令面板。

##### 客户端 2：桌面外壳（LubanAgentCodex）

```bash
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

启动先显示闪屏，自动接管或拉起本地 `LubanAgentWebHost`，再用内嵌浏览器打开同一套网页工作台——登录、会话、设置与插件都在网页里完成，外壳不含业务界面。首次管理员密码的获取方式、宿主常驻与停止、平台浏览器内核依赖，见 [LubanAgentCodex README](LubanAgentCodex/README.md)。

##### 客户端 3：本地 Agent 服务（LubanAgentWebHost）

```bash
# 手工启动：端口取 appsettings.json 的 LubanAgentWeb:Port（默认 18080），默认自签 HTTPS
# 纯 HTTP 加 --http；证书、入口、令牌的行为见下方要点
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 健康检查（免令牌，供启动器探活；证书没装进受信任根时 curl 加 -k）
curl https://127.0.0.1:18080/system/health

# 重新打印浏览器入口（凭宿主令牌向运行中实例取当前入口；宿主未运行会报错）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --token

# 停止常驻实例
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop

# 忘记内置管理员密码时的离线恢复（先 --stop 停止宿主再执行；新密码只打印一次）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

要点：

- 默认 HTTPS 自签证书（CN=LuBanAgent Local）落 `~/.luban-agent/webhost-cert.pfx`，启动时装进当前用户受信任根；`--trust-cert` 单独补装、`--no-trust-cert` 启动时不装、`--cert-path` 换位置。走 `--http` 后入口与健康检查都变成 `http://`。
- 启动完成会打印浏览器入口 `https://<局域网 IP>:18080/e/<短码>`（短码只在本次进程内有效），多网卡时其余网卡逐条印在「其他入口」，`LubanAgentWebHost --token` 同样列出全部；入口下方是首选地址的二维码，手机同局域网扫码即用；宿主由客户端拉起、输出被重定向时不打印。
- 手机首访会提示证书不受信任（受信任根只装在本机用户下），需手动信任或绕过警告；也可用 `LubanAgentWeb:AdminPassword` 指定初始密码。
- 未登录调用业务接口一律 401；带 `?t=` 的入口在换发 Cookie 后 302 回干净 URL。
- 浏览器令牌在页面持续发请求时自动续期（前端每 60 秒一次，唤醒时立即补一次）；终端/二维码入口或勾选「保持登录」（默认勾选）后，从最后一次活动起算 24 小时内仍免登录；注册需邀请码（任意用户在用户菜单「复制邀请链接」获取）。

直接打开 `https://<局域网 IP>:18080/` 会落在登录页；登录过期或到会话上限后需要重新登录，或用 `LubanAgentWebHost --token` 取管理员入口。

WebHost 是独立服务，客户端不必手工启动它：`LubanAgentCore` 内的客户端 SDK（`Client/`）在未指定服务地址时先按发现文件接管已在运行的实例，确实没有才拉起子进程；端口、超时与用户身份取宿主的 `LubanAgentWeb` 配置，宿主令牌由宿主每次启动生成并写入发现文件，客户端只读不自造。

> 🔐 浏览器登录（JWT Cookie）与客户端宿主令牌的分工、初始管理员与邀请码注册、401 怎么处理、续期与绝对上限、多设备与重启后的行为、以及必须了解的风险边界，见下文「[WebHost 访问令牌与安全](#-webhost-访问令牌与安全)」。

##### 容器部署（Docker）

`LubanAgentWebHost/Docker/` 提供 Linux 容器化配置。镜像在本机构建：先发布 .NET 产物，再以产物目录为上下文打镜像，Dockerfile 内不做还原与编译。

```bash
cd LubanAgentWebHost/Docker
cp .env.example .env          # 运行期配置：端口、管理员密码、模型下载地址、宿主机项目目录
pwsh -File ./build-image.ps1  # dotnet publish + docker build（标签取 csproj 版本，另打 latest）
docker compose up -d
docker compose logs -f        # 首次启动会打印内置管理员初始密码
```

- 运行期配置全部走同目录 `.env`（compose 的 `env_file` 注入容器，`docker run` 用 `--env-file`）；`.env` 已被 `.gitignore` 忽略，仓库只提交模板。
- 数据统一落 `/data` 卷：数据库、模型、仓库、工作区、JWT 密钥、插件与日志；`HOME` 同样指向 `/data`，框架级 `~/.luban-agent`（skills/rules/mcps）与 git 凭据一并持久化。
- 宿主机项目目录由 `LUBAN_WORKSPACE_HOST_DIR` 挂到容器内 `/data/projects`，正好落在工作区根目录白名单（默认即数据根）内，新建工作区不用再改白名单。
- 镜像不带嵌入模型包（52 MB）：首次启动按 `LuBanAgent__Tools__Retrieval__DownloadUrl` 下载到 `/data/models` 再解压；离线部署把地址留空即可，检索自动禁用、其余功能不受影响。
- 容器内有 `git` 与 `python3`（`RunPython` 需把 `LuBanAgent__Tools__Script__PythonPath` 配成 `python3`）；未装 `openssh-client`（ssh 形式远端不可用，HTTPS 远端正常）与 Chromium 依赖（浏览器工具不可用）。
- 容器内按 `--http --port 18080` 启动，TLS 交给外层反向代理；健康检查探 `/system/health`，日志同时写 `/data/logs` 与容器 stdout。

构建参数、ARM 宿主、HTTPS 与卷备份等细节见 [`LubanAgentWebHost/Docker/README.md`](LubanAgentWebHost/Docker/README.md)。

### 配置 AI Provider 并开始对话

在任一客户端中配置你的第一个 Provider：

```
> /provider -add
选择 Provider 类型:
  1. OpenAI
  2. Azure OpenAI
  3. DeepSeek
  4. Kimi (Moonshot)
  ...
请选择: 4
请输入 Kimi API Key: ********
✓ Provider 'Kimi' 已添加并保存
```

然后选择模型，开始你的第一次 Agent 对话：

```
> /model -switch kimi:k3
✓ 已切换模型: kimi:k3

你: 帮我查一下D盘下面有哪些目录

[调用工具]: LS
  参数 path: D:\
[工具结果]: Program Files, Users, Windows, ...

🤖 D盘下有以下目录：
1. Program Files
2. Users
3. Windows
...
```

> **安全提示**：API Key 输入时会隐藏显示（密码输入模式）；用户配置自动保存。Web 宿主下供应商/模型等写入 SQLite 用户设置表并以库为准，`~/.luban-agent/users/<userId>/config.json` 继续作为文件投影供 CLI/Codex 读取（`userId` 取环境变量 `LUBAN_USER_ID`，缺省 `yswenli`）

---

## 📦 跨平台编译发布

项目支持编译为**单文件可执行程序**，无需目标机器安装 .NET 运行时即可直接运行。

要给最终用户出三平台安装包（Windows MSI / Ubuntu deb / macOS tar.gz），用 `LubanAgentWebHost/Packaging/pack.ps1` 一条命令出全套，流程与坑见 [`docs/发布手册-WebHost三平台安装包.md`](docs/发布手册-WebHost三平台安装包.md)；下面这节是自建单文件二进制的原始方式。

### 前提条件

- [.NET 10.0 SDK](https://dotnet.microsoft.com/download) 或更高版本
- 确认 SDK 版本：`dotnet --version`

### 发布为单文件可执行程序

#### 命令行 TUI（LubanAgentCli）

```powershell
# Windows 10/11 x64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Windows ARM64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r win-arm64 --self-contained true -p:PublishSingleFile=true

# macOS Intel (x64)
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r osx-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon (ARM64)
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# Linux ARM64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r linux-arm64 --self-contained true -p:PublishSingleFile=true
```

#### 桌面外壳（LubanAgentCodex）

```powershell
# Windows 10/11 x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Windows ARM64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-arm64 --self-contained true -p:PublishSingleFile=true

# macOS Intel (x64)
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon (ARM64)
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# Linux ARM64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-arm64 --self-contained true -p:PublishSingleFile=true
```

> 外壳产物**不含浏览器内核**：Windows 目标机需 WebView2 Runtime，Linux 需 WebKitGTK 4.1 或 WPE；也**不含** `LubanAgentWebHost`，独立分发时需把宿主发布产物放到外壳同目录，或用环境变量 `LUBAN_AGENT_WEBHOST` 指定路径。

### 产物位置

| 项目 | 产物路径 |
|------|----------|
| LubanAgentCli | `LubanAgentCli/bin/Release/net10.0/<rid>/publish/LubanAgentCli[.exe]` |
| LubanAgentCodex | `LubanAgentCodex/bin/Release/net10.0/<rid>/publish/LubanAgentCodex[.exe]` |

> Windows 产物为 `.exe`；macOS/Linux 产物为无扩展名的 ELF/Mach-O 可执行文件。

### 注意事项

- **NativeAOT 暂不支持**：项目依赖 Terminal.Gui / Avalonia 的大量反射机制，`PublishAot=true` 会导致运行时异常
- **跨平台编译限制**：macOS 和 Linux 的 native 依赖（如 `libSkiaSharp`）需在对应平台上编译，建议在目标平台上直接执行 `dotnet publish`
- **Playwright 浏览器**：首次使用浏览器工具时自动安装驱动到 `~/.luban-agent/playwright-driver/{version}`，无需手工指定版本；自动安装失败时按提示执行 `PlaywrightDriverResolver.GetInstallBrowsersHint()` 给出的命令
- **配置文件**：`LubanAgentWebHost` 发布后 `appsettings.json` 会随产物一起输出，可在运行前修改（桌面外壳自身不读配置文件）；用户配置保存在用户主目录下的 `.luban-agent/`（Windows 即 `%USERPROFILE%\.luban-agent\`，Linux/macOS 为 `~/.luban-agent/`）

---

## 🏗️ 解决方案架构

```
luban-agent/
├── LubanAgent.slnx           # 解决方案文件（XML 格式，6 个项目）
│
├── LubanAgentCore/           # 核心类库（net10.0）
│   ├── Agents/               # Agent 配置（Normal / LLM Wiki Profile）
│   ├── Client/               # 客户端 SDK（HTTP/SSE 实现 + 子进程启动器）
│   ├── Configuration/        # 配置管理
│   ├── Connectors/           # 连接器（含云效 AliyunDevOps 实现）
│   ├── Context/              # 用户上下文
│   ├── EmbeddingModels/      # AI 嵌入模型文件（bge-small-zh-v1.5）
│   ├── Entities/             # 数据实体
│   ├── Hosting/              # 宿主集成
│   ├── Infrastructure/       # 基础设施
│   ├── Models/               # 数据模型
│   ├── PetSocial/            # 桌宠社交协议（在线心跳 / 访友邀请）
│   ├── Plugins/              # 插件宿主
│   ├── Protocol/             # 传输协议（路由 / DTO / SSE 帧 / 事件还原）
│   ├── Repositories/         # 数据访问层
│   ├── Retrieval/            # 语义检索
│   ├── Security/             # 凭据存储与保护
│   ├── Services/             # 核心服务（Agent 宿主 / 会话 / 工作区）
│   ├── Skills/               # 内置技能与 superpowers 技能包
│   ├── Tools/                # 产品侧工具组（视觉伴侣 / 桌宠反应）
│   └── Utils/                # 工具类
│
├── LubanAgentCli/            # 命令行 TUI（Terminal.Gui v2 · net10.0）
│   ├── App/                  # TUI 应用层（启动引导 + DI + 主题）
│   │   ├── Dialogs/          # 弹出层组件（BaseDialog 基类 + 5 个子类）
│   │   ├── Models/           # Block 文档模型
│   │   ├── Services/         # TUI 服务（标题生成等）
│   │   ├── ViewModels/       # MVVM ViewModel 层
│   │   └── Views/            # 视图层（纯渲染）
│   ├── Commands/             # 命令实现
│   ├── Infrastructure/       # 输入引导与诊断
│   ├── Services/             # 转圈提示服务
│   └── Program.cs            # 程序入口
│
├── LubanAgentCodex/          # 桌面外壳（Avalonia + WebView · net10.0）
│   ├── Views/                # 主窗口（内嵌浏览器）/ 闪屏 / 启动失败窗口
│   ├── Services/             # 同源导航与外链处理
│   ├── app.manifest          # Windows 清单（supportedOS + PerMonitorV2，子窗口承载浏览器必需）
│   └── Program.cs            # 程序入口
│
├── LubanAgentWebHost/        # 本地 Agent 服务（SAEA.MVC · net10.0）+ 浏览器端站点
│   ├── Controllers/          # 接口控制器（按路由组划分，只做路由与参数透传）
│   ├── Services/             # 接口业务实现（会话、对话、工作区、Git、知识库、Agent 管理、插件、桌宠、设置…）
│   ├── Models/               # 浏览器端接口的请求 / 响应模型
│   ├── Hosting/              # 进程运行时、SSE 写出、启动参数与公共守卫
│   ├── Docker/               # 容器部署（Dockerfile / compose / .env 模板 / 构建脚本）
│   ├── web/                  # 网页前端源码（SolidJS + TypeScript + Vite）
│   │   └── src/pet/          # 桌宠：外壳交互、行为时间轴、3D 引擎与访友协议
│   │       ├── DeskPet.tsx   # 桌宠外壳（拖拽/贴边/菜单/邀请/配对编排）
│   │       ├── behavior.ts   # 待机行为时间轴与情绪决策
│   │       ├── engineAdapter.ts / friendship.ts / socialClient.ts  # 引擎适配、访友心跳、社交 API
│   │       └── engine/core/  # 3D 渲染核心（KuroCatEngine3D、毛色、音频、镜头道具）
│   └── wwwroot/              # 网页构建产物（随 dotnet build 拷到输出目录）
│
├── LubanAgent.Plugin.YunXiao/ # 云效 DevOps 工作台 Web 插件（随构建铺到 Web 插件根）
│   ├── web/                  # 插件页面（宿主通过同源 iframe 承载）
│   ├── plugin.json           # 插件清单（标识 / 入口 / 页面贡献）
│   └── YunXiaoPlugin.cs      # 插件入口（页面数据一律走宿主 REST）
│
├── LubanAgent.Tests/         # MSTest 自动化测试
├── tools/                    # 辅助脚本（如 token 审计汇总）
└── docs/                     # 设计与规划文档
```

**架构说明**：

```
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│   LubanAgentCli     │  │   LubanAgentCodex   │  │  LubanAgentWebHost  │
│   (Terminal.Gui)    │  │ (Avalonia + WebView)│  │     (SAEA.MVC)      │
└──────────┬──────────┘  └──────────┬──────────┘  └──────────┬──────────┘
           │                        │                        │
           └────────────────────────┼────────────────────────┘
                                    ▼
       ┌────────────────────────────────────────────────────────┐
       │ LubanAgentCore                                         │
       │  运行时 / 工具 / 技能 / 会话 / LLM Wiki / 工作区       │
       │  Client/    客户端 SDK（HTTP/SSE + 子进程拉起）        │
       │  Protocol/  传输协议（路由 / DTO / SSE 帧）            │
       └────────────────────────────┬───────────────────────────┘
                                    ▼
                         ┌─────────────────────┐
                         │    LuBan.AIAgent    │
                         │ 多模型 / MCP / 编排 │
                         └─────────────────────┘
                                    ▼
         OpenAI / Kimi / DeepSeek / Claude / ... (20+ Providers)
```

- **UI 与业务分离**：CLI 负责终端渲染，桌面外壳只承载内嵌浏览器，全部 Agent 能力由 Core 提供
- **统一服务入口**：对话、会话、工作区经 `LubanAgentWebHost` 暴露，传输协议（`Core/Protocol/`）与客户端实现（`Core/Client/`）同属 `LubanAgentCore`，接入方式见上方「统一 Agent 服务」
- **嵌入模型单一来源**：`bge-small-zh-v1.5.zip` 仅在 Core 中维护，经 ProjectReference 内容传播带入各客户端输出目录；本地缺包且配置了 `LuBanAgent:Tools:Retrieval:DownloadUrl` 时，启动阶段会先下载到 `<数据根>/models/{modelId}.zip` 再解压（容器镜像即走这条路，因此不带 52 MB 模型包）
- **统一配置**：两个客户端共享用户主目录下 `.luban-agent/`（Windows：`%USERPROFILE%\.luban-agent\`，Linux/macOS：`~/.luban-agent/`）中的用户配置；会话数据库 `luban-ai-agent.db` 由 WebHost 独占，落在同一根目录（`appsettings.json` 中的 `Data Source=./luban-ai-agent.db` 是相对路径，宿主会改写到 `~/.luban-agent/luban-ai-agent.db`），客户端不打开数据库

---

## 🔗 统一 Agent 服务（WebHost）

`LubanAgentWebHost` 用 SAEA.MVC 把 Agent 能力暴露为 HTTP/SSE 接口，客户端（CLI / 桌面外壳里的网页）只需负责界面交互：

| 路由 | 说明 |
|------|------|
| `POST /agent/chat` | 流式对话（SSE） |
| `POST /agent/send` | 非流式对话（不装配工具） |
| `POST /agent/confirm` | 回传工具确认结果 |
| `POST /agent/answer` | 回传交互提问的答案（`cancelled:true` 表示用户取消提问） |
| `POST /agent/cancel` | 取消该会话正在进行的回合 |
| `POST /agent/stopTool` | 停止本轮中指定的工具调用（回合继续，模型收到「已被用户停止」的结果） |
| `POST /agent/active` | 探活：该会话是否有正在进行的回合 |
| `POST /agent/attach` | 接上该会话正在进行的回合（SSE，先补快照）；无活跃回合返回 204 |
| `POST /agent/optimize` | 把输入框内容改写成更清晰的需求表述（不装配工具、不读会话历史） |
| `POST /agent/autoSessionName` | 把一段对话概括成不超过 15 字的会话主题 |
| `GET` / `POST` `/agent/sessionSettings`、`/agent/saveSessionSettings` | 读取 / 写入会话（缺省会话则全局默认）生效的思考档位与上下文预算档位 |
| `POST /agent/reset` | 丢弃服务端缓存的会话 Agent |
| `/agent/*` | Agent 管理：列表 / 详情 / 保存 / 删除 / 发布 / 复制 / 只改名称与分组 / 从 Agent 开会话 / 读取或切换会话当前 Agent / 能力目录 |
| `/agent/startDraft`、`/agent/chatDraft`、`/agent/finishDraft` | 对话创建 Agent：开始草稿、对话一轮、带着卡片最终字段完成并落库（由 `AgentController` 提供） |
| `/session/*` | 会话增删改查、消息、统计、切换、待办真值 |
| `/workspace/*` | 工作区列表/创建/切换/删除/重命名、授权与配置目录、缓存扫描 |
| `GET /system/cache`、`POST /system/cacheClean` | 各工作区临时文件与上传附件的占用扫描、按保留期清理 |
| `/git/*` | 工作区仓库管理：仓库发现、状态、diff、分支、提交、推送、拉取、切换、冲突读取与解决、按 diff 生成提交信息 |
| `/llmwiki/*` | 知识库列表、创建/发布/分组、删除、列文件、列页面、索引、检索、统计、lint、重建、ingest、清空 |
| `/log/*` | 内置管理员日志管理：清单与统计、按字节窗口读取（含尾部/跳行）、下载、删除历史归档、清理 30 天前归档；审计文件只读 |
| `GET /e/{code}` | 入口短链（免登录，短码本身即凭据）：302 到 `/?t=<登录令牌>`，随后由门禁换 Cookie 并落到登录页；短码无效或过期回 410 提示页 |
| `/auth/*` | 登录页公开接口：`status` / `login` / `register` / `logout`；登录后另有 `me` / `changePassword` / `updateProfile` / `shareInvite`（任意角色）与管理员使用的 `users` / `resetPassword` / `setRole`（仅内置管理员）/ `invites` / `createInvite` / `revokeInvite` |
| `GET /i18n/locales`、`GET /i18n/locale?lang=xx` | 界面语言清单与词表（免登录只读，带 `ETag`；词表真源在 `LubanAgentWebHost/I18n/locales/`，详见下文「界面语言」） |
| `GET /system/health` | 健康检查（免令牌，供启动器探活） |
| `GET /system/bootstrap` | 浏览器端首屏数据（工作区、供应商与模型、权限模式、附件策略、版本与运行信息） |
| `GET /system/commands` | 浏览器端斜杠命令清单 |
| `GET /system/readme` | 仓库 README 原文（帮助弹窗直接渲染） |
| `GET /system/entryQr` | 入口二维码 PNG（关于弹窗展示，与当前访问地址同源，手机扫码直接打开本实例；每次按当前登录令牌现登记短码再生成，短码与令牌同时到期） |
| `GET /system/session` | 当前登录的续期与到期时刻（前端心跳用，令牌剩余不足一半时换新并回写 Cookie） |
| `GET /system/entryUrl` | 当前入口地址与到期时刻（只认宿主令牌，供 `LubanAgentWebHost --token` 重新打印，会话到期时自动重开） |
| `POST /attachment/upload` | 浏览器端附件上传（JSON + Base64，落盘到工作区暂存目录） |
| `GET` / `POST` `/provider/*` | 读取/切换全局模型选择、按供应商拉取模型列表、供应商读写（密钥只回传掩码） |
| `GET` / `POST` `/skill/*`、`/rule/*`、`/mcp/*` | 文件型技能/规则/MCP 的列表、读取、保存、删除（按 `global` 或工作区作用域）；`GET /skill/loaded` 返回输入 `@` 时可选的技能（按会话绑定的工作区，仅启用项） |
| `GET` / `POST` `/model/*` | 按供应商列出模型、增删改自定义模型 |
| `/file/*` | 工作区文件：读取原文 / 下载 / 列目录 / 搜索 / 读写文本，以及新建文件与目录、重命名、移动、删除（越界与二进制按提示页处理） |
| `/agentsMd/*` | 读取、生成并保存工作区 `AGENTS.md` |
| `/setting/*` | 当前用户的偏好设置读写（语言、主题、通知、桌宠、数据清理等） |
| `/pet/*`、`/petPresence/*`、`/petSocial/*`、`/petAsset/*` | 桌宠档案与改名、在线心跳与访友邀请/配对、桌宠素材 |
| `/visualCompanion/*` | 视觉伴侣面板资源与用户事件回传 |
| `/plugin/*`、`/plugin-web/*` | Web 插件安装 / 升级 / 启停 / 卸载与插件页面入口 |
| `/yunxiao/*` | 云效 DevOps 工作台宿主取数：连接设置、项目列表、初始化预检与执行、任务态、流水线预览与提交 |

约束与已知限制：

- **监听全部网卡，本机与外部网络都可访问**：SAEA.MVC 未暴露绑定地址参数（`HttpSocket` 不传 IP，固定绑 `0.0.0.0`）。因此接口、SSE、附件与静态资源全部经过同一道门禁：没有有效凭据（浏览器登录令牌 `?t=` / 它换发的 Cookie、客户端 `Authorization: Bearer` 宿主令牌）一律 401；只有 `/system/health`（供启动器探活）、`/e/{code}`（入口短链，短码本身即凭据）、`/i18n/*`（语言清单与词表，登录页在拿令牌前就要显示文案）与登录页/认证接口/静态资源免登录。
- **独立服务，端口与令牌由宿主决定**：监听端口取 `LubanAgentWeb:Port`（默认 18080）；宿主令牌启动时随机生成、进程内固定（需要固定时用 `LubanAgentWeb:Token` 或 `--host-token`），浏览器登录令牌则在登录成功后签发、随活动自动续期。宿主令牌进程退出即失效；浏览器 Cookie 在自身到期前（签名密钥落盘复用）仍有效，短链重启即失效。宿主启动成功后把实际地址与宿主令牌写入 `~/.luban-agent/webhost.json`，正常退出时删除；客户端读到后先请求 `/system/health`，通则接管已有实例、不重复拉起。拉起后的宿主常驻，客户端退出不结束它，用 `LubanAgentWebHost --stop` 停止；同一端口只能有一个实例，第二个进程会因端口占用直接退出。
- **入口地址与令牌**：终端会打印入口短链（`/e/<短码>`），浏览器打开后宿主把短码换回 `/?t=<登录令牌>`，再换发 HttpOnly Cookie 并 302 回干净地址；页面有请求时由前端心跳续期（唤醒时立即补一次），登录过期或超出空闲窗口后到点需重新登录，也可用 `LubanAgentWebHost --token` 重新取入口。短码只存在于宿主进程内、不落盘也不进日志，与本次登录令牌同时到期（入口按保持登录签发，即 `SessionMaxHours` 窗口），最多同时保留 128 条。完整用法与风险边界见下文「[WebHost 访问令牌与安全](#-webhost-访问令牌与安全)」。
- **断连不等于取消**：一轮对话挂在宿主进程内的轮次中心上，SSE 连接断开只移除订阅者，轮次继续跑完；浏览器重开同一会话时先 `POST /agent/active` 探活，有活跃轮次则 `POST /agent/attach` 续流（先补 `run.snapshot`，再转实时帧），无活跃轮次回 `204` 并由客户端拉历史。`attach` 可选带 `runId`（与当前轮次不符时按无活跃处理回 `204`）与 `fromSeq`（已收到的最大帧序号，缺省则下发快照）。主动停止仍走 `POST /agent/cancel`；删除进行中的会话、删除含进行中会话的工作区会被 `409` 拒绝，清空消息会先取消并等轮次收尾。
- **数据库由 WebHost 独占**：会话数据是用户级目录下的 `luban-ai-agent.db`（`~/.luban-agent/luban-ai-agent.db`；`appsettings.json` 里的相对连接串会被改写到该目录）。客户端不再打开数据库，工作目录只影响相对路径类的输入。升级前留在宿主程序目录的 `ai_sessions.db` / `luban-ai-agent.db` 会在宿主首次启动时自动移入该目录（客户端输出目录里的旧库不会被读取，需要自己搬到宿主程序目录或该用户目录），已有同名库时以现有库为准。
- **编排进度在宿主侧**：worktree 启动对账在 WebHost 内按用户工作区完成；子代理编排进度经 `orchestration.progress` 帧下发，客户端还原后投递到本地进度出口，界面订阅方式与本地运行一致。
- **知识库后台任务降级为同步**：索引/重建/ingest 的 `Start*` 入口依赖宿主侧进度事件，客户端没有该通道，因此远程模式下一律回落到同步路径（`--wait` 语义），调用期间界面遮罩需自行展示。
- **插件目录**：桌面外壳输出目录下的 `plugins/` 经 `--plugins-dir` 交给 WebHost 扫描；网页「插件」页安装的插件落在独立根（`LubanAgentWeb:WebPluginsDir` / `--web-plugins-dir`，缺省 `~/.luban-agent/webhost/plugins`，状态文件 `plugin-states.json`）。两个根都会被扫描，但管理页只列出并操作 Web 根下的插件，桌面端的安装与启用状态不受影响。
- **长连接的超时口径**：SSE 动作不参与 SAEA 的动作超时（`ActionTimeout` 未启用），回合再长也不会被 `408` 截断。`LubanAgentWeb:TimeoutSeconds`（默认 86400，即 24 小时）决定 SAEA 的 socket 同步等待与会话空闲回收上限；SSE 在写出响应头前已用 `SetNoTimeout` 摘出会话空闲回收。客户端侧连续 45 秒收不到任何数据（含 15 秒一次的心跳）即按断线处理，自动探活并 `attach` 续流；页面从后台切回前台或网络恢复时也会主动重连，并按已收到的最大帧序号（SSE 帧自带 `id:`）增量续传，不重放已渲染内容。服务端每 30 分钟主动收口一次单条 SSE 连接（用于回收对端已消失却无法判死的半开连接，取值刻意远小于 `TimeoutSeconds`），客户端同样按断线续接。
- **工具确认**：确认等待上限取 `LuBanAgent:Confirmation:TimeoutSeconds`（默认 60），超时按拒绝处理；编排子代理发起时确认框在工具名下方显示「来源：编排节点 …」，主代理发起时不显示。
- **交互提问**：模型调用 `AskUserQuestion` 时推 `tool.question` 帧（`questionId` / `questions` / `timeoutSeconds` / `origin?`），客户端用 `POST /agent/answer` 逐题回答案（按问题正文匹配）或带 `cancelled:true` 取消；提问与工具确认共用同一个串行门，同一会话同一时刻只有一个交互在途。等待上限取 `LuBanAgent:Interaction:TimeoutSeconds`（WebHost 配 300；未配置时回退 `LuBanAgent:Confirmation:TimeoutSeconds`），超时按「用户取消」收尾（返回 `cancelled:true`，不计拒绝、不失败节点）。远程回合中提问未被答完就刷新页面时，`run.snapshot` 会带回进行中的提问，浏览器据此恢复提问弹窗；提问工具收尾（已作答/已取消）后快照不再带回旧提问。

### 🌐 浏览器端（`LubanAgentWebHost/wwwroot`）

WebHost 同时托管一套网页界面（SolidJS + TypeScript + Vite），源码在 `LubanAgentWebHost/web/`，构建产物提交在 `LubanAgentWebHost/wwwroot/`，由 csproj 随 `dotnet build` 拷到输出目录的 `wwwroot`。

```bash
cd LubanAgentWebHost/web
npm install
npm run build          # 产物落 LubanAgentWebHost/wwwroot
```

- **`dotnet build` 不依赖 Node**：产物随代码提交；只有改了 `LubanAgentWebHost/web/` 下的源码才需要重新构建。
- **换产物必须重启进程**：`IsStaticsCached=True` 会把静态文件内容在首次请求后常驻内存，磁盘上的同名文件不会热更新。
- **路由用 hash**：`#/`（会话列表）、`#/s/<sessionId>`（对话）、`#/settings/<tab>`（设置）、`#/wiki`（知识库）、`#/plugins`（插件管理）、`#/plugin/<pluginId>/<entryId>`（插件自带页面）。SAEA 没有 SPA 回退，所以不能用 history 路由。
- **运行期配置**：进程启动时生成 `wwwroot/runtime-config.js`，只写入用户与端口；两类令牌都不落这个文件（浏览器侧只经地址栏换成 HttpOnly Cookie，宿主令牌只在发现文件里）。该文件不提交（见 `.gitignore`）。
- **开发模式**：先启动 WebHost（`--port` 指定端口），把**宿主令牌**填进 `VITE_HOST_TOKEN` —— 取 `~/.luban-agent/webhost.json` 的 `token`，或启动时用 `--host-token` 指定（浏览器入口里的 `?t=` 是登录令牌，只能换 Cookie，不能当 Bearer 用；终端打印的入口本身只带短码，短码在宿主内换成这条带 `t=` 的地址）；再在 `LubanAgentWebHost/web/` 执行 `npm run dev`；`VITE_HOST_PORT` 指定上游端口（默认 18080，与宿主默认端口一致），`VITE_HOST_PROTOCOL` 指定上游协议（默认 `https`，与宿主默认一致；宿主用 `--http` 起时设为 `http`；https 上游由代理接受自签证书），`server.proxy` 把 `/agent`、`/session`、`/workspace`、`/system`、`/attachment`、`/provider`、`/skill`、`/rule`、`/mcp`、`/model`、`/llmwiki`、`/log`、`/plugin`、`/plugin-web` 转发过去并补上 `Authorization`，静态资源仍由 Vite 提供。
- **顶栏与 SSE 全局**：会话状态常驻前端会话池，顶栏标签与路由解耦——切到首页或设置时回合继续跑，标签上以活动点提示；只有关闭标签、删除会话，或会话池超过 8 个实例按最久未用淘汰时才销毁实例并中止在途流，仍有流式回合或待交互的实例不会被淘汰。
- **设置是浮层**：`#/settings/<tab>` 覆盖在当前视图之上，× / Esc / 点遮罩关闭即回到打开前的页面；没有独立的设置整页，也没有「返回应用」。
- **范围**：网页版覆盖全局顶栏（首页 / 搜索 / 会话标签 / 新建会话 / 用户菜单 / 语言 / 主题）、首页两栏（左栏项目搜索、拖拽排序、展开与新建/重命名/删除项目，右栏项目头与会话列表、新建/重命名/删除会话）、对话（附件与截图标注、草稿优化、`@` 技能候选、斜杠命令、发送队列、停止本轮与停止单个工具、长耗时工具与子代理面板、工具确认、逐题提问、上下文压缩分隔条、token 用量、加载更早）、项目管理器（文件树与全工作区搜索、代码编辑器 / 会话待办 / 工作区 Git 管理）、知识库页（三栏：项目树/知识库菜单/详情；建库、分组、发布公共、授权、索引、重建、Lint、检索，底部「对话」直接进入该库的会话；公共库他人只读）、插件管理浮层（安装 / 升级 / 启停 / 卸载 Web 插件，只作用于 Web 插件根）与插件自带页面（同源 iframe，启用且有页面时出现在左侧栏底部）、内置管理员的日志管理页（文件清单与统计、分段阅读、下载、清理归档）、设置浮层十四个页签（按「全局 / 我的」分组，可搜索，其中用户、邀请码与工作区根目录仅管理员可见）；附件单轮最多 5 个，文本类单文件上限 10MB，图片单文件上限 20MB 且像素数不超过 5000 万（超过 2000px 或 5MB 的图片先在浏览器端缩放重编码，压缩后再上传）。连接器、`@` 文件路径上下文与 Shell 命令入口不在网页版范围内。

#### 界面语言（14 种）

词表的唯一真源在后端 `LubanAgentWebHost/I18n/locales/{locale}.json`（随程序发布到输出目录，**不放 `wwwroot`**，否则会被 Vite 的 `emptyOutDir` 清掉）。前端不再打包任何语言文件：启动时按需下载当前语言、`en` 与默认语言三份字典，之后 `t()` 同步读内存。

- **两条接口**：`GET /i18n/locales` 下发语言清单（代码 / 自称 / 图案）与词表版本，`GET /i18n/locale?lang=xx` 下发单语词表；两条都免登录只读（登录页在拿令牌前就要显示文案），带 `ETag` 与 `max-age=3600`。
- **缓存**：`localStorage['luban.i18n.<版本>.<语言>']`，版本取全部词表文件的 SHA-256 前 12 位，改一条文案即整体失效；旧版本键在启动时清理。界面语言本身存 `luban.web.locale`（首屏防闪），账号字段 `ai_user.Language` 负责跨设备。
- **语言解析**：后端按 `X-Luban-Locale` 头（前端 `authHeaders()` 唯一注入点，覆盖 JSON 与 SSE）→ `Accept-Language` → `zh-CN` 取语言，**不每请求查库**；回退链两侧一致：当前语言 → `en` → `zh-CN` → 键名。
- **后端提示也随语言**：`FailJson` 的文案统一由服务端渲染，源码继续写中文（gettext 风格源文，由词表反查成键，545 处调用点几乎不用改）；`AuthException` 带 `Args` 模板、SSE 在流开始时取定语言、权限模式显示名与斜杠命令目录随语言下发。
- **语言清单只有一处**：`LubanAgentCore/Protocol/SupportedLanguages.cs`，词表文件名、接口响应、`runtime-config.js`、前端菜单、账号白名单全部从它派生；加语言 = 改它 + 放一份 JSON。
- **已知边界**：框架 `AgentApiError.FriendlyMessage` 与 `ContextGuardAgentHost` 的提示在包内，只有错误分类可映射，正文保持中文；CLI/终端输出按约定保持中文；日志、系统提示词、插件自带页面不参与界面语言。
- **维护**：改文案直接改 JSON；新增后端提示先在 `I18n/tools/err-messages.mjs` 登记，再跑 `apply-err-messages.mjs`（`--check` 会拦住未登记的中文提示）；改完必须重跑 `gen-keys.mjs` 并 `npx tsc --noEmit`。规范与分批记录见 [`docs/多语言后端化/`](docs/多语言后端化/README.md)。

---

## 🔐 WebHost 访问令牌与安全

宿主把监听套接字绑在 `0.0.0.0`（SAEA.MVC 未暴露绑定地址参数），同网段任何设备只要拿到地址就能连上；而这条通道背后是能读写工作区、执行命令的 Agent。所以全站默认拒绝，只认两类凭据：浏览器用的**登录令牌**（登录后签发的 HS256 JWT，落在 HttpOnly Cookie）与客户端用的**宿主令牌**（进程内固定，只走 `Authorization: Bearer`）。

### 两类凭据

| 凭据 | 谁用 | 出厂行为 |
|------|------|----------|
| 登录令牌（`luban_auth` Cookie，入口地址里的 `?t=`） | 浏览器 | 登录或注册成功后签发；未勾选「保持登录」时 15 分钟有效（`SessionTokenMinutes`），页面活动时剩余不足一半自动续期，关闭页面后约 15 分钟需要重新登录；勾选「保持登录」（登录页默认勾选）则发长期令牌与持久 Cookie，页面有请求时持续续期，关闭页面/浏览器后 24 小时内（`SessionMaxHours`，每次活动顺延）再打开仍免登录；终端入口、`--token` 与二维码默认按「保持登录」签发。续期只在有请求时发生：系统睡眠或标签休眠期间没有请求，超过窗口仍需重新登录；改密、被管理员重置或账号被禁用后立即失效 |
| 宿主令牌（`Authorization: Bearer`） | CLI / 插件 / 自研客户端 | 启动随机生成（可用 `LubanAgentWeb:Token` 固定），进程内不变 |

### 账号与登录

- **内置管理员**：用户标识固定为 `yswenli`，不可改名、不可删除，也不允许被其他管理员（或本人）在网页上重置密码；密码只能由本人在「设置 → 账号」修改。
- **角色分配**：只有内置管理员能在「设置 → 用户」把其他账号设为管理员或普通用户，下拉选中即保存；不能修改自己的角色，内置管理员自身角色固定。角色按数据库实时鉴权，改动立即生效，但不强制对方重新登录——其已打开的页面刷新后才会更新菜单。
- **初始密码**：首次启动时若用户表里还没有内置管理员，宿主会生成随机密码并在终端打印一次（「内置管理员 yswenli 初始密码：…」），之后不再显示；想自己指定就配 `LubanAgentWeb:AdminPassword`（至少 8 位）。
- **登录模式**：登录页与注册页共用一个「保持登录」复选框，默认勾选——勾选后服务端签发长期令牌并写持久 Cookie，页面有请求时每次顺延有效期，关闭页面或浏览器后 24 小时内（`SessionMaxHours`）再打开仍免登录；取消勾选则只发短令牌与会话 Cookie，页面有请求时一直续期，关闭全部页面后约 15 分钟（`SessionTokenMinutes`）再打开需要重新登录。终端入口、`--token` 与二维码默认按「保持登录」签发。系统睡眠或标签休眠期间没有请求，超过对应窗口仍需重新登录。改密、被管理员重置或账号被禁用不论是否勾选都立即失效。
- **注册只走邀请码**：不开放公开注册。管理员在「设置 → 邀请码」生成一次性邀请码（1–30 天，默认 7 天），注册时填写；邀请码用后即失效，未使用的可随时作废。任何已登录用户也可以通过用户菜单「复制邀请链接」获取自己的邀请链接：固定 7 天有效，每人同时只保留一条未使用码，被用掉后下次点击自动换新，链接里的邀请码同样是一次性的。用户名需字母开头、3–32 位，只含字母、数字、点、下划线与连字符；密码至少 8 位。注册时可填可选的桌宠名称（2–10 个字符、全局唯一，填了即创建桌宠档案）；通过邀请链接进入时邀请码只读。
- **改密与重置**：本人在「设置 → 账号」改密成功后，服务端递增令牌版本，其他设备上的旧登录立即失效，当前浏览器换发新 Cookie；管理员在「设置 → 用户」重置成员密码会生成一次性新密码（只显示这一次），同样让该用户所有旧登录失效。**不能重置自己的密码**（新密码只回一次，响应丢失就等于锁死自己），本人改密走「修改密码」。<br>内置管理员忘记密码时没有网页入口，只能在本机离线恢复：先 `--stop` 停止宿主，再执行 `LubanAgentWebHost --reset-password yswenli`（需能读写 `~/.luban-agent`），终端打印的随机密码即新密码，只显示这一次；执行后该账号所有旧登录失效。
- **登录失败锁定**：同一账号连续 5 次密码错误后锁定 30 分钟，锁定期内一律拒绝登录并提示剩余时间；锁定到期后从零重新计数，登录成功也会清零。管理员可在「设置 → 用户」查看锁定状态并手动解锁，重置密码同样会清零。未知用户名不计数、提示与密码错误一致，避免把锁定状态变成账号探测通道。
- **登出**：清除 `luban_auth` Cookie；令牌本身没有服务端会话表，清掉后当前浏览器即退出。
- **首次登录没有默认项目**：宿主不会自动建工作区，左侧显示「还没有项目，点右上角新建」；新建的项目目录只能落在管理员配置的「工作区根目录」白名单内。

### 令牌怎么用

| 场景 | 做法 |
|------|------|
| 首次进入（浏览器） | 打开终端打印的 `https://<局域网 IP>:<端口>/e/<短码>`（宿主以 `--http` 启动时为 `http://`）：宿主先把短码换成 `/?t=<登录令牌>`，再换发 Cookie 并 302 到去掉 `t` 的干净地址，随后落在登录页 |
| 页面一直开着 | 前端每 60 秒请求一次 `/system/session`，切回前台、恢复焦点或从往返缓存恢复时再立刻补一次；令牌剩余不足一半（勾选保持登录时每次请求）由门禁换新并回写 Cookie，不必手动刷新。续期只由请求驱动：系统睡眠、标签休眠/冻结期间定时器停摆，超过令牌窗口仍需重新登录 |
| 终端翻不到了 | 在宿主机执行 `LubanAgentWebHost --token`，凭宿主令牌向运行实例取当前入口地址与二维码重新打印 |
| 多台设备 | 每台设备各自登录（同一账号可以多处同时登录）；入口短码解析一次即失效，各设备用自己的登录 Cookie，改密或重置会让所有设备一起失效 |
| 超过保持登录窗口后 | 勾选「保持登录」（含终端/二维码入口）时从最后一次活动起算 24 小时（`LubanAgentWeb:SessionMaxHours` 默认 24）；页面有请求期间持续顺延，系统睡眠或标签休眠超过窗口同样会到点。到点后需要重新登录，也可用 `LubanAgentWebHost --token` 取新入口。未勾选时关闭全部页面约 15 分钟后即需重新登录 |
| 宿主重启后 | 短链与宿主令牌都是进程内的，重启即失效，需用新打印的地址进入；浏览器 Cookie 只要还没到期就继续有效（JWT 签名密钥落盘复用），到期后重新登录 |
| CLI / 插件 / 自研客户端 | 自动带 `Authorization: Bearer <宿主令牌>`，令牌从发现文件读取，无需手工填写 |

- **令牌形态**：登录令牌是 HS256 签名的 JWT，只承载用户标识、显示名、是否管理员、令牌版本与有效期；宿主令牌是 32 字节密码学随机数（`RandomNumberGenerator`）的 Base64Url 文本，43 个字符。两者不是同一种东西，不能混用。
- **JWT 签名密钥**：默认落在 `~/.luban-agent/webhost/jwt.key`（可用 `LubanAgentWeb:JwtKeyPath` 换位置），文件权限只靠 ACL 保护。删掉它会让所有已登录浏览器立即失效，下一次启动重新生成。
- **入口短码**：终端入口与二维码只携带 `/e/<短码>`（7 字节随机数的 Base64Url，10 个字符），短码在宿主进程内映射到 `/?t=<登录令牌>`，不落盘、不进日志，解析一次即失效（避免带令牌的地址留在浏览器历史里反复打开），最多同时保留 128 条（超出先清过期、再淘汰最早到期的）；宿主重启或短码到期（与登录令牌同时）后打开即 410 提示页，重新执行 `LubanAgentWebHost --token` 取新地址。
- **会话时长可配**：`LubanAgentWeb:SessionTokenMinutes`（默认 15，必须大于 0）决定未勾选「保持登录」时的短令牌寿命与关闭页面后的失效窗口；`SessionMaxHours`（默认 24）决定勾选后（含终端/二维码入口）的空闲窗口——页面有请求时每次顺延，关闭页面/浏览器后从最后一次活动起算（0 时按 24 小时，负数导致启动失败）。
- **要固定宿主令牌**：用 `LubanAgentWeb:Token` 配置或 `--host-token`。值**只允许字母、数字、`-`、`_`**；含空格、分号或换行会截断 Cookie、污染响应头，宿主直接拒绝启动而不是降级放行。固定的是给客户端用的那个，浏览器侧的登录与续期不受影响。
- **浏览器侧不落令牌**：登录令牌只存在于 `luban_auth` Cookie（`Path=/; HttpOnly; SameSite=Lax`；未勾选「保持登录」时是会话 Cookie，勾选后带 `Max-Age` 成为持久 Cookie），URL 里的 `t` 被 302 抹掉、不留在历史记录；页面脚本也读不到——`runtime-config.js` 只写 `userId`/`port`。续期后的新令牌同样由门禁以 `Set-Cookie` 回写，前端不参与。
- **401 长什么样**：浏览器直接访问受保护接口会看到中文提示页（含「请先登录」、忘记密码与 `LubanAgentWebHost --token` 两条自助指引）；配置了会话上限且已超时的，提示页换成「会话已过期」。网页里登录状态失效时会整页换成登录页，不再渲染一个点不动的界面。API 客户端收到 HTTP 401 与统一响应壳（`success: false`、`code: 401`、`message` 说明原因）；账号处于锁定期时登录接口返回 HTTP 429 与剩余分钟数。

### 门禁覆盖范围与实现要点

- **单点拦截，覆盖全部入口**：判定挂在 `SAEA.MVC.HttpContext.GetActionResult()`，命中路由的接口、SSE 流、附件上传与静态资源走同一道闸；控制器动作内还有 `WebApi.GuardAsync` 第二道复核。
- **放行清单**：`/system/health` 免凭据供启动器探活，只回 `status`/`version`/`serverTime`，不含用户身份；`/e/{code}` 是入口短链，短码本身即凭据，命中后 302 回 `/?t=`；`/auth/status`、`/auth/login`、`/auth/register`、`/auth/logout` 与 `/`、`/index.html`、`/runtime-config.js`、`/favicon.ico`、`/assets/` 免登录，否则登录页与静态资源都加载不出来。
- **浏览器凭据优先判会话**：地址栏带 `?t=` 时只认它——带错令牌时即使手里握有有效 Cookie 也按未登录处理，避免错误入口被旧凭据掩盖；`Bearer` 是另一类凭据，先判且不受浏览器登录的续期与上限影响。
- **续期在门禁内完成**：Cookie 令牌剩余不足一半时换新并 `Set-Cookie`，旧令牌在自身到期前仍然有效（等价于旧实现的宽限期）；绝对上限从会话起始时刻算起，到点后连续期令牌一起拒绝。
- **版本号即时失效**：JWT 里带令牌版本，每次动作复核用户未删除、未禁用且版本一致；改密或管理员重置递增版本，旧登录不用等过期就失效。
- **二维码与当前地址同源**：`/system/entryQr` 的基地址取自请求头（`Host` / `X-Forwarded-Host` + `X-Forwarded-Proto`），域名访问时二维码即该域名；请求来源是环回地址时回落到局域网地址，手机才打得开。每次请求现登记一条短码（与登录令牌同时到期）并带 `Cache-Control: no-cache`，不会留着一张早已过期的旧码。
- **常数时间比对**：JWT 签名与密码摘要都用 `CryptographicOperations.FixedTimeEquals` 比较，不按字符逐位短路。
- **密码只存摘要**：口令用 PBKDF2-SHA256（210,000 次迭代、16 字节盐）存储，不保存明文，也不写日志。
- **失败即关门**：门禁靠反射替换 SAEA 内部请求上下文类型，替换失败会抛异常终止启动，不会静默退化成不鉴权。
- **非读请求不 302**：只有 GET/HEAD 会被重定向改写；带 `?t=` 的 POST 等请求校验通过后原样执行，避免丢请求体。

### 风险边界（务必了解）

- **传输加密是自签 TLS，不等于可信身份**：默认已开 HTTPS，用的是本机自签证书（`CN=LuBanAgent Local`，启动时装进当前用户受信任根），能挡住局域网被动嗅探；但私钥就落在 `~/.luban-agent/` 下、只靠文件 ACL 保护，同一用户的进程可直接读取解密，证书本身也不证明对端身份。需要更强边界时仍应前置反向代理。`--http` 可显式关掉 TLS（此时令牌、密码与对话内容以明文传输，且宿主仍监听 `0.0.0.0` 的全部网卡，同网段可直接访问；只建议在可信网络内做本机调试）。
- **JWT 密钥泄漏等于管理员失守**：`~/.luban-agent/webhost/jwt.key` 是明文密钥，能读该文件的进程可以为任意用户（含管理员）伪造登录令牌；它和数据库、证书一样属于本机敏感文件。
- **续期不等于收回权限**：未勾选「保持登录」时，页面活动会一路续期，不设绝对上限；勾选后（含终端/二维码入口）为空闲窗口（默认 24 小时，`SessionMaxHours` 可调）——页面有请求时每次顺延，关闭后从最后一次活动起算，超过窗口需重新登录；系统睡眠或标签休眠期间没有请求，同样从最后一次活动起算。改密、重置或禁用会让令牌版本变化并立即失效；要强制下线就改密/重置，或把 `LubanAgentWeb:SessionMaxHours` 调小。
- **发现文件是明文**：`~/.luban-agent/webhost.json` 记录端口与宿主令牌，未额外收紧 ACL，同机上能读该用户目录的进程/用户都能拿到。它只适用于本机单用户环境。
- **锁定可被用于拒绝服务**：能打开登录页的人只要对已知账号连续输错 5 次，就能把它锁定 30 分钟；管理员可在「设置 → 用户」解锁，宿主本身不做按来源 IP 的限流。
- **拿到地址与账号即有完整权限**：登录有效期内，持有账号者可读写工作区、执行命令。不要把入口地址与账号密码发到群聊、工单或截图中。
- **对公网暴露需自行加固**：前置反向代理加 TLS 与额外鉴权，并限制来源网段；反代需转达 `X-Forwarded-Proto` 与 `X-Forwarded-Host`，否则页面里的文件链接与 Cookie 的 `Secure` 会按宿主自身的协议判定。本项目不提供公网部署方案。

---

## ⚙️ 配置说明

### 应用配置 (appsettings.json)

> 下面是结构示例，数值不是仓库默认值；实际取值以 `LubanAgentWebHost/appsettings.json` 为准（例如 `MaxToolLoopIterations` 为 500，`Orchestration.MaxParallelism` 未显式配置时取框架默认 5，`Tools` 另含 `Git`、`Log` 等组）。

```json
{
  "LuBanAgent": {
    "DefaultModel": "openai:gpt-4o",
    "SystemPrompt": "你是一个智能助手。",
    "MaxToolLoopIterations": 10,
    "Tools": {
      "Browser":    { "Enabled": true, "Headless": false },
      "FileSystem": { "Enabled": true, "AllowedRoots": ["C:\\Work"] },
      "Script":     { "Enabled": true, "Shell": "cmd" },
      "Web":        { "Enabled": true },
      "Retrieval":  { "Enabled": true, "ModelId": "bge-small-zh-v1.5", "AutoDownload": true, "DownloadUrl": "https://tejingcai.oss-cn-shanghai.aliyuncs.com/onnx/bge-small-zh-v1.5.zip" }
    },
    "Orchestration": {
      "Enabled": true,
      "MaxParallelism": 3,
      "MaxNodes": 20
    }
  }
}
```

> 检索默认使用随发布产物提供的 `EmbeddingModels/bge-small-zh-v1.5.zip`；该包缺失时（如容器镜像）按 `DownloadUrl` 下载到数据根的 `models/` 下，`AutoDownload=false` 或地址留空则跳过。下载失败只关闭检索（LLM Wiki 问答不可用），不影响启动。

> 上下文与 token 预算集中在 `LuBanAgent:Compaction` 与 `LuBanAgent:TokenBudget`：前者按模型窗口留白计算压缩触发线并保留最近原文；后者控制审计（只记 token / 字符数 / 哈希，不记正文）、工具结果裁剪、召回位置、默认上下文档位与思考强度，以及工具组预设 `full` / `balanced` / `coding` / `office` / `minimal`。默认值与可用项以 `LubanAgentWebHost/appsettings.json` 为准。

### 用户配置 (~/.luban-agent/users/<userId>/config.json)

用户配置（Provider、自定义 Skill、规则、连接器声明等）自动保存在本地，两个客户端共享，重启后自动加载。`userId` 取环境变量 `LUBAN_USER_ID`，缺省 `yswenli`；根目录下的旧版单用户配置 `~/.luban-agent/config.json` 会在首次访问时复制为初始用户配置。更早版本写在 `%LOCALAPPDATA%\LuBan\AIAgent` 与 `%LOCALAPPDATA%\luban-agent` 下的配置、模型与插件状态不会被自动搬运，升级时需手工并入 `~/.luban-agent`。

> Web 宿主下，供应商/模型、通知/桌宠/数据清理等偏好会写入 SQLite 设置表并以库为准；`users/<userId>/config.json` 继续作为文件投影保留，供 CLI/Codex（纯文件模式）读取。手工改这个文件时，库内已有对应键会被库值覆盖，请在设置页修改。

> 连接器（如云效 `yunxiao`）在 `config.json` 的 `connectors` 节声明**可用性**（未声明者视为未安装）；是否在某工作区启用由 `.luban-agent/connectors/<name>.json` 决定。旧安装无 `connectors` 节时首次加载自动补种默认声明。

> 工作区根目录白名单是**机器级**配置，以 SQLite 全局设置键 `workspace.roots` 为准，`~/.luban-agent/workspace-roots.json` 为文件投影（Web 宿主的所有用户共用，默认只有 `~/.luban-agent` 一项），由管理员在「设置 → 工作区根目录」维护。库内已有值时手工改文件会被库值覆盖；每次新建项目时读取，改完不必重启宿主。它只限制新建位置，不影响已登记工作区的使用。

> 📖 完整配置项说明请查看各子项目的 README。

---

## 🔧 技术栈

| 组件 | 说明 |
|------|------|
| **.NET 10.0** | 目标框架 |
| **LuBan.AIAgent** | Agent 运行时框架（多模型路由 / MCP / 编排） |
| **Microsoft.Extensions.AI** | 统一聊天客户端抽象 |
| **Terminal.Gui 2.6.0** | CLI 全屏 TUI 框架（24-bit TrueColor，alt-screen） |
| **Avalonia 12.2.1** | 桌面外壳 UI 框架（内嵌 `Avalonia.Controls.WebView`） |
| **SAEA.MVC** | WebHost 的 HTTP/SSE 宿主（IOCP、自宿主，不依赖 ASP.NET Core） |
| **SolidJS + TypeScript + Vite** | 网页工作台前端 |
| **CommunityToolkit.Mvvm** | MVVM 框架 |
| **Microsoft.Playwright** | 浏览器自动化引擎 |
| **Microsoft.ML.OnnxRuntime** | ONNX 模型推理（语义检索） |
| **SqlSugar / SQLite** | 会话与向量数据存储 |

---

## 💡 小贴士

- 🖥️ **多种客户端，一套核心**：CLI 适合终端党与服务器环境；桌面外壳把同一套网页工作台装进原生窗口，适合习惯点界面的用户；也可直接用浏览器访问 WebHost；配置与会话完全共享
- ⌨️ **CLI 快捷键**：`Esc` 取消任务、`Shift+Tab` 切换权限模式、`Tab` 切换任务视图、`Ctrl+Q` 退出、`Ctrl+O` 添加附件
- ⌨️ **网页版快捷键**：`Ctrl+Shift+C` 截图标注、`Ctrl+Shift+F` 选择图片与文件、`Ctrl+Shift+/` 命令面板；输入框内 `↑`/`↓` 召回发送历史、`Esc` 退出历史浏览
- 🔎 **会话搜索**：顶栏放大镜回到首页并把光标落进左栏搜索框，按项目名或会话标题一起过滤；打开的会话以标签常驻顶栏，进行中与等待确认各有提示点
- 🧠 **`@` 技能候选**：CLI / 网页版（含桌面外壳）均在输入框键入 `@`（或 `@内容`）时列出当前可用技能——只含已启用项，含内置、自定义与工作区技能；候选按输入内容过滤（id / 名称 / 描述 / 分类任一包含即命中，id 或名称前缀命中的排前面）；`↑`/`↓` 选择、`Tab`/`Enter` 插入 `@技能名`，`Esc` 关闭。插入的只是文本，由模型依据系统提示里的技能目录决定是否调用 `Skill`
- 🛡️ **四模式权限**：Default / Plan / AcceptEdits / BypassPermissions，工作区内免确认、工作区外与敏感操作经用户确认（本次/本轮/本会话三档授权）
- 💬 模型路由使用 `provider:model` 格式，支持 20+ 种 AI Provider
- 🧩 **多 Agent 编排**：AI 自动识别复合任务，拆解为 DAG 并由 SubAgent 串行/并行混合执行，子代理同时继承工作区长期记忆
- 📂 **工作区隔离**：每个工作区有独立的会话历史与配置目录（`.luban-agent/`），且工作区 ID 跨宿主稳定、长期记忆可共享
- 🔍 **LLM Wiki 知识库**：索引本地文档后，对话时自动检索增强问答

---

## 🤝 相关项目

- **[LuBan.Framework](https://github.com/yswenli/luban-framework)** - LuBan 框架核心
- **[LuBan.AIAgent](https://www.nuget.org/packages/LuBan.AIAgent/)** - AI Agent 运行时
- **[LuBan.DI](https://www.nuget.org/packages/LuBan.DI/)** - 依赖注入容器
- **[LuBan.AIFlow](https://www.nuget.org/packages/LuBan.AIFlow/)** - AI 工作流引擎
- **[LuBan.Web.Core](https://www.nuget.org/packages/LuBan.Web.Core/)** - Web 核心组件

---

## 📄 许可证

MIT License

---

## 👤 作者

**yswenli**
- 📧 Email: yswenli@outlook.com
- 🐙 GitHub: [@yswenli](https://github.com/yswenli)

---

**⭐ 如果这个项目对你有帮助，请给它一个 Star！⭐**

Made with ❤️ by yswenli

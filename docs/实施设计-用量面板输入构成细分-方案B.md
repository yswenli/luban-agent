# 实施设计 · 用量面板输入构成细分（方案 B · P0 已落码）

> 状态：**P0 已落码并通过构建/测试（2026-12-18）**；评审决策见 §12，实现记录见 §13。P1（逐轮落库、all scope 下钻、技能拆分）待排期。
> 依据：`docs/用量面板-输入构成细分-方案对比.html`（2026-12-18，用户选定「方案 B：堆叠柱 + 点击下钻明细」）
> 关联文档：`docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md`（账单观测与审计字段）、`docs/实施设计-Token用量统计界面.html`（面板初版）
> 范围：右侧栏 `UsagePanel` 柱阵视觉改造（合计实心主题绿、全柱绿色系、输入累计/输入缓存堆叠分段）+ 点击下钻「输入构成」明细卡；P0 审计字符聚合接口、P1 逐轮落库与逐轮下钻
> 不在范围：方案 C 的独立双口径大卡片/详情 Modal（留 P2）、本地 tokenizer 精确计量、缓存前缀模型的高精度实现、框架 `LuBan.AIAgent` 公共接口改动

---

## 1. 背景与目标

### 1.1 需求（来自截图与用户指令）

1. **合计用量柱不要虚线**：现状合计柱为虚线描边、无填充（`UsagePanel.tsx` 的 `base` 柱 + `styles.css:8792-8795`），改为实心柱。
2. **柱子颜色用主题绿色**：现状蓝/绿/紫/黄/橙五色并存（`styles.css:8706-8711` 的 `--c-*` 变量），统一到主题绿体系。
3. **输入累计、输入缓存两根柱做词元构成细分**：例如输入消息占多少、技能占用多少、工具占用多少等。

### 1.2 设计目标

- **视觉**：合计柱实心主题绿（深色 `#2f6b3c`/浅色 `#22512a`）、输入累计/缓存柱绿色阶梯堆叠，思考/输出/成本保留语义色；柱阵在 360px 侧栏内不溢出；分段在有数据时可见，无数据时回退单色柱，不画假分段。
- **交互（方案 B）**：session scope 有数据时明细卡**默认展开「输入累计」Tab**；点击「输入累计 / 输入缓存」柱切换 Tab/收起；累计/缓存双 Tab 联动，含横向 100% 堆叠条、分项表（token、占比、缓存估算、来源）与估算声明；再次点击或关闭收起。
- **数据可信**：供应商只返回 input/cached/output/reasoning 总量，**分项无供应商精确值**。P0 用审计请求体字符画像做份额估算并锚定权威总量；P1 落库逐轮记账；所有估算在界面显式标注。
- **不改变现有用量口径**：柱顶总量、柱下占比、折算成本、逐轮列表与 `/session/usage`、`/session/usageOverview` 现有字段语义保持不变，本次只新增构成维度与视觉。

### 1.3 关键取舍

| 决策点 | 结论 | 理由 |
|---|---|---|
| 柱内堆叠 vs 独立卡片 | 柱内堆叠（方案 A 视觉）+ 点击下钻明细卡（方案 B 交互） | 侧栏窄，常驻 6 段标签放不下；堆叠给一眼构成，明细卡给精确数字与来源 |
| 柱色范围（已确认） | **仅合计、输入累计、输入缓存三柱用主题绿系**；思考/输出/折算成本保留现有语义色（紫/蓝/橙） | 用户决策 2026-12-18；输入两柱同属 input 维度，绿色表达「输入侧」，其余柱保留语义区分 |
| 缓存柱是否与输入柱同构堆叠 | 同构堆叠 + 斜纹 + 「估」标记；**P0 即展示同比例估算**（已确认） | cached 是 input 的子集，二者是**缓存维度**与**内容构成维度**两个正交切面；缓存分项供应商不返回，只能估算，必须强标注 |
| 分项数据源（已确认） | **P0 审计 JSONL 字符估算先行上线**（懒加载）；P1 落库 `InputBreakdown` JSON 列 | 用户决策接受估算先行；P0 不改表、可立即验证 UX；P1 与逐轮口径对齐、支持逐轮下钻 |
| 是否改框架 | 不改 `LuBan.AIAgent` 公共接口、不发框架包 | 与 2026-12-14 账单设计一致；产品侧聚合落库 |
| 明细卡默认态（已确认） | **有数据时默认展开「输入累计」Tab**；点击同一柱收起、点击另一柱切 Tab | 用户决策默认展开；无数据/加载失败时不展开；切换会话后按新会话数据重新默认展开 |

---

## 2. 现状与事实依据（代码核实）

### 2.1 前端柱阵现状

- 组件：`LubanAgentWebHost/web/src/components/UsagePanel.tsx`
  - `SummaryBar` 接口（`:14-33`）：`key/label/text/base/height/empty/ratioText/badge/title`；`base=true` 表示合计基准柱。
  - `buildSummaryBars()`（`:39-81`）：合计柱固定 `height=100`、`base=true`；其余柱高 = `该项 ÷ 合计`，最小 3% 兜底（`MIN_BAR_PERCENT`）。
  - `summaryBars` memo（`:488-525`）：session 范围 6 列（合计/输入累计/输入缓存/思考/输出/折算成本），all 范围 5 列（无思考）。
  - `SummaryBars()` 渲染（`:528-561`）：`.ws-usage-bars > .axis > .col` + `.labels` 两行结构；柱体是单个 `<div class="bar" style="--h">`。
  - 两处挂载：all 分支 `:725`、session 分支 `:777`。
  - 切换会话/scope 时已有 effect 重置子代理弹窗（`:358-364`），明细卡状态可挂同一处。
- 样式：`LubanAgentWebHost/web/src/styles.css:8705-8837`
  - 柱色变量 `:8706-8711`：`--c-total: var(--text-dim)`、`--c-input: var(--ring-2)`、`--c-cached: var(--ok)`、`--c-reasoning: var(--hl-title)`、`--c-output: var(--ring-3)`、`--c-cost: var(--hl-builtin)`。
  - 合计虚线柱 `:8792-8795`：`.col.base .bar { background: transparent; border: 1px dashed var(--c-total); }`。
  - 柱体 `:8736-8744`：`max-width:36px`、`border-radius:3px 3px 0 0`、`height:calc(var(--h)*1%)`。
  - 窄屏容器查询 `@container (max-width:300px)`（`:8818-8837`）已存在，明细卡需同步适配。
- 主题色令牌（`styles.css`）：浅色 `--green-deep:#22512a`、`--green-fill:var(--green-deep)`、`--green-deep-rgb:34,81,42`（`:20-39`）；深色 `--green-deep:#7fbf8f`、`--green-fill:#2f6b3c`、`--green-deep-rgb:127,191,143`、`--green-soft:#1e3325`（`:114-121`）。
- 前端类型：`web/src/lib/types.ts:214-279`（`SessionTurnUsage` / `SessionUsage` / `WorkspaceAuxUsage` / `SessionUsageOverview`）。
- 前端 API：`web/src/lib/usage.ts`，`loadSessionUsage(sessionId)`（`:37-39`）、`loadUsageOverview(limit,owner,range)`（`:48-58`）；`get<T>` 封装在 `web/src/lib/api.ts`。
- 前端 i18n：词表真源在后端 `LubanAgentWebHost/I18n/locales/*.json`（14 个：az/en/es/id/it/ja/ko/pl/pt/ru/th/tr/zh-CN/zh-TW），前端 `web/src/i18n/index.ts` 启动拉取并缓存；`web/src/i18n/keys.generated.ts` 是 `MessageKey` 联合类型，由 `LubanAgentWebHost/I18n/tools/gen-keys.mjs` 生成；`npm run i18n:check` 校验（`web/package.json:13`）。`usage.*` 键在 `zh-CN.json:427-462` 一带。

### 2.2 后端数据链路现状

- 路由：`LubanAgentWebHost/Controllers/SessionController.cs`
  - `GET /session/usage?sessionId=`（`:175-176`）→ `WebSessionService.UsageAsync`
  - `GET /session/usageOverview?limit=&owner=&range=`（`:183-184`）→ `UsageOverviewAsync`
  - `GET /session/usageDaily`（`:191-192`）→ `UsageDailyAsync`
- 服务：`LubanAgentWebHost/Services/WebSessionService.cs`
  - `UsageAsync`（`:655-681`）：`CheckOwnerAsync` 鉴权 → `SessionRepository.GetBySessionIdAsync` → `SessionMessageRepository.GetSessionMessagesAsync` → `ToSessionUsage`。
  - `UsageOverviewAsync`（`:688-~770`）：管理员/owner 口径、range 过滤、逐会话 `ToSessionUsage`、汇总 input/cached/reasoning/output/total，再叠加 `AuxUsageRepository` 项目辅助调用。
  - `ToSessionUsage`（`:958-973`）：`DailyUsageAggregator.FilterTurns(BuildTurns(messages), since)` 后构造 `SessionUsageDto`；会话合计按轮次求和（不用 `DbSession.TotalTokens`）。
  - `BuildTurns`（`:984-1024`）：user/assistant 消息配对，assistant 消息承载本轮用量，映射为 `SessionTurnUsageDto`；`ParseSubAgents`（`:1033` 起）解析 `SubAgentUsage` JSON 列，是新增 JSON 列解析的现成范式。
- 契约：`LubanAgentWebHost/Models/SessionUsageContracts.cs`
  - `SessionTurnUsageDto`（`:50-61`）、`SessionUsageDto`（`:72-80`）、`SessionUsageOverviewDto`（`:110-120`）、`WorkspaceAuxUsageDto`（`:90-97`）。
- 落库实体：`LubanAgentCore/Entities/DbSession.cs`
  - `DbSessionMessage`（`:125-199`）：`InputTokens/CachedInputTokens/ReasoningTokens/OutputTokens/CachedOutputTokens/LastInputTokens/RequestCount`（`:163-189`），`SubAgentUsage` TEXT JSON 列（`:191-193`）。
  - 写入点：`LubanAgentCore/Services/SessionManager.cs` `SaveMessageAsync` 构造 `DbSessionMessage`（`:239-261`），其中 `SubAgentUsage = SerializeSubAgents(usage?.SubAgents)`（`:255`）；`usage` 来自框架 `LuBan.AIAgent` 的回合用量对象，**产品侧不能给它加字段**。
- 建表/补列：`LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
  - `EnsureSessionMessageColumns()`（`:190-219`）：大库跳过 CodeFirst 时显式幂等补列，SQLite `pragma_table_info` + `ResolveColumnNames`（下划线映射）+ `EnsureColumn(..., "TEXT NULL")`；`SubAgentUsage` 补列在 `:213`。**新增 `InputBreakdown` 列必须在此登记**。
- 审计：`LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs`
  - 每次 LLM 调用写一行 JSONL 到 `TokenBudget:AuditDirectory`（WebHost `appsettings.json:64` 配 `"logs"`，相对 `AppContext.BaseDirectory`，即 `<WebHost bin>/logs/llm-audit-yyyyMMdd.jsonl`）。
  - 已记录字段（`Write` 匿名对象 `:273-304`）：`ts/session/purpose/seq/model/stream/input/output/cached/reasoning/total/usageEstimated/tools/toolNames/toolsChars/instructionsChars/systemChars/historyChars/toolResultChars/spilled/spilledChars/prefix/toolsHash/ms/finish`。
  - 字符画像口径（`Snapshot` `:125-215`）：System 角色消息 → `systemChars`；Tool 角色 `FunctionResultContent` 展示文本 → `toolResultChars`；其余 user/assistant 文本 → `historyChars`；`ChatOptions.Instructions` → `instructionsChars`；工具名+描述+JSON Schema → `toolsChars`。
  - `purpose`：`turn`（主对话）/`compaction`（压缩）/`title`（自动命名），来自 `TokenBudgetScope.Purpose`。
- 字符估算：`LubanAgentCore/Hosting/ContextCompactor.cs:421` `EstimateTokens(string?)`（CJK 感知：中文约 1 字/token、其他约 4 字符/token）；审计无 usage 时已用它兜底（`LlmCallAuditChatClient.cs:130-143`）。
- 聚合范式：`LubanAgentWebHost/Services/DailyUsageAggregator.cs`（`ParseRange/NormalizeDays/FilterTurns`）；`AuxUsageRepository`（项目辅助调用独立记账先例）。

### 2.3 关键约束（设计必须遵守）

1. **供应商不返回分项 token**：`input/cached/output/reasoning` 是总量；缓存按前缀命中，无分项 cached。分项只能本地估算（字符画像或本地 tokenizer），界面必须标注「估算」。
2. **两个正交维度不能相加**：`cached ⊂ input`（缓存/计费维度）；`system/skill/tool/history/toolResult/lastUser` 是内容构成维度。柱内堆叠只在**同一根输入柱内部**按构成分段，段之和 = 该柱总量；不得把 input 与 cached 堆叠相加（旧版不堆叠的原因，见 `UsagePanel.tsx:482-487` 注释）。
3. **技能在本产品的注入方式**：技能为文件型 `SKILL.md`（`WebSkillService.cs` 仅做文件导入/列表），正文主要经 **Read 工具**进入 `toolResultChars`；技能目录/触发描述可能在 system/instructions。P0 无法把技能从工具结果中单独拆出，P1 通过工具结果打标（`toolNames=Read` 且路径含 `SKILL.md`）或 Instructions 技能段计长单列。
4. **不改框架**：`TurnMetrics`/回合用量类型在 `LuBan.AIAgent`，P1 不在框架加字段；产品侧在 `SessionManager` 落库前聚合审计并写产品自己的 JSON 列。
5. **审计不含正文**：只记字符数、工具名、哈希等元数据（`LlmCallAuditChatClient.cs:13-15` 注释），聚合服务只输出 token 数与类别，不回传对话正文。
6. **旧数据兼容**：旧会话无 `InputBreakdown` 列/审计文件可能已清理，前端必须回退单色柱与「—」，不得报错或显示假分段。

---

## 3. 方案 B 交互与视觉定稿

### 3.1 柱阵改造（默认态）

- **合计柱（已确认）**：去掉 `.col.base .bar` 的 `transparent + dashed`，改实心主题绿。**双主题取值**：深色主题填充 `#2f6b3c`（即现有 `--green-fill`，可做 `rgba(127,191,143,.95) → #2f6b3c` 微渐变增加层次）；浅色主题填充 `#22512a`（`--green-deep`，可微渐变到 `#2f6b3c`）。两主题下柱体均为实色、无虚线；柱顶数值沿用 `.col.base .val` 高亮逻辑并在双主题下截图核对对比度（深色底用浅字、浅色底用深字）；柱下标签「合计用量 100%」不变。
- **输入累计柱**：有构成数据时改为 6 段（P1）/4 段（P0）堆叠柱 `.ws-usage-stack`，段高 = 段 token ÷ 输入总量；无数据时回退单色主绿柱（深色 `var(--green-deep)`=`#7fbf8f`、浅色 `var(--green-deep)`=`#22512a`）。
- **输入缓存柱**：同构堆叠，叠加斜纹 class `.cached`（`repeating-linear-gradient(45deg, rgba(255,255,255,.16) 0 3px, transparent 3px 7px)`）表达「缓存/估算」，柱下保留命中率 badge（如 `85%`）；**P0 即展示缓存构成的同比例估算**（已确认），缓存分项带「估」标记。
- **思考/输出/折算成本柱（已确认保留语义色）**：**不做绿灰降饱和**，继续使用现有 `--c-reasoning`（紫 `--hl-title`）、`--c-output`（`--ring-3`）、`--c-cost`（橙 `--hl-builtin`）变量，柱高与柱下占比不变；绿色仅用于合计、输入累计、输入缓存三柱，形成「输入侧绿色、其余语义色」的视觉分区。
- **段色阶梯**：稳定前缀（系统指令→技能→工具定义）用深绿，易变尾部（历史消息→工具结果→本轮提问）用浅绿，与「缓存命中主要来自稳定前缀」的叙事一致；段色用 `rgba(var(--green-deep-rgb), alpha)` 透明度阶梯，深浅主题自动适配，禁止硬编码深色值。
- **图例**：柱阵下方新增一行 wrap 图例（仅在有分段时显示），窄屏（`@container max-width:300px`）只显示前 3 段 +「…」，其余进明细卡。

### 3.2 下钻明细卡（默认展开 + 点击切换）

**默认态（已确认）**：session scope 下明细卡**默认展开「输入累计」Tab**——P1 随 `/session/usage` 数据到达后直接渲染；P0 在首次进入且审计聚合返回 `Available=true` 后自动展开（加载中显示 loading 骨架，不闪空卡）。用户点击同一根柱可收起，点击另一根柱切换 Tab；收起后本次会话内不再自动展开（切换会话/scope 或手动点击除外）。all scope P0 无构成数据，不默认展开。

位置：`<SummaryBars />` 之后、两条 `.ws-usage-hint` 之前（all 与 session 两个分支各一份，数据来源见 §4.4）。

卡片结构（`.ws-usage-bd`）：

1. **Tab 行**：`输入累计 8.33M` / `输入缓存 7.11M`，与被点击柱体联动；点击另一根柱等价于切 Tab；当前 Tab 高亮（`--green-soft` 底 + `--green-deep` 字）。
2. **横向 100% 堆叠条**（`.ws-usage-bd-hbar`）：按当前 Tab 口径的分项占比渲染，段 title 显示「类别 · token · 占比」。
3. **分项表**（`.ws-usage-bd-table`）：列 = 构成项（色点+名称）/ Token / 占比 / 缓存命中(估) / 来源；估算值带琥珀色「估」角标（复用 HTML 方案页的 `.est` 语义，样式落到 `styles.css`）。
4. **脚注**（`.ws-usage-bd-note`）：
   - 累计 Tab：「分项为请求体字符估算，总量以供应商 usage 为准；分项之和已锚定柱顶总量。」
   - 缓存 Tab：「缓存为前缀级命中，供应商不返回分项 cached；缓存分项为按构成份额的估算归属，非供应商计量。」
5. **关闭按钮**：右上角「收起」（或再次点击同一柱）；Esc 关闭。

### 3.3 交互状态与无障碍

- 可点击柱（输入累计/输入缓存，且当前 scope 有构成数据或可懒加载）：`role="button"`、`tabindex="0"`、`aria-expanded`、`aria-controls` 指向明细卡；hover 时柱体提亮 + 柱下标签加 `▾`；键盘 `Enter/Space` 触发切换。
- 状态机（面板级信号）：`bdOpen: 'input' | 'cached' | null`（session scope 有数据时初始/重置为 `'input'`；用户手动收起后为 `null` 且本会话内不再自动展开）、`bdData: InputBreakdown | null`、`bdLoading: boolean`、`bdError: string | null`、`bdReqSeq: number`（过期响应丢弃，沿用 `reloadToken` 模式）、`bdUserClosed: boolean`（区分「用户手动收起」与「切换会话重置」）。
- 首次进入/切换会话：P1 直接读 `single()/overview()` 已带的 `inputBreakdown`，有数据则 `bdOpen='input'` 默认展开；P0 session scope 在会话数据加载后自动调 `loadSessionInputBreakdown(sessionId)`（无需等点击），`Available=true` 后展开 `input` Tab，加载中卡片显示 loading 骨架，失败显示「加载失败 + 重试」且不阻断柱阵。
- 点击柱体：`bdOpen=null`（用户已收起）时点击输入柱 → 展开对应 Tab；点击当前已展开柱 → 收起（`bdUserClosed=true`）；点击另一根柱 → 切 Tab。
- 切换会话、切换 scope、面板刷新（`reload()`）、回合结束 `running` 由 true→false 时：重置 `bdUserClosed=false`、关闭卡片并清空 `bdData`，新会话数据到达后按默认展开策略重新展开（复用 `UsagePanel.tsx:358-364` 的 effect 位置扩展）。
- 明细卡展开/收起不改变柱阵高度（卡片在文档流中下推内容，带 `grid-template-rows` 或 `max-height` 过渡，避免布局跳动；实施时以不引起侧栏滚动条抖动为准）。

### 3.4 逐轮与全部会话 scope

- **session scope（P0 完整）**：柱阵为当前会话聚合；点击柱体展开会话级明细卡（P0 审计聚合 / P1 会话 DTO）。
- **逐轮下钻（P1）**：`TurnRow`（`UsagePanel.tsx:591-709`）的 `.ws-usage-turn-meta` 增加「输入构成」按钮，点击在该轮行内展开复用版 `UsageBreakdownCard`（数据取 `turn.inputBreakdown`，本地 `turnBdOpen` 状态，范式同现有 `subAgentsOpen`）；无明细的旧轮不显示按钮。
- **all scope（P0 仅视觉，P1 开放点击）**：P0 全部会话柱阵中输入累计/缓存柱同样使用绿色系，但无 overview 构成数据时为单色绿柱、不显示点击态、不默认展开；P1 随 `SessionUsageOverviewDto.inputBreakdown` 开放明细卡（聚合口径见 §5.2）。方案 C 的双口径大卡片/Modal 不在本次范围。

### 3.5 视觉规范

- 色板（段色用主题变量透明度阶梯，深浅主题自适应）：

| 段 | 语义 | 深色主题参考 | 浅色主题参考 |
|---|---|---|---|
| 系统与指令 | 稳定前缀 | `rgba(127,191,143,.30)` | `rgba(34,81,42,.28)` |
| 技能正文 | 稳定前缀 | `.42` | `.40` |
| 工具定义 | 稳定前缀 | `.55` | `.52` |
| 历史消息 | 中部 | `.70` | `.66` |
| 工具结果 | 最大段（易变尾部） | `.85` | `.80` |
| 本轮提问 | 易变尾部 | `1.00`（`--green-deep`） | `1.00`（`--green-deep`） |

- 缓存柱段色与累计柱一致，叠加斜纹；缓存 Tab 表中「缓存命中(估)」列用 `--ok`/`--green-deep` 数值 + 琥珀「估」标。
- 明细卡容器复用面板现有卡片语言：`background: var(--surface-2)`（侧栏内对应 `--app-surface-2` 体系，实施时以 `ws-usage` 现有变量为准）、`1px solid var(--border)`、`border-radius:8px`、字号 10.5–11px，与 `.ws-usage-turn` 卡片一致。
- 窄屏：明细卡表格在 `@container max-width:300px` 下隐藏「来源」列或改为两行式定义列表；横向堆叠条最小高度 12px。

---

## 4. 数据模型与接口契约

### 4.1 新增 DTO（`LubanAgentWebHost/Models/SessionUsageContracts.cs`）

```csharp
/// <summary>输入构成的一个类别（内容构成维度）。</summary>
/// <param name="Key">类别键：system/skill/toolDefinition/history/toolResult/lastUser。</param>
/// <param name="InputTokens">该类输入 token（估算或落库记账）；分项之和锚定 InputTotal。</param>
/// <param name="CachedTokens">该类缓存命中 token；无缓存分项时为 null（P0 同比例估算时非空且 Estimated=true）。</param>
/// <param name="Estimated">true=字符估算/前缀估算；false=逐轮记账或供应商计量。</param>
/// <param name="Source">来源说明（审计字段名或采集方式），仅调试/展示用，可空。</param>
public sealed record InputBreakdownItemDto(
    string Key,
    long InputTokens,
    long? CachedTokens,
    bool Estimated,
    string? Source);

/// <summary>一次会话/一轮/总览的输入构成明细。</summary>
/// <param name="Items">构成项，按稳定前缀→易变尾部排序。</param>
/// <param name="InputTotal">权威输入总量（供应商 usage 或逐轮求和），分项之和锚定该值。</param>
/// <param name="CachedTotal">权威缓存总量。</param>
/// <param name="CachedEstimated">缓存分项是否为估算（P0/P1 均为 true，除非供应商提供分项 cached）。</param>
/// <param name="Basis">数据来源：audit-chars（P0 审计字符估算）/ turn-metrics（P1 逐轮落库）/ provider（P2）。</param>
public sealed record InputBreakdownDto(
    IReadOnlyList<InputBreakdownItemDto> Items,
    long InputTotal,
    long CachedTotal,
    bool CachedEstimated,
    string Basis);
```

挂载点（均为可空，旧数据为 null，前端回退）：

- `SessionTurnUsageDto` 增加 `InputBreakdown? InputBreakdown`（P1）。
- `SessionUsageDto` 增加 `InputBreakdown? InputBreakdown`（P1，会话内各轮求和）。
- `SessionUsageOverviewDto` 增加 `InputBreakdown? InputBreakdown`（P1，全部会话聚合）。

类别键与 P0/P1 覆盖：

| Key | 类别 | P0（审计字符） | P1（落库/打标） | 审计/采集来源 |
|---|---|---|---|---|
| `system` | 系统与指令 | ✅ 合并 `systemChars + instructionsChars` | ✅ | system 角色消息 + ChatOptions.Instructions |
| `skill` | 技能正文 | ❌ 并入 `toolResult` | ✅ | Read `SKILL.md` 结果打标 / Instructions 技能段 |
| `toolDefinition` | 工具定义 | ✅ `toolsChars` | ✅ | 工具名+描述+JSON Schema |
| `history` | 历史消息 | ✅ `historyChars`（含本轮提问） | ✅ 历史 user/assistant 文本 |
| `toolResult` | 工具结果 | ✅ `toolResultChars`（含技能正文） | ✅ | Tool 角色 FunctionResult 展示文本 |
| `lastUser` | 本轮提问 | ❌ 并入 `history` | ✅ | 末条 user 消息（审计快照新增 `lastUserChars`） |

### 4.2 P0 懒加载接口（审计聚合，不改落库）

`SessionController.cs` 在 `Usage`（`:175`）之后新增：

```csharp
/// <summary>当前会话的输入构成估算（P0：审计字符画像聚合，懒加载）。</summary>
[HttpGet]
public Task<ActionResult> UsageBreakdown(string? sessionId)
    => WebSessionService.UsageBreakdownAsync(sessionId);
```

- 路由：`GET /session/usageBreakdown?sessionId=xxx`；鉴权复用 `UsageAsync` 的 `CheckOwnerAsync`（`WebSessionService.cs:663-666`），未登录/越权返回与 `/session/usage` 一致的 401/403/404。
- 响应：`WebApi.OkJson(InputBreakdownDto)`；审计缺失/目录不可读时返回 `Items=[]`、`InputTotal=0`、`Basis="audit-chars"` 且 `Available=false`（在 DTO 增加 `bool Available`，或用空 Items + 前端判定；**推荐显式 `Available`**，避免与「有数据但为 0」混淆）。
- all scope P0 不提供点击接口（见 §3.4）；如评审要求 all scope 也可点，另加 `GET /session/usageBreakdownOverview?range=`，实现复用 §5.1 聚合器并按 `UsageOverviewAsync` 的 owner/range 口径过滤。

### 4.3 P1 落库扩展（SQLite 新列 + DTO 透传）

- 实体：`DbSessionMessage`（`DbSession.cs:125`）新增：

```csharp
/// <summary>本轮输入构成明细 JSON（InputBreakdownDto 序列化）；旧数据为 null。</summary>
[SugarColumn(ColumnDescription = "输入构成明细", ColumnDataType = "text", IsNullable = true)]
public string? InputBreakdown { get; set; }
```

- 补列迁移：`DatabaseInitializer.EnsureSessionMessageColumns()`（`:190-219`）在 `SubAgentUsage`（`:213`）后追加：

```csharp
EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.InputBreakdown), "TEXT NULL");
```

  与现有列同模式（大库跳过 CodeFirst 时显式幂等补列；表不存在时直接 return 交给 CodeFirst）。
- 写入：`SessionManager.SaveMessageAsync`（`:239-261`）assistant 分支在构造 `message` 后、插入前，调用产品侧聚合器（§5.2）生成 JSON 并赋给 `message.InputBreakdown`；序列化复用 `SubAgentUsageJsonOptions`（`SessionManager.cs:530`，`JsonSerializerDefaults.Web` camelCase）同范式新增 `InputBreakdownJsonOptions`；**try/catch 兜底**，失败只 `Logger.Warn`，绝不阻断消息落库（与审计写失败策略一致）。
- 读取：`WebSessionService.BuildTurns`（`:984-1024`）仿 `ParseSubAgents` 新增 `ParseInputBreakdown(message.InputBreakdown)`，传入 `SessionTurnUsageDto`；`ToSessionUsage`（`:958-973`）把各轮 items 按 key 求和生成会话级 `InputBreakdownDto`（`Basis="turn-metrics"`，`CachedEstimated=true`）；`UsageOverviewAsync`（`:688` 起）跨会话求和生成总览 DTO。
- 旧数据：`InputBreakdown=null` → DTO 字段为 null → 前端回退（§8）。

### 4.4 前端类型与 API

`web/src/lib/types.ts` 在 `SessionTurnUsage`（`:215`）附近新增：

```ts
/** 输入构成单个类别（内容构成维度）。 */
export interface InputBreakdownItem {
  key: 'system' | 'skill' | 'toolDefinition' | 'history' | 'toolResult' | 'lastUser';
  inputTokens: number;
  cachedTokens?: number | null;
  estimated: boolean;
  source?: string | null;
}

/** 输入构成明细（会话/轮次/总览）。 */
export interface InputBreakdown {
  items: InputBreakdownItem[];
  inputTotal: number;
  cachedTotal: number;
  cachedEstimated: boolean;
  basis: 'audit-chars' | 'turn-metrics' | 'provider';
  available?: boolean;
}
```

并在 `SessionTurnUsage`（`:215-238`）、`SessionUsage`（`:241-252`）、`SessionUsageOverview`（`:266-279`）各加 `inputBreakdown?: InputBreakdown | null`。

`web/src/lib/usage.ts` 新增（P0）：

```ts
/** 当前会话输入构成估算（/session/usageBreakdown，P0 懒加载）。 */
export function loadSessionInputBreakdown(sessionId: string): Promise<InputBreakdown> {
  return get<InputBreakdown>('/session/usageBreakdown', { sessionId });
}
```

P1 起数据随 `/session/usage`、`/session/usageOverview` 返回，不再额外请求；P0 接口保留给旧会话/审计兜底。

---

## 5. 后端详细设计

### 5.1 P0 审计聚合服务 `UsageBreakdownService`（新增，`LubanAgentWebHost/Services/`）

职责：读取 `<AuditDirectory>/llm-audit-*.jsonl`，按 session（或 overview 范围）聚合字符画像，用**字符份额 × 权威总量**生成 `InputBreakdownDto`。

**算法（份额锚定法，保证分项之和 = 柱顶权威 input）**：

1. 定位审计目录：`TokenBudgetOptions.AuditDirectory` 为相对路径时拼 `AppContext.BaseDirectory`（与 `LlmCallAuditChatClient.Write:267-269` 一致）；只读取 `llm-audit-yyyyMMdd.jsonl`，session 范围读当日及历史文件（按文件 `LastWriteTime`/文件名日期过滤，默认近 30 天，可配），overview 范围按 `range`（today/7d/30d/all）过滤。
2. 逐行 `JsonDocument` 解析（坏行跳过并计数，不抛异常）；过滤 `session == sessionId` 且 `purpose == "turn"`（compaction/title 属辅助调用，不计入主会话构成，与 `AuxUsageRepository` 口径区分；子代理调用若审计 `session` 相同则自然包含，实施时用真实会话核对，见 §11 风险）。
3. 每行计算四类字符权重：
   - `system` 权重 = `systemChars + instructionsChars`
   - `toolDefinition` 权重 = `toolsChars`
   - `history` 权重 = `historyChars`
   - `toolResult` 权重 = `toolResultChars`
   - 行总权重 `W = 四类之和`；`W=0` 的行跳过。
4. 行权威输入 `I = input`（供应商 usage；`usageEstimated=true` 时 `input` 为写审计时的 CJK 估算值，仍可用于份额分配，`estimated` 标记在 DTO 层统一为 true）。按 `I × w_i / W` 把该行输入分配到四类，跨所有行累加得到各类 `InputTokens`。
5. **锚定权威总量**：以 `/session/usage` 的会话 input（`SessionUsageDto` 各轮 `InputTokens` 求和，含子代理）为 `InputTotal`；若审计聚合和 `auditInputSum` 与之一致（误差 <2%）直接采用审计分项；否则按 `scale = InputTotal / auditInputSum` 对四类分项等比缩放，使分项之和 = `InputTotal`（缩放后仍标记 `estimated=true`，脚注说明估算口径）。审计完全缺失时返回 `Available=false`。
6. 缓存：`CachedTotal` 取会话权威 cached；P0 缓存分项按 input 四类份额同比例分配（`cached_i = CachedTotal × input_i / InputTotal`），`CachedEstimated=true`，每项 `CachedTokens` 非空且 `Estimated=true`。
7. 输出 `InputBreakdownDto { Items, InputTotal, CachedTotal, CachedEstimated=true, Basis="audit-chars", Available=true }`；`Source` 填对应审计字段名（如 `systemChars+instructionsChars`），便于前端来源列展示。
8. 性能：接口懒加载、结果按 `sessionId + 审计文件最大 mtime` 做进程内短 TTL 缓存（如 60s）；文件以 `FileShare.ReadWrite` 共享读打开（参照 `LlmCallAuditChatClient.AppendWithRetry` 的共享策略），不锁写。

> 说明：P0 不做字符→token 的绝对值换算（审计只存字符数、不存正文，无法重算 CJK 比例）；份额用字符权重，总量锚定供应商 usage，规避换算偏差。`ContextCompactor.EstimateTokens` 仅在 P1 落库聚合需要按字符估算单轮时使用。

### 5.2 P1 逐轮采集与落库

1. **审计补 turnId**：`TokenBudgetScope`（`LubanAgentCore/Infrastructure/TokenBudgetScope.cs`）增加 `TurnId`（回合开始由 `SessionManager`/回合运行入口写入，`Purpose` 同模式）；`LlmCallAuditChatClient.Write` 匿名对象增加 `turnId = TokenBudgetScope.TurnId`。旧审计行无该字段时回退时间窗关联。
2. **回合聚合器** `InputBreakdownAggregator`（产品侧，`LubanAgentCore/Infrastructure/` 或 WebHost/Services，按依赖方向决定；WebHost 可引用 Core）：
   - 输入：`sessionId`、`turnId?`、回合起止时间（user 消息 `CreateTime` → assistant 消息落库时间）。
   - 优先按 `turnId` 过滤审计行；缺失时按 `session + ts ∈ [start,end]` 时间窗（窗口边界取 user 消息前 5s 到落库后 2s，避免漏行）。
   - 类别扩展为 6 类：`system`（systemChars+instructionsChars）、`skill`（`toolResultChars` 中 `toolNames=Read` 且结果路径含 `SKILL.md` 的字符，需审计行补充工具结果路径或在快照中按 `FunctionResultContent` 关联 callId/工具名——实施时在 `LlmCallAuditChatClient.Snapshot` 增加 `toolResultByTool` 聚合，最小改造为按 `toolNames` 顺序与 Tool 消息顺序对齐，若不可靠则 P1 先不拆 skill，保持 5 类并在文档标注）、`toolDefinition`、`history`（historyChars 扣除末条 user）、`toolResult`（扣除 skill 部分）、`lastUser`（审计快照新增 `lastUserChars`，取最后一条 user 消息文本长度）。
   - 输出 `InputBreakdownDto`（`Basis="turn-metrics"`，`InputTotal` 取该轮 `TurnMetrics` 权威 input，分项按审计份额锚定；缓存分项同 §5.1 第 6 步，`CachedEstimated=true`）。
3. **写入**：`SessionManager.SaveMessageAsync` assistant 分支（`:239-261`）在 `message` 构造后调用聚合器，`message.InputBreakdown = JsonSerializer.Serialize(dto, InputBreakdownJsonOptions)`（camelCase，与 `SubAgentUsageJsonOptions`（`:530`）同范式）；异常仅告警。
4. **读取与汇总**：`BuildTurns` 用 `ParseInputBreakdown` 反序列化并挂到 `SessionTurnUsageDto`；`ToSessionUsage` 把轮次 items 按 key 求和（`InputTokens/CachedTokens` 累加，`Estimated` 取或，`Source` 合并）生成会话级 DTO；`UsageOverviewAsync` 跨会话求和生成总览 DTO。
5. **缓存构成估算（P1 可选增强）**：在同比例份额基础上引入前缀稳定性权重——稳定前缀（system/skill/toolDefinition/旧 history/旧 toolResult）缓存命中率高，尾部（lastUser/最新 toolResult）低；用审计 `prefix` 哈希与相邻请求前缀重合度或简单类别权重模型分配 `CachedTokens`，结果仍标 `CachedEstimated=true`。若评审认为模型可信度不足，P1 保持同比例估算，高精度留 P2。

### 5.3 权限与多用户

- session 接口：复用 `CheckOwnerAsync(scope, sessionId)`（`WebSessionService.cs:663`），与 `/session/usage` 完全一致。
- overview 接口（若 P0 加）：复用 `UsageOverviewAsync` 的 `WebApi.RequireAdminAsync()`（`:690`）+ `WebProfileService.IsAllOwnerScope(isAdmin, owner)`（`:691`）/ `WebProfileService.ResolveTargetUserId(WebApi.UserId, isAdmin, owner)`（`:692`）口径。
- 审计文件是本机文件，聚合服务只在 WebHost 进程内读取，不暴露文件路径给前端；接口只返回 token 数字与类别。

### 5.4 性能与缓存

- P0 接口懒加载，不进入面板首屏请求链（柱阵总量仍走现有 `/session/usage`）。
- 审计读取只扫 `llm-audit-*.jsonl` 文件名与日期，session 范围优先读最近 7 天文件，更早文件按 range/显式参数；进程内缓存 key = `sessionId + 文件名+LastWriteTime`，TTL 60s。
- P1 落库后无额外文件 IO，`/session/usage` 响应体增加一个 JSON 列（单轮 ≤ 6 项，体积可忽略）。

---

## 6. 前端详细设计

### 6.1 状态与组件拆分（`UsagePanel.tsx`）

- `SummaryBar` 接口扩展：

```ts
interface BarSegment { key: string; color: string; value: number; ratio: number; title: string; }
interface SummaryBar {
  // ...现有字段
  segments?: BarSegment[];   // 输入柱堆叠段；无数据为 undefined（回退单色）
  clickable?: boolean;        // 输入累计/缓存柱且可下钻
  expanded?: boolean;        // 明细卡是否展开（aria-expanded）
}
```

- `buildSummaryBars` 增加可选 `breakdown?: InputBreakdown | null`：仅对 `key==='input'/'cached'` 的柱构造 `segments`（按 `breakdown.items` 映射色板与占比；cached 柱用 `cachedTokens` 份额，无 cached 分项时回退 input 份额并标估算）；`breakdown` 为空时不生成 segments，柱体走现有单色渲染（颜色变量改为绿色系）。
- 新增组件 `UsageBreakdownCard`（同文件或 `components/UsageBreakdownCard.tsx`，建议独立文件便于测试）：
  - props：`{ breakdown: InputBreakdown | null; tab: 'input'|'cached'; loading: boolean; error: string|null; onTab: (t)=>void; onRetry: ()=>void; onClose: ()=>void; compact?: boolean }`。
  - 内部：Tab 按钮组、`.ws-usage-bd-hbar`（段宽 = 占比）、`.ws-usage-bd-table`（token/占比/缓存/来源）、脚注、关闭按钮；无数据时显示 `usage.breakdown.empty`。
- 面板状态与动作：
  - `bdOpen`（session scope 有数据时初始/重置为 `'input'`；用户手动收起后为 `null`）、`bdData`、`bdLoading`、`bdError`、`bdReqSeq`、`bdUserClosed`；`toggleBreakdown(tab)`：当前 Tab 再点 → 关闭并置 `bdUserClosed=true`；不同 Tab → 切换；`bdOpen=null` 时点击 → 展开。
  - `closeBreakdown()`（用户手动收起，置 `bdUserClosed=true`）；`retryBreakdown()`。
  - 默认展开：session scope 数据就绪后（P1 `single()?.inputBreakdown` 非空；P0 自动 `loadSessionInputBreakdown` 返回 `available`），若 `!bdUserClosed && bdOpen===null` 则 `setBdOpen('input')`；用户收起后本会话内不再自动展开。
  - 过期响应丢弃：`const seq = ++bdReqSeq; ... if (seq !== bdReqSeq) return;`。
- 渲染：两处 `<SummaryBars />`（`:725` all、`:777` session）之后分别插入 `<Show when={bdOpen && 对应 scope 可展示}><UsageBreakdownCard .../></Show>`；all 分支 P0 不渲染点击态（`clickable=false`）、不默认展开，P1 用 overview 数据。
- 重置：在现有 `createEffect(on(() => [props.scope, props.sessionId], ...))`（`:358-364`）中追加 `setBdOpen(null); setBdData(null); setBdError(null); setBdUserClosed(false);`，重置后由数据就绪 effect 按默认展开策略重新展开。

### 6.2 柱体点击与键盘

- `SummaryBars()` 渲染中，对 `bar.clickable` 的 `.col` 加 `role="button" tabindex="0" aria-expanded={bar.expanded} aria-controls="usage-breakdown-card"`，`onClick` 调 `toggleBreakdown(bar.key === 'cached' ? 'cached' : 'input')`，`onKeyDown` 处理 Enter/Space（`preventDefault` 后同点击）。
- 点击柱体时若明细卡已展开且点击的是另一根柱，切换 Tab 而不是关闭；点击当前已展开柱收起（`bdUserClosed=true`）；收起状态下点击输入柱重新展开对应 Tab。

### 6.3 样式改动（`styles.css`，`.ws-usage-bars` 段 `:8705-8837`）

1. 变量（`:8706-8711`）按已确认范围调整：
   - `--c-total`：合计柱填充，**深色主题 `#2f6b3c`、浅色主题 `#22512a`**——直接复用 `var(--green-fill)`（深色覆盖值即 `#2f6b3c`、浅色为 `var(--green-deep)`=`#22512a`），无需新增令牌；微渐变在 `.col.base .bar` 内联双主题值（见下）；
   - `--c-input: var(--green-deep)`（输入累计柱）；`--c-cached: var(--green-deep)`（输入缓存柱，与累计同色 + 斜纹区分；不使用深色主题下过亮的 `#00ff3e`）；
   - `--c-reasoning: var(--hl-title)`、`--c-output: var(--ring-3)`、`--c-cost: var(--hl-builtin)` **保持现有语义色不变**（决策 1）。
2. 合计柱（`:8792-8795`）：删除 `background:transparent; border:1px dashed`，改为实色填充：深色主题 `background:#2f6b3c`（可 `linear-gradient(180deg, rgba(127,191,143,.95), #2f6b3c)`）、浅色主题 `background:#22512a`（可 `linear-gradient(180deg, #2f6b3c, #22512a)`）；`border-radius:3px 3px 0 0`；`.col.base .val` 保持高亮并在双主题下截图核对对比度（深色底用浅字、浅色底用深字，沿用现有 `--text`/`--text-bright` 令牌）。
3. 新增堆叠柱：
   - `.ws-usage-stack { width:100%; max-width:36px; height:var(--h); min-height:3px; display:flex; flex-direction:column; justify-content:flex-end; border-radius:3px 3px 0 0; overflow:hidden; box-shadow:0 0 0 1px rgba(0,0,0,.25); }`
   - `.ws-usage-stack i { display:block; width:100%; }`；`.ws-usage-stack.cached i { background-image:repeating-linear-gradient(45deg, rgba(255,255,255,.16) 0 3px, transparent 3px 7px); }`
4. 可点击态：`.ws-usage-bars .col.clickable { cursor:pointer; }`、`.col.clickable:hover .bar, .col.clickable:hover .ws-usage-stack { filter:brightness(1.12); }`、`.col.clickable:focus-visible { outline:2px solid var(--green); outline-offset:2px; border-radius:4px; }`。
5. 明细卡：`.ws-usage-bd`（margin/padding/边框/圆角/背景）、`.ws-usage-bd-tabs`（flex wrap、`.tab` 胶囊、`.on` 绿底）、`.ws-usage-bd-hbar`（高 14px、flex、段 `i`）、`.ws-usage-bd-table`（复用 `.dtable` 风格：右对齐数字、首列左对齐、末列允许换行）、`.ws-usage-bd-est`（琥珀色小字）、`.ws-usage-bd-note`（10px `--text-faint`）、`.ws-usage-bd-close`（右上角小按钮）。
6. 窄屏：在 `@container (max-width:300px)`（`:8818`）内补 `.ws-usage-bd-table .col-source { display:none; }` 与表格字号 9.5px；明细卡 padding 收紧。
7. 双主题自检：新增段色走 `--green-deep-rgb` 透明度令牌；合计柱深色 `#2f6b3c`（=`--green-fill`）、浅色 `#22512a`（=`--green-deep`）直接复用令牌、不另硬编码；深浅主题分别截图核对柱体与柱顶数值对比度，深色主题不使用 `#00ff3e` 亮绿。

### 6.4 i18n 文案（14 个 JSON 包 + 生成类型）

在 `LubanAgentWebHost/I18n/locales/zh-CN.json` 的 `usage.*` 块（`:427-462` 一带）新增键，其余 13 个语言包逐条翻译（不写中文占位），然后运行 `node ../I18n/tools/gen-keys.mjs` 重新生成 `web/src/i18n/keys.generated.ts`，最后 `npm run i18n:check`。

| 键 | 中文（zh-CN） |
|---|---|
| `usage.breakdown.title` | 输入构成（估算） |
| `usage.breakdown.inputTab` | 输入累计 |
| `usage.breakdown.cachedTab` | 输入缓存 |
| `usage.breakdown.item.system` | 系统与指令 |
| `usage.breakdown.item.skill` | 技能正文 |
| `usage.breakdown.item.toolDefinition` | 工具定义 |
| `usage.breakdown.item.history` | 历史消息 |
| `usage.breakdown.item.toolResult` | 工具结果 |
| `usage.breakdown.item.lastUser` | 本轮提问 |
| `usage.breakdown.column.tokens` | Token |
| `usage.breakdown.column.ratio` | 占比 |
| `usage.breakdown.column.cached` | 缓存命中(估) |
| `usage.breakdown.column.source` | 来源 |
| `usage.breakdown.estimated` | 估 |
| `usage.breakdown.note.input` | 分项为请求体字符估算，总量以供应商 usage 为准；分项之和已锚定柱顶总量。 |
| `usage.breakdown.note.cached` | 缓存为前缀级命中，供应商不返回分项 cached；缓存分项为按构成份额的估算归属，非供应商计量。 |
| `usage.breakdown.empty` | 暂无输入构成明细（旧数据或审计未开启） |
| `usage.breakdown.loadFailed` | 输入构成加载失败 |
| `usage.breakdown.retry` | 重试 |
| `usage.breakdown.open` | 查看输入构成 |
| `usage.breakdown.close` | 收起 |
| `usage.breakdown.turn` | 本轮输入构成 |
| `usage.breakdown.overviewPending` | 全部会话构成将在后续版本提供 |
| `usage.breakdown.source.audit` | 审计字符画像 |
| `usage.breakdown.source.turn` | 逐轮记账 |
| `usage.breakdown.source.provider` | 供应商计量 |

> 文案键命名与现有 `usage.*` 保持一致；`usage.breakdown.item.*` 用于前端映射，DTO 只传 `key`，不直接传中文 label。

---

## 7. 数据流

### 7.1 P0（审计字符估算，懒加载）

```
LLM 调用 → LlmCallAuditChatClient 写 logs/llm-audit-yyyyMMdd.jsonl（字符画像 + session/purpose/input/cached）
UsagePanel 点击输入柱 → GET /session/usageBreakdown?sessionId=
  → WebSessionService.UsageBreakdownAsync（CheckOwnerAsync）
  → UsageBreakdownService：读 JSONL → 过滤 session+purpose=turn → 字符权重 × 权威总量份额分配
  → InputBreakdownDto(basis=audit-chars, estimated=true)
UsageBreakdownCard 渲染堆叠条 + 分项表 + 估算脚注
```

### 7.2 P1（逐轮落库，随 usage 接口返回）

```
回合开始 → TokenBudgetScope.TurnId 写入
LLM 调用 → 审计行带 turnId
回合结束 → SessionManager.SaveMessageAsync(assistant)
  → InputBreakdownAggregator 按 turnId/时间窗聚合审计 → InputBreakdownDto
  → DbSessionMessage.InputBreakdown（TEXT JSON，失败仅告警）
GET /session/usage → BuildTurns/ParseInputBreakdown → SessionTurnUsageDto.InputBreakdown
  → ToSessionUsage 汇总 → SessionUsageDto.InputBreakdown
UsagePanel 柱阵分段 + 明细卡（无额外请求）；TurnRow 逐轮下钻
```

---

## 8. 边界与降级

| 场景 | 行为 |
|---|---|
| 旧会话无 `InputBreakdown` 列/JSON 为 null | 柱体回退单色绿色，不显示分段与点击态；明细卡不出现；不报错 |
| 审计文件缺失/目录不可读/未开启审计 | P0 接口返回 `Available=false`、空 items；前端隐藏点击入口，柱阵正常 |
| 审计坏行/字段缺失 | 聚合器逐行跳过并计数，不影响其他行；接口仍返回可用部分 |
| 字符估算与供应商总量偏差 | 份额锚定权威 input（缩放使分项和=柱顶值）；卡片脚注声明估算，柱顶总量不变 |
| 缓存无分项数据 | P0/P1 均按份额估算并显式「估」+ 斜纹 + 缓存脚注；供应商 cached 总量仍精确显示 |
| 子代理调用 | P0 按审计 `session` 聚合（实施时用含 Task 子代理的真实会话核对与 `/session/usage` 口径差异）；P1 由落库聚合与现有 TurnMetrics 口径对齐（含子代理） |
| 压缩/自动命名调用 | `purpose=compaction/title` 不计入主会话构成（属辅助调用，与 AuxUsage 口径一致）；如需展示留 P2 |
| 全部会话 scope（P0） | 柱阵视觉绿色化，输入柱无 breakdown 时单色、不可点击；P1 随 overview DTO 开放 |
| 切换会话/scope/刷新/回合结束 | 关闭明细卡、清空数据与请求序号，避免串会话/过期响应 |
| 明细卡展开时面板刷新 | 保留 Tab 状态但用新数据重渲染；请求序号丢弃过期响应 |
| 窄屏 360px/容器 300px | 图例折叠、来源列隐藏、表格转定义列表；不出现横向滚动 |
| 浅色主题 | 全部颜色走主题令牌；截图核对对比度与斜纹可见性 |
| 新列迁移（大库跳过 CodeFirst） | `EnsureSessionMessageColumns` 幂等补 `InputBreakdown TEXT NULL`；表不存在时由 CodeFirst 建表 |
| 聚合服务异常 | 接口 500/空 Available 时前端显示「加载失败 + 重试」，不影响柱阵与其他面板功能 |

---

## 9. 测试计划

### 9.1 后端（MSTest，`LubanAgent.Tests`）

新增 `UsageBreakdownAggregatorTests.cs`（P0）与 `InputBreakdownPersistenceTests.cs`（P1）：

- 份额分配：四类字符权重 × 权威 input，分项之和 = `InputTotal`；`W=0` 行跳过。
- 锚定缩放：审计聚合和与权威总量不一致时按比例缩放，分项和等于权威值。
- 缓存分配：`CachedTotal` 按 input 份额分配，`CachedEstimated=true`。
- 过滤：`purpose=compaction/title` 不计入；其他 session 行不计入；坏 JSON/缺字段行跳过。
- 可用性：审计目录不存在/无文件 → `Available=false`、空 items、不抛异常。
- P1 关联：优先 `turnId` 过滤；无 turnId 回退时间窗；`ParseInputBreakdown` 正常/坏 JSON/null 三态。
- 落库：`InputBreakdown` JSON 序列化 camelCase；`EnsureColumn` 幂等（重复执行不报错，参照现有补列测试方式）。
- 接口：`/session/usageBreakdown` 未登录 401、越权 403/404、正常返回 DTO；`/session/usage` 与 `/session/usageOverview` 透传 `inputBreakdown`，旧消息为 null。

### 9.2 前端

- `cd LubanAgentWebHost/web && npx tsc --noEmit`（类型检查，含新增 DTO 与组件 props）。
- `npm run build`（Vite 构建通过，无新增 chunk 警告以外的错误）。
- `npm run i18n:check`（14 包键齐全、`keys.generated.ts` 与 JSON 一致）。
- 若现有前端单测（`TaskWorkspaceFrontendUnitTest.cs` / `.cjs`）覆盖 `UsagePanel`，补：分段构造（有/无 breakdown）、点击切换 Tab、过期请求丢弃、切换会话重置；否则以手动冒烟为准。

### 9.3 手动冒烟（对照 `docs/用量面板-输入构成细分-方案对比.html` 方案 B mock）

1. 合计柱为实心主题绿、无虚线（深色 `#2f6b3c`、浅色 `#22512a`）；输入累计/缓存柱为绿色系，思考/输出/折算成本保留原语义色；柱顶数值与柱下占比与改造前一致。
2. 有构成数据时输入累计/缓存柱显示分段；缓存柱斜纹；图例与段 title 正常。
3. 进入 session 且有数据时明细卡默认展开「输入累计」Tab；点击缓存柱 → 切到缓存 Tab；点击当前柱/关闭按钮/Esc 收起；收起后再点输入柱重新展开；切换会话后新会话默认展开。
4. 明细卡堆叠条、分项表、估算角标、脚注完整；缓存 Tab 脚注正确。
5. 切换会话、切换全部会话、刷新面板、回合结束后卡片状态正确重置，无串数据；session scope 重置后按默认策略重新展开。
6. 旧会话（无 breakdown）柱体单色、无点击态、不默认展开、无报错；审计关闭时 P0 接口降级正常。
7. 360px 侧栏与 300px 容器宽度下无横向溢出，表格/图例折叠正常；深浅双主题下合计柱与柱顶数值对比度正常。
8. 14 个语言包切换后新增文案无键名/英文兜底；键盘 Tab/Enter/Space 可操作柱体。
9. P1：逐轮「输入构成」按钮展开该轮卡片；`/session/usage` 响应含 `inputBreakdown`；新会话一轮后数据库 `ai_session_message.input_breakdown` 有 JSON。

### 9.4 构建命令

```powershell
cd D:\WorkBench\Walle\luban\luban-agent
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
cd LubanAgentWebHost\web
npx tsc --noEmit
npm run build
npm run i18n:check
```

---

## 10. 分期与验收标准

### 10.1 分期

| 阶段 | 内容 | 粗估（人日，含自测，不含评审返工） |
|---|---|---|
| P0（已确认先行） | 柱阵视觉改造（合计实心绿 `#2f6b3c`/`#22512a`、输入两柱绿色系堆叠、其余柱保留语义色）+ 审计聚合服务与 `/session/usageBreakdown`（含缓存同比例估算）+ 明细卡（session scope，**默认展开输入累计 Tab**）+ i18n | 前端 1.0–1.5 / 后端 1.0–1.5 / 测试 0.5 |
| P1 | `InputBreakdown` 落库列与迁移、审计 turnId/lastUserChars、聚合器、DTO 透传、逐轮下钻、all scope 明细 | 后端 1.5–2.0 / 前端 1.0 / 测试 0.5–1.0 |
| P2 | 本地 tokenizer/供应商 details 精确计量、缓存前缀模型、方案 C 双口径卡片/Modal、按工具/技能 Top N 下钻 | 另立设计 |

> 粗估仅用于排期参考；P0 上线后先用真实会话核对审计份额与 `/session/usage` 总量偏差，再决定 P1 优先级。

### 10.2 验收标准（对应原始需求）

1. 合计用量柱为实心主题绿、无虚线描边（深色 `#2f6b3c`/浅色 `#22512a`，截图对比）。
2. 合计、输入累计、输入缓存三柱为主题绿系；思考/输出/折算成本保留原语义色；深浅双主题下柱体与数值可见、对比度正常。
3. 输入累计/输入缓存柱在有数据时显示构成分段；无数据回退单色、无假分段、无控制台错误。
4. session scope 有数据时明细卡默认展开「输入累计」Tab；点击柱体切换 Tab/收起，分项 token、占比、缓存估算、来源与估算标注齐全；再次点击/关闭/Esc 收起；切换会话后按新会话默认展开。
5. 估算声明在卡片中可见；柱顶总量、柱下占比、折算成本与改造前口径一致。
6. 14 个语言包无缺键；360px 侧栏与 300px 容器断点不溢出；键盘可操作。
7. 旧会话、审计关闭、文件缺失、越权访问均按 §8 降级，不影响面板主功能。

---

## 11. 风险与回归点

| 风险 | 处理 |
|---|---|
| 字符估算与供应商 token 偏差 | 份额锚定权威总量（缩放使分项和=柱顶值）；卡片显式「估算」；P1 落库后以逐轮口径为准，P2 再上 tokenizer |
| 缓存分项被误读为精确值 | 斜纹 + 琥珀「估」标 + 缓存 Tab 专属脚注；缓存总量仍以供应商 `cached` 为准 |
| P0 审计口径与 `/session/usage` 不一致（子代理 session、purpose、时间窗） | 实施时用含 Task 子代理与压缩/命名的真实会话核对；差异在脚注说明；P1 落库口径与 TurnMetrics 对齐 |
| 审计 JSONL 读取性能/文件锁 | 懒加载、只读近期文件、进程内短 TTL 缓存、`FileShare.ReadWrite` 共享读；不阻塞首屏 |
| 新列在大库不自动创建 | `EnsureSessionMessageColumns` 显式幂等补列（SQLite `pragma_table_info` + `EnsureColumn`），与 `SubAgentUsage` 同模式 |
| 明细卡状态串会话/过期响应 | `bdReqSeq` 序号丢弃；session/scope effect 重置 `bdUserClosed` 并清空数据，新会话按默认展开策略重开；切换时先关闭卡片 |
| 绿色阶梯在浅色主题对比度不足 | 全部走 `--green-deep-rgb` 透明度令牌，深浅双主题截图自检；必要时加深段色 alpha |
| 改框架影响 CLI/Codex | 不改 `LuBan.AIAgent`；聚合与落库均在产品侧 `LubanAgentCore`/`LubanAgentWebHost`，CLI/Codex 共用 `SessionManager` 时聚合失败仅告警不阻断 |
| 明细卡展开挤压逐轮列表 | 卡片在文档流内展开、带过渡；窄屏表格折叠；必要时限制最大高度内部滚动 |
| i18n 漏键导致编译/运行问题 | 14 包同步补键 + `gen-keys.mjs` 重新生成 + `npm run i18n:check` |
| 审计含敏感信息 | 聚合只输出 token/类别/工具名，不回传正文；接口走 owner 鉴权 |

---

## 12. 评审结论（2026-12-18 用户确认）

| # | 决策点 | 结论 |
|---|---|---|
| 1 | 柱色范围 | **仅合计 + 输入累计 + 输入缓存三柱用主题绿系**；思考/输出/折算成本保留现有语义色（紫/蓝/橙） |
| 2 | 明细卡默认态 | **session scope 有数据时默认展开「输入累计」Tab**；点击同一柱收起、点击另一柱切 Tab；用户手动收起后本会话内不再自动展开 |
| 3 | P0 数据源 | **接受审计字符估算先行**，P0 直接上线（界面显式「估算」标注 + 份额锚定权威总量），P1 再落库 |
| 4 | 缓存柱 P0 展示 | **展示缓存构成的同比例估算**（按 input 份额分配 cached），斜纹 + 「估」标 + 缓存专属脚注强标注 |
| 5 | 全部会话 scope | 按推荐默认：**P1 开放点击下钻**；P0 仅柱阵视觉（输入柱单色绿、不可点、不默认展开） |
| 6 | 逐轮下钻 | 按推荐默认：**P1 与落库同步交付** `TurnRow`「输入构成」按钮 |
| 7 | 技能单列节奏 | 按推荐默认：**P0 并入「工具结果」**（审计无法从工具结果中拆出 SKILL.md），P1 通过 Read `SKILL.md` 打标拆分 |
| 8 | 合计柱绿色深浅 | **深色主题填充 `#2f6b3c`、浅色主题填充 `#22512a`**（均为实色、无虚线）；双主题下柱体与柱顶数值对比度需截图验收，深色不使用过亮的 `#00ff3e` |

> 第 5–7 项用户未单独异议，按文档推荐默认执行；开工前如有调整，以本节更新为准。

---

## 附：与方案对比 HTML 的对应关系

- 视觉与交互 mock：`docs/用量面板-输入构成细分-方案对比.html` 方案 B（堆叠柱 + 点击下钻明细卡）。
- 数据可行性依据：同 HTML 第 2 节「口径与可行性」表；审计字段以 `LlmCallAuditChatClient.cs:273-304` 为准。
- 账单降本背景：`docs/superpowers/specs/2026-12-14-token-bill-optimization-design.md`（工具结果放大、审计 `purpose/instructionsChars/toolNames` 已落地）。

---

## 13. 实现记录（2026-12-18 P0 落码）

### 13.1 已交付文件

| 层 | 文件 | 改动 |
|---|---|---|
| 后端 DTO | `LubanAgentWebHost/Models/SessionUsageContracts.cs` | 新增 `InputBreakdownItemDto` / `InputBreakdownDto` |
| 后端服务 | `LubanAgentWebHost/Services/UsageBreakdownService.cs` | 新增静态聚合：审计 JSONL 扫描、四类字符权重份额、权威总量锚定、缓存同比例、60s 缓存、异常降级 |
| 后端服务 | `LubanAgentWebHost/Services/WebSessionService.cs` | 新增 `UsageBreakdownAsync(sessionId)`：400/鉴权 404/会话校验/turns 求和/调聚合 |
| 后端路由 | `LubanAgentWebHost/Controllers/SessionController.cs` | 新增 `GET /session/usageBreakdown?sessionId=` |
| 前端类型 | `web/src/lib/types.ts` | 新增 `InputBreakdown` / `InputBreakdownItem` |
| 前端 API | `web/src/lib/usage.ts` | 新增 `loadSessionInputBreakdown` |
| 前端组件 | `web/src/components/UsagePanel.tsx` | 状态机（bdOpen/bdData/bdLoading/bdError/bdUserClosed/bdReqSeq）、session 懒加载与默认展开、柱体堆叠段/点击/键盘/ARIA、`UsageBreakdownCard` 明细卡、切会话重置 |
| 前端样式 | `web/src/styles.css` | 合计实心主题绿渐变、输入/缓存柱改绿、`.ws-usage-stack` 堆叠段与缓存斜纹、`.ws-usage-bd*` 明细卡与窄屏容器查询 |
| i18n | `I18n/locales/*.json`（14 包）+ `web/src/i18n/keys.generated.ts` | 新增 `usage.breakdown.*` 18 键（zh-CN/en/zh-TW 精译，其余 11 包同步补译），gen-keys 重生成 |
| 测试 | `LubanAgent.Tests/UsageBreakdownServiceUnitTest.cs` | 7 个用例：份额分配、权威锚定、缓存同比例、会话/用途过滤、无缓存、取整尾差、降级 |

### 13.2 构建与测试结果（2026-12-18）

- 后端：`dotnet build LubanAgentWebHost/LubanAgentWebHost.csproj` 0 错误；`dotnet test LubanAgent.Tests` **1718 通过 / 1 跳过 / 0 失败**（含新增 7 例）。
- 前端：`npx tsc --noEmit` 0 错误；`npm run build` 成功；`npm run i18n:check` 通过（2215 键、479 条提示）。

### 13.3 与设计文档的落码偏差（以代码为准）

1. **明细卡表格列**：P0 采用 4 列（构成项 / Token / 占比 / 来源），缓存命中不单独成列，而是在 Token 单元格内以小字「缓存 {tokens}」（累计 Tab）或「输入 {tokens}」（缓存 Tab）对照展示，窄屏更稳；设计 §3.2 的 5 列留待 P1 视需要恢复。
2. **缓存柱数值色**：柱体改主题绿后，柱顶数值仍沿用 `--ok`（深色 `#56d364` / 浅色 `#067647`），与绿色柱体同系且保留「缓存」语义；合计柱顶数值用 `--text` 保证双主题对比度。
3. **明细卡挂载位置**：仅 session 分支柱阵后挂载；all scope 按决策 5 不挂载、输入柱不可点。
4. **`AddItem` 未保留冗余 source 参数**：来源字段在聚合内按类别固定映射（systemChars+instructionsChars 等），DTO `Source` 直接写入，不再由调用方重复传参。

### 13.4 运行时验证与 P1 待办

- P0 接口在无审计日志的会话上返回 `available=false`，前端不展开明细卡且不阻断柱阵；端到端视觉需在有 `llm-audit-*.jsonl` 的会话上启动 WebHost 冒烟（对照 §9.3）。
- P1：逐轮落库（`DbSessionMessage` 新列 + `SaveMessageAsync`）、`TurnRow` 逐轮「输入构成」、all scope 点击下钻、技能经 Read `SKILL.md` 打标从工具结果拆分、缓存分项的供应商级精确计量。

### 13.5 深度审查修复（2026-12-18，落码后复审）

复审前端组件/样式/后端链路并对照设计 §8，修复：

| 项 | 级别 | 修复 |
|---|---|---|
| 自动刷新成功后无条件 `setBdOpen('input')`，用户在缓存 Tab 时被切回，违反 §8「保留 Tab 状态」 | 中 | 仅 `bdOpen===null`（首次自动展开）时设置；卡片已开则保留当前 Tab |
| 首次自动加载失败时卡片不挂载，错误与重试无出口，违反 §8「加载失败 + 重试」 | 中 | catch 中在未手动收起时展开错误卡（复用卡片 error/重试态）；手动关闭后不再自动弹出 |
| 可点击柱 `role=button` 缺可访问名称 | 无障碍 | 补 `aria-label="${label} ${text}"` |
| 缓存 Tab 无缓存命中时表格空白 | 体验 | 新增 `usage.breakdown.empty` / `emptyCached` 空态（14 包），`rows()` 为空时显示 |
| `summaryBars` 注释仍写「虚线描边」 | 文档一致性 | 更新为实心主题绿 + 堆叠分段说明 |
| `@container` 内 `.ws-usage-bd` 自身 padding 规则不生效（容器查询只作用于后代） | CSS | 删除无效声明，保留来源列隐藏 |

复审通过（无需改）：路由/鉴权顺序与 `/session/usage` 一致；审计写入与聚合均用 `AppContext.BaseDirectory + AuditDirectory`；审计 `session` 与 Web 会话 id 同源（`WebAgentService` 构造 `request.SessionId = resolution.SessionId` → `AutoNameAgentHost` 写入 `TokenBudgetScope`）；`purpose=turn` 过滤与主对话一致；DTO 位置参数与构造匹配；前端状态机序号丢弃过期响应、切会话重置、effect 依赖无循环；14 包 i18n 占位符一致。

遗留（P1，不阻塞 P0）：

- 后端 `UsageBreakdownService` 进程内缓存键现为 `sessionId:authoritativeInput:authoritativeCached`，与 §5.4 设计的 `sessionId + 审计文件 LastWriteTime` 不同；P0 主流程（回合结束权威总量变化即换键重扫）功能正确，边缘「权威总量不变但审计追加」60s 内命中旧缓存；静态字典无过期淘汰，长期运行条目缓慢累积，P1 随落库改用文件指纹键 + 定期清理（或 `MemoryCache`）。
- 堆叠段 `gap`/圆角在极矮柱下的视觉打磨；明细卡窄屏「表格转定义列表」未完全实现（当前 280px 隐藏来源列，无横向滚动）。
- 子代理调用口径、真实审计日志端到端冒烟（需有 `llm-audit-*.jsonl` 的会话）按 §13.4 / §9.3 执行。

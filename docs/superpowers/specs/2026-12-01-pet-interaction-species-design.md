# 设计 · 桌宠交互按物种分化 + 交互族设置项

> 状态：已裁决（用户 2026-12-01 确认：交互矩阵全部采纳、设置项取 3+1、执行方案 2）。
> 范围：`LubanAgentWebHost/web`（Web 端桌宠）。不动桌面插件、不升包版本、不发包。
> 前置事实：`CatHitZone` 只有 `nose|chin|tail|head|body` 五区（`peekTypes.ts`）；外壳每次改动都把全量 `DeskPetSettings` 下发（`DeskPet.tsx:updateOptions` 调用点）。

## 1. 目标

同一只手势，猫与狗给出**语义不同**的反应；每类手势可由用户**单独关闭**；反应的激烈程度可调。

非目标（明确不做，避免范围蔓延）：

- 不做拖拽抛掷惯性位移（需要把 `setRoam` 抽象成 `moveTo` 并与挂边/锁定位仲裁，属二期）。
- 不做鼠标引诱/追捕（同上）。
- 不新增毛皮着色器通道（现有 `furShader3d` 无“炸毛”通道）。

## 2. 交互矩阵（已裁决）

| 手势 | 猫 | 狗 | 通道 |
|---|---|---|---|
| 单击头 | 眯眼蹭手 + 呼噜 | 抬头舔手 + 摇尾 | 猫 `petHead`/`headTap`；狗 `triggerWagDemo` |
| 单击鼻 | 后仰惊讶 + 喷嚏 | 甩头喷嚏 | `triggerBoopDemo` + `playBoopSneeze` |
| 单击下巴 | 抬下巴 + 呼噜加强 | 眯眼 + 轻嗅 | 猫 `chinUntil`；狗 `triggerSniffDemo` |
| 单击背/上身 | 舔毛、蹭手 | 摇尾 + 短吠 | 猫 `play('groom')`；狗 `triggerWagDemo` + `playBark` |
| 单击肚子 | 禁区：抱臂 + 甩尾警告 | 翻肚皮（侧躺露腹）+ 摇尾 | 猫 `triggerCrossDemo`；狗 **新增** `setDogBellyUp` |
| 单击尾巴 | 甩尾警告；3 秒内 3 次 → “老吴~” | 回头追尾转圈 | 猫现有 `triggerTailPokeDemo`；狗 **新增** `triggerTailChase` |
| 双击头 | 哭 / 生气 / 逃跑（按强度档加权） | 低吼警告 | 猫现有三选一；狗 `triggerBarkDemo` |
| 双击身体 | 哈气 + 跳开 | 打滚 | 猫 `flee` + `playTailFlick(false)`；狗 **新增** `triggerRoll` |
| 长按 / 滚轮 | 呼噜渐强 | 摇尾 + 抖毛 | 猫 `setPurrIntensity`；狗 `triggerWagDemo`/`triggerShake` |
| 拖拽中 | 悬空挣扎、甩尾 | 四肢乱蹬、摇尾 | 现有 `setDragging`，引擎内按 `species` 分叉 |
| 松手落地 | 落地抖毛、甩头 | 抖水甩毛 | 猫现有 `playSoftLand`；狗 **新增** `triggerShake`（受 `dragPhysics`） |
| 拖到边缘 | 缩成一团挂边 | 探头挂边 | 现有 `setPeekEdge` |

### 2.1 已知偏离

- 猫“双击身体 = 炸毛”**降级为“哈气 + 跳开”**：`furShader3d` 没有蓬毛通道，新增通道会牵动全部毛皮材质与轮廓参数，收益不抵风险。用 `flee()`（先跑再抖）+ `playTailFlick(false)`（短促叫）表达同一情绪。
- 狗“翻肚皮”实现为**侧躺露腹**（`rotation.z ≈ 1.3rad`），不是完全仰面：四足模型的腹面朝向由躯干球包络决定，完全仰躺会让四条腿穿进地面。
- 狗被戳尾巴的现有实现（并发会话在改的 `triggerTailPokeDemo` 狗分支→低吼）语义偏“被冒犯”，本设计改为“追尾”。**该函数在并发会话的改动范围内，本设计不动它**，改用独立 `triggerTailChase`，由外壳按物种调用。

## 3. 设置项（3 开关 + 1 档位）

| 字段 | 类型 | 默认 | 作用 | 依赖 |
|---|---|---|---|---|
| `touchPet` | boolean | `true` | 长按/滚轮抚摸 | `pointerInteract` 关闭时置灰不生效 |
| `tailPrank` | boolean | `true` | 尾巴与恶作剧手势（含“老吴”连点计数） | 同上 |
| `dragPhysics` | boolean | `true` | 拖拽抖动强度 + 松手抖毛 | 独立（现状 `pointerInteract` 只管点击，不管拖拽） |
| `temperament` | `'gentle'\|'normal'\|'lively'` | `'normal'` | 单击/双击随机池权重与动作时长倍率 | 无 |

`temperament` 口径：

- `gentle`：权重偏温和项（眯眼/蹭手/摇尾/舔手），逃跑/低吼权重 ≈ 0；动作时长 ×1.2。
- `normal`：与现状等权一致；时长 ×1.0。
- `lively`：偏激烈项（跑/叫/打滚），逃跑/低吼权重上调；时长 ×0.8。

设置项**不按物种显示/隐藏**：切物种时设置页不能跳变；文案写物种中立的“抚摸互动”。

## 4. 实施要点（易错处）

1. **`loadSettings` 是逐字段白名单**（`storage.ts:146` 起）：新增字段必须同时改 `DeskPetSettings`、`DEFAULT_SETTINGS`、`loadSettings`，漏第三处新开关永远是默认值。
2. **命中细分不改 `CatHitZone`**：新增 `hitTestRegionAtClientPoint(clientX, clientY)`，返回 `{ zone, region: 'upper' | 'lower' }`。`body` 时用命中点与“躯干包围盒中线”的世界 y 比较：狗取 `dogBodyGroup`，猫取 `bodyMesh`。用包围盒而不是硬编码高度，坐姿/伏卧自动跟随。
3. **狗头不在 `dogBodyGroup` 里**（`headMount` 独立）；新增任何躯干翻滚通道都必须同步新开 `dogHeadYaw` / `dogHeadRoll`，并在 `placeHeadAndCollar` 应用，否则头会留在原地。
4. **不依赖并发会话未提交的 voice API**（`playVoice` / `setLoopVoice` / `voice.ts`）：声音只用 HEAD 已有 `playBark` / `playSoftLand` / `playTailFlick` / `setPurrIntensity`。
5. 引擎新增姿态一律走“目标值 + 每帧缓动”通道（与 `dogSitAmt` / `dogWagAmt` 同款），不在外壳直接改 `rotation`——引擎每帧重写 `catRoot`/`dogBodyGroup` 姿态。
6. i18n 按锚点插入，禁止整文件重写（并发会话在改同一批文件）。

## 5. 验证口径

- `npx tsc --noEmit` 0 错误。
- `npm run i18n:check` 14 包同键同数。
- `npm run build` exit 0。
- 预览页逐项截图：猫/狗 × 点肚子 / 双击身体 / 滚轮 / 拖拽 8 张，人工比对姿态与设置项开关效果。
- `dotnet build LubanAgent.slnx` + `dotnet test LubanAgent.Tests`（需先停 `LubanAgentWebHost` 进程）。
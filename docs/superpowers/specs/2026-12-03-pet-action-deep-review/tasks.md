# 修复任务（已批准并实施）

> 前置：`spec.md` 第 6 节审批通过。任一步骤失败即停手回滚，不叠加尝试。

## [x] T1（对应 P1）取消待机小动作通道

- 文件：`LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`
  - 在 `endPropDemos()` 附近新增公开方法 `cancelIdleAct()`：`this.idleAct = null; this.singNoteIndex = 0; this.danceBeat = -1;`。
- 文件：`LubanAgentWebHost/web/src/pet/engineAdapter.ts`
  - `play()` 开头调用 `this.engine.cancelIdleAct()`，再走现有复位逻辑。
- 验收：
  - 舔毛/抓痒/唱跳中执行 `run`/`walk`，小动作包络立即回落，无嘴型/爪部残留。
  - 唱歌中隐藏桌宠，退场只走不唱。
  - 双宠最后动作未播完即配对结束时，访客退场不再带舔毛/抓痒姿态。

## [x] T2（对应 P2）做客隐藏直接卸载

- 文件：`LubanAgentWebHost/web/src/pet/DeskPet.tsx`
  - 设置隐藏分支：进入时先记录 `wasAway = awayVisiting()`；`wasAway` 为真时不走 `playExit`，改为 `persist({ visible: false })` + `props.onExited?.()`。
  - 保留现有 `endAway({ instant: true })` 与 inviter 的 `endVisit()` 清理顺序。
- 验收：做客中关闭「显示桌宠」，不出现静止画面闪回，直接卸载且无 WebGL 残留。

## [x] T3（对应 P3）入场期间指令先取消入场

- 文件：`LubanAgentWebHost/web/src/pet/DeskPet.tsx`
  - `onPetCommand`：在 `detail.accept()` 后、`executeIntent` 前，若 `entranceActive` 为真则 `cancelEntrance()` + `setTransition(null)`。
- 验收：刷新后入场 1.6s 内输入「<名字>，跳舞」，舞蹈完整播放，不被 `finishEntrance` 落座覆盖。

## [x] T4（可选，对应 O2）睡眠状态字段对齐

- 文件：`LubanAgentWebHost/web/src/pet/engine/core/catEngine3d.ts`
  - `getSleepStatus().sleepAfterSec` 的 18 对齐为 20（或删除未使用字段）。
- 验收：`tsc --noEmit` 通过；无调用方行为变化。

## T5 验证

- [x] `node node_modules/typescript/bin/tsc --noEmit`：退出码 0，无输出
- [x] `npm run i18n:check`：通过（14 个语言包 × 1101 条）
- [x] `npm run build`：通过（vite 220 modules，12.61s；`wwwroot/index.html` 已引用新产物，`runtime-config.js` 保留）
- [ ] 手动冒烟：**未执行**——环境原因（需要登录后的运行环境与 WebGL 交互；当前会话无法复现 `spec.md` 第 5 节的四组场景）

## 实施结果

- `catEngine3d.ts`：新增 `cancelIdleAct()`（`endPropDemos` 之后）；`getSleepStatus().sleepAfterSec` 18 → 20。
- `engineAdapter.ts`：`play()` 首行调用 `cancelIdleAct()`。
- `DeskPet.tsx`：设置隐藏分支新增 `wasAway` 直接卸载；`onPetCommand` 在 `entranceActive` 时先 `cancelEntrance()` + `setTransition(null)`。

# 第三方组件声明

本仓库包含第三方开源代码与素材，按各自许可使用。以下是完整清单。

---

## KuroCat

- **许可**：MIT License
- **版权**：Copyright (c) 2026 KuroCat Contributors
- **来源**：本地参考仓库 `D:\WorkBench\Walle\KuroCat`（Tauri v2 + three.js 桌面宠物应用）
- **用途**：桌宠引擎（`LubanAgentWebHost/web/src/pet/engine/kuro/`）从该项目裁剪而来，去掉了桌面语义（键盘 / 触控板 / 手柄 / 交接动画 / 名牌 / 零食投喂入口 / 打字音效），保留猫体几何、毛发着色器、表情动作与皮肤配色。
- **修改说明**：本项目在上述代码基础上做了修改（新增步态 / 躺卧 / 吻部 / 抓痒 / 抓老鼠 / 旅游 / 访友同伴等通道，并摘除了桌面相关模块）。修改后的代码仍按 MIT 许可分发。

当前保留的源文件清单：

```
web/src/pet/engine/kuro/audio.ts
web/src/pet/engine/kuro/catEngine3d.ts
web/src/pet/engine/kuro/catSkins.ts
web/src/pet/engine/kuro/furShader3d.ts
web/src/pet/engine/kuro/math3d.ts
web/src/pet/engine/kuro/peekTypes.ts
web/src/pet/engine/kuro/tapTypes.ts
web/src/pet/engine/kuro/tube3d.ts
```

其余上游文件（`keyboard3d.ts` / `keyboardLayout.ts` / `trackpad.ts` / `macbook*` / `catNameTag*` / `tailKeyTypes.ts` / `gamepadTypes.ts` / `petInteraction.ts` / `handoverStage.ts` / `siameseHandover.ts` / `handoverLite/**` / `treatTypes.ts` / `catEngine.ts`）已整体移除，只把其中仍被主引擎引用的纯数学、几何与类型摘到上表的四个新文件里。

猫叫录音 `Assets/pet-audio/cat/happy-purr.mp3`（源文件原名 `purr.mp3`，呼噜通道的录音底本）与 `Assets/pet-audio/cat/angry-yowl.mp3`（源文件原名 `tail_poke_yowl.mp3`）经用户确认为 KuroCat 项目自有素材，随本项目一同使用。

### 猫狗叫声（CC0 公共领域）

其余叫声取自 OpenGameArt 的 CC0 素材，已转码为 24 kHz / 单声道 / 48 kbps MP3 并做响度归一（峰值约 -3.5 dBFS），**内容未做实质改动**：

`cat/scared-mew.mp3` 原先比同类一次性叫声响约 8 dB，已按同档响度重做归一，峰值约 -11.8 dBFS。各文件对应关系如下：

| 来源作品 | 作者 | 许可 | 本项目文件 |
|---------|------|------|-----------|
| [Cat purr meow](https://opengameart.org/content/cat-purr-meow) | Kerzoven | CC0 | `cat/happy-mew.mp3`、`cat/sleep-purr.mp3` |
| [Kitten mew](https://opengameart.org/content/kitten-mew) | AntumDeluge | CC0 | `cat/scared-mew.mp3` |
| [Dog sounds](https://opengameart.org/content/dog-sounds) | pauliuw | CC0 | `dog/happy-bark1.mp3`～`dog/happy-bark3.mp3`、`dog/scared-whine.mp3` |
| [Dog snarl grunt grumble](https://opengameart.org/content/dog-snarl-grunt-grumble) | qubodup | CC0 | `dog/angry-growl.mp3`、`dog/angry-grumble.mp3`、`dog/fight-snarl.mp3` |
| [80 CC0 creature SFX](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | `dog/sleep-snore.mp3`（由 `snore.ogg` 拼接为两段鼾声的循环） |

猫的嘶声、猫的打斗长嚎与猫狗呵欠没有找到合适的 CC0 录音，由 `web/src/pet/engine/kuro/audio.ts` 现场合成，不涉及第三方素材。

---

## three.js

- **许可**：MIT License
- **版权**：Copyright © 2010-2025 three.js authors
- **用途**：`LubanAgentWebHost/web` 的桌宠渲染依赖（通过 npm 引入，未修改源码）

---

## 其他 npm 依赖

`LubanAgentWebHost/web/package.json` 中声明的其余依赖（`solid-js`、`marked`、`dompurify` 等）均为 MIT 或同等宽松许可，通过 npm 正常引入，未修改源码。完整版本与许可证以各自包的 `LICENSE` 文件为准。

---

## 说明

- 本文件只用于满足开源许可的署名要求，不构成任何担保。
- KuroCat 采用 MIT 许可，允许商业使用、修改与再分发，要求保留版权声明与许可声明（即本文件与各源文件头部的版权信息）。
- 若后续发现上述素材存在第三方权利主张，只需替换对应文件，不影响架构。
# 多国语言后端化（LubanAgentWebHost）

2026-12-18 完成。界面文案与后端提示**只有一套词表、一条渲染路径、一份语言清单**，前端不再打包任何语言文件。

当前词表 **2198 键 × 14 语言**，0 缺 0 多；后端 `FailJson` 动态文案 0 处，领域层仅 `CapabilityMigrator` 一条 CLI 专用拼接不登记。B1–B5 文档里出现的 2075 键是 B 阶段基线，审查后补齐的 123 条见《审查报告》§7。

## 文档清单

| 文档 | 对应批次 | 内容 |
|---|---|---|
| [00-词表规范.md](00-词表规范.md) | B0 | 载体、键命名、占位符、语言解析、接口契约、版本与缓存 |
| [01-迁移清单.md](01-迁移清单.md) | B0 | 后端提示的统计口径、去重规则、热点文件与脚本流程 |
| [B1-后端词表基础设施.md](B1-后端词表基础设施.md) | B1 | `I18nCatalog` / `Localizer` / `/i18n/*` / 门禁与运行期配置 |
| [B2-前端词表后端化.md](B2-前端词表后端化.md) | B2 | 运行期装载、缓存、类型生成、删除 14 份 TS 词表 |
| [B3-后端提示键化.md](B3-后端提示键化.md) | B3 | gettext 风格源文索引、361 条词表、覆盖校验脚本 |
| [B4-异常-DTO与SSE.md](B4-异常-DTO与SSE.md) | B4 | `AuthException` 键与参数、权限模式/命令目录、SSE、错误兜底 |
| [B5-译文回归与收口.md](B5-译文回归与收口.md) | B5 | 14 语言全量译文的合并与校验、构建与测试回归 |
| [上线核查单.md](上线核查单.md) | 收口 | 一次性上线的删除项、验证矩阵、回滚与已知边界 |
| [审查报告-多语言后端化.md](审查报告-多语言后端化.md) | 审查 | 覆盖度盲区、已修缺陷、待键化清单与补齐方案；§7 是补齐后的收口记录 |

## 一条渲染路径

```
浏览器启动
  GET /i18n/locales                 → { defaultLocale, version, locales[] }
  GET /i18n/locale?lang=xx          → { locale, version, messages{} }   （按版本缓存）
  装载完成 → render(App)，t() 同步读内存字典

任意业务请求
  Header: X-Luban-Locale: xx
  后端 Localizer 解析：X-Luban-Locale → Accept-Language → zh-CN
  响应：{ success:false, code, message:"已按请求语言渲染", key:"err.x" }
```

## 日常维护

| 要做的事 | 改哪里 | 必跑 |
|---|---|---|
| 改/加界面文案 | `I18n/locales/*.json`（14 份同步改） | `node I18n/tools/gen-keys.mjs` → 前端 `npx tsc --noEmit` |
| 加一条后端提示 | 连接点写中文源文（gettext 风格）+ `err-messages.mjs` 登记键 | `node I18n/tools/apply-err-messages.mjs --check` |
| 加一种语言 | `LubanAgentCore/Protocol/SupportedLanguages.cs` 的 `Items` + 新增 `I18n/locales/{code}.json` | `dotnet test --filter I18nCatalogUnitTest` |
| 升级词表版本 | 无需手工改：`version` 是所有词表文件的 SHA-256 前 12 位，改内容即变 | 重启宿主 |

后端提示的调用点写法（不改 545 处调用、不留第二套 API）：

```csharp
return WebApi.FailJson(404, "工作区不存在");                                    // 中文源文，按请求语言渲染
return WebApi.FailJson(400, WebApi.L("err.dir.readFailedWithDetail", ex.Message));  // 带实参：整句进词表
```

**提示文案必须是整句字面量或整句词条。** `"前缀：" + ex.Message`、`$"…{x}…"` 这类拼接反查命中不了，`--check` 会把它们列进「动态文案待键化」。领域层（`LubanAgentCore`）抛出的中文异常同理：文案登记进词表才会翻译，否则经 `FailJson(ex.Message)` 原样透出；用 `I18n/tools/audit-core-exceptions.mjs` 查还有多少条没登记。

## 校验命令

```powershell
node LubanAgentWebHost/I18n/tools/apply-err-messages.mjs --check   # 源码中文提示覆盖率
cd LubanAgentWebHost/web; npx tsc --noEmit -p tsconfig.json; npm run build
dotnet build LubanAgentWebHost/LubanAgentWebHost.csproj -c Debug
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
```

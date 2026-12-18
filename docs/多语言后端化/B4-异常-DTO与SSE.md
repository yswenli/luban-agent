# B4 · 异常、DTO 与 SSE

状态：已完成并验证。

## 1. `AuthException`：键即中文源文 + 参数

```csharp
public AuthException(int code, string message)                                  // 原签名
public AuthException(int code, string message, params object?[] args)           // 带占位符
public object?[] Args { get; } = [];
```

- `Message` 继续放中文：CLI（`LubanAgentCli`）是中文终端，这是**长期约定**，不是兼容层。
- WebHost 统一 `WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args))`：13 处 `catch (AuthException)` 全部如此，只此一条渲染路径。
- `UserAuthService` 的三处模板化消息（锁定剩余分钟、显示名超长、密码最短长度）走 `Args`；`LoginLockoutPolicy` 增加 `LockedTemplate` / `BuildLockedTemplate`，锁定提示由「固定中文」变成模板 + 分钟数。

## 2. 权限模式显示名

- 新增 `WebSystemService.DisplayKey(mode)`，把模式映射到**已存在的 UI 键** `permission.defaultMode` / `planMode` / `acceptEditsMode` / `bypassMode`。
- 早期草案曾自造 `permissionMode.*` 键，已删除并回滚 `zh-CN.json` / `en.json` 中的重复条目——同一句文案只允许一处定义。
- `Localizer.IsKey` 认可 `permission.` 前缀，`PermissionModeDto.DisplayName` 随机下发时按请求语言渲染；`PermissionModeRules.ToDisplayName`（CLI 用）保持原样。

## 3. 框架重试分类

- 框架 `ApiErrorClassifier.GetCategoryLabel` 固定返回中文、无法注入语言，宿主自建 `api.retry.*` 键族（16 条，中文与框架原标签逐字一致）。
- `I18n/ApiRetryLabels.cs`：`Key(category)` + `Resolve(category)`（词表缺键时回落框架标签，避免出现裸键）。
- `ApiRetryScope.CreateFrame` 的 `label` 改用 `Resolve()`。

## 4. SSE

长连接建立后不再有请求上下文，语言必须**在流开始时取定**：

- `WebAgentService.StreamFramesAsync` 开头 `var locale = Localizer.Locale;`，后续所有帧用 `Localizer.Render(text, locale)`。
- 覆盖点：`ForError(CancelledMessage)`（3 处）、`ForError(failure)`、`error` 字段、「本轮已结束，请重新加载该会话查看结果」、`SessionGateway` 的 2 处 `ForError`。
- 前端收到的仍是**已渲染文案**，不需要也不应该再按语言二次处理。

## 5. 错误兜底与命令目录

- `WebApi.SafeErrorMessage`：框架 `FriendlyMessage`、配置异常文案与八个兜底分支统一经 `Localizer.T`；未登记的原样透出（外部错误不改写）。
- `WebSystemService.CommandsAsync` 的 `Description` / `Category` / `Usage` 改为 `Localizer.T(...)`，`cmd.*` 27 条进词表；`Localizer.IsKey` 增加 `cmd.` 前缀（否则以 `cmd.` 开头但不是键的文本会被误判）。

## 6. 已知边界（不翻译，写进 README）

| 项 | 原因 |
|---|---|
| 框架 `AgentApiError.FriendlyMessage` 长文案 | 在 `LuBan.AIAgent` 包内，只有 `category` 可映射；长文案保持中文 |
| `ContextGuardAgentHost`（Core）的 `state.Message` | 同上，只有分类可映射 |
| CLI 控制台输出（`Program.cs` 帮助与提示） | 终端语言按中文约定 |
| 日志、系统提示词、插件自带页面 | 不属于界面语言范围 |

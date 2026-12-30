/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：McpRegistryModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：官方 MCP Registry 条目映射出的市场条目 DTO 与异常
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

/// <summary>
/// 一个待填的环境变量（只用于提示用户要补哪些值，<c>IsSecret</c> 决定是否按密码框展示）。
/// </summary>
/// <param name="Name">变量名。</param>
/// <param name="IsRequired">是否必填（必填计入鉴权口径）。</param>
/// <param name="IsSecret">是否为密钥（只用于提示，不参与落库判断）。</param>
/// <param name="Description">上游给的说明。</param>
public sealed record McpEnvVar(string Name, bool IsRequired, bool IsSecret, string? Description);

/// <summary>
/// 市场里的一条 MCP：已经按仓库的字段口径摊平，前端不用再理解注册表结构。
/// </summary>
/// <param name="Name">注册表全名，如 <c>io.github.foo/bar</c>。</param>
/// <param name="DisplayName">展示名，取全名最后一段并首字母大写。</param>
/// <param name="Description">说明。</param>
/// <param name="Version">版本。</param>
/// <param name="RegistryType">来源形态：<c>npm</c> / <c>pypi</c> / <c>oci</c> / <c>remote</c>。</param>
/// <param name="Transport">传输：<c>stdio</c> / <c>http</c> / <c>sse</c>。</param>
/// <param name="Command">启动命令（远端为空）。</param>
/// <param name="Args">启动参数，已按 argv 切好，identifier 整体作为一个元素。</param>
/// <param name="Url">远端地址（stdio 为空）。</param>
/// <param name="Headers">远端请求头骨架：键有、值为空，等用户补。</param>
/// <param name="Environment">环境变量骨架：值一律留空。</param>
/// <param name="Auth">鉴权口径：<c>env</c> / <c>token</c> / <c>oauth</c> / <c>none</c>。</param>
/// <param name="RepositoryUrl">仓库地址。</param>
/// <param name="WebsiteUrl">站点地址。</param>
public sealed record McpMarketItem(
    string Name,
    string DisplayName,
    string Description,
    string Version,
    string RegistryType,
    string Transport,
    string Command,
    IReadOnlyList<string> Args,
    string Url,
    IReadOnlyDictionary<string, string> Headers,
    IReadOnlyList<McpEnvVar> Environment,
    string Auth,
    string RepositoryUrl,
    string WebsiteUrl);

/// <summary>
/// 一页检索结果。
/// </summary>
/// <param name="Items">本页条目（已按 name 去重）。</param>
/// <param name="NextCursor">下一页游标；null 表示没有下一页。</param>
public sealed record McpMarketPage(IReadOnlyList<McpMarketItem> Items, string? NextCursor);

/// <summary>
/// MCP 市场不可用（注册表连不上 / 返回不可解析）。
/// </summary>
public sealed class McpMarketUnavailableException(string message) : Exception(message);

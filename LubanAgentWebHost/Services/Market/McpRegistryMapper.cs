/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：McpRegistryMapper
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：官方 MCP Registry 的 servers[] 映射成能力条目字段（纯函数，可单测）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

using System.Text;
using System.Text.Json.Nodes;

/// <summary>
/// 注册表条目 → <see cref="McpMarketItem"/> 的映射规则。
/// </summary>
/// <remarks>
/// <para>
/// 注册表原始结构分两支：<c>packages[]</c>（stdio：npm / pypi / oci）与 <c>remotes[]</c>（http / sse）。
/// 这里只取第一支第一项，把 <c>identifier</c> 与参数摊成 argv，前端直接落成命令与参数数组。
/// </para>
/// <para>
/// 鉴权口径只做提示：有必填 env → <c>env</c>；远端带 headers → <c>token</c>；远端无 headers → <c>oauth</c>；
/// 否则 <c>none</c>。注册表不带任何 OAuth 元数据，宿主也没有 OAuth 支持，所以 <c>oauth</c> 只代表「导入后未必连得上」。
/// </para>
/// </remarks>
public static class McpRegistryMapper
{
    /// <summary>注册表在 <c>_meta</c> 里的官方段，用来判断是否最新版本。</summary>
    private const string OfficialMetaKey = "io.modelcontextprotocol.registry/official";

    /// <summary>
    /// 把 <c>{"servers":[...],"metadata":{"nextCursor":...}}</c> 摊成一页条目。
    /// </summary>
    /// <param name="root">响应根节点，结构不符时按空页处理，不抛异常。</param>
    /// <returns>去重后的一页；同 name 多版本保留 <c>isLatest</c> 的那条。</returns>
    public static McpMarketPage MapPage(JsonNode? root)
    {
        if (root is not JsonObject obj || obj["servers"] is not JsonArray servers)
        {
            return new McpMarketPage([], null);
        }

        var ordered = new List<string>();
        var map = new Dictionary<string, (McpMarketItem Item, bool Latest)>(StringComparer.OrdinalIgnoreCase);
        foreach (var node in servers)
        {
            if (node is not JsonObject entry)
            {
                continue;
            }

            var item = MapServer(entry["server"], entry["_meta"]);
            if (item is null)
            {
                continue;
            }

            var latest = IsLatest(entry["_meta"]);
            if (map.TryGetValue(item.Name, out var existing))
            {
                if (latest && !existing.Latest)
                {
                    map[item.Name] = (item, true);
                }

                continue;
            }

            map[item.Name] = (item, latest);
            ordered.Add(item.Name);
        }

        var items = new List<McpMarketItem>(ordered.Count);
        foreach (var name in ordered)
        {
            items.Add(map[name].Item);
        }

        return new McpMarketPage(items, ReadNextCursor(obj));
    }

    /// <summary>
    /// 单个 server 节点 → 市场条目。
    /// </summary>
    /// <param name="server">注册表的 <c>server</c> 节点。</param>
    /// <param name="meta">同级的 <c>_meta</c> 节点（本方法只用到其中的最新版本标记判定在 <see cref="MapPage"/>）。</param>
    /// <returns>既无 packages 也无 remotes 时返回 null（无从导入）。</returns>
    public static McpMarketItem? MapServer(JsonNode? server, JsonNode? meta)
    {
        _ = meta;
        if (server is not JsonObject obj)
        {
            return null;
        }

        var name = ReadString(obj, "name");
        if (string.IsNullOrWhiteSpace(name))
        {
            return null;
        }

        var repositoryUrl = obj["repository"] is JsonObject repository ? ReadString(repository, "url") ?? "" : "";
        var firstPackage = FirstObject(obj, "packages");
        var firstRemote = FirstObject(obj, "remotes");

        string registryType;
        string transport;
        var command = "";
        var url = "";
        var args = new List<string>();
        var environment = new List<McpEnvVar>();
        var headers = new Dictionary<string, string>(StringComparer.Ordinal);

        if (firstPackage is not null)
        {
            registryType = (ReadString(firstPackage, "registryType") ?? "").ToLowerInvariant();
            transport = "stdio";
            var identifier = ReadString(firstPackage, "identifier") ?? "";
            switch (registryType)
            {
                case "npm":
                    command = "npx";
                    args.Add("-y");
                    break;
                case "pypi":
                    command = "uvx";
                    break;
                case "oci":
                    command = "docker";
                    args.AddRange(["run", "-i", "--rm"]);
                    break;
                default:
                    // 注册表新增了本宿主不认识的包类型（cargo / nuget 等）：没有启动命令就无从导入
                    return null;
            }

            // 顺序是「运行器旗标 → identifier → 包参数」：npx -y <pkg> [args]，docker run -i --rm <image> [args]。
            // identifier 可能是 @scope/pkg 或带版本，整体作为一个 argv 元素，绝不按空格再拆。
            if (identifier.Length > 0)
            {
                args.Add(identifier);
            }

            foreach (var value in PositionalArguments(firstPackage))
            {
                if (!args.Contains(value))
                {
                    args.Add(value);
                }
            }

            if (firstPackage["environmentVariables"] is JsonArray variables)
            {
                foreach (var node in variables)
                {
                    if (node is not JsonObject variable)
                    {
                        continue;
                    }

                    var envName = ReadString(variable, "name");
                    if (string.IsNullOrWhiteSpace(envName))
                    {
                        continue;
                    }

                    environment.Add(new McpEnvVar(
                        envName,
                        ReadBool(variable, "isRequired"),
                        ReadBool(variable, "isSecret"),
                        ReadString(variable, "description")));
                }
            }
        }
        else if (firstRemote is not null)
        {
            registryType = "remote";
            var remoteType = (ReadString(firstRemote, "type") ?? "").ToLowerInvariant();
            transport = remoteType.Contains("sse", StringComparison.Ordinal) ? "sse" : "http";
            url = ReadString(firstRemote, "url") ?? "";
            if (firstRemote["headers"] is JsonArray headerNodes)
            {
                foreach (var node in headerNodes)
                {
                    if (node is not JsonObject header)
                    {
                        continue;
                    }

                    var headerName = ReadString(header, "name");
                    if (string.IsNullOrWhiteSpace(headerName))
                    {
                        continue;
                    }

                    headers[headerName] = ReadString(header, "value") ?? "";
                }
            }
        }
        else
        {
            return null;
        }

        var auth = environment.Any(x => x.IsRequired)
            ? "env"
            : headers.Count > 0
                ? "token"
                : firstRemote is not null ? "oauth" : "none";

        return new McpMarketItem(
            name,
            BuildDisplayName(name),
            ReadString(obj, "description") ?? "",
            ReadString(obj, "version") ?? "",
            registryType,
            transport,
            command,
            args,
            url,
            headers,
            environment,
            auth,
            repositoryUrl,
            ReadString(obj, "websiteUrl") ?? "");
    }

    /// <summary>
    /// 取 <c>_meta["io.modelcontextprotocol.registry/official"].isLatest</c>。
    /// </summary>
    private static bool IsLatest(JsonNode? meta)
        => meta is JsonObject obj
           && obj[OfficialMetaKey] is JsonObject official
           && ReadBool(official, "isLatest");

    private static string? ReadNextCursor(JsonObject root)
    {
        var value = root["metadata"] is JsonObject metadata ? ReadString(metadata, "nextCursor") : null;
        return string.IsNullOrWhiteSpace(value) ? null : value;
    }

    /// <summary>取数组里的第一个对象；不是数组或为空时返回 null。</summary>
    private static JsonObject? FirstObject(JsonObject parent, string property)
        => parent[property] is JsonArray array && array.Count > 0 && array[0] is JsonObject first ? first : null;

    /// <summary>收集 <c>runtimeArguments</c> 中 <c>type=positional</c> 的值。</summary>
    private static IEnumerable<string> PositionalArguments(JsonObject package)
    {
        if (package["runtimeArguments"] is not JsonArray list)
        {
            yield break;
        }

        foreach (var node in list)
        {
            if (node is not JsonObject argument)
            {
                continue;
            }

            if (!string.Equals(ReadString(argument, "type"), "positional", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            var value = ReadString(argument, "value");
            if (!string.IsNullOrEmpty(value))
            {
                yield return value;
            }
        }
    }

    /// <summary>
    /// 展示名：全名最后一段按 <c>-</c> / <c>_</c> 分词后每段首字母大写。
    /// </summary>
    private static string BuildDisplayName(string name)
    {
        var segments = name.Split('/');
        var words = segments[^1].Split(['-', '_'], StringSplitOptions.RemoveEmptyEntries);
        if (words.Length == 0)
        {
            return name;
        }

        var builder = new StringBuilder(name.Length);
        foreach (var word in words)
        {
            builder.Append(char.ToUpperInvariant(word[0]));
            if (word.Length > 1)
            {
                builder.Append(word, 1, word.Length - 1);
            }
        }

        return builder.Length == 0 ? name : builder.ToString();
    }

    private static string? ReadString(JsonObject node, string property)
        => node[property] is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;

    private static bool ReadBool(JsonObject node, string property)
        => node[property] is JsonValue value && value.TryGetValue<bool>(out var flag) && flag;
}

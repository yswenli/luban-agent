/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Client
*文件名：WebHostAccess
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：宿主访问门禁的令牌、入口地址与判定规则（纯逻辑，便于单测）
*
*****************************************************************************/

namespace LubanAgentCore.Client;

/// <summary>访问门禁的判定结果。</summary>
public enum WebEntryDecision
{
    /// <summary>放行，交给 MVC 正常路由。</summary>
    Allow,

    /// <summary>令牌来自地址栏，换成 Cookie 后跳回干净地址。</summary>
    Redirect,

    /// <summary>拒绝。</summary>
    Unauthorized,

    /// <summary>浏览器侧会话已过绝对上限，需要重新获取入口地址。</summary>
    Expired
}

/// <summary>
/// 宿主访问门禁的入口规则。
/// </summary>
/// <remarks>
/// <para>
/// 宿主监听全部网卡，直接放开 <c>GET /</c> 等于把整个 Agent（读写工作区、执行命令）交给同网段任何人。
/// 因此浏览器必须先登录，凭据只接受两种携带方式：地址栏 <c>?t=</c>（首次进入，换成 Cookie 后跳回干净地址）、
/// 由登录或入口令牌换来的 <c>luban_auth</c> Cookie。
/// </para>
/// <para>
/// 两类凭据分工不同：地址栏与 Cookie 只认按用户签发的 JWT（短命、活动页面自动续期、有绝对上限）；
/// <c>Authorization: Bearer</c> 只认进程内固定的宿主令牌，客户端因此不会被浏览器会话的过期时间踢下线。
/// </para>
/// </remarks>
public static class WebHostAccess
{
    /// <summary>地址栏携带令牌的参数名。</summary>
    public const string TokenQueryName = "t";

    /// <summary>短码入口的路径前缀。</summary>
    public const string EntryCodePathPrefix = "/e/";

    /// <summary>换发凭据用的 Cookie 名。</summary>
    public const string AuthCookieName = "luban_auth";

    /// <summary>健康检查路径：客户端启动器在拿到令牌前就要探活，必须免令牌。</summary>
    public const string HealthPath = "/system/health";

    /// <summary>
    /// 生成访问令牌。
    /// </summary>
    /// <remarks>宿主固定令牌与浏览器会话令牌都用它生成，两者只是有效期不同。</remarks>
    /// <returns>32 字节随机数的 Base64Url 文本（43 个字符，可直接进 URL 与 Cookie）。</returns>
    public static string CreateToken()
    {
        var bytes = System.Security.Cryptography.RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    }

    /// <summary>
    /// 校验令牌能否直接进地址栏与 <c>Set-Cookie</c> 头。
    /// </summary>
    /// <remarks>
    /// 令牌会原样写进这两处：含空格或分号会把 Cookie 截断，含换行则可能注入额外的响应头。
    /// 因此只接受 Base64Url 字符集（字母、数字、<c>-</c>、<c>_</c>），固定令牌时请照此填写。
    /// </remarks>
    /// <param name="token">待校验的令牌。</param>
    /// <returns>非空且只含 Base64Url 字符时返回 true。</returns>
    public static bool IsValidToken(string? token)
    {
        if (string.IsNullOrEmpty(token))
        {
            return false;
        }

        foreach (var ch in token)
        {
            if (!char.IsAsciiLetterOrDigit(ch) && ch != '-' && ch != '_')
            {
                return false;
            }
        }

        return true;
    }

    /// <summary>
    /// 拼出浏览器可直接打开的入口地址。
    /// </summary>
    /// <param name="baseAddress">监听地址，形如 <c>https://192.168.3.215:18080</c>。</param>
    /// <param name="token">浏览器会话令牌。</param>
    /// <returns>形如 <c>https://192.168.3.215:18080/?t=xxx</c>。</returns>
    public static string BuildEntryUrl(string baseAddress, string token)
        => $"{baseAddress.TrimEnd('/')}/?{TokenQueryName}={Uri.EscapeDataString(token)}";

    /// <summary>
    /// 拼出手机可直接打开的入口地址（本机监听的局域网地址）。
    /// </summary>
    /// <remarks>
    /// 手机上的 <c>127.0.0.1</c> 指向手机自己，所以对外入口一律取 <see cref="GetPreferredLanHost"/>。
    /// </remarks>
    /// <param name="port">本实例监听端口。</param>
    /// <param name="token">浏览器会话令牌。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://192.168.3.215:18080/?t=xxx</c>。</returns>
    public static string BuildLanEntryUrl(int port, string token, bool https = true)
        => BuildEntryUrl(BuildBaseAddress(GetPreferredLanHost(), port, https), token);

    /// <summary>
    /// 拼出本机可直接打开的入口地址。
    /// </summary>
    /// <remarks>
    /// 主机固定取 <c>127.0.0.1</c>，与自述文件里的 <c>baseAddress</c> 保持同一个 origin：
    /// 终端打印的地址、<c>--url</c>（<c>--token</c> 为兼容别名）取回的地址与客户端探活的目标由此一致，浏览器也只需记住同一个站点。
    /// </remarks>
    /// <param name="port">本实例监听端口。</param>
    /// <param name="token">浏览器会话令牌。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://127.0.0.1:18080/?t=xxx</c>。</returns>
    public static string BuildLocalEntryUrl(int port, string token, bool https)
        => BuildEntryUrl(BuildBaseAddress("127.0.0.1", port, https), token);

    /// <summary>
    /// 拼出浏览器可直接打开的短码入口地址。
    /// </summary>
    /// <remarks>
    /// 二维码里只放短码，生成矩阵的内容从约 280 字符降到 40 字符；打开后由宿主把短码换回带令牌的地址，
    /// 再走「地址栏令牌换 Cookie」的同一套门禁流程。
    /// </remarks>
    /// <param name="baseAddress">监听地址，形如 <c>https://192.168.3.215:18080</c>。</param>
    /// <param name="code">宿主进程内登记的入口短码。</param>
    /// <returns>形如 <c>https://192.168.3.215:18080/e/abc</c>。</returns>
    public static string BuildCodeEntryUrl(string baseAddress, string code)
        => $"{baseAddress.TrimEnd('/')}{EntryCodePathPrefix}{Uri.EscapeDataString(code)}";

    /// <summary>
    /// 拼出手机可直接打开的短码入口（本机监听的局域网地址）。
    /// </summary>
    /// <param name="port">本实例监听端口。</param>
    /// <param name="code">宿主进程内登记的入口短码。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://192.168.3.215:18080/e/abc</c>。</returns>
    public static string BuildLanCodeEntryUrl(int port, string code, bool https = true)
        => BuildCodeEntryUrl(BuildBaseAddress(GetPreferredLanHost(), port, https), code);

    /// <summary>
    /// 拼出每块网卡各一条的短码入口（多网卡时全部列出）。
    /// </summary>
    /// <remarks>
    /// 顺序与 <see cref="GetLanHosts"/> 一致，第一条即 <see cref="BuildLanCodeEntryUrl"/> 的结果；
    /// 一块可用网卡都没有时同样退回 <c>127.0.0.1</c>，避免调用方拿到空列表。
    /// </remarks>
    /// <param name="port">本实例监听端口。</param>
    /// <param name="code">宿主进程内登记的入口短码。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://192.168.3.215:18080/e/abc</c> 的地址列表。</returns>
    public static IReadOnlyList<string> BuildLanCodeEntryUrls(int port, string code, bool https = true)
    {
        var hosts = GetLanHosts();
        if (hosts.Count == 0)
        {
            return [BuildLanCodeEntryUrl(port, code, https)];
        }

        return hosts
            .Select(host => BuildCodeEntryUrl(BuildBaseAddress(host, port, https), code))
            .ToList();
    }

    /// <summary>
    /// 拼出本机可直接打开的短码入口。
    /// </summary>
    /// <param name="port">本实例监听端口。</param>
    /// <param name="code">宿主进程内登记的入口短码。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://127.0.0.1:18080/e/abc</c>。</returns>
    public static string BuildLocalCodeEntryUrl(int port, string code, bool https)
        => BuildCodeEntryUrl(BuildBaseAddress("127.0.0.1", port, https), code);

    /// <summary>
    /// 基地址是否指向本机环回（<c>127.0.0.1</c>、<c>localhost</c>、<c>[::1]</c>）。
    /// </summary>
    /// <remarks>
    /// 手机上的环回地址指向手机自己，这样的入口只能在本机打开；二维码生成时据此回落到局域网地址。
    /// </remarks>
    /// <param name="baseAddress">形如 <c>https://127.0.0.1:18080</c>；非法或为空按「非环回」处理。</param>
    /// <returns>主机为环回地址时返回 true。</returns>
    public static bool IsLoopbackAddress(string? baseAddress)
        => Uri.TryCreate(baseAddress, UriKind.Absolute, out var uri) && uri.IsLoopback;

    /// <summary>
    /// 拼出 <c>scheme://host:port</c> 形式的基地址。
    /// </summary>
    /// <param name="host">主机名或 IP。</param>
    /// <param name="port">端口。</param>
    /// <param name="https">是否以 HTTPS 提供服务。</param>
    /// <returns>形如 <c>https://127.0.0.1:18080</c>。</returns>
    public static string BuildBaseAddress(string host, int port, bool https)
        => $"{(https ? "https" : "http")}://{host}:{port}";

    /// <summary>
    /// 取一个适合在局域网内打开的 IPv4 地址（多网卡时取排序第一的那个）。
    /// </summary>
    /// <remarks>
    /// 排序规则见 <see cref="GetLanHosts"/>；一个都取不到时退回 <c>127.0.0.1</c>。
    /// </remarks>
    /// <returns>IPv4 文本。</returns>
    public static string GetPreferredLanHost()
    {
        var hosts = GetLanHosts();
        return hosts.Count > 0 ? hosts[0] : "127.0.0.1";
    }

    /// <summary>
    /// 取全部适合在局域网内打开的 IPv4 地址，按推荐顺序排列。
    /// </summary>
    /// <remarks>
    /// <para>
    /// 只看已启用、非环回的 IPv4，跳过虚拟网卡（VPN 的 TAP、Hyper-V/WSL、VMware、VirtualBox）
    /// 与 <c>169.254.*</c> 链路本地地址——它们的地址虽然「能连本机」，但同网段的其它设备连不上。
    /// 剩下的按私网段优先级排序（192.168 &gt; 10 &gt; 172.16-31 &gt; 其他），同一地址只保留一次。
    /// </para>
    /// <para>
    /// 多网卡的机器每块网卡都可能是访问入口，只留一个会让其它网段的机器连不上；
    /// 但这里只枚举得到本进程网络命名空间里的网卡——容器里运行时就看不到宿主机的地址。
    /// </para>
    /// </remarks>
    /// <returns>IPv4 文本列表；一块可用网卡都没有时为空。</returns>
    public static IReadOnlyList<string> GetLanHosts()
    {
        var candidates = new List<(int Rank, string Address)>();
        try
        {
            foreach (var nic in NetworkInterface.GetAllNetworkInterfaces())
            {
                if (nic.OperationalStatus != OperationalStatus.Up
                    || nic.NetworkInterfaceType == NetworkInterfaceType.Loopback
                    || IsVirtualAdapter(nic.Name, nic.Description))
                {
                    continue;
                }

                foreach (var unicast in nic.GetIPProperties().UnicastAddresses)
                {
                    if (unicast.Address.AddressFamily != System.Net.Sockets.AddressFamily.InterNetwork
                        || System.Net.IPAddress.IsLoopback(unicast.Address)
                        || IsLinkLocal(unicast.Address))
                    {
                        continue;
                    }

                    var address = unicast.Address.ToString();
                    candidates.Add((Rank(address), address));
                }
            }
        }
        catch (NetworkInformationException)
        {
            // 取不到网卡信息时按空处理，由调用方退回环回地址，不阻断启动
        }

        return candidates
            .OrderBy(static item => item.Rank)
            .ThenBy(static item => item.Address, StringComparer.Ordinal)
            .Select(static item => item.Address)
            .Distinct(StringComparer.Ordinal)
            .ToList();
    }

    /// <summary>
    /// 是否为不该出现在入口地址里的虚拟网卡。
    /// </summary>
    /// <remarks>
    /// VPN 的 TAP 适配器与 Hyper-V/WSL 的虚拟交换机会给出 <c>192.168.*</c> / <c>172.16-31.*</c> 之类的地址，
    /// 排序上会被误当成局域网；同网段的其它设备并不在这个网段里，打开就是连不上。
    /// </remarks>
    /// <param name="name">网卡名（如 <c>本地连接</c>）。</param>
    /// <param name="description">网卡描述（如 <c>TAP-Windows Adapter V9</c>）。</param>
    /// <returns>是虚拟/隧道网卡则返回 true。</returns>
    public static bool IsVirtualAdapter(string? name, string? description)
    {
        var text = $"{name} {description}";
        string[] keywords =
        [
            "TAP-Windows",
            "OpenVPN",
            "WireGuard",
            "Hyper-V",
            "WSL",
            "vEthernet",
            "VMware",
            "VirtualBox",
            "Tailscale",
            "ZeroTier",
            "Pseudo-Interface",
            "Tunnel"
        ];

        foreach (var keyword in keywords)
        {
            if (text.Contains(keyword, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    private static bool IsLinkLocal(System.Net.IPAddress address)
    {
        var bytes = address.GetAddressBytes();
        return bytes.Length == 4 && bytes[0] == 169 && bytes[1] == 254;
    }

    /// <summary>是否携带了正确的宿主固定令牌（<c>Authorization: Bearer</c>）。</summary>
    /// <param name="authorization"><c>Authorization</c> 头原值。</param>
    /// <param name="bearerToken">进程内固定的宿主令牌。</param>
    /// <returns>头里是 Bearer 且与宿主令牌一致时返回 true。</returns>
    public static bool IsBearerAuthorized(string? authorization, string? bearerToken)
        => !string.IsNullOrEmpty(bearerToken)
           && FixedEquals(ReadBearerToken(authorization), bearerToken);

    /// <summary>是否为免令牌的健康检查路径。</summary>
    /// <param name="url">请求路径。</param>
    /// <returns>是则返回 true。</returns>
    public static bool IsHealthPath(string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
        {
            return false;
        }

        var path = url.Trim();
        if (path.Length > 1)
        {
            path = path.TrimEnd('/');
        }

        return string.Equals(path, HealthPath, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>从 <c>Authorization</c> 头中取 Bearer 令牌。</summary>
    /// <param name="authorization">头原值。</param>
    /// <returns>令牌文本；头为空或不是 Bearer 时返回 null。</returns>
    public static string? ReadBearerToken(string? authorization)
    {
        if (string.IsNullOrWhiteSpace(authorization))
        {
            return null;
        }

        const string prefix = "Bearer ";
        var value = authorization.Trim();
        return value.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)
            ? Blank(value[prefix.Length..])
            : null;
    }

    /// <summary>构造换发凭据的 <c>Set-Cookie</c> 头。</summary>
    /// <remarks>
    /// 走原始头而不是 SAEA 的 <c>HttpCookie</c>：后者会把 <c>Host</c>（含端口）塞进 <c>Domain</c>，
    /// 浏览器可能整条拒收；不带 Domain 即按主机名生效，IP 访问同样可用。
    /// HTTPS 下带 <c>Secure</c>，避免凭据在明文连接上传输。
    /// </remarks>
    /// <param name="token">浏览器会话令牌（轮换后的当前值）。</param>
    /// <param name="secure">是否为 HTTPS（HTTPS 时必须带 <c>Secure</c>）。</param>
    /// <param name="maxAgeSeconds">持久化的有效秒数；为空表示会话 Cookie（关闭浏览器即失效）。</param>
    /// <returns>形如 <c>luban_auth=xxx; Path=/; HttpOnly; SameSite=Lax</c>。</returns>
    public static string BuildAuthCookie(string token, bool secure = false, int? maxAgeSeconds = null)
    {
        var cookie = $"{AuthCookieName}={token}; Path=/; HttpOnly; SameSite=Lax" + (secure ? "; Secure" : string.Empty);
        return maxAgeSeconds is > 0 ? $"{cookie}; Max-Age={maxAgeSeconds.Value}" : cookie;
    }

    /// <summary>构造清除登录 Cookie 的 <c>Set-Cookie</c> 头（登出用）。</summary>
    /// <param name="secure">是否为 HTTPS（HTTPS 时必须带 <c>Secure</c>）。</param>
    /// <returns>形如 <c>luban_auth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0</c>。</returns>
    public static string BuildClearAuthCookie(bool secure = false)
        => $"{AuthCookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" + (secure ? "; Secure" : string.Empty);

    /// <summary>去掉请求目标里的令牌参数，得到可写进 <c>Location</c> 的干净地址。</summary>
    /// <param name="relativeUrl">原始请求目标（可含查询串）。</param>
    /// <returns>形如 <c>/</c> 或 <c>/#/s/1</c> 之前的部分。</returns>
    public static string StripTokenQuery(string? relativeUrl)
    {
        if (string.IsNullOrEmpty(relativeUrl))
        {
            return "/";
        }

        var index = relativeUrl.IndexOf('?');
        var path = index < 0 ? relativeUrl : relativeUrl[..index];

        var kept = new List<string>();
        if (index >= 0)
        {
            foreach (var pair in relativeUrl[(index + 1)..].Split('&', StringSplitOptions.RemoveEmptyEntries))
            {
                var name = pair.Split('=', 2)[0];
                if (string.Equals(Uri.UnescapeDataString(name), TokenQueryName, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                kept.Add(pair);
            }
        }

        var target = path.Length == 0 ? "/" : path;
        return kept.Count == 0 ? target : $"{target}?{string.Join("&", kept)}";
    }

    /// <summary>
    /// 常数时间比对令牌：避免按字符逐位比较泄露前缀匹配长度。
    /// </summary>
    /// <param name="actual">请求带来的凭据。</param>
    /// <param name="expected">本进程令牌。</param>
    /// <returns>两者完全一致（区分大小写）时返回 true。</returns>
    internal static bool FixedEquals(string? actual, string expected)
    {
        if (string.IsNullOrEmpty(actual))
        {
            return false;
        }

        var left = System.Text.Encoding.UTF8.GetBytes(actual);
        var right = System.Text.Encoding.UTF8.GetBytes(expected);
        return left.Length == right.Length
            && System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(left, right);
    }

    private static string? Blank(string value)
    {
        var text = value.Trim();
        return text.Length == 0 ? null : text;
    }

    private static int Rank(string address)
    {
        if (address.StartsWith("192.168.", StringComparison.Ordinal)) return 0;
        if (address.StartsWith("10.", StringComparison.Ordinal)) return 1;
        if (address.StartsWith("172.", StringComparison.Ordinal) && IsPrivate172(address)) return 2;
        return 3;
    }

    private static bool IsPrivate172(string address)
    {
        var parts = address.Split('.');
        return parts.Length > 1 && int.TryParse(parts[1], out var second) && second >= 16 && second <= 31;
    }
}
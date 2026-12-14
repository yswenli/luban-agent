/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileTrash
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区删除操作的回收落点（纯逻辑，便于单测）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 删除文件 / 目录时移入的回收位置。
/// </summary>
/// <remarks>
/// <para>
/// 落点是工作区自己的运行时临时目录 <c>&lt;工作区&gt;/&lt;配置目录&gt;/temp</c>，与上传附件同族；
/// 目录本身在目录树里被默认隐藏，不会干扰浏览。
/// </para>
/// <para>
/// 条目名带时间戳与随机后缀：同一毫秒内删两个同名文件也不会互相覆盖，且按名字即可看出删除时间。
/// 该目录同时受「清理缓存」管辖，回收内容是临时性质，不作为长期备份。
/// </para>
/// </remarks>
public static class WebFileTrash
{
    /// <summary>工作区未配置 <c>ConfigPath</c> 时的默认配置目录名。</summary>
    public const string DefaultConfigDirectory = ".luban-agent";

    /// <summary>回收目录在配置目录下的相对段。</summary>
    public const string TempDirectoryName = "temp";

    /// <summary>原始文件名过长时截到的最大长度（留出时间戳与随机后缀的位置）。</summary>
    private const int MaxOriginalNameLength = 100;

    /// <summary>回收目录的绝对路径：<c>&lt;工作区&gt;/&lt;配置目录&gt;/temp</c>。</summary>
    /// <param name="workspaceRoot">工作区根目录。</param>
    /// <param name="configPath">工作区的配置目录名；空白时用 <see cref="DefaultConfigDirectory"/>。</param>
    /// <returns>回收目录绝对路径。</returns>
    public static string ResolveDirectory(string workspaceRoot, string? configPath)
    {
        var config = string.IsNullOrWhiteSpace(configPath) ? DefaultConfigDirectory : configPath.Trim();
        return Path.Combine(workspaceRoot, config, TempDirectoryName);
    }

    /// <summary>
    /// 为待删除条目生成回收路径。
    /// </summary>
    /// <param name="workspaceRoot">工作区根目录。</param>
    /// <param name="configPath">工作区的配置目录名。</param>
    /// <param name="sourceFullPath">待删除条目的绝对路径。</param>
    /// <param name="now">删除时刻（测试可注入）。</param>
    /// <param name="token">随机后缀；为空时现生成。</param>
    /// <returns>回收后的绝对路径。</returns>
    public static string BuildPath(
        string workspaceRoot,
        string? configPath,
        string sourceFullPath,
        DateTimeOffset now,
        string? token = null)
    {
        var originalName = Path.GetFileName(sourceFullPath);
        if (originalName.Length > MaxOriginalNameLength)
        {
            var extension = Path.GetExtension(originalName);
            if (extension.Length > 20) extension = string.Empty;
            originalName = originalName[..(MaxOriginalNameLength - extension.Length)] + extension;
        }

        var suffix = string.IsNullOrWhiteSpace(token) ? Guid.NewGuid().ToString("N")[..8] : token.Trim();
        var name = $"{now:yyyyMMdd-HHmmss-fff}-{suffix}-{originalName}";
        return Path.Combine(ResolveDirectory(workspaceRoot, configPath), name);
    }
}
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：ToolResultSpillStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：把超长工具结果正文落到会话工作区的临时目录，返回可读路径。
*
*      上下文里只保留头尾与路径，完整内容随时可按路径补读。
*
*****************************************************************************/

using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 工具结果落盘结果。
/// </summary>
/// <param name="TextPath">展示正文路径（按 4,000 字符折行，供分页阅读）。</param>
/// <param name="RawPath">原始正文路径（精确保留原文，供检索）。</param>
/// <param name="OriginalChars">原始正文的字符数。</param>
/// <param name="Reused">是否命中已存在的同内容文件（未重写）。</param>
public sealed record ToolResultSpillResult(string TextPath, string RawPath, int OriginalChars, bool Reused);

/// <summary>
/// 工具结果落盘存储。
/// </summary>
/// <remarks>
/// <para>
/// 目录固定为 <c>&lt;工作区根&gt;/.luban-agent/temp/tool-output/</c>，随工作区临时目录策略清理。
/// 同一 <c>callId</c> 加同一内容只落一份；内容不同则由哈希区分，不会互相覆盖。
/// </para>
/// <para>
/// 写盘失败不抛异常，返回 <c>null</c> 让调用方退化为头尾截断，不影响主流程。
/// </para>
/// </remarks>
public sealed class ToolResultSpillStore
{
    /// <summary>展示正文每行最大字符数。</summary>
    private const int WrapChars = 4_000;

    /// <summary>文件名中 callId 前缀的最大长度。</summary>
    private const int MaxCallIdLength = 64;

    /// <summary>
    /// 展示正文的 JSON 缩进选项：中文保持原样，不转成 <c>\uXXXX</c>。
    /// 默认编码器会把一个汉字写成 6 个字符，落盘文件的主要用途（Read 补读）会被放大数倍。
    /// </summary>
    private static readonly JsonSerializerOptions IndentedJsonOptions = new()
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    private static readonly UTF8Encoding Utf8NoBom = new(encoderShouldEmitUTF8Identifier: false);

    private readonly string? _outputRoot;

    /// <summary>
    /// 创建落盘存储。
    /// </summary>
    /// <param name="workspaceRoot">会话工作区根目录；空白表示不落盘。</param>
    public ToolResultSpillStore(string workspaceRoot)
    {
        _outputRoot = ResolveOutputRoot(workspaceRoot);
    }

    /// <summary>
    /// 把工具结果正文落盘；无可写根目录或内容为空时返回 <c>null</c>。
    /// </summary>
    /// <param name="callId">工具调用标识，用于文件名前缀。</param>
    /// <param name="content">工具结果正文。</param>
    /// <returns>落盘路径与字符数；失败时返回 <c>null</c>。</returns>
    public ToolResultSpillResult? TrySpill(string? callId, string? content)
    {
        if (_outputRoot is null || string.IsNullOrEmpty(content)) return null;

        try
        {
            var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(content)))
                .ToLowerInvariant()[..8];
            var prefix = Sanitize(callId);
            var fileName = prefix.Length > 0 ? $"{prefix}_{hash}" : $"sha_{hash}";

            var textPath = Path.GetFullPath(Path.Combine(_outputRoot, fileName + ".txt"));
            var rawPath = Path.GetFullPath(Path.Combine(_outputRoot, fileName + ".raw"));
            if (!IsUnderRoot(textPath) || !IsUnderRoot(rawPath)) return null;

            if (File.Exists(textPath) && File.Exists(rawPath))
            {
                return new ToolResultSpillResult(textPath, rawPath, content.Length, Reused: true);
            }

            Directory.CreateDirectory(_outputRoot);
            // 先写 raw：txt 折行后行号与原文不一致，精确检索以 raw 为准。
            File.WriteAllText(rawPath, content, Utf8NoBom);
            File.WriteAllText(textPath, FormatDisplay(content), Utf8NoBom);
            return new ToolResultSpillResult(textPath, rawPath, content.Length, Reused: false);
        }
        catch (IOException)
        {
            return null;
        }
        catch (UnauthorizedAccessException)
        {
            return null;
        }
    }

    /// <summary>解析并校验落盘根目录；越界或非法路径返回 <c>null</c>。</summary>
    private static string? ResolveOutputRoot(string? workspaceRoot)
    {
        if (string.IsNullOrWhiteSpace(workspaceRoot)) return null;

        try
        {
            var workspace = Path.GetFullPath(workspaceRoot);
            var root = Path.GetFullPath(Path.Combine(workspace, ".luban-agent", "temp", "tool-output"));
            var prefix = Path.EndsInDirectorySeparator(workspace)
                ? workspace
                : workspace + Path.DirectorySeparatorChar;
            var comparison = OperatingSystem.IsWindows()
                ? StringComparison.OrdinalIgnoreCase
                : StringComparison.Ordinal;
            return root.StartsWith(prefix, comparison) ? root : null;
        }
        catch (Exception ex) when (ex is ArgumentException or IOException or NotSupportedException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    /// <summary>校验完整文件路径仍在落盘根目录下（防路径穿越）。</summary>
    private bool IsUnderRoot(string fullPath)
    {
        var prefix = _outputRoot + Path.DirectorySeparatorChar;
        var comparison = OperatingSystem.IsWindows()
            ? StringComparison.OrdinalIgnoreCase
            : StringComparison.Ordinal;
        return fullPath.StartsWith(prefix, comparison);
    }

    /// <summary>把 callId 清洗为安全文件名前缀：只留字母、数字、下划线与连字符。</summary>
    private static string Sanitize(string? callId)
    {
        if (string.IsNullOrWhiteSpace(callId)) return string.Empty;

        var builder = new StringBuilder(Math.Min(callId.Length, MaxCallIdLength));
        foreach (var c in callId)
        {
            if (builder.Length >= MaxCallIdLength) break;
            builder.Append(char.IsAsciiLetterOrDigit(c) || c is '_' or '-' ? c : '_');
        }
        return builder.ToString();
    }

    /// <summary>
    /// 生成展示正文：JSON 可解析时先缩进；统一换行为 <c>\n</c>，再按 4,000 字符折行。
    /// </summary>
    private static string FormatDisplay(string content)
    {
        var text = content;
        try
        {
            using var document = JsonDocument.Parse(content);
            text = JsonSerializer.Serialize(document.RootElement, IndentedJsonOptions);
        }
        catch (JsonException)
        {
            // 不是 JSON 就按原文展示
        }

        text = text.Replace("\r\n", "\n", StringComparison.Ordinal).Replace('\r', '\n');
        return Wrap(text);
    }

    /// <summary>按固定字符数插入换行，避免超长单行拖慢分页阅读。</summary>
    private static string Wrap(string text)
    {
        if (text.Length <= WrapChars) return text;

        var builder = new StringBuilder(text.Length + text.Length / WrapChars + 1);
        for (var offset = 0; offset < text.Length; offset += WrapChars)
        {
            if (offset > 0) builder.Append('\n');
            builder.Append(text, offset, Math.Min(WrapChars, text.Length - offset));
        }
        return builder.ToString();
    }
}
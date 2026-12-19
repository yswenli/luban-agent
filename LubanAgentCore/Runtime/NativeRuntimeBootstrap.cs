/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Runtime
*文件名：NativeRuntimeBootstrap
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：ONNX Runtime 原生库解析：优先应用目录，禁止回退系统同名旧库
*
*****************************************************************************/

using System.Reflection;
using System.Runtime.InteropServices;

namespace LubanAgentCore.Runtime;

/// <summary>
/// 原生运行库引导。
/// </summary>
/// <remarks>
/// Microsoft.ML.OnnxRuntime 通过 <c>DllImport("onnxruntime")</c> 加载原生库。
/// Windows 自带 <c>System32\onnxruntime.dll</c>（1.17.x），如果应用目录的 1.32.x 没有进入
/// 默认探测路径，加载会静默命中旧库并报“API version 31 不支持”。这里为 OnnxRuntime
/// 程序集注册解析器，只认应用目录候选路径；缺失时给出明确异常，不做系统目录回退。
/// </remarks>
public static class NativeRuntimeBootstrap
{
    private static int _initialized;

    /// <summary>
    /// 注册 OnnxRuntime 的 DllImport 解析器（模块初始化时执行一次）。
    /// </summary>
    [System.Diagnostics.CodeAnalysis.SuppressMessage(
        "Usage",
        "CA2255:The ModuleInitializer attribute should not be used in libraries",
        Justification = "ONNX 原生库必须在任何 InferenceSession 使用前完成解析，宿主可能只引用本程序集而不经过显式入口。")]
    [ModuleInitializer]
    internal static void Initialize()
    {
        if (Interlocked.Exchange(ref _initialized, 1) == 1) return;
        NativeLibrary.SetDllImportResolver(
            typeof(Microsoft.ML.OnnxRuntime.InferenceSession).Assembly,
            ResolveOnnxRuntime);
    }

    /// <summary>
    /// 应用目录下 ONNX Runtime 的候选路径，按优先级排列。
    /// </summary>
    /// <returns>候选路径（可能不存在）。</returns>
    public static IReadOnlyList<string> CandidatePaths()
    {
        var baseDirectory = AppContext.BaseDirectory;
        var rid = RuntimeInformation.RuntimeIdentifier;
        var fileName = NativeFileName;
        var paths = new List<string>
        {
            Path.Combine(baseDirectory, fileName)
        };

        if (!string.IsNullOrWhiteSpace(rid))
        {
            paths.Add(Path.Combine(baseDirectory, "runtimes", rid, "native", fileName));
        }

        // 兼容手工把 win-x64 目录拷到非 Windows RID 构建旁的调试场景；不存在时不会命中
        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
        {
            paths.Add(Path.Combine(baseDirectory, "runtimes", "win-x64", "native", fileName));
        }

        return paths.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    /// <summary>
    /// 查找应用目录中实际存在的 ONNX Runtime 原生库。
    /// </summary>
    /// <returns>首个存在的候选路径；都不存在时为 null。</returns>
    public static string? FindLocalOnnxRuntime()
        => CandidatePaths().FirstOrDefault(File.Exists);

    private static string NativeFileName
        => RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? "onnxruntime.dll"
            : RuntimeInformation.IsOSPlatform(OSPlatform.OSX)
                ? "libonnxruntime.dylib"
                : "libonnxruntime.so";

    private static IntPtr ResolveOnnxRuntime(
        string libraryName,
        Assembly assembly,
        DllImportSearchPath? searchPath)
    {
        if (!string.Equals(libraryName, "onnxruntime", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(libraryName, "libonnxruntime", StringComparison.OrdinalIgnoreCase))
        {
            return IntPtr.Zero;
        }

        foreach (var candidate in CandidatePaths())
        {
            if (File.Exists(candidate) && NativeLibrary.TryLoad(candidate, out var handle))
            {
                return handle;
            }
        }

        throw new DllNotFoundException(
            "应用目录缺少可用的 onnxruntime.dll（要求 1.32.x）。" +
            $"候选路径：{string.Join("；", CandidatePaths())}。" +
            "不会回退到系统目录的同名旧库。");
    }
}
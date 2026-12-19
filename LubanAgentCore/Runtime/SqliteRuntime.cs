/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Runtime
*文件名：SqliteRuntime
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*当前创建时间：2026/12/19
*描述：SQLite 原生库显式初始化与状态探针
*
*****************************************************************************/

using System.Runtime.InteropServices;

namespace LubanAgentCore.Runtime;

/// <summary>
/// SQLite 原生运行库。
/// </summary>
/// <remarks>
/// Microsoft.Data.Sqlite 的静态构造函数通过反射调用 <c>Batteries_V2.Init()</c>，
/// 原生库缺失时真实异常会被 <see cref="System.Reflection.TargetInvocationException"/> 包住，
/// 日志里只剩 “Exception has been thrown by the target of an invocation.”。
/// 宿主在首次访问数据库前显式调用本类，可提前暴露 <see cref="DllNotFoundException"/> 并记录完整异常。
/// </remarks>
public static class SqliteRuntime
{
    private static readonly object Gate = new();
    private static bool _initialized;
    private static string? _version;
    private static Exception? _failure;
    private static string? _resolvedPath;

    /// <summary>
    /// 显式初始化 SQLite 原生库；幂等，可重复调用。
    /// </summary>
    public static void EnsureInitialized()
    {
        lock (Gate)
        {
            if (_initialized) return;
            _initialized = true;
            _resolvedPath = CandidatePaths().FirstOrDefault(File.Exists);
            try
            {
                SQLitePCL.Batteries_V2.Init();
                _version = SQLitePCL.raw.sqlite3_libversion().utf8_to_string();
            }
            catch (Exception ex)
            {
                _failure = ex;
                Logger.Error("SQLite 原生库初始化失败", ex);
            }
        }
    }

    /// <summary>
    /// 读取初始化状态。
    /// </summary>
    /// <returns>是否成功、SQLite 版本与初始化异常。</returns>
    public static (bool Ok, string? Version, Exception? Failure) GetState()
    {
        EnsureInitialized();
        return (_failure is null, _version, _failure);
    }

    /// <summary>实际命中的原生库路径；未找到时为 null。</summary>
    public static string? ResolvedPath
    {
        get
        {
            EnsureInitialized();
            return _resolvedPath;
        }
    }

    private static string NativeFileName
        => RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? "e_sqlite3.dll"
            : RuntimeInformation.IsOSPlatform(OSPlatform.OSX)
                ? "libe_sqlite3.dylib"
                : "libe_sqlite3.so";

    /// <summary>
    /// 应用目录下 e_sqlite3 的候选路径。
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

        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
        {
            paths.Add(Path.Combine(baseDirectory, "runtimes", "win-x64", "native", fileName));
        }

        return paths.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }
}
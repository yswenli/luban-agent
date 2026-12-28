/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：SessionRuntimeCleanup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：删除会话/工作区前卸载内存中的会话运行时（停后台 Shell 与视觉伴侣、释放会话 scope）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 删除前卸载会话运行时。
/// </summary>
/// <remarks>
/// <para>
/// 每个会话的运行时名下都可能挂着后台 Shell 进程与视觉伴侣 node 服务，它们的工作目录就在
/// <c>&lt;工作区&gt;/.luban-agent</c> 下。不先卸载就递归删该目录，Windows 的文件锁会让删除静默失败，
/// 面板也会继续指向已删目录，因此删除路径的顺序固定为「先停运行时 → 再删库/删目录」。
/// </para>
/// <para>
/// 只卸载内存里存在的运行时：不存在说明此前已被空闲清扫回收，资源当时已随 scope 释放，无需补做。
/// </para>
/// </remarks>
internal static class SessionRuntimeCleanup
{
    /// <summary>
    /// 卸载指定会话的运行时，并按工作区或用户补扫「库里已无会话行、运行时仍在内存」的条目。
    /// </summary>
    /// <param name="scope">请求作用域（用于解析单例 <see cref="SessionRuntimeManager"/>）。</param>
    /// <param name="sessionIds">待卸载的会话标识；为空集合时只做补扫。</param>
    /// <param name="workspaceId">按工作区补扫；null 时不按工作区过滤。</param>
    /// <param name="userId">按用户补扫（清空全部会话时使用）；null 时不按用户过滤。</param>
    /// <returns>实际卸载的运行时数量。</returns>
    public static async Task<int> UnloadAsync(
        DiContainer scope,
        IEnumerable<string>? sessionIds,
        string? workspaceId = null,
        string? userId = null)
    {
        ArgumentNullException.ThrowIfNull(scope);

        if (scope.GetService(typeof(SessionRuntimeManager)) is not SessionRuntimeManager runtimes) return 0;

        var targets = new HashSet<string>(StringComparer.Ordinal);
        if (sessionIds is not null)
        {
            foreach (var id in sessionIds)
            {
                if (!string.IsNullOrWhiteSpace(id)) targets.Add(id.Trim());
            }
        }

        // 补漏：会话行可能已先被别的路径清掉（例如旧的批量清空），但运行时还挂在同一工作区/用户名下
        foreach (var runtime in runtimes.GetAll())
        {
            DefaultContextState? state;
            try
            {
                // 快照里的运行时可能与空闲清扫并发回收：其 scope 已被释放时读上下文会失败，跳过即可（它本来就在被清理）
                state = runtime.Services.GetService(typeof(DefaultContextState)) as DefaultContextState;
            }
            catch (ObjectDisposedException)
            {
                continue;
            }
            catch (Exception ex)
            {
                Logger.Warn($"读取会话运行时的上下文失败，跳过补扫：{runtime.SessionId}", ex);
                continue;
            }

            if (state is null) continue;

            var matched = workspaceId is { Length: > 0 }
                ? string.Equals(state.WorkspaceId, workspaceId, StringComparison.Ordinal)
                : userId is { Length: > 0 } && string.Equals(state.UserId, userId, StringComparison.Ordinal);
            if (matched) targets.Add(runtime.SessionId);
        }

        var unloaded = 0;
        foreach (var id in targets)
        {
            if (await runtimes.UnloadAsync(id).ConfigureAwait(false)) unloaded++;
        }

        return unloaded;
    }
}

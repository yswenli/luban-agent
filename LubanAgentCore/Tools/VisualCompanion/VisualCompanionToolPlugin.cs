/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionToolPlugin
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣工具组插件（产品内置，不依赖技能脚本）
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

using System.Reflection;

/// <summary>
/// 视觉伴侣工具组插件。
/// </summary>
/// <remarks>
/// 由 <c>AgentHostBuilder.Build</c> 注册，三端共用；面板由 <see cref="IVisualCompanionServer"/>
/// 的宿主实现提供（终端/桌面是 node 服务，Web 宿主是自身端口）。实现方不可用时整组不注入——
/// 此时技能里的可视化步骤应回落到纯终端描述。
/// </remarks>
public sealed class VisualCompanionToolPlugin(IVisualCompanionServer server) : ILuBanToolPlugin
{
    /// <inheritdoc />
    public string GroupName => "visual";

    /// <inheritdoc />
    public string? Description => "视觉伴侣：浏览器面板，用于展示界面草图、架构图与方案对比";

    /// <inheritdoc />
    public IReadOnlyList<AIFunction> GetTools(DiContainer sp, ToolGroupOptions? toolsOptions = null)
    {
        var sessionContext = sp.GetService<ISessionContext>();
        // 确认服务是可选的：单测/孤立容器里没有它，此时按允许处理（与其它工具组一致）
        var confirmationService = sp.GetService<IToolConfirmationService>();
        var group = new VisualCompanionToolGroup(sessionContext, server, confirmationService);

        // 按 MethodInfo 注册：方法组委托会丢掉参数上的 [Description] 与默认值
        return
        [
            Create(group, nameof(VisualCompanionToolGroup.StartVisualCompanionAsync), "StartVisualCompanion"),
            Create(group, nameof(VisualCompanionToolGroup.StopVisualCompanionAsync), "StopVisualCompanion"),
            Create(group, nameof(VisualCompanionToolGroup.VisualCompanionStatusAsync), "VisualCompanionStatus")
        ];
    }

    private static AIFunction Create(VisualCompanionToolGroup group, string methodName, string name)
    {
        var method = typeof(VisualCompanionToolGroup)
            .GetMethod(methodName, BindingFlags.Public | BindingFlags.Instance)
            ?? throw new InvalidOperationException($"视觉伴侣工具方法缺失：{methodName}");

        return AIFunctionFactory.Create(method, group, new AIFunctionFactoryOptions { Name = name });
    }

    /// <inheritdoc />
    public bool IsEnabled(LuBanAgentOptions options) => server.IsAvailable;
}
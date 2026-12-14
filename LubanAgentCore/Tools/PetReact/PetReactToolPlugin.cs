/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.PetReact
*文件名：PetReactToolPlugin
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：桌宠互动信号工具插件——产品内置，三端共用
*
*****************************************************************************/

namespace LubanAgentCore.Tools.PetReact;

using System.Reflection;

/// <summary>
/// 桌宠互动信号工具插件。
/// </summary>
/// <remarks>
/// 由 <c>AgentHostBuilder.Build</c> 注册。PetReact 是纯信号工具，
/// 不依赖任何宿主服务（如 IVisualCompanionServer），也不需要确认门——
/// 工具调用的 intent 已经通过 SSE tool.started 帧透出给前端，
/// LLM 可在 Plan 模式、孤立容器、单测等所有场景直接调用。
/// </remarks>
public sealed class PetReactToolPlugin : ILuBanToolPlugin
{
    /// <inheritdoc />
    public string GroupName => "pet";

    /// <inheritdoc />
    public string? Description => "桌宠互动信号：当用户在对话中对桌宠说话时调用此工具，把交互意图传给桌宠面板触发对应动作。";

    /// <inheritdoc />
    public IReadOnlyList<AIFunction> GetTools(DiContainer sp, ToolGroupOptions? toolsOptions = null)
    {
        var group = new PetReactToolGroup();
        var method = typeof(PetReactToolGroup)
                         .GetMethod(nameof(PetReactToolGroup.PetReactAsync), BindingFlags.Public | BindingFlags.Instance)
                     ?? throw new InvalidOperationException("PetReact 工具方法缺失");

        return
        [
            AIFunctionFactory.Create(method, group, new AIFunctionFactoryOptions { Name = "PetReact" })
        ];
    }

    /// <inheritdoc />
    public bool IsEnabled(LuBanAgentOptions options) => true;
}

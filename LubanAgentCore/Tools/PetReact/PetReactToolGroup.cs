/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.PetReact
*文件名：PetReactToolGroup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：桌宠互动信号工具——LLM 识别到用户对桌宠说话时调用此工具，
*
*       把意图作为参数写入 SSE tool.started 帧，前端桌宠面板据此驱动动作。
*       后端不做任何业务逻辑，纯信号转发。
*
*****************************************************************************/

namespace LubanAgentCore.Tools.PetReact;

using System.ComponentModel;
using LubanAgentCore.PetSocial;

/// <summary>
/// 桌宠互动信号工具实现。
/// </summary>
/// <remarks>
/// PetReact 是「通知型」工具：工具调用的参数值（intent）已通过 SSE
/// <c>tool.started</c> 帧的 <c>arguments</c> 字段透出，前端桌宠面板直接消费即可，
/// 不等待 <c>tool.completed</c> 的返回值。本方法返回的字符串仅作为 tool.completed
/// 的收尾文本，对功能没有实际影响。
/// </remarks>
public sealed class PetReactToolGroup
{
    /// <summary>
    /// 通知桌宠执行指定交互意图。
    /// </summary>
    /// <param name="intent">
    /// 桌宠意图，取值：
    /// wake（唤醒）/ come（过来）/ sit（坐好）/ pet（抚摸）/
    /// feed（喂食）/ bath（洗澡）/ praise（表扬）/ apologize（道歉）/
    /// play（玩）/ comfort（安慰）/ sleep（去睡）/ hello（打招呼）/
    /// name_me（想取名）。
    /// </param>
    /// <returns>
    /// 桌宠面板将在 tool.started 帧到达时就触发，本返回值仅作收尾。
    /// </returns>
    [Description("通知桌宠执行指定交互。当用户在对话中对桌宠说话时先调用此工具，再给用户正常的文字回复。" +
                 "intent 取值：wake（唤醒）/ come（过来）/ sit（坐好）/ pet（抚摸）/ feed（喂食）/ bath（洗澡）/" +
                 "praise（表扬）/ apologize（道歉）/ play（玩）/ comfort（安慰）/ sleep（去睡）/ hello（打招呼）/ name_me（想取名）。")]
    public Task<ToolResult<string>> PetReactAsync(
        [Description("桌宠意图（见函数描述里的取值列表）")] string intent)
    {
        var parsed = PetIntent.Parse(intent);
        if (parsed is null)
        {
            return Task.FromResult(ToolResult.Fail<string>(
                $"未知的桌宠意图：{intent}。合法取值：{string.Join(", ", PetIntent.All)}"));
        }

        var friendly = parsed.Value switch
        {
            "wake" => "桌宠正在被唤醒～",
            "come" => "桌宠过来了～",
            "sit" => "桌宠坐好啦～",
            "pet" => "桌宠被摸了摸～",
            "feed" => "桌宠被喂食了～",
            "bath" => "桌宠去洗澡啦～",
            "praise" => "桌宠开心得摇尾巴～",
            "apologize" => "桌宠歪头看着你～",
            "play" => "桌宠准备玩啦～",
            "comfort" => "桌宠靠过来安慰你～",
            "sleep" => "桌宠准备睡觉啦～",
            "name_me" => "桌宠想有个名字～",
            "hello" => "桌宠打招呼啦～",
            _ => "桌宠收到指令～"
        };

        return Task.FromResult(ToolResult.Ok<string>(parsed.Value, friendly));
    }
}

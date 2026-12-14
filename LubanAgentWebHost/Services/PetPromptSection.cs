/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：PetPromptSection
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：桌宠 SystemPrompt 段落拼装——注入 NormalAgentProfile 默认人设的末尾，
*
*       告诉 LLM 当前用户有一只叫 X 的 Y（种类/品种），PetReact 工具可用于识别用户的
*       桌宠交互意图。纯文本拼装，不依赖框架。
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 桌宠 SystemPrompt 段落构建器。
/// </summary>
/// <remarks>
/// <para>
/// 仅在 ChatAsync 流式对话链路调用；非流式 Chat 不追加（非流式链路不装配工具）。
/// </para>
/// <para>
/// 段落文本是硬编码常量：LLM 看到的内容和 PetReactToolGroup 的 Description 参数一致，
/// 两端口径保持同步。新增/改名 intent 时要同步改这里的 intent 列表。
/// </para>
/// </remarks>
public static class PetPromptSection
{
    /// <summary>
    /// 根据桌宠档案构建 SystemPrompt 追加段落。
    /// </summary>
    /// <param name="pet">桌宠档案（非 null）。</param>
    /// <returns>完整段落文本，含前置空行。</returns>
    public static string Build(PetMineDto pet)
    {
        ArgumentNullException.ThrowIfNull(pet);

        return $@"## 用户的桌宠（仅当你判断用户在对这只宠物说话时使用）
- 名字：{pet.Name}
- 种类：{pet.Species}（cat / dog）
- 品种：{pet.Breed}

当用户消息中提到这只宠物的名字并对它说话时，请先调用 PetReact 工具，
参数 intent 填入识别到的交互意图：
  wake（唤醒）/ come（过来）/ sit（坐好）/ pet（抚摸）/
  feed（喂食）/ bath（洗澡）/ praise（表扬）/ apologize（道歉）/
  play（玩）/ comfort（安慰）/ sleep（去睡）/ hello（打招呼）/
  name_me（想取名）
工具调用后再给用户正常的文字回复。";
    }
}

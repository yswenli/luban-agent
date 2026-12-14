/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.PetSocial
*文件名：PetIntent
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：桌宠意图枚举——LLM 识别到用户对桌宠说话时，PetReact 工具传递的参数值
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

using System.Text.Json.Serialization;

/// <summary>
/// 桌宠可识别的交互意图。
/// </summary>
/// <remarks>
/// 前端桌宠面板从 PetReact 工具调用的 arguments 里读取此值，
/// 按映射表驱动引擎动作与气泡；后端不做任何业务逻辑。
/// </remarks>
[JsonConverter(typeof(PetIntentJsonConverter))]
public record PetIntent(string Value)
{
    /// <summary>唤醒：用户叫桌宠起床/醒醒。</summary>
    public static PetIntent Wake => new("wake");

    /// <summary>过来：用户让桌宠到身边来。</summary>
    public static PetIntent Come => new("come");

    /// <summary>坐好：用户让桌宠坐下。</summary>
    public static PetIntent Sit => new("sit");

    /// <summary>抚摸：用户说抱抱/摸摸。</summary>
    public static PetIntent Pet => new("pet");

    /// <summary>喂食：用户说饿/吃东西。</summary>
    public static PetIntent Feed => new("feed");

    /// <summary>洗澡：用户说洗澡/脏了。</summary>
    public static PetIntent Bath => new("bath");

    /// <summary>表扬：用户说好棒/乖。</summary>
    public static PetIntent Praise => new("praise");

    /// <summary>道歉：用户说对不起。</summary>
    public static PetIntent Apologize => new("apologize");

    /// <summary>玩耍：用户说玩/逗/踢球。</summary>
    public static PetIntent Play => new("play");

    /// <summary>安慰：用户说别哭/没事的。</summary>
    public static PetIntent Comfort => new("comfort");

    /// <summary>去睡：用户说睡觉/晚安。</summary>
    public static PetIntent Sleep => new("sleep");

    /// <summary>想取名：用户说你叫什么/没名字。</summary>
    public static PetIntent NameMe => new("name_me");

    /// <summary>打招呼：用户说哈喽/早安/你好。</summary>
    public static PetIntent Hello => new("hello");

    /// <summary>全部合法值，供白名单校验。</summary>
    public static IReadOnlyList<string> All { get; } =
    [
        "wake", "come", "sit", "pet", "feed", "bath", "praise",
        "apologize", "play", "comfort", "sleep", "name_me", "hello"
    ];

    public override string ToString() => Value;

    /// <summary>把原始字符串解析为 PetIntent；非法值返回 null，调用方应忽略。</summary>
    public static PetIntent? Parse(string? raw)
    {
        var s = (raw ?? "").Trim().ToLowerInvariant();
        return All.Contains(s) ? new PetIntent(s) : null;
    }
}

/// <summary>
/// PetIntent 的 System.Text.Json 转换器——读写裸字符串。
/// </summary>
public sealed class PetIntentJsonConverter : JsonConverter<PetIntent>
{
    public override PetIntent? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var raw = reader.GetString();
        return PetIntent.Parse(raw);
    }

    public override void Write(Utf8JsonWriter writer, PetIntent value, JsonSerializerOptions options)
    {
        writer.WriteStringValue(value.Value);
    }
}

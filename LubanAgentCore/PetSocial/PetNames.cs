/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.PetSocial
*文件名：PetNames
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠名字的规范化与校验（纯逻辑，不依赖 ORM）
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

/// <summary>
/// 桌宠名字的规范化与校验。
/// </summary>
/// <remarks>
/// <para>
/// 名字展示保留用户输入的原始大小写，查重走 <see cref="Normalize"/> 得到的小写键，
/// 因此「Tom」与「tom」视为同一名字。此处不访问数据库，便于单测直接覆盖。
/// </para>
/// <para>
/// 长度按「文本元素」（字素簇）计而不是 UTF-16 长度：emoji 与组合字符在 C# 里占 1~4 个 char，
/// 按 char 计会让一个 emoji 顶掉两个字的配额或被误判为超长。
/// </para>
/// <para>
/// 已知残余风险：只挡住不可见字符（控制/格式/代理/私用），不解决同形异码——
/// 西里尔字母「а」与拉丁字母「a」、希腊字母「ο」与拉丁「o」在视觉上相同，
/// 查重键按码位比较，故这类名字仍可注册成两个肉眼难分的名字。
/// </para>
/// </remarks>
public static class PetNames
{
    /// <summary>名字最小长度（归一化并 trim 后，按文本元素计，含两端）。</summary>
    public const int MinLength = 2;

    /// <summary>名字最大长度（归一化并 trim 后，按文本元素计，含两端）。</summary>
    public const int MaxLength = 10;

    /// <summary>
    /// 计算名字的查重键：trim 后按 <see cref="NormalizationForm.FormKC"/> 归一化再转小写；空白输入返回空串。
    /// </summary>
    /// <remarks>
    /// 采用 FormKC（兼容分解 + 复合）而非 FormC：它把全角「Ｔｏｍ」「１２３」折成半角，
    /// 否则同一名字可用全角形式绕过查重键注册成第二个名字。
    /// </remarks>
    /// <param name="name">用户输入的名字。</param>
    /// <returns>规范化后的查重键。</returns>
    public static string Normalize(string? name)
        => (name ?? "").Trim().Normalize(NormalizationForm.FormKC).ToLowerInvariant();

    /// <summary>
    /// 校验名字是否可用。
    /// </summary>
    /// <param name="name">用户输入的名字。</param>
    /// <param name="valid">校验通过时为归一化并 trim 后的名字；否则为空串。</param>
    /// <returns>合法返回 <c>true</c>，否则返回 <c>false</c>。</returns>
    public static bool TryValidate(string? name, out string valid)
    {
        valid = "";
        if (string.IsNullOrEmpty(name)) return false;

        // 先归一化再逐码位判类别：FormKC 不改变控制/格式字符的类别，
        // 故 "ab\n"、零宽空格、双向覆盖符在归一化后仍会被下面拦下。
        var normalized = name.Normalize(NormalizationForm.FormKC);

        // 逐 Rune 而不是逐 char：代理对必须整体看，否则两个孤立代理会各自漏过检查。
        foreach (var rune in normalized.EnumerateRunes())
        {
            if (!IsVisibleRune(rune)) return false;
        }

        var trimmed = normalized.Trim();

        // 全空白（含零宽之外的普通空格、NBSP）trim 后为空，说明没有一个可见字符
        if (trimmed.Length == 0) return false;

        var length = new StringInfo(trimmed).LengthInTextElements;
        if (length < MinLength || length > MaxLength) return false;

        valid = trimmed;
        return true;
    }

    /// <summary>
    /// 判断码位是否可用：不可见字符（控制、格式、代理、私用）一律拒绝。
    /// </summary>
    /// <remarks>
    /// 空白类字符（<see cref="UnicodeCategory.SpaceSeparator"/>）保留，由调用方 trim 首尾；
    /// 名字中间的空格（如「小 黑」）属于正常写法，不额外收紧。
    /// </remarks>
    private static bool IsVisibleRune(Rune rune) => Rune.GetUnicodeCategory(rune) switch
    {
        UnicodeCategory.Control => false,
        UnicodeCategory.Format => false,
        UnicodeCategory.Surrogate => false,
        UnicodeCategory.PrivateUse => false,
        _ => true,
    };
}
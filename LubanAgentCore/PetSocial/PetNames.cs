/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.PetSocial
*文件名： PetNames
*描述：桌宠名字的规范化与校验（纯逻辑，不依赖 ORM）
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

/// <summary>
/// 桌宠名字的规范化与校验。
/// </summary>
/// <remarks>
/// 名字展示保留用户输入的原始大小写，查重走 <see cref="Normalize"/> 得到的小写键，
/// 因此「Tom」与「tom」视为同一名字。此处不访问数据库，便于单测直接覆盖。
/// </remarks>
public static class PetNames
{
    /// <summary>名字最小长度（trim 后，含两端）。</summary>
    public const int MinLength = 2;

    /// <summary>名字最大长度（trim 后，含两端）。</summary>
    public const int MaxLength = 10;

    /// <summary>
    /// 计算名字的查重键：trim 后转小写；空白输入返回空串。
    /// </summary>
    /// <param name="name">用户输入的名字。</param>
    /// <returns>规范化后的查重键。</returns>
    public static string Normalize(string? name)
        => (name ?? "").Trim().ToLowerInvariant();

    /// <summary>
    /// 校验名字是否可用。
    /// </summary>
    /// <param name="name">用户输入的名字。</param>
    /// <param name="valid">校验通过时为 trim 后的原样名字；否则为空串。</param>
    /// <returns>合法返回 <c>true</c>，否则返回 <c>false</c>。</returns>
    public static bool TryValidate(string? name, out string valid)
    {
        valid = "";
        if (string.IsNullOrEmpty(name)) return false;

        // 控制字符不允许出现在名字的任何位置（包括首尾），必须先于 trim 判断，
        // 否则 "ab\n" 这类输入会被 trim 掉换行后误判为合法。
        foreach (var ch in name)
        {
            if (char.IsControl(ch)) return false;
        }

        var trimmed = name.Trim();
        if (trimmed.Length < MinLength || trimmed.Length > MaxLength) return false;

        valid = trimmed;
        return true;
    }
}

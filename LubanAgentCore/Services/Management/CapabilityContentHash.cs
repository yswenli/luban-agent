/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilityContentHash
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能目录树内容哈希（物化增量与 seed 幂等判据）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 技能目录树内容哈希。按相对路径排序后逐文件计算，路径与字节都参与，
/// 保证「同名同内容」稳定、任一文件改名/改内容都会变。
/// </summary>
public static class CapabilityContentHash
{
    /// <summary>
    /// 计算目录树哈希。
    /// </summary>
    /// <param name="files">相对路径（<c>/</c> 分隔）与原始字节。</param>
    /// <returns>64 位十六进制小写 SHA256；空集合返回空串。</returns>
    public static string Compute(IEnumerable<(string RelativePath, byte[] Content)> files)
    {
        var ordered = files
            .OrderBy(x => x.RelativePath, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (ordered.Count == 0) return "";

        using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var (relativePath, content) in ordered)
        {
            hash.AppendData(Encoding.UTF8.GetBytes(relativePath.Replace('\\', '/')));
            hash.AppendData([0]);
            hash.AppendData(content);
            hash.AppendData([0]);
        }

        return Convert.ToHexString(hash.GetHashAndReset()).ToLowerInvariant();
    }

    /// <summary>
    /// 计算附件行的哈希（文本按 UTF-8，二进制按 Base64 解码）。
    /// </summary>
    /// <param name="rows">附件行。</param>
    /// <returns>目录树哈希。</returns>
    public static string Compute(IEnumerable<DbCapabilitySkillFile> rows)
    {
        var files = rows.Select(r => (r.RelativePath, ToBytes(r)));
        return Compute(files);
    }

    /// <summary>
    /// 附件行还原为字节。
    /// </summary>
    /// <param name="row">附件行。</param>
    /// <returns>文件字节。</returns>
    public static byte[] ToBytes(DbCapabilitySkillFile row)
        => row.IsBinary
            ? Convert.FromBase64String(row.Content ?? "")
            : Encoding.UTF8.GetBytes(row.Content ?? "");
}

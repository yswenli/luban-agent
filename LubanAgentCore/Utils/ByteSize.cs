/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Utils
*文件名：ByteSize
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/13
*描述：字节数的人类可读格式化（B/KB/MB/GB/TB）
*
*****************************************************************************/

namespace LubanAgentCore.Utils;

/// <summary>
/// 字节数格式化：按 1024 进制逐级提升单位，最高到 TB。
/// </summary>
public static class ByteSize
{
    private const long Kb = 1024L;
    private const long Mb = Kb * 1024;
    private const long Gb = Mb * 1024;
    private const long Tb = Gb * 1024;

    /// <summary>
    /// 把字节数格式化为可读文本：B 取整数，KB 及以上保留 1 位小数（如 <c>512B</c>、<c>12.3KB</c>、<c>1.5GB</c>）。
    /// 负数按 0 处理；超过 TB 仍以 TB 显示（不引入更大单位）。
    /// </summary>
    /// <param name="bytes">字节数。</param>
    /// <returns>形如 <c>12.3MB</c> 的文本。</returns>
    public static string Format(long bytes)
    {
        if (bytes <= 0) return "0B";
        if (bytes < Kb) return bytes.ToString(CultureInfo.InvariantCulture) + "B";
        if (bytes < Mb) return Scaled(bytes, Kb) + "KB";
        if (bytes < Gb) return Scaled(bytes, Mb) + "MB";
        if (bytes < Tb) return Scaled(bytes, Gb) + "GB";
        return Scaled(bytes, Tb) + "TB";
    }

    private static string Scaled(long bytes, long unit)
        => (bytes / (double)unit).ToString("F1", CultureInfo.InvariantCulture);
}

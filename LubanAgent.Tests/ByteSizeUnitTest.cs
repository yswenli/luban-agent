/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ByteSizeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/13
*描述：ByteSize 单测——锁死分档边界（B/KB/MB/GB/TB）与非法输入兜底
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class ByteSizeUnitTest
{
    [TestMethod]
    [DataRow(0L, "0B")]
    [DataRow(-1L, "0B")]
    [DataRow(1L, "1B")]
    [DataRow(1023L, "1023B")]
    [DataRow(1024L, "1.0KB")]
    [DataRow(1024L * 1024 - 1, "1024.0KB")]
    [DataRow(1024L * 1024, "1.0MB")]
    [DataRow(1024L * 1024 * 1024, "1.0GB")]
    [DataRow(1024L * 1024 * 1024 * 1024, "1.0TB")]
    public void Format_UnitBoundaries(long bytes, string expected)
        => Assert.AreEqual(expected, ByteSize.Format(bytes));

    [TestMethod]
    public void Format_UsesInvariantCulture_DecimalPoint()
        => Assert.AreEqual("1.5KB", ByteSize.Format(1536));

    [TestMethod]
    public void Format_BeyondTerabyte_StaysInTerabyte()
        => Assert.AreEqual("2048.0TB", ByteSize.Format(2L * 1024 * 1024 * 1024 * 1024 * 1024));
}

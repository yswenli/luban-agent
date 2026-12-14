/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：LlmWikiPathMapperUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：知识库公共读路径脱敏纯函数测试
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class LlmWikiPathMapperUnitTest
{
    [TestMethod]
    public void 根内绝对路径_转相对并统一斜杠()
        => Assert.AreEqual("wiki/index.md", WikiPathMapper.Relative(@"C:\kb", @"C:\kb\wiki\index.md"));

    [TestMethod]
    public void 越界绝对路径_回落文件名()
        => Assert.AreEqual("secret.txt", WikiPathMapper.Relative(@"C:\kb", @"C:\other\secret.txt"));

    [TestMethod]
    public void 跨盘符绝对路径_回落文件名()
        => Assert.AreEqual("secret.txt", WikiPathMapper.Relative(@"C:\kb", @"D:\other\secret.txt"));

    [TestMethod]
    public void 已是相对路径_原样保留()
        => Assert.AreEqual("wiki/index.md", WikiPathMapper.Relative(@"C:\kb", "wiki/index.md"));
}
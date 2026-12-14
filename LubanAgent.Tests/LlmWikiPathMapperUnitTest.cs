/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： LlmWikiPathMapperUnitTest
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
    public void 已是相对路径_原样保留()
        => Assert.AreEqual("wiki/index.md", WikiPathMapper.Relative(@"C:\kb", "wiki/index.md"));
}
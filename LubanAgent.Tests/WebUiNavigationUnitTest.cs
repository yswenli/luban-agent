/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebUiNavigationUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：桌面外壳的内嵌浏览器导航规则（同源判定）回归测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class WebUiNavigationUnitTest
{
    private static readonly Uri Origin = new("https://127.0.0.1:18080");

    [TestMethod]
    public void IsSameOrigin_SameSchemeHostAndPort_ReturnsTrue()
    {
        Assert.IsTrue(WebUiNavigation.IsSameOrigin(Origin, new Uri("https://127.0.0.1:18080/#/session/1")));
    }

    [TestMethod]
    public void IsSameOrigin_DifferentPort_ReturnsFalse()
    {
        Assert.IsFalse(WebUiNavigation.IsSameOrigin(Origin, new Uri("https://127.0.0.1:18081/")));
    }

    [TestMethod]
    public void IsSameOrigin_DifferentScheme_ReturnsFalse()
    {
        Assert.IsFalse(WebUiNavigation.IsSameOrigin(Origin, new Uri("http://127.0.0.1:18080/")));
    }

    [TestMethod]
    public void IsSameOrigin_DifferentHost_ReturnsFalse()
    {
        Assert.IsFalse(WebUiNavigation.IsSameOrigin(Origin, new Uri("https://example.com/")));
    }

    [TestMethod]
    public void IsSameOrigin_RelativeAddress_ReturnsFalse()
    {
        Assert.IsFalse(WebUiNavigation.IsSameOrigin(Origin, new Uri("/assets/app.js", UriKind.Relative)));
    }
}
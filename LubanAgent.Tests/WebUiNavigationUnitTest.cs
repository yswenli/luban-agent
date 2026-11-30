/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebUiNavigationUnitTest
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
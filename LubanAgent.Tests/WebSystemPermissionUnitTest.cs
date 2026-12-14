/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebSystemPermissionUnitTest
*描述：Bootstrap 权限模式过滤（非管理员不下发 bypass）
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebSystemPermissionUnitTest
{
    [TestMethod]
    public void FilterPermissionModes_HidesBypassForNonAdmin()
    {
        var userModes = WebSystemService.FilterPermissionModes(false).Select(mode => mode.Key).ToList();
        var adminModes = WebSystemService.FilterPermissionModes(true).Select(mode => mode.Key).ToList();

        CollectionAssert.Contains(adminModes, "bypass");
        Assert.IsFalse(userModes.Contains("bypass", StringComparer.Ordinal));
    }
}
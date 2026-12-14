/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebSystemPermissionUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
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
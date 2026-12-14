/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： VisualCompanionOwnershipUnitTest
*描述：视觉伴侣面板归属判定
*
*****************************************************************************/

using LubanAgentWebHost.Controllers;

namespace LubanAgent.Tests;

[TestClass]
public class VisualCompanionOwnershipUnitTest
{
    [TestMethod]
    [DataRow("alice", "alice", false, true)]
    [DataRow("alice", "bob", false, false)]
    [DataRow("", "alice", false, false)]
    [DataRow("", "alice", true, true)]
    [DataRow("alice", "bob", true, true)]
    public void CanAccessPanel_RequiresOwnerOrBearer(string owner, string viewer, bool bearer, bool expected)
        => Assert.AreEqual(expected, VisualCompanionController.CanAccessPanel(owner, viewer, bearer));
}
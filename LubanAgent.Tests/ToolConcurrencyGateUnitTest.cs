/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ToolConcurrencyGateUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：文件类工具串行策略与闸门：策略分类、同资源串行、不同资源互不阻塞。
*
*****************************************************************************/

using LuBan.AIAgent.Hosting;

namespace LubanAgent.Tests;

[TestClass]
public class ToolConcurrencyGateUnitTest
{
    [TestMethod]
    public void 串行策略_文件脚本与Git命中()
    {
        foreach (var name in new[]
                 {
                     "Read", "Write", "Edit", "MultiEdit", "LS", "Glob", "Grep",
                     "DeleteFile", "CreateDirectory", "CopyFile", "MoveFile", "GetFileInfo",
                     "Bash", "BashOutput", "KillShell", "RunLua", "RunPython",
                     "GitCommit", "GitPull", "EnterWorktree", "WorktreeStatus"
                 })
        {
            Assert.IsTrue(ToolConcurrencyPolicy.RequiresSerialization(name), name);
        }
    }

    [TestMethod]
    public void 串行策略_非文件工具保持并发()
    {
        foreach (var name in new[] { "TaskSubAgent", "TodoWrite", "WebFetch", "Skill", "AskUserQuestion", "MemorySave" })
        {
            Assert.IsFalse(ToolConcurrencyPolicy.RequiresSerialization(name), name);
        }
    }

    [TestMethod]
    public async Task 串行闸门_同资源一次只放行一个()
    {
        var first = await ToolConcurrencyGate.AcquireAsync("D:\\workspace-a", CancellationToken.None);
        var secondTask = ToolConcurrencyGate.AcquireAsync("D:\\workspace-a", CancellationToken.None).AsTask();

        await Task.Delay(50);
        Assert.IsFalse(secondTask.IsCompleted, "同资源应等待前一个租约释放");

        first.Dispose();
        using var second = await secondTask.WaitAsync(TimeSpan.FromSeconds(2));
    }

    [TestMethod]
    public async Task 串行闸门_不同资源互不阻塞()
    {
        using var first = await ToolConcurrencyGate.AcquireAsync("D:\\workspace-a", CancellationToken.None);
        using var second = await ToolConcurrencyGate
            .AcquireAsync("D:\\workspace-b", CancellationToken.None)
            .AsTask()
            .WaitAsync(TimeSpan.FromSeconds(2));
    }
}
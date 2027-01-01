/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentHomeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/25
*描述：用户级数据根目录（~/.luban-agent）解析与各外部文件落点回归测试
*
*****************************************************************************/

using System.Runtime.Versioning;
using LubanAgentCore.Infrastructure;

namespace LubanAgent.Tests;

[TestClass]
public class AgentHomeUnitTest
{
    [TestMethod]
    public void Root_IsUserProfileLubanAgent()
    {
        Assert.IsTrue(Path.IsPathRooted(AgentHome.Root), AgentHome.Root);

        // 支持 LUBAN_AGENT_HOME 覆盖（测试/便携部署隔离），覆盖时按覆盖值断言
        var overridden = Environment.GetEnvironmentVariable(AgentHome.HomeEnvironmentVariable);
        if (string.IsNullOrWhiteSpace(overridden))
        {
            Assert.AreEqual(".luban-agent", Path.GetFileName(AgentHome.Root));
        }
        else
        {
            Assert.AreEqual(
                Path.TrimEndingDirectorySeparator(Path.GetFullPath(overridden.Trim())),
                AgentHome.Root,
                $"{AgentHome.HomeEnvironmentVariable} 覆盖后根目录应等于覆盖值");
        }
    }

    [TestMethod]
    public void AllExternalPaths_AreUnderRoot()
    {
        var paths = new[]
        {
            AgentHome.ConfigFile,
            AgentHome.UsersDirectory,
            AgentHome.ModelsDirectory,
            AgentHome.DatabasePath,
            AgentHome.LocalMemoryDatabasePath,
            AgentHome.PluginsDirectory,
            AgentHome.PluginsStateFile,
            AgentHome.PluginsStateDirectory,
            AgentHome.WebHostDirectory,
            AgentHome.WebPluginsDirectory,
            AgentHome.WebPluginStateFile,
            AgentHome.PrdReceiptDirectory,
            AgentHome.WebHostInfoFile,
            AgentHome.WebHostCertificateFile,
        };

        foreach (var path in paths)
        {
            Assert.IsTrue(IsUnder(path, AgentHome.Root), $"{path} 应位于 {AgentHome.Root} 之下");
        }
    }

    [TestMethod]
    public void StorageDefaults_AreUnderRoot()
    {
        var defaults = new[]
        {
            LubanAgentWebHost.Hosting.WebPluginPaths.DefaultWebPluginsRoot,
            LubanAgentWebHost.Hosting.WebPluginPaths.DefaultStateFilePath,
            LubanAgentWebHost.Services.Init.InitTaskStore.DefaultFilePath(),
            LubanAgentWebHost.Services.Init.ProjectInitStore.DefaultFilePath(),
            LubanAgentWebHost.Services.TaskDetail.TaskSessionStore.DefaultFilePath(),
            LubanAgentWebHost.Services.Prd.PrdReceiptStore.DefaultRoot,
            LubanAgentWebHost.Hosting.WebHostTls.DefaultCertificatePath,
        };

        foreach (var path in defaults)
        {
            Assert.IsTrue(IsUnder(path, AgentHome.Root), $"{path} 应位于 {AgentHome.Root} 之下");
        }
    }

    [TestMethod]
    [UnsupportedOSPlatform("windows")]
    public void ApplyPrivatePermissions_OnUnix_SetsOwnerOnly()
    {
        if (OperatingSystem.IsWindows())
        {
            Assert.Inconclusive("Windows 使用用户目录 ACL，不测试 Unix 模式");
        }

        var root = Path.Combine(Path.GetTempPath(), "luban-perm-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        var file = Path.Combine(root, "secret.txt");
        File.WriteAllText(file, "x");
        try
        {
            AgentHome.ApplyPrivatePermissions(root, directory: true);
            AgentHome.ApplyPrivatePermissions(file, directory: false);

            Assert.AreEqual(
                UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute,
                File.GetUnixFileMode(root));
            Assert.AreEqual(
                UnixFileMode.UserRead | UnixFileMode.UserWrite,
                File.GetUnixFileMode(file));
        }
        finally
        {
            File.SetUnixFileMode(root, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
            Directory.Delete(root, recursive: true);
        }
    }

    [TestMethod]
    public void TryResolveSqliteDataSource_RewritesRelativePath()
    {
        var rewritten = AgentHome.TryResolveSqliteDataSource(
            "Data Source=./luban-ai-agent.db;Cache=Shared", out var resolved);

        Assert.IsTrue(rewritten);
        StringAssert.Contains(resolved!, AgentHome.DatabasePath);
        StringAssert.Contains(resolved!, "Cache=Shared");
    }

    [TestMethod]
    public void TryResolveSqliteDataSource_KeepsAbsolutePath()
    {
        var absolute = Path.Combine(Path.GetTempPath(), "custom.db");
        var rewritten = AgentHome.TryResolveSqliteDataSource(
            $"Data Source={absolute};Cache=Shared", out var resolved);

        Assert.IsFalse(rewritten);
        Assert.AreEqual($"Data Source={absolute};Cache=Shared", resolved);
    }

    [TestMethod]
    public void TryResolveSqliteDataSource_IgnoresMissingConnection()
    {
        Assert.IsFalse(AgentHome.TryResolveSqliteDataSource(null, out _));
        Assert.IsFalse(AgentHome.TryResolveSqliteDataSource(string.Empty, out _));
    }

    private static bool IsUnder(string path, string root)
    {
        var fullPath = Path.TrimEndingDirectorySeparator(Path.GetFullPath(path));
        var fullRoot = Path.TrimEndingDirectorySeparator(Path.GetFullPath(root));
        return fullPath.Equals(fullRoot, StringComparison.OrdinalIgnoreCase)
               || fullPath.StartsWith(fullRoot + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase);
    }
}
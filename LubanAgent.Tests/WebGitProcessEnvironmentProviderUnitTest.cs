/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebGitProcessEnvironmentProviderUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：Agent git 工具的凭据环境提供者（早期返回语义，不依赖数据库）
*
*****************************************************************************/

using LuBan.AIAgent.Tools.Git;
using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class WebGitProcessEnvironmentProviderUnitTest
{
    private readonly WebGitProcessEnvironmentProvider _provider = new();

    [TestMethod]
    public async Task CreateAsync_NoSessionUser_ReturnsNull()
    {
        Assert.IsNull(await _provider.CreateAsync(new GitProcessRequest(
            null, Path.GetTempPath(), "https://codeup.aliyun.com/tjc/x.git")));
        Assert.IsNull(await _provider.CreateAsync(new GitProcessRequest(
            "  ", Path.GetTempPath(), "https://codeup.aliyun.com/tjc/x.git")));
    }

    [TestMethod]
    public async Task CreateAsync_NonHttpsRemote_ReturnsNull()
    {
        Assert.IsNull(await _provider.CreateAsync(new GitProcessRequest(
            "u1", Path.GetTempPath(), "git@codeup.aliyun.com:tjc/x.git")));
        Assert.IsNull(await _provider.CreateAsync(new GitProcessRequest(
            "u1", Path.GetTempPath(), "http://codeup.aliyun.com/tjc/x.git")));
    }

    [TestMethod]
    public async Task CreateAsync_NoRemoteAndNotARepository_ReturnsNull()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-git-env-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            Assert.IsNull(await _provider.CreateAsync(new GitProcessRequest("u1", dir, null)));
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { }
        }
    }

    [TestMethod]
    public async Task CreateAsync_WithSavedCredential_ReturnsEnvironmentAndCleansUp()
    {
        var original = WebGitProcessEnvironmentProvider.CredentialLookup;
        WebGitProcessEnvironmentProvider.CredentialLookup =
            (userId, scheme, host, port) => Task.FromResult<DbGitCredential?>(new DbGitCredential
            {
                UserId = userId,
                Scheme = scheme,
                Host = host,
                Port = port,
                UserName = "tjc-dev",
                Secret = "token-123",
            });
        try
        {
            var environment = await _provider.CreateAsync(new GitProcessRequest(
                "u1", Path.GetTempPath(), "https://codeup.aliyun.com/tjc/x.git"));

            Assert.IsNotNull(environment);
            Assert.AreEqual("0", environment.Environment["GIT_TERMINAL_PROMPT"]);
            var configPath = environment.Environment["GIT_CONFIG_GLOBAL"];
            Assert.IsTrue(File.Exists(configPath), "应生成一次性 gitconfig");
            StringAssert.Contains(
                await File.ReadAllTextAsync(configPath),
                "extraHeader = Authorization: Basic ");

            StringAssert.Contains(environment.SanitizeOutput("rejected token-123"), "***");

            environment.Dispose();
            Assert.IsFalse(File.Exists(configPath), "释放后应删除临时配置");
        }
        finally
        {
            WebGitProcessEnvironmentProvider.CredentialLookup = original;
        }
    }
}
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitCredentialScopeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：GitCredentialScope 测试（临时凭据配置生成 / 匿名回落 / 输出脱敏）
*
*****************************************************************************/

using System.Text;

namespace LubanAgent.Tests;

[TestClass]
public class GitCredentialScopeUnitTest
{
    private static GitUrlInfo HttpsUrl(int port = 443) => new(
        "https://codeup.aliyun.com/tjc/TJCES/TJCES-Mixed.git",
        GitUrlKind.Https,
        "https",
        "codeup.aliyun.com",
        port,
        null);

    [TestMethod]
    public async Task CreateAsync_HttpsWithCredential_WritesBasicHeaderAndDeletesOnDispose()
    {
        var scope = await GitCredentialScope.CreateAsync(HttpsUrl(), "tjc-dev", "token-123");

        Assert.IsNotNull(scope);
        Assert.IsTrue(File.Exists(scope.ConfigPath));

        var config = await File.ReadAllTextAsync(scope.ConfigPath);
        StringAssert.Contains(config, "[http \"https://codeup.aliyun.com/\"]");
        var basic = Convert.ToBase64String(Encoding.UTF8.GetBytes("tjc-dev:token-123"));
        StringAssert.Contains(config, "\textraHeader = Authorization: Basic " + basic);

        var configPath = scope.ConfigPath;
        scope.Dispose();
        Assert.IsFalse(File.Exists(configPath));
    }

    [TestMethod]
    public async Task CreateAsync_NonDefaultPort_IncludesPortInOrigin()
    {
        var scope = await GitCredentialScope.CreateAsync(HttpsUrl(8443), "tjc-dev", "token-123");

        Assert.IsNotNull(scope);
        var config = await File.ReadAllTextAsync(scope.ConfigPath);
        StringAssert.Contains(config, "[http \"https://codeup.aliyun.com:8443/\"]");

        scope.Dispose();
    }

    [TestMethod]
    public async Task CreateAsync_MissingSecretOrUnsupportedUrl_ReturnsNull()
    {
        Assert.IsNull(await GitCredentialScope.CreateAsync(HttpsUrl(), "tjc-dev", null));
        Assert.IsNull(await GitCredentialScope.CreateAsync(HttpsUrl(), null, "token-123"));
        Assert.IsNull(await GitCredentialScope.CreateAsync(null, "tjc-dev", "token-123"));

        var ssh = new GitUrlInfo(
            "git@codeup.aliyun.com:tjc/TJCES.git",
            GitUrlKind.Ssh,
            "ssh",
            "codeup.aliyun.com",
            22,
            "git");
        Assert.IsNull(await GitCredentialScope.CreateAsync(ssh, "tjc-dev", "token-123"));
    }

    [TestMethod]
    public void Sanitize_ReplacesSecretBasicHeaderAndUrlUserInfo()
    {
        var basic = Convert.ToBase64String(Encoding.UTF8.GetBytes("tjc-dev:token-123"));
        var text = $"token-123 {basic} https://tjc-dev:token-123@codeup.aliyun.com/x.git";

        var sanitized = GitCredentialScope.Sanitize(text, "tjc-dev", "token-123");

        Assert.IsFalse(sanitized.Contains("token-123", StringComparison.Ordinal));
        Assert.IsFalse(sanitized.Contains(basic, StringComparison.Ordinal));
        StringAssert.Contains(sanitized, "https://***@codeup.aliyun.com/x.git");
    }
}
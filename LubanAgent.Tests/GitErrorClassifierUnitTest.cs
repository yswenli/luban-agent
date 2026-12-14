/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitErrorClassifierUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：git 失败原因归类：本机目录权限不得误判成仓库认证
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// git stderr 归类：建目录 / 写文件被拒属于本机权限，同时仍要识别真正的认证、网络与超时问题。
/// </summary>
[TestClass]
public class GitErrorClassifierUnitTest
{
    [TestMethod]
    [DataRow("fatal: could not create work tree dir '/data/work/tjces': Permission denied")]
    [DataRow("fatal: could not create directory '/data/work/tjces/.git': Permission denied")]
    [DataRow("fatal: could not create leading directories of '/data/work/tjces/.git': Permission denied")]
    [DataRow("error: unable to create file README.md: Permission denied\nfatal: unable to checkout working tree")]
    public void Classify_目录或文件写入被拒_归为本机权限(string stderr)
        => Assert.AreEqual(GitFailureKind.Permission, GitErrorClassifier.Classify(stderr, null, false));

    [TestMethod]
    [DataRow("fatal: Authentication failed for 'https://codeup.example.com/group/repo.git/'")]
    [DataRow("fatal: could not read Username for 'https://codeup.example.com': terminal prompts disabled")]
    [DataRow("remote: HTTP Basic: Access denied\nfatal: Authentication failed")]
    [DataRow("The requested URL returned error: 403")]
    [DataRow("git@git.example.com: Permission denied (publickey).")]
    public void Classify_认证失败_仍归为认证(string stderr)
        => Assert.AreEqual(GitFailureKind.Auth, GitErrorClassifier.Classify(stderr, null, false));

    [TestMethod]
    public void Classify_仓库不存在()
        => Assert.AreEqual(
            GitFailureKind.NotFound,
            GitErrorClassifier.Classify("remote: Repository not found.", null, false));

    [TestMethod]
    public void Classify_网络失败()
        => Assert.AreEqual(
            GitFailureKind.Network,
            GitErrorClassifier.Classify(
                "fatal: unable to access 'https://git.example.com/group/repo.git/': Could not resolve host: git.example.com",
                null,
                false));

    [TestMethod]
    public void Classify_超时优先()
        => Assert.AreEqual(
            GitFailureKind.Timeout,
            GitErrorClassifier.Classify("fatal: could not create work tree dir 'x': Permission denied", null, true));

    [TestMethod]
    public void ToReason_权限失败_回传前端可分支的reason()
        => Assert.AreEqual("git-permission", GitErrorClassifier.ToReason(GitFailureKind.Permission));
}
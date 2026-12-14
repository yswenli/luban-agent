/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：PetAssetControllerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：桌宠音频下发端点的命名规则、路径安全与 MIME 类型
*
*****************************************************************************/

using LubanAgentWebHost.Controllers;
using SAEA.MVC.Results;

namespace LubanAgent.Tests;

/// <summary>
/// 音频端点只接受「物种-情绪-变体」形状的名字（如 <c>cat-happy-mew</c>），
/// 其余名字必须 404（不暴露任意路径），命中时显式下发 audio/mpeg（静态通道不给 .mp3 配 MIME）。
/// </summary>
[TestClass]
public class PetAssetControllerUnitTest
{
    private static PetController Create() => new();

    [TestMethod]
    public void Asset_UnknownOrIllegalName_ReturnsNotFound()
    {
        foreach (var name in new[]
                 {
                     // 旧命名已废弃
                     "purr", "tail_poke_yowl",
                     // 缺少物种前缀 / 物种不在允许范围
                     "cat", "happy-mew", "bird-happy-mew",
                     // 目录穿越与扩展名注入
                     "../cat-happy-mew", "cat/../../secret", "cat\\happy", "cat-happy-mew.mp3",
                     "cat-../dog", "..", "cat-happy.mew",
                     // 空串与空白
                     "", "   ",
                 })
        {
            var result = Create().Asset(name);
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status, $"非法名字 {name} 必须 404");
        }
    }

    [TestMethod]
    public void Asset_NullName_ReturnsNotFound()
    {
        var result = Create().Asset(null);
        Assert.IsInstanceOfType<ContentResult>(result);
        Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status);
    }

    [TestMethod]
    public void Asset_ValidExistingFile_ServesMpeg()
    {
        // 素材由 csproj 的 Assets\pet-audio\**\*.mp3 递归链接拷到输出目录 wwwroot/pet-audio；
        // 这里在测试输出目录落一个占位文件，保证用例不依赖真实素材的拷贝时机。
        var dir = Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio", "cat");
        Directory.CreateDirectory(dir);
        var file = Path.Combine(dir, "happy-mew.mp3");
        var wrote = false;
        if (!File.Exists(file))
        {
            File.WriteAllBytes(file, [0x49, 0x44, 0x33]);
            wrote = true;
        }

        try
        {
            // 名字大小写不敏感：统一转小写后再拼路径
            foreach (var name in new[] { "cat-happy-mew", "CAT-HAPPY-MEW", " cat-happy-mew " })
            {
                var result = Create().Asset(name);
                Assert.IsInstanceOfType<FileResult>(result);
                var fileResult = (FileResult)result;
                Assert.AreEqual("audio/mpeg", fileResult.ContentType);
                Assert.AreEqual(System.Net.HttpStatusCode.OK, fileResult.Status);
            }
        }
        finally
        {
            if (wrote)
            {
                File.Delete(file);
            }
        }
    }

    [TestMethod]
    public void Asset_ValidNameMissingFile_ReturnsNotFound()
    {
        var file = Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio", "dog", "sleep-snore.mp3");
        if (!File.Exists(file))
        {
            // 本来就不存在，直接断言；存在时先挪走再还原，避免影响其它用例。
            var result = Create().Asset("dog-sleep-snore");
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status);
            return;
        }

        var backup = file + ".bak";
        File.Move(file, backup);
        try
        {
            var result = Create().Asset("dog-sleep-snore");
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status);
        }
        finally
        {
            File.Move(backup, file);
        }
    }
}
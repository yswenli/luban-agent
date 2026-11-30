/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： PetAssetControllerUnitTest
*描述：桌宠音频下发端点的白名单与 MIME 类型
*
*****************************************************************************/

using LubanAgentWebHost.Controllers;
using SAEA.MVC.Results;

namespace LubanAgent.Tests;

/// <summary>
/// 音频端点只按固定白名单找文件，白名单外的名字必须 404（不暴露任意路径），
/// 命中时显式下发 audio/mpeg（静态通道不给 .mp3 配 MIME）。
/// </summary>
[TestClass]
public class PetAssetControllerUnitTest
{
    private static PetAssetController Create() => new();

    [TestMethod]
    public void Asset_UnknownName_ReturnsNotFound()
    {
        foreach (var name in new[] { "handover_yowl", "not-exist", "purr.mp3", "../purr", "" })
        {
            var result = Create().Asset(name);
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status, $"白名单外的 {name} 必须 404");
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
    public void Asset_WhitelistedExistingFile_ServesMpeg()
    {
        // 白名单文件由 csproj 的 Assets\pet-audio\*.mp3 链接拷到输出目录 wwwroot/pet-audio；
        // 这里在测试输出目录落一个占位文件，保证用例不依赖真实素材的拷贝时机。
        var dir = Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio");
        Directory.CreateDirectory(dir);
        var file = Path.Combine(dir, "purr.mp3");
        var wrote = false;
        if (!File.Exists(file))
        {
            File.WriteAllBytes(file, [0x49, 0x44, 0x33]);
            wrote = true;
        }

        try
        {
            var result = Create().Asset("purr");
            Assert.IsInstanceOfType<FileResult>(result);
            var fileResult = (FileResult)result;
            Assert.AreEqual("audio/mpeg", fileResult.ContentType);
            Assert.AreEqual(System.Net.HttpStatusCode.OK, fileResult.Status);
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
    public void Asset_WhitelistedMissingFile_ReturnsNotFound()
    {
        var dir = Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio");
        var file = Path.Combine(dir, "tail_poke_yowl.mp3");
        if (!File.Exists(file))
        {
            // 本来就不存在，直接断言；存在时先挪走再还原，避免影响其它用例。
            var result = Create().Asset("tail_poke_yowl");
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status);
            return;
        }

        var backup = file + ".bak";
        File.Move(file, backup);
        try
        {
            var result = Create().Asset("tail_poke_yowl");
            Assert.IsInstanceOfType<ContentResult>(result);
            Assert.AreEqual(System.Net.HttpStatusCode.NotFound, ((ContentResult)result).Status);
        }
        finally
        {
            File.Move(backup, file);
        }
    }
}
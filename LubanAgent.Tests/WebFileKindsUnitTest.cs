/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileKindsUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/16
*描述：工作区文件预览的类型白名单与体积上限
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileKindsUnitTest
{
    [TestMethod]
    [DataRow("README.md")]
    [DataRow("logs/agent.log")]
    [DataRow("notes.txt")]
    [DataRow("src/Program.cs")]
    [DataRow("web/src/lib/markdown.ts")]
    [DataRow("appsettings.json")]
    [DataRow("Dockerfile")]
    [DataRow(".gitignore")]
    [DataRow("page.html")]
    [DataRow("index.htm")]
    public void Classify_TextFiles_ReturnText(string path)
    {
        Assert.AreEqual(WebFilePreviewKind.Text, WebFileKinds.Classify(path, out var contentType));
        Assert.AreEqual(WebFileKinds.TextContentType, contentType);
    }

    [TestMethod]
    [DataRow("diagram.svg")]
    public void Classify_Svg_IsTextNotImage(string path)
    {
        // 同源直出 SVG 会让其中的脚本以本页权限执行，故按源码文本展示
        Assert.AreEqual(WebFilePreviewKind.Text, WebFileKinds.Classify(path, out _));
    }

    [TestMethod]
    [DataRow("assets/screenshot.png", "image/png")]
    [DataRow("assets/photo.JPG", "image/jpeg")]
    [DataRow("assets/anim.gif", "image/gif")]
    [DataRow("assets/pic.webp", "image/webp")]
    [DataRow("assets/icon.ico", "image/x-icon")]
    public void Classify_Images_ReturnImageWithContentType(string path, string expected)
    {
        Assert.AreEqual(WebFilePreviewKind.Image, WebFileKinds.Classify(path, out var contentType));
        Assert.AreEqual(expected, contentType);
    }

    [TestMethod]
    [DataRow("tool.exe")]
    [DataRow("archive.zip")]
    [DataRow("data.db")]
    [DataRow("lib.dll")]
    [DataRow("MakefileX")]
    [DataRow("no-extension")]
    public void Classify_UnknownFormats_AreUnsupported(string path)
    {
        Assert.AreEqual(WebFilePreviewKind.Unsupported, WebFileKinds.Classify(path, out var contentType));
        Assert.AreEqual(string.Empty, contentType);
    }

    [TestMethod]
    public void Classify_BlankInput_IsUnsupported()
    {
        Assert.AreEqual(WebFilePreviewKind.Unsupported, WebFileKinds.Classify(null, out _));
        Assert.AreEqual(WebFilePreviewKind.Unsupported, WebFileKinds.Classify("   ", out _));
    }

    [TestMethod]
    [DataRow("assets/demo.mp4", "video/mp4")]
    [DataRow("assets/demo.webm", "video/webm")]
    [DataRow("assets/demo.mov", "video/quicktime")]
    public void Classify_Videos_ReturnVideoWithContentType(string path, string expected)
    {
        Assert.AreEqual(WebFilePreviewKind.Video, WebFileKinds.Classify(path, out var contentType));
        Assert.AreEqual(expected, contentType);
    }

    [TestMethod]
    [DataRow("assets/voice.mp3", "audio/mpeg")]
    [DataRow("assets/voice.wav", "audio/wav")]
    [DataRow("assets/voice.flac", "audio/flac")]
    public void Classify_Audio_ReturnAudioWithContentType(string path, string expected)
    {
        Assert.AreEqual(WebFilePreviewKind.Audio, WebFileKinds.Classify(path, out var contentType));
        Assert.AreEqual(expected, contentType);
    }

    [TestMethod]
    [DataRow("movie.mkv")]
    [DataRow("movie.avi")]
    [DataRow("movie.wmv")]
    public void Classify_UnsupportedContainers_AreRejected(string path)
    {
        // 浏览器原生放不出来的封装不进白名单：回 415 比回一个放不出的流更好排查
        Assert.AreEqual(WebFilePreviewKind.Unsupported, WebFileKinds.Classify(path, out _));
    }

    [TestMethod]
    public void LimitOf_MatchesKind()
    {
        Assert.AreEqual(WebFileKinds.MaxTextBytes, WebFileKinds.LimitOf(WebFilePreviewKind.Text));
        Assert.AreEqual(WebFileKinds.MaxImageBytes, WebFileKinds.LimitOf(WebFilePreviewKind.Image));
        Assert.AreEqual(WebFileKinds.MaxAudioBytes, WebFileKinds.LimitOf(WebFilePreviewKind.Audio));
        Assert.AreEqual(WebFileKinds.MaxVideoBytes, WebFileKinds.LimitOf(WebFilePreviewKind.Video));
        Assert.AreEqual(0, WebFileKinds.LimitOf(WebFilePreviewKind.Unsupported));
    }

    [TestMethod]
    public void LooksLikeText_TextHeads_ReturnTrue()
    {
        // 普通 ASCII 文本（.python-version / Jenkinsfile / .sdkmanrc 头部）
        Assert.IsTrue(WebFileKinds.LooksLikeText(new byte[] { (byte)'3', (byte)'.', (byte)'1', (byte)'4', 0x0D, 0x0A }));
        Assert.IsTrue(WebFileKinds.LooksLikeText(new byte[] { (byte)'n', (byte)'o', (byte)'d', (byte)'e', (byte)' ', (byte)'{' }));
        // UTF-16LE/BE BOM：后续字节含 NUL 也属于正常文本编码
        Assert.IsTrue(WebFileKinds.LooksLikeText(new byte[] { 0xFF, 0xFE, 0x33, 0x00, 0x2E, 0x00 }));
        Assert.IsTrue(WebFileKinds.LooksLikeText(new byte[] { 0xFE, 0xFF, 0x00, 0x33, 0x00, 0x2E }));
        // 空文件按空文本放行
        Assert.IsTrue(WebFileKinds.LooksLikeText(ReadOnlySpan<byte>.Empty));
    }

    [TestMethod]
    public void LooksLikeText_BinaryHeads_ReturnFalse()
    {
        // ZIP 本地头（PK\x03\x04 + 小端整数字段含 NUL）
        Assert.IsFalse(WebFileKinds.LooksLikeText(new byte[] { 0x50, 0x4B, 0x03, 0x04, 0x14, 0x00 }));
        // PNG 签名尾部的 NUL
        Assert.IsFalse(WebFileKinds.LooksLikeText(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00 }));
    }

    [TestMethod]
    public async Task SniffTextAsync_UnknownExtensionTextFile_ReturnsTrue()
    {
        // 模拟 .sdkmanrc / .python-version 这类无标准扩展名的纯文本 dotfile
        var path = Path.Combine(Path.GetTempPath(), $"luban-sniff-{Guid.NewGuid():N}.sdkmanrc");
        try
        {
            await File.WriteAllTextAsync(path, "java=21.0.9-amzn\r\n");
            Assert.IsTrue(await WebFileKinds.SniffTextAsync(path));
        }
        finally
        {
            if (File.Exists(path)) File.Delete(path);
        }
    }

    [TestMethod]
    public async Task SniffTextAsync_BinaryFile_ReturnsFalse()
    {
        var path = Path.Combine(Path.GetTempPath(), $"luban-sniff-{Guid.NewGuid():N}.bin");
        try
        {
            await File.WriteAllBytesAsync(path, new byte[] { 0x50, 0x4B, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00 });
            Assert.IsFalse(await WebFileKinds.SniffTextAsync(path));
        }
        finally
        {
            if (File.Exists(path)) File.Delete(path);
        }
    }

    [TestMethod]
    public async Task IsEditableTextAsync_UnknownTextAndImage_ClassifiedCorrectly()
    {
        var textPath = Path.Combine(Path.GetTempPath(), $"luban-sniff-{Guid.NewGuid():N}.python-version");
        try
        {
            await File.WriteAllTextAsync(textPath, "3.14\r\n");
            Assert.IsTrue(await WebFileKinds.IsEditableTextAsync(textPath));
        }
        finally
        {
            if (File.Exists(textPath)) File.Delete(textPath);
        }

        // 图片扩展名直接归类为 Image，不可在线编辑，且不读文件
        Assert.IsFalse(await WebFileKinds.IsEditableTextAsync("assets/photo.png"));
    }
}
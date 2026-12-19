/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：PlaywrightBrowserStateUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：Playwright 浏览器安装状态探测测试（不下载、不启动浏览器）
*
*****************************************************************************/

using System.Runtime.InteropServices;
using System.Text.Json;

using LuBan.AIAgent.Infrastructure;

namespace LubanAgent.Tests;

[TestClass]
[DoNotParallelize]
public sealed class PlaywrightBrowserStateUnitTest
{
    [TestMethod]
    public void GetBrowserState_识别缺失与已安装()
    {
        var root = Path.Combine(Path.GetTempPath(), "luban-playwright-test-" + Guid.NewGuid().ToString("N"));
        var driver = Path.Combine(root, "driver");
        var browsers = Path.Combine(root, "browsers");
        var oldDriverSearch = Environment.GetEnvironmentVariable("PLAYWRIGHT_DRIVER_SEARCH_PATH");
        var oldBrowsersPath = Environment.GetEnvironmentVariable("PLAYWRIGHT_BROWSERS_PATH");
        try
        {
            Directory.CreateDirectory(Path.Combine(driver, ".playwright", "package"));
            Directory.CreateDirectory(Path.Combine(driver, ".playwright", "node", PlatformNodeFolder()));
            File.WriteAllText(Path.Combine(driver, ".playwright", "package", "cli.js"), "// test");
            File.WriteAllText(Path.Combine(driver, ".playwright", "node", PlatformNodeFolder(), PlatformNodeFile()), "// test");
            var browsersJson = new
            {
                browsers = new[]
                {
                    new { name = "chromium", revision = "9999", browserVersion = "1.0.0" },
                    new { name = "chromium-headless-shell", revision = "9999", browserVersion = "1.0.0" }
                }
            };
            File.WriteAllText(
                Path.Combine(driver, ".playwright", "package", "browsers.json"),
                JsonSerializer.Serialize(browsersJson));

            Environment.SetEnvironmentVariable("PLAYWRIGHT_DRIVER_SEARCH_PATH", driver);
            Environment.SetEnvironmentVariable("PLAYWRIGHT_BROWSERS_PATH", browsers);

            var missing = PlaywrightDriverResolver.GetBrowserState("chromium", headless: true);
            Assert.IsTrue(missing.DriverReady);
            Assert.AreEqual("9999", missing.Revision);
            Assert.IsFalse(missing.Installed);
            Assert.HasCount(2, missing.MissingPaths);

            CreateBrowserFiles(browsers, "9999");
            var installed = PlaywrightDriverResolver.GetBrowserState("chromium", headless: true);
            Assert.IsTrue(installed.Installed);
            Assert.IsNotNull(installed.ExecutablePath);
        }
        finally
        {
            Environment.SetEnvironmentVariable("PLAYWRIGHT_DRIVER_SEARCH_PATH", oldDriverSearch);
            Environment.SetEnvironmentVariable("PLAYWRIGHT_BROWSERS_PATH", oldBrowsersPath);
            try { Directory.Delete(root, recursive: true); } catch { }
        }
    }

    private static void CreateBrowserFiles(string browsers, string revision)
    {
        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
        {
            Write(browsers, $"chromium-{revision}", "chrome-win64", "chrome.exe");
            Write(browsers, $"chromium_headless_shell-{revision}", "chrome-headless-shell-win64", "chrome-headless-shell.exe");
        }
        else if (RuntimeInformation.IsOSPlatform(OSPlatform.OSX))
        {
            Write(browsers, $"chromium-{revision}", "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium");
            var arch = RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64" : "x64";
            Write(browsers, $"chromium_headless_shell-{revision}", $"chrome-headless-shell-mac-{arch}", "chrome-headless-shell");
        }
        else
        {
            Write(browsers, $"chromium-{revision}", "chrome-linux", "chrome");
            Write(browsers, $"chromium_headless_shell-{revision}", "chrome-headless-shell-linux64", "chrome-headless-shell");
        }
    }

    private static void Write(string root, params string[] segments)
    {
        var path = Path.Combine(new[] { root }.Concat(segments).ToArray());
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, "// test");
    }

    private static string PlatformNodeFolder()
        => RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? "win32_x64"
            : RuntimeInformation.IsOSPlatform(OSPlatform.OSX)
                ? RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "darwin-arm64" : "darwin-x64"
                : RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "linux-arm64" : "linux-x64";

    private static string PlatformNodeFile()
        => RuntimeInformation.IsOSPlatform(OSPlatform.Windows) ? "node.exe" : "node";
}
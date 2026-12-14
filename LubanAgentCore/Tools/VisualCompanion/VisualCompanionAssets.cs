/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionAssets
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣面板资产（屏幕外壳模板与点击助手脚本）的只读访问
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

/// <summary>
/// 视觉伴侣面板资产的只读访问。
/// </summary>
/// <remarks>
/// 资产以嵌入资源随程序集发布：node 实现把它们释放到脚本目录再拉起进程，
/// Web 宿主直接读文本拼页面——两套实现共用同一份外壳模板与点击助手，避免行为分叉。
/// </remarks>
public static class VisualCompanionAssets
{
    /// <summary>嵌入资源前缀。</summary>
    private const string ResourcePrefix = "LubanAgentCore.Tools.VisualCompanion.Assets.";

    /// <summary>
    /// 读取文本资产。
    /// </summary>
    /// <param name="fileName">资产文件名（含扩展名，如 <c>helper.js</c>）。</param>
    /// <returns>资产文本；资源缺失返回 null。</returns>
    public static string? ReadText(string fileName)
    {
        if (string.IsNullOrWhiteSpace(fileName)) return null;

        using var stream = typeof(VisualCompanionAssets).Assembly
            .GetManifestResourceStream(ResourcePrefix + fileName);
        if (stream is null) return null;

        using var reader = new StreamReader(stream, Encoding.UTF8);
        return reader.ReadToEnd();
    }
}
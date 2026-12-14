/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：IAgentModelLookup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：按当前用户判断默认模型是否存在；复制与保存时据此清空不可用项。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 默认模型可用性查询。
/// </summary>
public interface IAgentModelLookup
{
    /// <summary>
    /// 判断指定供应商与模型是否存在。
    /// </summary>
    /// <param name="provider">供应商标识；null 表示跟随全局。</param>
    /// <param name="modelName">模型名；null 表示跟随全局。</param>
    /// <returns>供应商与模型都存在时为 <c>true</c>。</returns>
    Task<bool> ExistsAsync(string? provider, string? modelName);
}

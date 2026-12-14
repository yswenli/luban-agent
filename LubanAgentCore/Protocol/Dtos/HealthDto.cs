/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Dtos
*文件名：HealthDto
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：健康检查载荷（客户端启动探测与就绪轮询共用）
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Dtos;

/// <summary>健康检查结果。</summary>
/// <param name="Status">状态，固定 <c>ok</c>。</param>
/// <param name="Version">宿主版本号。</param>
/// <param name="ServerTime">服务端时间。</param>
public sealed record HealthDto(
    string Status,
    string? Version,
    DateTime ServerTime);
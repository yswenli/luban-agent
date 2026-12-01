/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Models
*文件名： PetPresenceContracts
*描述：桌宠访友（同宿主在线宠物）的请求与响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>在线宠物状态。</summary>
/// <param name="UserId">宠物主人身份（宿主登录态）。</param>
/// <param name="Name">宠物名；空串表示尚未取名（未取名的宠物不进好友列表，也不可被邀请）。</param>
/// <param name="Species">物种：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="Scale">外观缩放，0.1~5。</param>
/// <param name="X">在主人视口中的水平位置（px）。</param>
/// <param name="Y">在主人视口中的垂直位置（px）。</param>
/// <param name="Mood">当前情绪标识。</param>
/// <param name="Action">当前动作标识。</param>
/// <param name="UpdatedAt">最后心跳时刻（UTC）。</param>
public sealed record PetPresenceDto(
    string UserId,
    string Name,
    string Species,
    double Scale,
    double X,
    double Y,
    string Mood,
    string Action,
    DateTime UpdatedAt);

/// <summary>心跳上报请求。</summary>
/// <param name="Species">物种：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="Scale">外观缩放，0.1~5；越界会被夹到区间内。</param>
/// <param name="X">视口水平位置（px）。</param>
/// <param name="Y">视口垂直位置（px）。</param>
/// <param name="Mood">当前情绪标识。</param>
/// <param name="Action">当前动作标识。</param>
public sealed record PetPresenceReportRequest(
    string? Species,
    double Scale,
    double X,
    double Y,
    string? Mood,
    string? Action);

/// <summary>访友查询结果。</summary>
/// <param name="Friends">同宿主内其它在线宠物（不含自己）。</param>
/// <param name="OnlineCount">在线宠物总数（含自己）。</param>
public sealed record PetPresenceListDto(
    IReadOnlyList<PetPresenceDto> Friends,
    int OnlineCount);
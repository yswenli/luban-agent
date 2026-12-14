/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：PetPresenceContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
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
/// <param name="Breed">宠物品种（种类内的枚举 id）；空串表示沿用默认外观。</param>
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
    string Breed,
    DateTime UpdatedAt);

/// <summary>心跳上报请求。</summary>
/// <param name="Species">物种：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="Scale">外观缩放，0.1~5；越界会被夹到区间内。</param>
/// <param name="X">视口水平位置（px）。</param>
/// <param name="Y">视口垂直位置（px）。</param>
/// <param name="Mood">当前情绪标识。</param>
/// <param name="Action">当前动作标识。</param>
/// <param name="Breed">宠物品种（种类内的枚举 id）；用于让对方渲染完整模型。</param>
public sealed record PetPresenceReportRequest(
    string? Species,
    double Scale,
    double X,
    double Y,
    string? Mood,
    string? Action,
    string? Breed = null);

/// <summary>好友列表里的一个在线宠物。</summary>
/// <param name="Handle">对外句柄；邀请时原样回传，进程重启后失效。</param>
/// <param name="Name">宠物名（保留用户输入的原始大小写）。</param>
/// <param name="Species">物种：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="Breed">宠物品种（种类内的枚举 id）；空串表示默认外观。</param>
public sealed record PetFriendDto(string Handle, string Name, string Species, string Breed = "");

/// <summary>访友查询结果。</summary>
/// <param name="Friends">同宿主内其它在线宠物（不含自己），身份只以句柄给出。</param>
/// <param name="OnlineCount">在线宠物总数（含自己与未取名）。</param>
public sealed record PetFriendsDto(
    IReadOnlyList<PetFriendDto> Friends,
    int OnlineCount);
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：PetSocialContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠社交（申请名字/改名、邀请一起玩）的请求与响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>申请名字或改名请求。</summary>
/// <param name="Name">用户输入的名字；规范化与校验由服务端负责。</param>
/// <param name="Species">宠物种类：<c>cat</c> 或 <c>dog</c>；缺省沿用已有值或默认值。</param>
/// <param name="Breed">宠物品种；缺省沿用已有值或默认值。</param>
public sealed record PetClaimRequest(string? Name, string? Species = null, string? Breed = null);

/// <summary>自己的桌宠档案。</summary>
/// <param name="Name">宠物名（保留用户输入的原始大小写）。</param>
/// <param name="Species">宠物种类：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="Breed">宠物品种（种类内的枚举）。</param>
public sealed record PetMineDto(string Name, string Species, string Breed);

/// <summary>本地桌宠意图解析请求。</summary>
/// <param name="Text">宠物名之后的文本；名字与分隔符已由前端剥离。</param>
public sealed record PetParseRequest(string? Text);

/// <summary>本地桌宠意图解析结果。</summary>
/// <param name="Available">本地模型是否可用；false 时前端按普通消息继续发送。</param>
/// <param name="Intent">命中的意图；未命中为 null。</param>
/// <param name="Score">最高相似度，仅用于诊断。</param>
public sealed record PetParseResultDto(bool Available, string? Intent, float Score);

/// <summary>发起「一起玩」邀请的请求。</summary>
/// <param name="ToHandle">被邀请宠物的对外句柄；服务端换回身份后校验其在线且已取名。</param>
public sealed record InviteRequest(string? ToHandle);

/// <summary>接受或拒绝收到的邀请。</summary>
/// <param name="FromHandle">邀请发起宠物的对外句柄。</param>
/// <param name="Accept"><c>true</c> 接受；<c>false</c> 拒绝。</param>
public sealed record RespondRequest(string? FromHandle, bool Accept);

/// <summary>收到的待接受邀请。</summary>
/// <param name="FromHandle">邀请发起宠物的对外句柄。</param>
/// <param name="Name">发起人宠物名。</param>
/// <param name="Species">发起人宠物物种：<c>cat</c> 或 <c>dog</c>。</param>
/// <param name="ExpiresAt">邀请到期时刻（UTC）；前端据此显示剩余秒数，刷新后仍能续上倒计时。</param>
public sealed record InviteDto(string FromHandle, string Name, string Species, DateTime ExpiresAt);

/// <summary>我发出的邀请当前状态。</summary>
/// <param name="ToHandle">被邀请宠物的对外句柄。</param>
/// <param name="State">
/// 等待接受 <c>waiting</c>、已被拒绝 <c>rejected</c> 或已过期 <c>expired</c>。
/// 过期状态只保留约 10 秒，够发起方看到一次；收到拒绝后 60 秒内不可再邀请同一目标。
/// </param>
public sealed record OutgoingDto(string ToHandle, string State);

/// <summary>进行中的「一起玩」配对（以某一方视角看）。</summary>
/// <param name="PairId">配对标识；前端同一 <c>PairId</c> 只触发一次玩闹动作。</param>
/// <param name="PartnerHandle">配对中另一方的对外句柄。</param>
/// <param name="Name">另一方宠物名。</param>
/// <param name="Species">另一方宠物物种。</param>
/// <param name="Role">自己在配对中的角色：<c>inviter</c>（发起邀请）或 <c>invitee</c>（接受邀请）。</param>
/// <param name="Breed">另一方宠物品种；用于渲染其完整模型。</param>
/// <param name="StartedAt">配对建立时刻（UTC）。</param>
public sealed record PlayDto(
    string PairId,
    string PartnerHandle,
    string Name,
    string Species,
    string Role,
    string Breed,
    DateTime StartedAt);

/// <summary>轮询结果：收到的邀请、我发出的邀请与进行中的配对。</summary>
/// <param name="Invites">收到的待接受邀请。</param>
/// <param name="Outgoing">我发出的邀请状态（等待中 / 已被拒绝 / 已过期）。</param>
/// <param name="Plays">进行中的配对，对方离线的不在其中。</param>
public sealed record PollDto(
    IReadOnlyList<InviteDto> Invites,
    IReadOnlyList<OutgoingDto> Outgoing,
    IReadOnlyList<PlayDto> Plays);

/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Models
*文件名： PetSocialContracts
*描述：桌宠社交（申请名字/改名）的请求与响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>申请名字或改名请求。</summary>
/// <param name="Name">用户输入的名字；规范化与校验由服务端负责。</param>
public sealed record PetClaimRequest(string? Name);

/// <summary>自己的桌宠档案。</summary>
/// <param name="Name">宠物名（保留用户输入的原始大小写）。</param>
public sealed record PetMineDto(string Name);
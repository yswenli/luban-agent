/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：CapabilityRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产表仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 规则能力表仓储。
/// </summary>
public class CapabilityRuleRepository : AgentRepository<DbCapabilityRule>
{
}

/// <summary>
/// 技能能力表仓储。
/// </summary>
public class CapabilitySkillRepository : AgentRepository<DbCapabilitySkill>
{
}

/// <summary>
/// 技能附件表仓储。
/// </summary>
public class CapabilitySkillFileRepository : AgentRepository<DbCapabilitySkillFile>
{
}

/// <summary>
/// MCP 能力表仓储。
/// </summary>
public class CapabilityMcpRepository : AgentRepository<DbCapabilityMcp>
{
}
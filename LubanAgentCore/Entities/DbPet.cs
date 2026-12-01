/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Entities
*文件名： DbPet
*描述：用户桌宠档案实体（一人一只，名字大小写不敏感唯一）
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 用户桌宠档案：一个用户只保留一条，名字按 <see cref="NameKey"/> 全局唯一。
/// </summary>
/// <remarks>
/// <para>
/// <see cref="Name"/> 保留用户输入的原始大小写用于展示；
/// <see cref="NameKey"/> 是 trim + 小写后的查重键，由 <c>PetNames.Normalize</c> 计算，
/// 数据库对其建唯一索引兜底并发同名。
/// </para>
/// </remarks>
[SugarTable("ai_pet", "用户桌宠")]
public class DbPet : EntityBase
{
    /// <summary>名字展示列宽（实际长度校验由 <c>PetNames</c> 负责）。</summary>
    public const int NameMaxLength = 64;

    /// <summary>用户标识（一人一只，唯一）。</summary>
    [SugarColumn(ColumnDescription = "用户标识", Length = 64, IsNullable = false,
        UniqueGroupNameList = ["pet_user_id_unique"])]
    public string UserId { get; set; } = "";

    /// <summary>宠物名（展示用，保留原始大小写）。</summary>
    [SugarColumn(ColumnDescription = "宠物名", Length = NameMaxLength, IsNullable = false)]
    public string Name { get; set; } = "";

    /// <summary>名字查重键（trim + 小写，唯一索引）。</summary>
    [SugarColumn(ColumnDescription = "名字查重键", Length = NameMaxLength, IsNullable = false)]
    public string NameKey { get; set; } = "";
}

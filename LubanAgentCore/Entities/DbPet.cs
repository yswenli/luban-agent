/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbPet
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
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
/// <see cref="NameKey"/> 是 trim + FormKC 归一化 + 小写后的查重键，由 <c>PetNames.Normalize</c> 计算，
/// 数据库对其建唯一索引兜底并发同名。
/// </para>
/// <para>
/// 唯一索引由 <c>DatabaseInitializer</c> 显式创建为<b>部分索引</b>（<c>WHERE IsDelete = 0</c>），
/// 因此这里不使用 <c>UniqueGroupNameList</c>：特性生成的是整表唯一索引，软删的历史行会继续占用
/// UserId 与 NameKey，删账号后就再也不能用同一个名字。约束口径以初始化器为准。
/// </para>
/// </remarks>
[SugarTable("ai_pet", "用户桌宠")]
public class DbPet : EntityBase
{
    /// <summary>名字展示列宽（实际长度校验由 <c>PetNames</c> 负责）。</summary>
    public const int NameMaxLength = 64;

    /// <summary>用户标识（一人一只，未删除行内唯一）。</summary>
    [SugarColumn(ColumnDescription = "用户标识", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>宠物名（展示用，保留原始大小写）。</summary>
    [SugarColumn(ColumnDescription = "宠物名", Length = NameMaxLength, IsNullable = false)]
    public string Name { get; set; } = "";

    /// <summary>名字查重键（trim + 小写，唯一索引）。</summary>
    [SugarColumn(ColumnDescription = "名字查重键", Length = NameMaxLength, IsNullable = false)]
    public string NameKey { get; set; } = "";

    /// <summary>宠物种类：`cat` 或 `dog`。</summary>
    /// <remarks>
    /// 旧库行没有这一列时为空白，首次保存/改外貌会按 <c>PetProfile</c> 的默认值补齐；
    /// 新申请一定写入合法值。
    /// </remarks>
    [SugarColumn(ColumnDescription = "宠物种类", Length = 16, IsNullable = false)]
    public string Species { get; set; } = "";

    /// <summary>宠物品种（种类内的枚举，如 tabby / cream）。</summary>
    [SugarColumn(ColumnDescription = "宠物品种", Length = 32, IsNullable = false)]
    public string Breed { get; set; } = "";
}

/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：EnvironmentContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：个人中心运行环境检测/安装的请求与响应模型
*
*****************************************************************************/

#nullable enable

namespace LubanAgentWebHost.Models;

/// <summary>运行环境检测报告。</summary>
/// <param name="HostVersion">宿主版本。</param>
/// <param name="OsDescription">操作系统描述。</param>
/// <param name="ProcessArchitecture">进程架构。</param>
/// <param name="CheckedAt">检测时间。</param>
/// <param name="Items">检查项。</param>
/// <param name="Summary">汇总。</param>
public sealed record EnvironmentReportDto(
    string HostVersion,
    string OsDescription,
    string ProcessArchitecture,
    DateTime CheckedAt,
    IReadOnlyList<EnvironmentItemDto> Items,
    EnvironmentSummaryDto Summary);

/// <summary>单个环境检查项。</summary>
/// <param name="Id">稳定标识（用于安装动作）。</param>
/// <param name="Category">分组。</param>
/// <param name="Status">ok / warn / missing / error / disabled / unknown。</param>
/// <param name="Title">标题（已本地化）。</param>
/// <param name="Version">当前版本或版本摘要。</param>
/// <param name="ExpectedVersion">期望版本。</param>
/// <param name="Detail">说明（已本地化）。</param>
/// <param name="Path">路径（仅管理员接口返回）。</param>
/// <param name="ActionId">可执行动作标识；为空表示仅查看。</param>
/// <param name="ActionLabel">动作按钮文案（已本地化）。</param>
/// <param name="ActionEnabled">动作是否可用。</param>
public sealed record EnvironmentItemDto(
    string Id,
    string Category,
    string Status,
    string Title,
    string? Version,
    string? ExpectedVersion,
    string? Detail,
    string? Path,
    string? ActionId,
    string? ActionLabel,
    bool ActionEnabled);

/// <summary>环境检查汇总。</summary>
/// <param name="Total">总项数。</param>
/// <param name="Ok">正常项数。</param>
/// <param name="Warn">警告项数。</param>
/// <param name="Missing">可安装/缺失项数。</param>
/// <param name="Error">错误项数。</param>
/// <param name="Disabled">未启用项数。</param>
public sealed record EnvironmentSummaryDto(
    int Total,
    int Ok,
    int Warn,
    int Missing,
    int Error,
    int Disabled);

/// <summary>安装请求。</summary>
/// <param name="Component">组件标识（固定枚举）。</param>
public sealed record EnvironmentInstallRequest(string Component);

/// <summary>任务操作请求。</summary>
/// <param name="JobId">任务标识。</param>
public sealed record EnvironmentJobRequest(string JobId);

/// <summary>安装任务状态。</summary>
/// <param name="JobId">任务标识。</param>
/// <param name="Component">组件标识。</param>
/// <param name="State">running / succeeded / failed / canceled。</param>
/// <param name="Percent">百分比；无法确定时为 null。</param>
/// <param name="Phase">当前阶段。</param>
/// <param name="Message">最近一条输出。</param>
/// <param name="Error">失败原因。</param>
/// <param name="StartedAt">开始时间。</param>
/// <param name="FinishedAt">结束时间。</param>
public sealed record EnvironmentJobDto(
    string JobId,
    string Component,
    string State,
    int? Percent,
    string? Phase,
    string? Message,
    string? Error,
    DateTime StartedAt,
    DateTime? FinishedAt);
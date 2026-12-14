/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：LogContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志管理接口的请求与响应契约
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>日志目录来源：主日志目录或 LLM 审计目录。</summary>
/// <param name="Source">来源标识（<c>log</c> / <c>audit</c>）。</param>
/// <param name="Directory">服务端绝对目录。</param>
public sealed record LogLocation(string Source, string Directory);

/// <summary>单个受管日志文件的摘要。</summary>
/// <param name="Source">来源标识。</param>
/// <param name="Name">文件名（已通过白名单校验）。</param>
/// <param name="Kind">日志类型：info/debug/warn/error/call/audit。</param>
/// <param name="Group">分组：active/archive/audit。</param>
/// <param name="Active">是否为正在写入的基础文件。</param>
/// <param name="Size">字节数。</param>
/// <param name="ModifiedUtc">最后写入时间（UTC）。</param>
public sealed record LogFileDto(
    string Source,
    string Name,
    string Kind,
    string Group,
    bool Active,
    long Size,
    DateTime ModifiedUtc);

/// <summary>日志页面顶部统计。</summary>
/// <param name="TotalBytes">全部受管文件字节数。</param>
/// <param name="FileCount">受管文件数。</param>
/// <param name="ActiveBytes">活动文件字节数。</param>
/// <param name="ActiveFiles">活动文件数。</param>
/// <param name="Errors24h">近 24 小时 ERROR 条数（可能有下界）。</param>
/// <param name="ErrorsLowerBound">ERROR 计数是否为下界（尾部扫描未覆盖全部 24 小时）。</param>
/// <param name="EarliestUtc">最早文件的最后写入时间；无文件时为 null。</param>
/// <param name="DiskFreeBytes">日志所在卷剩余空间；不可得时为 null。</param>
public sealed record LogStatsDto(
    long TotalBytes,
    int FileCount,
    long ActiveBytes,
    int ActiveFiles,
    int Errors24h,
    bool ErrorsLowerBound,
    DateTime? EarliestUtc,
    long? DiskFreeBytes);

/// <summary>日志文件清单与统计。</summary>
/// <param name="Directory">主日志目录。</param>
/// <param name="AuditDirectory">审计目录。</param>
/// <param name="Stats">顶部统计。</param>
/// <param name="Files">受管文件清单。</param>
public sealed record LogListDto(
    string Directory,
    string AuditDirectory,
    LogStatsDto Stats,
    IReadOnlyList<LogFileDto> Files);

/// <summary>分段读取结果。</summary>
/// <param name="Offset">本次窗口的起始字节偏移。</param>
/// <param name="NextOffset">下一段起始偏移（保证落在行首）。</param>
/// <param name="TotalBytes">文件总字节数。</param>
/// <param name="Eof">是否已到文件末尾。</param>
/// <param name="TruncatedLine">是否因单行过长而截断。</param>
/// <param name="StartLine">首行的绝对行号；无法确定时为 null。</param>
/// <param name="Lines">原始日志行（未解析 JSON）。</param>
public sealed record LogChunkDto(
    long Offset,
    long NextOffset,
    long TotalBytes,
    bool Eof,
    bool TruncatedLine,
    int? StartLine,
    IReadOnlyList<string> Lines);

/// <summary>删除日志文件请求。</summary>
/// <param name="Source">来源标识。</param>
/// <param name="Name">文件名。</param>
public sealed record LogDeleteRequest(string? Source, string? Name);

/// <summary>清理旧日志请求。</summary>
/// <param name="Days">保留天数；缺省 30。</param>
public sealed record LogCleanupRequest(int? Days);

/// <summary>删除日志文件结果。</summary>
/// <param name="DeletedBytes">释放的字节数。</param>
public sealed record LogDeleteResult(long DeletedBytes);

/// <summary>清理旧日志结果。</summary>
/// <param name="Deleted">删除成功数。</param>
/// <param name="Failed">删除失败数。</param>
/// <param name="Bytes">释放的字节数。</param>
/// <param name="Names">删除成功的文件名。</param>
public sealed record LogCleanupResult(
    int Deleted,
    int Failed,
    long Bytes,
    IReadOnlyList<string> Names);
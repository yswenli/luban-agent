import { get, post } from './api';

/** 日志来源：主日志目录或 LLM 审计目录。 */
export type LogSource = 'log' | 'audit';

/** 日志类型，决定阅读器的等级色与文件列表标识。 */
export type LogKind = 'info' | 'debug' | 'warn' | 'error' | 'call' | 'audit';

/** 文件分组：活动、历史归档、审计。 */
export type LogGroup = 'active' | 'archive' | 'audit';

export interface LogFile {
  source: LogSource;
  name: string;
  kind: LogKind;
  group: LogGroup;
  active: boolean;
  size: number;
  modifiedUtc: string;
}

export interface LogStats {
  totalBytes: number;
  fileCount: number;
  activeBytes: number;
  activeFiles: number;
  errors24h: number;
  errorsLowerBound?: boolean;
  earliestUtc?: string;
  diskFreeBytes?: number;
}

export interface LogList {
  directory: string;
  auditDirectory: string;
  stats: LogStats;
  files: LogFile[];
}

export interface LogChunk {
  offset: number;
  nextOffset: number;
  totalBytes: number;
  eof: boolean;
  truncatedLine: boolean;
  startLine?: number;
  lines: string[];
}

export interface LogChunkQuery {
  source: LogSource;
  name: string;
  offset?: number;
  limit?: number;
  tail?: boolean;
  line?: number;
}

export interface LogDeleteResult {
  deletedBytes: number;
}

export interface LogCleanupResult {
  deleted: number;
  failed: number;
  bytes: number;
  names: string[];
}

const CHUNK_BYTES = 256 * 1024;

/** 日志清单与统计。 */
export function listLogs(): Promise<LogList> {
  return get<LogList>('/log/list');
}

/** 读取一个字节窗口。 */
export function readLogChunk(query: LogChunkQuery): Promise<LogChunk> {
  return get<LogChunk>('/log/chunk', {
    source: query.source,
    name: query.name,
    offset: query.offset,
    limit: query.limit ?? CHUNK_BYTES,
    tail: query.tail ? 1 : undefined,
    line: query.line,
  });
}

/** 删除一个历史归档。 */
export function deleteLog(source: LogSource, name: string): Promise<LogDeleteResult> {
  return post<LogDeleteResult>('/log/delete', { source, name });
}

/** 清理指定天数之前的日志归档。 */
export function cleanupLogs(days: number): Promise<LogCleanupResult> {
  return post<LogCleanupResult>('/log/cleanup', { days });
}

/** 下载地址（浏览器新标签直接取流，带 HttpOnly Cookie）。 */
export function logDownloadUrl(source: LogSource, name: string): string {
  return `/log/download?source=${encodeURIComponent(source)}&name=${encodeURIComponent(name)}`;
}
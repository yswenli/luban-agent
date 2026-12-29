import { get, post } from './api';
import type {
  ScheduleListResponse,
  ScheduleParseBody,
  ScheduleParseResponse,
  ScheduleRunsResponse,
  ScheduleSaveBody,
  ScheduleTaskDetail,
  ScheduleTaskSummary,
} from './types';

/**
 * 定时任务接口封装。
 *
 * 列表直接返回服务端响应壳内容；`post` 自动把请求体包成 `{ payload }`。
 * 非 2xx 由 `api` 抛 `ApiError`，调用方按 `ApiError.status`（400/404/409/503/504）提示。
 */

/** 列出当前用户的定时任务与服务器时区偏移。 */
export function listSchedules(): Promise<ScheduleListResponse> {
  return get<ScheduleListResponse>('/schedule/list');
}

/** 取任务详情；不存在或无权访问时 404（`ApiError`）。 */
export function getSchedule(taskId: string): Promise<ScheduleTaskDetail> {
  return get<ScheduleTaskDetail>('/schedule/detail', { taskId });
}

/** 新建或编辑；返回任务标识。 */
export async function saveSchedule(body: ScheduleSaveBody): Promise<string> {
  const data = await post<{ taskId: string }>('/schedule/save', body);
  return data.taskId;
}

export async function deleteSchedule(taskId: string): Promise<boolean> {
  const data = await post<{ deleted: boolean }>('/schedule/delete', { taskId });
  return data?.deleted === true;
}

/** 启用或停用；返回更新后的任务摘要。 */
export function toggleSchedule(taskId: string, enabled: boolean): Promise<ScheduleTaskSummary> {
  return post<ScheduleTaskSummary>('/schedule/toggle', { taskId, enabled });
}

/** 立即执行一次（后台启动）；返回执行记录标识。 */
export async function runScheduleNow(taskId: string): Promise<string> {
  const data = await post<{ runId: string }>('/schedule/runNow', { taskId });
  return data.runId;
}

/** 列出任务的执行记录与统计。 */
export function listScheduleRuns(taskId: string): Promise<ScheduleRunsResponse> {
  return get<ScheduleRunsResponse>('/schedule/runs', { taskId });
}

/** 对话创建：解析本轮输入并返回合并后的草稿（可能调用模型，不设超时）。 */
export function parseSchedule(body: ScheduleParseBody): Promise<ScheduleParseResponse> {
  return post<ScheduleParseResponse>('/schedule/parse', body, { timeoutMs: 0 });
}

import { get, post } from './api';

/** 运行环境检查项状态。 */
export type EnvironmentStatus = 'ok' | 'warn' | 'missing' | 'error' | 'disabled' | 'unknown';

/** 单个环境检查项。 */
export interface EnvironmentItem {
  id: string;
  category: string;
  status: EnvironmentStatus;
  title: string;
  version: string | null;
  expectedVersion: string | null;
  detail: string | null;
  path: string | null;
  actionId: string | null;
  actionLabel: string | null;
  actionEnabled: boolean;
}

/** 环境检查汇总。 */
export interface EnvironmentSummary {
  total: number;
  ok: number;
  warn: number;
  missing: number;
  error: number;
  disabled: number;
}

/** 环境检测报告。 */
export interface EnvironmentReport {
  hostVersion: string;
  osDescription: string;
  processArchitecture: string;
  checkedAt: string;
  items: EnvironmentItem[];
  summary: EnvironmentSummary;
}

/** 安装任务状态。 */
export interface EnvironmentJob {
  jobId: string;
  component: string;
  state: 'running' | 'succeeded' | 'failed' | 'canceled';
  percent: number | null;
  phase: string | null;
  message: string | null;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
}

/** 运行环境接口封装。 */
export const environmentApi = {
  check: (): Promise<EnvironmentReport> => get<EnvironmentReport>('/system/environment'),
  install: (component: string): Promise<{ jobId: string }> =>
    post<{ jobId: string }>('/system/environment/install', { component }),
  job: (jobId: string): Promise<EnvironmentJob> =>
    get<EnvironmentJob>('/system/environment/job', { jobId }),
  cancel: (jobId: string): Promise<{ canceled: boolean }> =>
    post<{ canceled: boolean }>('/system/environment/cancel', { jobId }),
};
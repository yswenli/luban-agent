import { createSignal } from 'solid-js';

import { get, post } from './api';
import type { CapabilityItem, CapabilityKind, CapabilityOwner, CapabilitySaveRequest } from './types';

/**
 * 管理员视角当前查看的归属用户；null 表示「我的」。
 *
 * 放在模块级 signal 而不是各页签内部状态：切换器在侧栏顶部统一渲染，
 * 三个能力页签必须看到同一个视角，否则切一次要切三次。
 */
const [ownerView, setOwnerView] = createSignal<string | null>(null);

/** 读取当前管理员视角。 */
export function capabilityOwnerView(): string | null {
  return ownerView();
}

/** 设置管理员视角；切换用户或退出管理态时调用。 */
export function setCapabilityOwnerView(owner: string | null): void {
  setOwnerView(owner);
}

/** 能力资产的专有字段：键随类别不同，值统一按字符串传递。 */
export type CapabilityExtra = Record<string, string | null>;

interface ListResponse<T> {
  items: T[];
}

interface CapabilityListResponse {
  items: CapabilityItem[];
  isAdmin: boolean;
  currentUserId: string;
}

/**
 * 能力资产接口封装（规则 / 技能 / MCP 分成三个端点，用 kind 区分）。
 *
 * 归属与可见性判断全在服务端：`canWrite` 由后端给出，
 * 前端只负责按它决定是否渲染编辑入口，不自行推断权限。
 */
export const capabilityApi = {
  /** 列出当前用户可见的条目；管理员可传 owner 指定视角。 */
  list: async (kind: CapabilityKind, owner?: string | null): Promise<CapabilityListResponse> =>
    (await get<CapabilityListResponse>('/capability/list', {
      kind,
      ...(owner ? { owner } : {}),
    })) ?? { items: [], isAdmin: false, currentUserId: '' },

  /** 读取单个条目详情（含敏感字段的脱敏值）。 */
  get: (kind: CapabilityKind, id: number): Promise<CapabilityItem> =>
    get<CapabilityItem>('/capability/get', { kind, id }),

  /** 新增或更新条目；id 为 0 表示新增。 */
  save: (kind: CapabilityKind, body: CapabilitySaveRequest): Promise<CapabilityItem> =>
    post<CapabilityItem>(`/capability/save?kind=${kind}`, body),

  /** 删除条目（服务端软删除）。 */
  remove: (kind: CapabilityKind, id: number): Promise<{ id: number }> =>
    post<{ id: number }>(`/capability/delete?kind=${kind}&id=${id}`),

  /** 管理员切换视角用的归属用户列表。 */
  owners: async (): Promise<CapabilityOwner[]> =>
    (await get<ListResponse<CapabilityOwner>>('/capability/owners'))?.items ?? [],

  /** 技能附件清单（只有路径与大小，二进制内容不返回）。 */
  skillFiles: async (skillId: number): Promise<CapabilitySkillFileEntry[]> =>
    (await get<ListResponse<CapabilitySkillFileEntry>>('/capability/skill/files', { skillId }))?.items ?? [],
};

/** 技能附件条目。 */
export interface CapabilitySkillFileEntry {
  relativePath: string;
  content: string | null;
  isBinary: boolean;
  size: number;
}
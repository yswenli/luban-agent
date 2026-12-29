import { createMemo, type JSX } from 'solid-js';

/**
 * 轻量线性图标（16px 视口，`currentColor` 描边），避免引入图标库。
 *
 * 每个图标是**工厂函数**而非 JSX 常量：JSX 常量在求值时就生成了唯一的 DOM 节点，
 * 同一图标在页面出现两次会把节点搬到最后一处，前面的实例变成空 `<svg>`。
 */
const paths: Record<string, () => JSX.Element> = {
  grid: () => (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  home: () => (
    <>
      <path d="M4 10.5 12 4l8 6.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  search: () => (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  plus: () => <path d="M12 5v14M5 12h14" />,
  'arrow-left': () => <path d="M19 12H5m0 0 6-6m-6 6 6 6" />,
  'arrow-right': () => <path d="M5 12h14m0 0-6-6m6 6-6 6" />,
  'arrow-up': () => <path d="M12 19V5m0 0-6 6m6-6 6 6" />,
  'arrow-down': () => <path d="M12 5v14m0 0 6-6m-6 6-6-6" />,
  settings: () => (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.13.37.4.68.76.87H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.13Z" />
    </>
  ),
  help: () => (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.3a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.1-2.5 3.9" />
      <path d="M12 17.5h.01" />
    </>
  ),
  info: () => (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6h.01" />
    </>
  ),
  close: () => <path d="M18 6 6 18M6 6l12 12" />,
  copy: () => (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </>
  ),
  code: () => (
    <>
      <path d="m8.5 8-4 4 4 4" />
      <path d="m15.5 8 4 4-4 4" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  download: () => (
    <>
      <path d="M12 4v11" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M5 19.5h14" />
    </>
  ),
  file: () => (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
    </>
  ),
  'file-plus': () => (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M12 12v6M9 15h6" />
    </>
  ),
  image: () => (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 15-4.5-4.5L6 20" />
    </>
  ),
  stop: () => <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" />,
  'chevron-down': () => <path d="m6 9 6 6 6-6" />,
  'chevron-right': () => <path d="m9 6 6 6-6 6" />,
  'chevron-left': () => <path d="m15 6-6 6 6 6" />,
  // 图片查看器工具条：缩放 / 旋转 / 镜像 / 适应窗口 / 原尺寸
  'zoom-in': () => (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
      <path d="M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  'zoom-out': () => (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
      <path d="M7.5 10.5h6" />
    </>
  ),
  'rotate-left': () => (
    <>
      <path d="M4 10a8 8 0 1 1 2.3 6.3" />
      <path d="M4 5.5V10H8.5" />
    </>
  ),
  'rotate-right': () => (
    <>
      <path d="M20 10a8 8 0 1 0-2.3 6.3" />
      <path d="M20 5.5V10h-4.5" />
    </>
  ),
  'flip-h': () => (
    <>
      <path d="M12 3v18" stroke-dasharray="3 3" />
      <path d="M9 7 4 12l5 5V7Z" />
      <path d="M15 7l5 5-5 5V7Z" />
    </>
  ),
  'flip-v': () => (
    <>
      <path d="M3 12h18" stroke-dasharray="3 3" />
      <path d="M7 9 12 4l5 5H7Z" />
      <path d="M7 15l5 5 5-5H7Z" />
    </>
  ),
  fit: () => (
    <>
      <path d="M4 9V4h5" />
      <path d="M20 9V4h-5" />
      <path d="M4 15v5h5" />
      <path d="M20 15v5h-5" />
    </>
  ),
  'actual-size': () => (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M9 12h6" />
    </>
  ),
  // 折叠指示用的实心三角形：收起朝下、展开朝上；填充而非描边，缩到 12px 也看得清
  'triangle-down': () => <path d="M7 9.5h10l-5 7Z" fill="currentColor" stroke="none" />,
  'triangle-up': () => <path d="M7 14.5h10l-5-7Z" fill="currentColor" stroke="none" />,
  'panel-left': () => (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>
  ),
  // 右侧工作区：方框内一条竖线分双栏，竖线靠右强调「右侧抽屉」
  'panel-right': () => (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
    </>
  ),
  trash: () => (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  pencil: () => <path d="M4 20h4L20 8a2.8 2.8 0 0 0-4-4L4 16v4Z" />,
  more: () => (
    <>
      <circle cx="5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="19" cy="12" r="1.4" />
    </>
  ),
  refresh: () => (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 6.4" />
      <path d="M20 4v7h-7" />
    </>
  ),
  // 上下文压缩：四角向内收缩，表示把历史收拢成摘要
  compress: () => (
    <>
      <path d="M9 4v5H4" />
      <path d="M15 4v5h5" />
      <path d="M9 20v-5H4" />
      <path d="M15 20v-5h5" />
      <path d="m9 9-5-5" />
      <path d="m15 9 5-5" />
      <path d="m9 15-5 5" />
      <path d="m15 15 5 5" />
    </>
  ),
  alert: () => (
    <>
      <path d="M10.3 3.6 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4.5M12 17h.01" />
    </>
  ),
  check: () => <path d="m5 12.5 4.5 4.5L19 7" />,
  // 待办页签：双行清单——上行圆圈内勾选、下行空圆圈，右侧各一条文本线
  'todo-list': () => (
    <>
      <circle cx="5.5" cy="8.5" r="2.6" />
      <path d="m4.4 8.6 0.8 0.8 1.7-1.8" />
      <path d="M10.5 8.5H21.5" />
      <circle cx="5.5" cy="16.5" r="2.6" />
      <path d="M10.5 16.5H21.5" />
    </>
  ),
  // 用量页签：柱状图
  chart: () => (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M2 20h20" />
    </>
  ),
  play: () => <path d="M8 5.5v13l10.5-6.5Z" />,
  pause: () => (
    <>
      <path d="M9 5v14" />
      <path d="M15 5v14" />
    </>
  ),
  wrap: () => (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h12a3 3 0 1 1 0 6h-3" />
      <path d="m15 16-2 2 2 2" />
      <path d="M4 18h4" />
    </>
  ),
  bell: () => (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5Z" />
      <path d="M9.8 21a2.4 2.4 0 0 0 4.4 0" />
    </>
  ),
  terminal: () => (
    <>
      <path d="m5 8 4.5 4L5 16" />
      <path d="M12.5 16H19" />
    </>
  ),
  // 通用工具调用：带提手的工具箱，用于没有固定类别的工具（MCP / 插件）
  toolbox: () => (
    <>
      <rect x="3" y="8" width="18" height="11" rx="2" />
      <path d="M9 8V6.2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2V8" />
      <path d="M3 13.4h18" />
    </>
  ),
  // 子智能体派发：单道闪电，表示把任务一步抛给下游
  bolt: () => <path d="M13.2 3 6 13.4h4.8L10.8 21 18 10.6h-4.8Z" />,
  // 日志管理：记事本 + 斜插铅笔
  logs: () => (
    <>
      {/* 记事本外框：右上角让位给铅笔，右侧边只画到中段 */}
      <path d="M13.5 3H5a2 2 0 0 0-2 2v13.5a2 2 0 0 0 2 2h13.5a2 2 0 0 0 2-2V9.5" />
      {/* 左侧装订线 */}
      <path d="M2 5.5h3M2 9.7h3M2 13.7h3" />
      {/* 铅笔：笔尖在左下，橡皮端在右上 */}
      <path d="M8.8 14.7 17.3 6.2a1.9 1.9 0 0 1 2.7 2.7l-8.5 8.5Z" />
      <path d="M8.8 14.7 7.2 19l4.3-1.6" />
      <path d="m15.7 7.8 2.7 2.7" />
    </>
  ),
  folder: () => <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
  'folder-plus': () => (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M12 11v6M9 14h6" />
    </>
  ),
  // 知识库入口：古典建筑轮廓（山花 + 圆窗 + 立柱 + 台阶），区别于通用的文件图标
  landmark: () => (
    <>
      <path d="M2.9 9.6 10.7 3.9a2.1 2.1 0 0 1 2.6 0l7.8 5.7" />
      <circle cx="12" cy="6.9" r="1.25" />
      <path d="M2.4 10h19.2" />
      <path d="M4.6 12v6.4M8.3 12v6.4M12 12v6.4M15.7 12v6.4M19.4 12v6.4" />
      <path d="M4.9 19h14.2" />
      <path d="M3.2 21.3h17.6" />
    </>
  ),
  message: () => (
    <>
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5H8l-4 2 1.1-3.6A8.5 8.5 0 1 1 21 12Z" />
    </>
  ),
  // 发布 / 取消发布：纸飞机；取消发布在右下角挂一个减号徽标
  share: () => (
    <>
      <path d="M21.6 2.4 14.3 21.6l-4.5-9-9-4.5Z" />
      <path d="M21.6 2.4 9.8 13.5" />
    </>
  ),
  unshare: () => (
    <>
      <g transform="translate(-1.4 -1.4) scale(0.78)">
        <path d="M21.6 2.4 14.3 21.6l-4.5-9-9-4.5Z" />
        <path d="M21.6 2.4 9.8 13.5" />
      </g>
      <circle cx="18.2" cy="18.2" r="4.6" />
      <path d="M16.1 18.2h4.2" />
    </>
  ),
  // 会话空态：两个对话气泡，左前右后，各带一个向下的尖角
  // 后气泡只画露出的那一段轮廓：起点落在前气泡右边沿 (13.5,7.6)、终点落在前气泡下边沿 (9.6,11.5)，
  // 两端正好压在前气泡描边上才算「被挡住」；否则描边会穿进前气泡或留出悬空断头
  'chat-bubbles': () => (
    <>
      <path d="M4.8 2h5.9a2.8 2.8 0 0 1 2.8 2.8v3.9a2.8 2.8 0 0 1-2.8 2.8H4.9L2 14.2V4.8A2.8 2.8 0 0 1 4.8 2Z" />
      <path d="M13.5 7.6h5.7a2.8 2.8 0 0 1 2.8 2.8v3.2a2.8 2.8 0 0 1-2.8 2.8h-4.6l-1.5 3.2-.7-3.2a2.8 2.8 0 0 1-2.8-2.8v-2.1" />
      <circle cx="5.6" cy="6.6" r="0.95" fill="currentColor" stroke="none" />
      <circle cx="7.75" cy="6.6" r="0.95" fill="currentColor" stroke="none" />
      <circle cx="9.9" cy="6.6" r="0.95" fill="currentColor" stroke="none" />
    </>
  ),
  spark: () => <path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8" />,
  // 三层菱形：与输入框技能胶囊同款（SkillChip.tsx SKILL_CHIP_ICON），侧边栏技能页签使用
  'skill-diamond': () => (
    <>
      <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
      <path d="m4 12 8 4.5 8-4.5" />
      <path d="m4 16.5 8 4.5 8-4.5" />
    </>
  ),
  // 需求改写：四角星 + 右上小星点，与输入框右上角的动作位一致
  sparkles: () => (
    <>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4M22 5h-4" />
      <path d="M4 17v2M5 18H3" />
    </>
  ),
  camera: () => (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  shield: () => (
    <>
      <path d="M12 3 5 6v6c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6Z" />
      <path d="m9.5 12 1.8 1.8 3.2-3.4" />
    </>
  ),
  brain: () => (
    <>
      <path d="M9.5 4.5A3 3 0 0 0 6.6 8a3 3 0 0 0-1.6 5.4A3 3 0 0 0 7.5 19a3 3 0 0 0 5-2.2V6.7a2.2 2.2 0 0 0-3-2.2Z" />
      <path d="M14.5 4.5A3 3 0 0 1 17.4 8a3 3 0 0 1 1.6 5.4 3 3 0 0 1-2.5 5.6 3 3 0 0 1-5-2.2" />
    </>
  ),
  lightbulb: () => (
    <>
      <path d="M9.2 16.6a5.4 5.4 0 1 1 5.6 0" />
      <path d="M9.7 16.6h4.6" />
      <path d="M10.3 19.6h3.4" />
    </>
  ),
  // 上下文档位：两层叠放，表示可切换的上下文预算层
  layers: () => (
    <>
      <path d="M12 4 3.5 8 12 12l8.5-4Z" />
      <path d="M3.5 12.5 12 16.5l8.5-4" />
    </>
  ),
  'new-project': () => (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M12 11v5m-2.5-2.5h5" />
    </>
  ),
  // 项目栏标题图标：四宫格 + 右下角折线与圆点（区别于通用 grid）
  projects: () => (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h7v7" />
      <circle cx="17.5" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  // 项目行的 Git 仓库标记：两个上游节点 + 左下节点，右侧分支向下再向左汇入
  git: () => (
    <>
      <circle cx="6.5" cy="5.5" r="2.3" />
      <circle cx="17.5" cy="5.5" r="2.3" />
      <circle cx="6.5" cy="18.5" r="2.3" />
      <path d="M6.5 7.8v8.4" />
      <path d="M17.5 7.8v3.9a4.8 4.8 0 0 1-4.8 4.8H8.8" />
    </>
  ),
  plug: () => (
    <>
      <path d="M9 3v6M15 3v6" />
      <path d="M6 9h12v2.5A5.5 5.5 0 0 1 12.5 17h-1A5.5 5.5 0 0 1 6 11.5Z" />
      <path d="M12 17v4" />
    </>
  ),
  palette: () => (
    <>
      <path d="M12 3a9 9 0 1 0 0 18h1.2a2.1 2.1 0 0 0 1.6-3.5 2.1 2.1 0 0 1 1.6-3.5h1.4A3.2 3.2 0 0 0 21 10.8 8.7 8.7 0 0 0 12 3Z" />
      <circle cx="8.2" cy="10.2" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10.6" cy="6.9" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6.9" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="17.6" cy="10.4" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  monitor: () => (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M12 16v4M9 20h6" />
    </>
  ),
  moon: () => <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8Z" />,
  user: () => (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  // Agent：左半脑实心轮廓 + 右侧三路电路引线与节点，区别于单个「用户」图标
  agents: () => (
    <>
      <path
        d="M11.2 3.4C10 2.2 8 2.1 6.7 3.1 4.9 2.8 3.1 3.9 2.9 5.8 1.9 6.7 1.7 8.2 2.5 9.4 1.8 10.6 2.1 12.2 3.2 13 3.1 14.7 4.3 16.2 6 16.4 6.7 18.2 8.5 19.3 10.4 18.9H11.2Z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M12.4 8.2h2.2a3.1 3.1 0 0 0 3.1-3.1" />
      <circle cx="18.2" cy="4.4" r="1.35" fill="currentColor" stroke="none" />
      <path d="M12.4 12h4.6" />
      <circle cx="19.4" cy="12" r="1.65" fill="currentColor" stroke="none" />
      <path d="M12.4 15.8h2.2a3.1 3.1 0 0 1 3.1 3.1" />
      <circle cx="18.2" cy="19.6" r="1.35" fill="currentColor" stroke="none" />
    </>
  ),
  key: () => (
    <>
      <circle cx="8" cy="8" r="4.2" />
      <path d="m11 11 9 9M17 17l2-2M14.5 14.5l2-2" />
    </>
  ),
  sun: () => (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2 7 7M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8" />
    </>
  ),
  globe: () => (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5S14.4 18.1 12 20.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5Z" />
    </>
  ),
  // 查看处理内容：眼睛轮廓 + 瞳孔
  eye: () => (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  // 桌宠：左侧猫头、右侧狗头的线稿，与设置页其它图标同为 24 网格线性风格
  pet: () => (
    <>
      {/* 猫：双耳 + 胡须 + 竖瞳 */}
      <path d="M4.9 3.6 6.9 6.6 9.4 4.4c1.5 1.5 2 3 2 4.8 0 2.7-2.2 4.5-4.6 4.5S2.2 11.9 2.2 9.2c0-1.9.9-3.8 2.7-5.6Z" />
      <path d="M2.6 9.4 1 9M2.4 10.7H.9M2.7 11.9 1.2 12.4" />
      <ellipse cx="5.4" cy="9.3" rx=".55" ry="1.1" fill="currentColor" stroke="none" />
      {/* 狗：垂耳 + 长吻 + 实心鼻头 */}
      <path d="M12.7 10.1c-1.2 1-1.5 2.7-1.1 4.5.5 2.2 1.6 3.8 2.8 4.5 1 .6 1.8-.1 1.6-1.2-.3-1.6-.7-3-.7-4.3" />
      <path d="M13 9.3c1.8-1.4 4.4-1.6 6.2-.2 1.8 1.4 2.7 3.1 2.7 4.4 0 .8-.5 1.3-1.3 1.3h-4.8c-1.9 0-3.2-1.1-3.2-2.7 0-1.1.1-2.2.4-2.8Z" />
      <ellipse cx="19.9" cy="13.2" rx="1.4" ry="1" fill="currentColor" stroke="none" />
      <circle cx="16.8" cy="11.3" r=".8" fill="currentColor" stroke="none" />
      <path d="M18.4 14.8c0 .7-.6 1.1-1.2 1.1" />
    </>
  ),
  connector: () => (
    <>
      <path d="M9.6 14.4 14.4 9.6" />
      <path d="M7.4 11.6 6 13a3.2 3.2 0 0 0 4.5 4.5l1.4-1.4" />
      <path d="M16.6 12.4 18 11a3.2 3.2 0 0 0-4.5-4.5l-1.4 1.4" />
    </>
  ),
  // 定时任务：双铃 + 表盘 + 指针，与既有图标同风格
  alarm: () => (
    <>
      <circle cx="12" cy="13" r="7.2" />
      <path d="M12 9.4V13l2.6 1.6" />
      <path d="M4.6 5.2 3 3.6M19.4 5.2 21 3.6" />
      <path d="M6.4 19.2 4.6 21M17.6 19.2l1.8 1.8" />
    </>
  ),
  mcp: () => (
    <>
      <path d="M4.6 14.4a7.4 7.4 0 0 1 14.8 0" />
      <text
        x="12"
        y="17.6"
        text-anchor="middle"
        font-size="5.6"
        font-weight="700"
        fill="currentColor"
        stroke="none"
        font-family="ui-sans-serif, system-ui, sans-serif"
      >
        MCP
      </text>
    </>
  ),
};

export type IconName = keyof typeof paths | string;

export function Icon(props: { name: IconName; size?: number; class?: string }) {
  const size = () => props.size ?? 18;
  // 图标形状按 name 取值必须放进 memo：直接写成 `{(paths[props.name] ?? paths.file)()}`
  // 时，编译器是把工厂函数本身当访问器交给 insert，name 的查找落在外面、读不到变化，
  // 图形会永远停在挂载时那一个。
  const shape = createMemo(() => (paths[props.name] ?? paths.file)());
  return (
    <svg
      width={size()}
      height={size()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class}
      aria-hidden="true"
    >
      {shape()}
    </svg>
  );
}
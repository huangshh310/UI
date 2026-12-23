/**
 * AgentInboxBoardScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 看板固定三列键名 */
export type AgentInboxColumnKey = "needs_you" | "running" | "done";

/** 任务风险等级 */
export type AgentInboxRiskLevel = "low" | "medium" | "high";

/** 任务执行日志级别 */
export type AgentInboxLogLevel = "info" | "warn" | "error";

/** 单条任务执行日志 */
export interface AgentInboxBoardTaskLog {
  id: string;
  timestamp: string;
  level: AgentInboxLogLevel;
  message: string;
}

/** 任务产出物元信息 */
export interface AgentInboxBoardTaskArtifact {
  name: string;
  kind: string;
  sizeLabel?: string;
  href?: string;
}

/** 后台智能体任务条目 */
export interface AgentInboxBoardTask {
  id: string;
  code?: string;
  title: string;
  column: AgentInboxColumnKey;
  agentId: string;
  agentName: string;
  model?: string;
  riskLevel: AgentInboxRiskLevel;
  updatedAt: string;
  durationMs?: number;
  summary: string;
  risks: readonly string[];
  logs: readonly AgentInboxBoardTaskLog[];
  artifact?: AgentInboxBoardTaskArtifact;
  tags?: readonly string[];
  progressPercent?: number;
}

/** 智能体筛选选项 */
export interface AgentInboxAgentOption {
  id: string;
  name: string;
  role?: string;
}

/** AgentInboxBoardScreen 数据模型 */
export interface AgentInboxBoardData {
  title: string;
  subtitle?: string;
  agents?: readonly AgentInboxAgentOption[];
  tasks: readonly AgentInboxBoardTask[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentInboxBoardLabels extends DataStateLabels {
  boardRegionLabel: string;
  drawerRegionLabel: string;
  columnNeedsYou: string;
  columnRunning: string;
  columnDone: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  agentFilterLegend: string;
  agentFilterAll: string;
  resetFilters: string;
  filteredSummary: (matched: string, total: string) => string;
  needsYouSummary: (count: string) => string;
  runningSummary: (count: string) => string;
  doneSummary: (count: string) => string;
  emptyColumnHint: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  durationLabel: (ms: string) => string;
  drawerTitle: string;
  closeDrawerLabel: string;
  summaryHeading: string;
  artifactHeading: string;
  risksHeading: string;
  noRisksHint: string;
  logsHeading: string;
  noLogsHint: string;
  approveTask: string;
  approvedBadge: string;
  retryTask: string;
  retriedBadge: string;
  openTask: string;
  blockedArtifactLink: string;
}

export interface AgentInboxBoardScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控搜索关键词 */
  searchQuery?: string;
  /** 非受控初始搜索关键词 */
  defaultSearchQuery?: string;
  /** 搜索关键词变化时触发 */
  onSearchQueryChange?: (query: string) => void;
  /** 受控智能体筛选 ID（"all" 表示全部） */
  agentFilter?: string;
  /** 非受控初始智能体筛选 ID */
  defaultAgentFilter?: string;
  /** 切换智能体筛选时触发 */
  onAgentFilterChange?: (agentId: string) => void;
  /** 受控当前展开审阅的任务 ID；传 null 收起详情面板 */
  selectedTaskId?: string | null;
  /** 非受控初始展开审阅的任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 选中任务或关闭详情面板时触发 */
  onSelectTask?: (taskId: string | null) => void;
  /** 点击详情面板「批准」按钮时触发 */
  onApproveTask?: (task: AgentInboxBoardTask) => void;
  /** 点击详情面板「重试」按钮时触发 */
  onRetryTask?: (task: AgentInboxBoardTask) => void;
  /** 点击详情面板「打开产物」按钮时触发 */
  onOpenTask?: (task: AgentInboxBoardTask) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentInboxBoardLabels>;
}

export type AgentInboxBoardScreenProps<TSource = AgentInboxBoardData> =
  AgentInboxBoardScreenBaseProps & DataSourceProps<AgentInboxBoardData, TSource>;

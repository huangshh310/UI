/**
 * AgentsDirectoryScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 智能体运行状态 */
export type AgentDirectoryStatus = "active" | "idle" | "paused" | "degraded";

/** 智能体目录状态筛选值 */
export type AgentDirectoryStatusFilter = "all" | AgentDirectoryStatus;

/** 近期运行记录状态 */
export type AgentDirectoryRunStatus = "completed" | "running" | "failed";

/** 智能体单条近期运行记录 */
export interface AgentDirectoryRunRecord {
  id: string;
  taskTitle: string;
  status: AgentDirectoryRunStatus;
  durationLabel: string;
  timestamp: string;
}

/** 智能体运行配置快照 */
export interface AgentDirectoryConfig {
  temperature: number;
  maxTokens: number;
  timeoutSec: number;
  tools: readonly string[];
  systemPromptExcerpt?: string;
}

/** 团队目录中的单个智能体条目 */
export interface AgentDirectoryItem {
  id: string;
  name: string;
  role: string;
  description: string;
  status: AgentDirectoryStatus;
  model: string;
  owner?: string;
  successRate?: number;
  costLabel?: string;
  totalRuns: number;
  lastActiveAt: string;
  config: AgentDirectoryConfig;
  recentRuns: readonly AgentDirectoryRunRecord[];
}

/** 新建智能体提交载荷 */
export interface AgentDirectoryCreatePayload {
  name: string;
  role: string;
  description: string;
  model: string;
  tools: readonly string[];
  temperature: number;
}

/** AgentsDirectoryScreen 数据模型 */
export interface AgentsDirectoryData {
  title: string;
  subtitle?: string;
  teamName?: string;
  agents: readonly AgentDirectoryItem[];
  availableModels?: readonly string[];
  availableTools?: readonly string[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentsDirectoryLabels extends DataStateLabels {
  gridRegionLabel: string;
  drawerRegionLabel: string;
  totalAgentsSummary: (count: string) => string;
  activeAgentsSummary: (count: string) => string;
  createButtonLabel: string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  filterLegend: string;
  filterAll: string;
  statusActive: string;
  statusIdle: string;
  statusPaused: string;
  statusDegraded: string;
  runStatusCompleted: string;
  runStatusRunning: string;
  runStatusFailed: string;
  runsCountLabel: (count: string) => string;
  emptyFilterHint: string;
  drawerHeading: string;
  closeDrawerAriaLabel: string;
  successRateLabel: string;
  totalRunsLabel: string;
  lastActiveLabel: string;
  recentRunsHeading: string;
  emptyRunsHint: string;
  configHeading: string;
  modelLabel: string;
  temperatureLabel: string;
  maxTokensLabel: string;
  timeoutLabel: string;
  toolsLabel: string;
  promptExcerptLabel: string;
  createDialogTitle: string;
  createDialogDescription: string;
  createPreviewHeading: string;
  createPreviewEmptyName: string;
  createPreviewDefaultRole: string;
  createNameLabel: string;
  createNamePlaceholder: string;
  createNameError: string;
  createRoleLabel: string;
  createRolePlaceholder: string;
  createDescriptionLabel: string;
  createDescriptionPlaceholder: string;
  createModelLabel: string;
  createTemperatureLabel: string;
  createToolsLegend: string;
  cancelAction: string;
  submitCreateAction: string;
  justCreatedTime: string;
  gridViewAriaLabel?: string;
  listViewAriaLabel?: string;
  viewModeLegend?: string;
}

/** 目录展示模式 */
export type AgentDirectoryViewMode = "grid" | "list";

export interface AgentsDirectoryScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的智能体 ID（控制右侧详情抽屉） */
  selectedAgentId?: string;
  /** 非受控初始选中的智能体 ID */
  defaultSelectedAgentId?: string;
  /** 点击任意智能体卡片选中时触发 */
  onSelectAgent?: (agentId: string) => void;
  /** 受控状态筛选值 */
  statusFilter?: AgentDirectoryStatusFilter;
  /** 非受控初始状态筛选值 */
  defaultStatusFilter?: AgentDirectoryStatusFilter;
  /** 切换状态筛选值时触发 */
  onStatusFilterChange?: (filter: AgentDirectoryStatusFilter) => void;
  /** 受控搜索词 */
  searchQuery?: string;
  /** 非受控初始搜索词 */
  defaultSearchQuery?: string;
  /** 搜索词变更时触发 */
  onSearchQueryChange?: (query: string) => void;
  /** 受控视图模式（卡片网格或通透列表） */
  viewMode?: AgentDirectoryViewMode;
  /** 非受控初始视图模式 */
  defaultViewMode?: AgentDirectoryViewMode;
  /** 切换视图模式时触发 */
  onViewModeChange?: (mode: AgentDirectoryViewMode) => void;
  /** 受控新建智能体面板开关状态 */
  createOpen?: boolean;
  /** 非受控新建面板默认打开状态 */
  defaultCreateOpen?: boolean;
  /** 新建面板开关状态变化时触发 */
  onCreateOpenChange?: (open: boolean) => void;
  /** 提交新建智能体表单时触发 */
  onCreateAgent?: (payload: AgentDirectoryCreatePayload) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentsDirectoryLabels>;
}

export type AgentsDirectoryScreenProps<TSource = AgentsDirectoryData> =
  AgentsDirectoryScreenBaseProps & DataSourceProps<AgentsDirectoryData, TSource>;

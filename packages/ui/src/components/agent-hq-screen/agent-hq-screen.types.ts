/**
 * AgentHqScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 运行中智能体的实时状态 */
export type AgentHqAgentStatus = "running" | "idle" | "needs_review" | "paused";

/** 交付产物签批与发布状态 */
export type AgentHqDeliverableStatus = "pending_sign_off" | "signed_off" | "published" | "draft";

/** 智能体运行日志等级 */
export type AgentHqLogLevel = "info" | "warn" | "success";

/** 单条运行日志记录 */
export interface AgentHqLogEntry {
  id: string;
  timestamp: string;
  level: AgentHqLogLevel;
  message: string;
}

/** 指挥中心中的智能体卡片数据 */
export interface AgentHqAgent {
  id: string;
  name: string;
  role: string;
  status: AgentHqAgentStatus;
  currentActivity: string;
  projectIds: readonly string[];
  deliverableIds: readonly string[];
  activeRunsCount?: number;
  updatedAtLabel?: string;
  outputsSummary?: string;
  logs: readonly AgentHqLogEntry[];
}

/** 指挥中心关联项目条目 */
export interface AgentHqProject {
  id: string;
  name: string;
  summary: string;
  stage: string;
  agentIds: readonly string[];
  deliverableIds: readonly string[];
  progressPercent?: number;
  updatedAtLabel?: string;
}

/** 近期产出与待签批交付项 */
export interface AgentHqDeliverable {
  id: string;
  title: string;
  summary: string;
  typeLabel: string;
  agentId: string;
  projectId: string;
  status: AgentHqDeliverableStatus;
  createdAtLabel: string;
  previewSnippet?: string;
}

/** AgentHqScreen 数据模型 */
export interface AgentHqScreenData {
  title: string;
  subtitle?: string;
  agents: readonly AgentHqAgent[];
  projects: readonly AgentHqProject[];
  deliverables: readonly AgentHqDeliverable[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentHqScreenLabels extends DataStateLabels {
  defaultTitle: string;
  agentsColumnHeading: string;
  projectsColumnHeading: string;
  deliverablesColumnHeading: string;
  agentsRegionLabel: string;
  projectsRegionLabel: string;
  deliverablesRegionLabel: string;
  runningMetricLabel: string;
  projectsMetricLabel: string;
  pendingSignOffMetricLabel: string;
  linkageIdleHint: string;
  linkageActiveSummary: (
    agentName: string,
    projectCount: string,
    deliverableCount: string,
  ) => string;
  linkedPathBadge: string;
  activeRunsSummary: (count: string) => string;
  linkedCountsSummary: (projects: string, deliverables: string) => string;
  statusRunning: string;
  statusIdle: string;
  statusNeedsReview: string;
  statusPaused: string;
  deliverablePending: string;
  deliverableSignedOff: string;
  deliverablePublished: string;
  deliverableDraft: string;
  signOffAction: string;
  signedOffLabel: string;
  inspectAgentHint: string;
  drawerTitle: string;
  closeDrawerLabel: string;
  drawerActivityHeading: string;
  drawerOutputsHeading: string;
  drawerLogsHeading: string;
  drawerLinkedProjectsHeading: string;
  drawerEmptyLogs: string;
  drawerEmptyOutputs: string;
  emptyColumnHint: string;
  logLevelInfo: string;
  logLevelWarn: string;
  logLevelSuccess: string;
}

export interface AgentHqScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前打开详情抽屉的智能体 ID */
  selectedAgentId?: string | null;
  /** 非受控初始打开详情抽屉的智能体 ID */
  defaultSelectedAgentId?: string | null;
  /** 选中智能体卡片查看详情抽屉时触发 */
  onSelectAgent?: (agent: AgentHqAgent) => void;
  /** 打开或关闭智能体详情抽屉时触发 */
  onSelectedAgentIdChange?: (agentId: string | null) => void;
  /** 受控当前联动高亮的智能体 ID */
  highlightedAgentId?: string | null;
  /** 非受控初始联动高亮的智能体 ID */
  defaultHighlightedAgentId?: string | null;
  /** 悬停或聚焦切换联动高亮智能体时触发 */
  onHighlightAgentChange?: (agentId: string | null) => void;
  /** 受控已签批的交付项 ID 列表 */
  signedOffIds?: readonly string[];
  /** 非受控初始已签批的交付项 ID 列表 */
  defaultSignedOffIds?: readonly string[];
  /** 直接签批待确认交付项时触发 */
  onSignOff?: (deliverable: AgentHqDeliverable) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentHqScreenLabels>;
}

export type AgentHqScreenProps<TSource = AgentHqScreenData> = AgentHqScreenBaseProps &
  DataSourceProps<AgentHqScreenData, TSource>;

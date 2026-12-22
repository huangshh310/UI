/**
 * AgentGuardrailsScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 护栏规则与拦截事件严重度 */
export type AgentGuardrailSeverity = "critical" | "high" | "medium" | "low";

/** 护栏策略默认处置模式 */
export type AgentGuardrailRuleAction = "block" | "review" | "redact";

/** 拦截事件当前复核状态 */
export type AgentGuardrailEventStatus = "needs_review" | "auto_blocked" | "approved" | "blocked";

/** 泳道严重度/复核筛选值 */
export type AgentGuardrailSeverityFilter = "all" | "needs_review" | AgentGuardrailSeverity;

/** 安全护栏规则策略项 */
export interface AgentGuardrailRule {
  id: string;
  name: string;
  category: string;
  description: string;
  severity: AgentGuardrailSeverity;
  action: AgentGuardrailRuleAction;
  enabled: boolean;
  hitCount: number;
}

/** 1 分钟实时拦截泳道中的单条触发事件 */
export interface AgentGuardrailEvent {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: AgentGuardrailSeverity;
  status: AgentGuardrailEventStatus;
  timestamp: string;
  /** 距离 1 分钟窗口起点的秒数（0 ~ 60） */
  offsetSec: number;
  agentName: string;
  target: string;
  reason: string;
  requestSnippet: string;
  matchedSnippet?: string;
  riskScore?: number;
  decisionNote?: string;
}

/** AgentGuardrailsScreen 数据模型 */
export interface AgentGuardrailsData {
  title: string;
  subtitle?: string;
  windowLabel?: string;
  rules: readonly AgentGuardrailRule[];
  events: readonly AgentGuardrailEvent[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentGuardrailsLabels extends DataStateLabels {
  rulesRegionLabel: string;
  lanesRegionLabel: string;
  detailRegionLabel: string;
  rulesHeading: string;
  lanesHeading: string;
  detailHeading: string;
  defaultWindowLabel: string;
  activeRulesSummary: (active: string, total: string) => string;
  interceptionsSummary: (count: string) => string;
  pendingReviewSummary: (count: string) => string;
  ruleHitsLabel: (count: string) => string;
  toggleRuleAriaLabel: (ruleName: string) => string;
  actionBlock: string;
  actionReview: string;
  actionRedact: string;
  severityCritical: string;
  severityHigh: string;
  severityMedium: string;
  severityLow: string;
  statusNeedsReview: string;
  statusAutoBlocked: string;
  statusApproved: string;
  statusBlocked: string;
  filterLegend: string;
  filterAll: string;
  filterNeedsReview: string;
  emptyEventsHint: string;
  emptyDetailHint: string;
  eventListHeading: string;
  ruleMetaLabel: string;
  agentMetaLabel: string;
  targetMetaLabel: string;
  riskScoreLabel: string;
  reasonHeading: string;
  requestContextHeading: string;
  matchedSnippetHeading: string;
  decisionNoteLabel: string;
  decisionNotePlaceholder: string;
  approveEvent: string;
  blockEvent: string;
  decisionRecordedLabel: string;
}

export interface AgentGuardrailsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控规则启用状态映射表 */
  ruleEnabledMap?: Readonly<Record<string, boolean>>;
  /** 切换规则策略启用开关时触发 */
  onToggleRule?: (ruleId: string, enabled: boolean) => void;
  /** 受控当前选中的拦截事件 ID */
  selectedEventId?: string;
  /** 非受控初始选中的拦截事件 ID */
  defaultSelectedEventId?: string;
  /** 选中拦截事件时触发 */
  onSelectEvent?: (eventId: string) => void;
  /** 受控泳道严重度/复核筛选值 */
  severityFilter?: AgentGuardrailSeverityFilter;
  /** 非受控初始泳道筛选值 */
  defaultSeverityFilter?: AgentGuardrailSeverityFilter;
  /** 切换泳道筛选值时触发 */
  onSeverityFilterChange?: (filter: AgentGuardrailSeverityFilter) => void;
  /** 点击右侧面板「放行批准」按钮时触发 */
  onApproveEvent?: (event: AgentGuardrailEvent, note: string) => void;
  /** 点击右侧面板「确认拦截」按钮时触发 */
  onBlockEvent?: (event: AgentGuardrailEvent, note: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentGuardrailsLabels>;
}

export type AgentGuardrailsScreenProps<TSource = AgentGuardrailsData> =
  AgentGuardrailsScreenBaseProps & DataSourceProps<AgentGuardrailsData, TSource>;

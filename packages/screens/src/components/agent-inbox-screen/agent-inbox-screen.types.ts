/**
 * AgentInboxScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 收件箱单题决策题型：选项单选 / 方案变体对比选择 / 动作批准拒绝 */
export type AgentInboxDecisionKind = "choice" | "variants" | "approval";

/** 决策事项紧急程度 */
export type AgentInboxDecisionUrgency = "low" | "normal" | "high" | "critical";

/** 选项单选或动作审批的单个可选项 */
export interface AgentInboxDecisionOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
  impactHint?: string;
  tone?: "default" | "approve" | "reject";
}

/** 方案变体卡片中的对比指标条目 */
export interface AgentInboxDecisionVariantMetric {
  label: string;
  value: string;
}

/** 方案变体对比题型中的候选方案 */
export interface AgentInboxDecisionVariant {
  id: string;
  title: string;
  summary: string;
  badge?: string;
  recommended?: boolean;
  metrics?: readonly AgentInboxDecisionVariantMetric[];
  preview?: string;
}

/** 动作批准/拒绝题型中的待执行动作预览 */
export interface AgentInboxDecisionActionPreview {
  actionName: string;
  target: string;
  riskLevel: AgentInboxDecisionUrgency;
  payloadPreview?: string;
  rollbackNote?: string;
  approveLabel?: string;
  rejectLabel?: string;
}

/** 编排器推送的单条待拍板决策问题 */
export interface AgentInboxDecisionItem {
  id: string;
  kind: AgentInboxDecisionKind;
  title: string;
  prompt: string;
  agentName: string;
  agentRole?: string;
  workflowTitle?: string;
  createdAt?: string;
  urgency?: AgentInboxDecisionUrgency;
  contextChips?: readonly string[];
  options?: readonly AgentInboxDecisionOption[];
  variants?: readonly AgentInboxDecisionVariant[];
  action?: AgentInboxDecisionActionPreview;
  defaultSelectionId?: string;
}

/** 提交决策时回传的结构化载荷 */
export interface AgentInboxDecisionSubmission {
  itemId: string;
  kind: AgentInboxDecisionKind;
  selectionId: string;
  selectionLabel: string;
  approved?: boolean;
  note: string;
}

/** AgentInboxScreen 数据模型 */
export interface AgentInboxScreenData {
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  items: readonly AgentInboxDecisionItem[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentInboxScreenLabels extends DataStateLabels {
  queueNavLabel: string;
  workspaceRegionLabel: string;
  progressSummary: (current: string, total: string) => string;
  remainingSummary: (remaining: string, total: string) => string;
  previousItem: string;
  nextItem: string;
  skipItem: string;
  submitDecision: string;
  resetQueue: string;
  kindChoice: string;
  kindVariants: string;
  kindApproval: string;
  urgencyLow: string;
  urgencyNormal: string;
  urgencyHigh: string;
  urgencyCritical: string;
  recommendedTag: string;
  approveAction: string;
  rejectAction: string;
  approveDescription: string;
  rejectDescription: string;
  actionTargetLabel: string;
  rollbackNoteLabel: string;
  payloadHeading: string;
  noteLabel: string;
  notePlaceholder: string;
  selectionLegend: string;
  shortcutsHint: string;
  clearedTitle: string;
  clearedDescription: string;
  clearedSummaryHeading: string;
  submittedTag: string;
  skippedTag: string;
  notePrefix: string;
  queueItemAriaLabel: (index: string, title: string) => string;
}

export interface AgentInboxScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前题号索引（0 开始） */
  activeIndex?: number;
  /** 非受控初始题号索引（0 开始） */
  defaultActiveIndex?: number;
  /** 切换当前题号时触发 */
  onActiveIndexChange?: (index: number) => void;
  /** 提交当前题决策时触发 */
  onSubmitDecision?: (submission: AgentInboxDecisionSubmission) => void;
  /** 暂缓跳过当前题时触发 */
  onSkipItem?: (item: AgentInboxDecisionItem) => void;
  /** 在清零完成态点击重新审阅时触发 */
  onResetQueue?: () => void;
  /** 自定义计数与序号格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentInboxScreenLabels>;
}

export type AgentInboxScreenProps<TSource = AgentInboxScreenData> = AgentInboxScreenBaseProps &
  DataSourceProps<AgentInboxScreenData, TSource>;

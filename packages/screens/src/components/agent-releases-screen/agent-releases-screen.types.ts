/**
 * AgentReleasesScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 发布版本整体状态 */
export type AgentReleaseStatus = "canary" | "rolling" | "promoted" | "rolled_back" | "blocked";

/** 单个灰度阶段状态 */
export type AgentReleaseStageState = "completed" | "active" | "pending" | "rolled_back";

/** 质量门禁检查状态 */
export type AgentReleaseGateStatus = "passed" | "blocked" | "overridden" | "rechecking";

/** 质量门禁人工操作动作 */
export type AgentReleaseGateAction = "override" | "recheck";

/** Prompt 行级 Diff 类型 */
export type AgentReleaseDiffLineType = "unchanged" | "added" | "removed";

/** Prompt Diff 显示模式 */
export type AgentReleaseDiffFilter = "all" | "changes";

/** 核心运行对比指标类型 */
export type AgentReleaseMetricKey =
  "success_rate" | "latency" | "cost" | "interception_rate" | "custom";

/** 灰度发布阶段节点 */
export interface AgentReleaseStage {
  id: string;
  label: string;
  trafficPercent: number;
  state: AgentReleaseStageState;
  completedAt?: string;
}

/** 新旧版本并排指标对比项 */
export interface AgentReleaseMetricComparison {
  id: string;
  key: AgentReleaseMetricKey;
  label: string;
  unit?: string;
  baselineValue: number;
  candidateValue: number;
  /** true 表示数值越高越优（如成功率），false 表示越低越优（如延迟、成本、拦截率） */
  higherIsBetter: boolean;
  thresholdLabel?: string;
}

/** 质量发布门禁检查卡条目 */
export interface AgentReleaseGate {
  id: string;
  name: string;
  category: string;
  status: AgentReleaseGateStatus;
  detail: string;
  metricSummary?: string;
  reviewerNote?: string;
}

/** 行级 Prompt Diff 差异对照条目 */
export interface AgentReleasePromptDiffLine {
  id: string;
  lineNumberBaseline?: number;
  lineNumberCandidate?: number;
  type: AgentReleaseDiffLineType;
  content: string;
}

/** 单个历史或灰度发布版本完整记录 */
export interface AgentReleaseRecord {
  id: string;
  version: string;
  baselineVersion: string;
  summary: string;
  author: string;
  createdAt: string;
  status: AgentReleaseStatus;
  currentStageIndex: number;
  stages: readonly AgentReleaseStage[];
  metrics: readonly AgentReleaseMetricComparison[];
  gates: readonly AgentReleaseGate[];
  promptDiff: readonly AgentReleasePromptDiffLine[];
}

/** AgentReleasesScreen 数据模型 */
export interface AgentReleasesData {
  title: string;
  subtitle?: string;
  agentName?: string;
  releases: readonly AgentReleaseRecord[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentReleasesLabels extends DataStateLabels {
  releaseSelectorLegend: string;
  rolloutRegionLabel: string;
  metricsRegionLabel: string;
  gatesRegionLabel: string;
  diffRegionLabel: string;
  rolloutHeading: string;
  metricsHeading: string;
  gatesHeading: string;
  diffHeading: string;
  baselineLabel: string;
  candidateLabel: string;
  currentTrafficLabel: (percent: string) => string;
  promoteAction: (nextLabel: string) => string;
  promoteCompletedLabel: string;
  rollbackAction: string;
  rolledBackLabel: string;
  blockedPromoteHint: string;
  statusCanary: string;
  statusRolling: string;
  statusPromoted: string;
  statusRolledBack: string;
  statusBlocked: string;
  gatePassed: string;
  gateBlocked: string;
  gateOverridden: string;
  gateRechecking: string;
  gateSummary: (passed: string, total: string) => string;
  overrideGateAction: string;
  recheckGateAction: string;
  diffFilterLegend: string;
  diffFilterAll: string;
  diffFilterChanges: string;
  diffSummary: (added: string, removed: string) => string;
  emptyDiffHint: string;
  baselineVersionPrefix: string;
  candidateVersionPrefix: string;
}

export interface AgentReleasesScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的发布版本 ID */
  selectedReleaseId?: string;
  /** 非受控初始选中的发布版本 ID */
  defaultSelectedReleaseId?: string;
  /** 切换查看不同历史发布版本时触发 */
  onSelectRelease?: (releaseId: string) => void;
  /** 点击推进灰度阶段按钮时触发 */
  onPromoteRelease?: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  /** 点击回滚按钮时触发 */
  onRollbackRelease?: (release: AgentReleaseRecord) => void;
  /** 在质量门禁卡点击人工覆写或复检时触发 */
  onReviewGate?: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentReleasesLabels>;
}

export type AgentReleasesScreenProps<TSource = AgentReleasesData> = AgentReleasesScreenBaseProps &
  DataSourceProps<AgentReleasesData, TSource>;

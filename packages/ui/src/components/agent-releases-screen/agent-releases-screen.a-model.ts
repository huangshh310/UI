/**
 * AgentReleasesScreen 纯函数指标对比、灰度推进推导、门禁覆写与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentReleaseDiffFilter,
  AgentReleaseGate,
  AgentReleaseGateAction,
  AgentReleaseGateStatus,
  AgentReleaseMetricComparison,
  AgentReleasePromptDiffLine,
  AgentReleaseRecord,
  AgentReleasesData,
  AgentReleasesLabels,
  AgentReleasesScreenBaseProps,
  AgentReleaseStage,
  AgentReleaseStatus,
} from "./agent-releases-screen.types.js";

export const DEFAULT_AGENT_RELEASES_LABELS: AgentReleasesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  releaseSelectorLegend: "切换历史与当前灰度发布版本",
  rolloutRegionLabel: "灰度发布阶段进度与操作",
  metricsRegionLabel: "新旧版本核心运行指标对比",
  gatesRegionLabel: "质量发布门禁检查卡",
  diffRegionLabel: "行级 Prompt Diff 差异对照",
  rolloutHeading: "灰度发布进度",
  metricsHeading: "版本核心运行指标对比",
  gatesHeading: "质量发布门禁",
  diffHeading: "行级 Prompt Diff 对照",
  baselineLabel: "线上基线",
  candidateLabel: "候选版本",
  currentTrafficLabel: (percent) => `当前流量 ${percent}%`,
  promoteAction: (nextLabel) => `推进至 ${nextLabel}`,
  promoteCompletedLabel: "已全量发布",
  rollbackAction: "回滚至基线",
  rolledBackLabel: "已回滚",
  blockedPromoteHint: "存在阻断门禁，需先人工覆写或复检通过后推进",
  statusCanary: "灰度中",
  statusRolling: "放量中",
  statusPromoted: "已全量",
  statusRolledBack: "已回滚",
  statusBlocked: "门禁阻断",
  gatePassed: "已放行",
  gateBlocked: "已阻断",
  gateOverridden: "人工覆写",
  gateRechecking: "复检中",
  gateSummary: (passed, total) => `${passed}/${total} 项放行`,
  overrideGateAction: "人工覆写",
  recheckGateAction: "重新检查",
  diffFilterLegend: "筛选 Prompt Diff 显示范围",
  diffFilterAll: "全部行",
  diffFilterChanges: "仅看变更",
  diffSummary: (added, removed) => `+${added} / -${removed}`,
  emptyDiffHint: "两个版本之间暂无 Prompt 文本差异",
  baselineVersionPrefix: "基线",
  candidateVersionPrefix: "新版本",
};

export interface ReleaseRuntimeOverride {
  stageIndex?: number;
  status?: AgentReleaseStatus;
  gateStatuses: Record<string, AgentReleaseGateStatus>;
}

export const formatReleaseNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const formatReleaseMetricValue = (
  value: number,
  unit: string | undefined,
  formatter?: (num: number) => string,
): string => {
  const formatted = formatReleaseNumber(value, formatter);
  return unit ? `${formatted}${unit}` : formatted;
};

export const isAgentReleasesDataEmpty = (data?: AgentReleasesData): boolean =>
  !data || data.releases.length === 0;

export const getReleaseStatusLabel = (
  status: AgentReleaseStatus,
  labels: AgentReleasesLabels,
): string => {
  const map: Record<AgentReleaseStatus, string> = {
    canary: labels.statusCanary,
    rolling: labels.statusRolling,
    promoted: labels.statusPromoted,
    rolled_back: labels.statusRolledBack,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

export const getReleaseGateStatusLabel = (
  status: AgentReleaseGateStatus,
  labels: AgentReleasesLabels,
): string => {
  const map: Record<AgentReleaseGateStatus, string> = {
    passed: labels.gatePassed,
    blocked: labels.gateBlocked,
    overridden: labels.gateOverridden,
    rechecking: labels.gateRechecking,
  };
  return map[status];
};

export const resolveMetricDelta = (
  metric: AgentReleaseMetricComparison,
  formatter?: (num: number) => string,
): { text: string; tone: "improved" | "regressed" | "neutral" } => {
  const diff = Number((metric.candidateValue - metric.baselineValue).toFixed(3));
  if (diff === 0) return { text: "0", tone: "neutral" };
  const sign = diff > 0 ? "+" : "-";
  const magnitude = formatReleaseMetricValue(Math.abs(diff), metric.unit, formatter);
  const improved = metric.higherIsBetter ? diff > 0 : diff < 0;
  return { text: `${sign}${magnitude}`, tone: improved ? "improved" : "regressed" };
};

export const resolveMetricBarPercents = (
  metric: AgentReleaseMetricComparison,
): { baselinePct: number; candidatePct: number } => {
  const peak = Math.max(metric.baselineValue, metric.candidateValue, 1);
  return {
    baselinePct: Math.min(100, Math.max(8, Math.round((metric.baselineValue / peak) * 100))),
    candidatePct: Math.min(100, Math.max(8, Math.round((metric.candidateValue / peak) * 100))),
  };
};

const deriveStagesWithOverride = (
  stages: readonly AgentReleaseStage[],
  stageIndex: number,
  status: AgentReleaseStatus,
): readonly AgentReleaseStage[] =>
  stages.map((stage, idx) => {
    if (status === "rolled_back") {
      return { ...stage, state: idx <= stageIndex ? "rolled_back" : "pending" };
    }
    if (status === "promoted" || idx < stageIndex) return { ...stage, state: "completed" };
    if (idx === stageIndex) return { ...stage, state: "active" };
    return { ...stage, state: "pending" };
  });

export const applyReleaseRuntimeOverride = (
  release: AgentReleaseRecord,
  override?: ReleaseRuntimeOverride,
): AgentReleaseRecord => {
  if (!override) return release;
  const gates = release.gates.map((gate) =>
    Object.hasOwn(override.gateStatuses, gate.id)
      ? { ...gate, status: override.gateStatuses[gate.id] ?? gate.status }
      : gate,
  );
  const hasBlocked = gates.some((gate) => gate.status === "blocked");
  const stageIndex = override.stageIndex ?? release.currentStageIndex;
  const baseStatus = override.status ?? release.status;
  const status: AgentReleaseStatus =
    baseStatus === "rolled_back" || baseStatus === "promoted"
      ? baseStatus
      : hasBlocked
        ? "blocked"
        : baseStatus === "blocked"
          ? "canary"
          : baseStatus;
  return {
    ...release,
    currentStageIndex: stageIndex,
    status,
    gates,
    stages: deriveStagesWithOverride(release.stages, stageIndex, status),
  };
};

export const nextGateStatusFromAction = (action: AgentReleaseGateAction): AgentReleaseGateStatus =>
  action === "override" ? "overridden" : "rechecking";

export const filterPromptDiffLines = (
  lines: readonly AgentReleasePromptDiffLine[],
  filter: AgentReleaseDiffFilter,
): readonly AgentReleasePromptDiffLine[] =>
  filter === "changes" ? lines.filter((line) => line.type !== "unchanged") : lines;

export const countPromptDiffChanges = (
  lines: readonly AgentReleasePromptDiffLine[],
): { added: number; removed: number } => {
  let added = 0;
  let removed = 0;
  for (const line of lines) {
    if (line.type === "added") added += 1;
    if (line.type === "removed") removed += 1;
  }
  return { added, removed };
};

export const countPassedReleaseGates = (gates: readonly AgentReleaseGate[]): number =>
  gates.filter((gate) => gate.status === "passed" || gate.status === "overridden").length;

export const useReleasesControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentReleasesProps = (
  props: AgentReleasesScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    selectedReleaseId: _sri,
    defaultSelectedReleaseId: _dsri,
    onSelectRelease: _osr,
    onPromoteRelease: _opr,
    onRollbackRelease: _orr,
    onReviewGate: _org,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};

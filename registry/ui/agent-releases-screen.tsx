// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentReleasesScreen：智能体灰度发布与版本对比工作台。
 * 顶部提供历史版本切换与灰度阶段推进/回滚条，中部并排对比核心运行指标与质量发布门禁检查卡，
 * 底部展示行级 Prompt Diff 差异对照。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  FileDiff,
  GitBranch,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentReleasesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[820px] min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentReleasesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        canary: "bg-info/12 text-info",
        rolling: "bg-warning/14 text-warning",
        promoted: "bg-success/12 text-success",
        rolled_back: "bg-destructive/12 text-destructive",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "canary" },
  },
);

export const agentReleasesVersionChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-card text-foreground shadow-[0_0_0_1px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentReleasesStageNodeVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-full border-0 font-mono text-[10.5px] font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      state: {
        completed: "bg-success/12 text-success",
        active: "bg-primary text-primary-foreground",
        pending: "bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        rolled_back: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const agentReleasesDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tabular-nums",
  {
    variants: {
      tone: {
        improved: "bg-success/12 text-success",
        regressed: "bg-destructive/12 text-destructive",
        neutral: "bg-secondary/80 text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const agentReleasesGateStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
        overridden: "bg-warning/14 text-warning",
        rechecking: "bg-info/12 text-info",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentReleasesGateCardVariants = cva(
  "box-border flex flex-col gap-2 rounded-xl border-0 bg-card p-3 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        passed: "shadow-[0_0_0_0.5px_var(--ui-border)]",
        blocked: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-destructive)]",
        overridden: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-warning)]",
        rechecking: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-signal)]",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentReleasesDiffRowVariants = cva(
  "grid grid-cols-[40px_40px_20px_minmax(0,1fr)] items-start gap-2 border-b border-border/50 px-3 py-1 font-mono text-[11px] leading-relaxed tabular-nums last:border-b-0",
  {
    variants: {
      type: {
        unchanged: "bg-card text-foreground",
        added: "bg-success/10 text-success",
        removed: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { type: "unchanged" },
  },
);

export const agentReleasesFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-primary text-primary-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentReleasesPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesDangerButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const agentReleasesSubtleButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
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

interface ReleaseRuntimeOverride {
  stageIndex?: number;
  status?: AgentReleaseStatus;
  gateStatuses: Record<string, AgentReleaseGateStatus>;
}

const formatReleaseNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatReleaseMetricValue = (
  value: number,
  unit: string | undefined,
  formatter?: (num: number) => string,
): string => {
  const formatted = formatReleaseNumber(value, formatter);
  return unit ? `${formatted}${unit}` : formatted;
};

const isAgentReleasesDataEmpty = (data?: AgentReleasesData): boolean =>
  !data || data.releases.length === 0;

const getReleaseStatusLabel = (status: AgentReleaseStatus, labels: AgentReleasesLabels): string => {
  const map: Record<AgentReleaseStatus, string> = {
    canary: labels.statusCanary,
    rolling: labels.statusRolling,
    promoted: labels.statusPromoted,
    rolled_back: labels.statusRolledBack,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

const getReleaseGateStatusLabel = (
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

const resolveMetricDelta = (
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

const resolveMetricBarPercents = (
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

const applyReleaseRuntimeOverride = (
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

const nextGateStatusFromAction = (action: AgentReleaseGateAction): AgentReleaseGateStatus =>
  action === "override" ? "overridden" : "rechecking";

const filterPromptDiffLines = (
  lines: readonly AgentReleasePromptDiffLine[],
  filter: AgentReleaseDiffFilter,
): readonly AgentReleasePromptDiffLine[] =>
  filter === "changes" ? lines.filter((line) => line.type !== "unchanged") : lines;

const countPromptDiffChanges = (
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

const countPassedReleaseGates = (gates: readonly AgentReleaseGate[]): number =>
  gates.filter((gate) => gate.status === "passed" || gate.status === "overridden").length;

const useReleasesControlledState = <T,>(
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

const stripAgentReleasesProps = (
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
interface ReleasesHeaderProps {
  title: string;
  subtitle?: string;
  agentName?: string;
  releases: readonly AgentReleaseRecord[];
  activeRelease: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  onSelectRelease: (releaseId: string) => void;
}

const ReleasesVersionSelector = ({
  releases,
  activeReleaseId,
  labels,
  onSelectRelease,
}: {
  releases: readonly AgentReleaseRecord[];
  activeReleaseId: string;
  labels: AgentReleasesLabels;
  onSelectRelease: (releaseId: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.releaseSelectorLegend}</legend>
    {releases.map((release) => {
      const selected = release.id === activeReleaseId;
      return (
        <button
          key={release.id}
          type="button"
          aria-pressed={selected}
          data-slot="agent-releases-version-chip"
          data-release-id={release.id}
          onClick={() => onSelectRelease(release.id)}
          className={agentReleasesVersionChipVariants({ selected })}
        >
          <span className="font-mono font-semibold tabular-nums">{release.version}</span>
          <span className={agentReleasesStatusBadgeVariants({ status: release.status })}>
            {getReleaseStatusLabel(release.status, labels)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const ReleasesHeaderBar = (props: ReleasesHeaderProps) => (
  <header data-slot="agent-releases-header" className="flex shrink-0 flex-col bg-card">
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
          <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
        </div>
        {props.agentName && (
          <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {props.agentName}
          </span>
        )}
        {props.subtitle && (
          <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
            {props.subtitle}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          {props.activeRelease.baselineVersion} → {props.activeRelease.version}
        </span>
        <span className={agentReleasesStatusBadgeVariants({ status: props.activeRelease.status })}>
          {getReleaseStatusLabel(props.activeRelease.status, props.labels)}
        </span>
      </div>
    </div>
    <div className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <ReleasesVersionSelector
        releases={props.releases}
        activeReleaseId={props.activeRelease.id}
        labels={props.labels}
        onSelectRelease={props.onSelectRelease}
      />
    </div>
  </header>
);

const stageBarClass = (state: AgentReleaseStage["state"]): string => {
  if (state === "completed") return "h-full w-full bg-success";
  if (state === "active") return "h-full w-1/2 bg-signal";
  return "h-full w-0 bg-muted";
};

const RolloutStageItem = ({
  stage,
  index,
  isLast,
  formatValue,
}: {
  stage: AgentReleaseStage;
  index: number;
  isLast: boolean;
  formatValue?: (value: number) => string;
}) => (
  <li className="flex min-w-[116px] flex-1 items-center gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span
        data-slot="agent-releases-stage-node"
        data-stage-state={stage.state}
        className={agentReleasesStageNodeVariants({ state: stage.state })}
      >
        {stage.state === "completed" ? (
          <Check className="size-3" aria-hidden="true" />
        ) : (
          <span>{formatReleaseNumber(index + 1, formatValue)}</span>
        )}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-medium text-foreground">{stage.label}</p>
        <p className="m-0 font-mono text-[10px] text-muted-foreground tabular-nums">
          {formatReleaseNumber(stage.trafficPercent, formatValue)}%
          {stage.completedAt ? ` · ${stage.completedAt}` : ""}
        </p>
      </div>
    </div>
    {!isLast && (
      <div
        aria-hidden="true"
        className="h-[2px] min-w-4 flex-1 overflow-hidden rounded-full bg-border/70"
      >
        <div className={stageBarClass(stage.state)} />
      </div>
    )}
  </li>
);

const RolloutActionControls = ({
  release,
  nextStage,
  canPromote,
  labels,
  onPromoteRelease,
  onRollbackRelease,
}: {
  release: AgentReleaseRecord;
  nextStage?: AgentReleaseStage;
  canPromote: boolean;
  labels: AgentReleasesLabels;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      disabled={release.status === "rolled_back"}
      data-slot="agent-releases-rollback-button"
      onClick={() => onRollbackRelease(release)}
      className={agentReleasesDangerButtonClass}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
      <span>
        {release.status === "rolled_back" ? labels.rolledBackLabel : labels.rollbackAction}
      </span>
    </button>
    <button
      type="button"
      disabled={!canPromote}
      data-slot="agent-releases-promote-button"
      onClick={() => {
        if (nextStage) onPromoteRelease(release, nextStage);
      }}
      className={agentReleasesPrimaryButtonClass}
    >
      <span>
        {nextStage ? labels.promoteAction(nextStage.label) : labels.promoteCompletedLabel}
      </span>
      {nextStage && <ArrowRight className="size-3" aria-hidden="true" />}
    </button>
  </div>
);

interface ReleasesRolloutSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}

const RolloutSectionHeader = ({
  release,
  currentStage,
  nextStage,
  canPromote,
  labels,
  formatValue,
  onPromoteRelease,
  onRollbackRelease,
}: {
  release: AgentReleaseRecord;
  currentStage?: AgentReleaseStage;
  nextStage?: AgentReleaseStage;
  canPromote: boolean;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2.5">
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.rolloutHeading}</h2>
        {currentStage && (
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
            {labels.currentTrafficLabel(
              formatReleaseNumber(currentStage.trafficPercent, formatValue),
            )}
          </span>
        )}
      </div>
      <p className="m-0 text-[11.5px] text-muted-foreground">
        <span>{release.summary}</span>
        <span> · {release.author} · </span>
        <span className="font-mono tabular-nums">{release.createdAt}</span>
      </p>
    </div>
    <RolloutActionControls
      release={release}
      nextStage={nextStage}
      canPromote={canPromote}
      labels={labels}
      onPromoteRelease={onPromoteRelease}
      onRollbackRelease={onRollbackRelease}
    />
  </div>
);

const ReleasesRolloutSection = (props: ReleasesRolloutSectionProps) => {
  const { release, labels, formatValue } = props;
  const currentStage = release.stages[release.currentStageIndex] ?? release.stages[0];
  const nextStage = release.stages[release.currentStageIndex + 1];
  const hasBlockedGates = release.gates.some((gate) => gate.status === "blocked");
  const isFinished = release.status === "promoted" || release.status === "rolled_back";
  const canPromote = Boolean(nextStage) && !isFinished && !hasBlockedGates;

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-releases-rollout"
      className="flex flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <RolloutSectionHeader
        release={release}
        currentStage={currentStage}
        nextStage={nextStage}
        canPromote={canPromote}
        labels={labels}
        formatValue={formatValue}
        onPromoteRelease={props.onPromoteRelease}
        onRollbackRelease={props.onRollbackRelease}
      />
      <ol
        data-slot="agent-releases-stage-track"
        className="m-0 flex list-none flex-wrap items-center gap-2 border-t border-border/50 pt-3 p-0"
      >
        {release.stages.map((stage, index) => (
          <RolloutStageItem
            key={stage.id}
            stage={stage}
            index={index}
            isLast={index === release.stages.length - 1}
            formatValue={formatValue}
          />
        ))}
      </ol>
      {hasBlockedGates && release.status !== "rolled_back" && (
        <p className="m-0 flex items-center gap-1.5 rounded-lg bg-warning/12 px-2.5 py-1.5 text-[11.5px] font-medium text-warning">
          <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.blockedPromoteHint}</span>
        </p>
      )}
    </section>
  );
};
const ReleaseMetricSideBox = ({
  caption,
  valueText,
  barPercent,
  highlighted,
}: {
  caption: string;
  valueText: string;
  barPercent: number;
  highlighted: boolean;
}) => (
  <div
    className={
      highlighted
        ? "rounded-lg border-0 bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "rounded-lg border-0 bg-secondary/35 px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]"
    }
  >
    <p
      className={
        highlighted
          ? "m-0 font-mono text-[10px] text-info tabular-nums"
          : "m-0 font-mono text-[10px] text-muted-foreground tabular-nums"
      }
    >
      {caption}
    </p>
    <p className="m-0 mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
      {valueText}
    </p>
    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={highlighted ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-input"}
        style={{ width: `${barPercent}%` }}
      />
    </div>
  </div>
);

const ReleaseMetricCard = ({
  metric,
  baselineVersion,
  candidateVersion,
  labels,
  formatValue,
}: {
  metric: AgentReleaseMetricComparison;
  baselineVersion: string;
  candidateVersion: string;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}) => {
  const delta = resolveMetricDelta(metric, formatValue);
  const bars = resolveMetricBarPercents(metric);

  return (
    <article
      data-slot="agent-releases-metric-card"
      data-metric-key={metric.key}
      className="flex flex-col gap-2.5 rounded-xl border-0 bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="m-0 truncate text-xs font-semibold text-foreground">{metric.label}</h3>
          {metric.thresholdLabel && (
            <p className="m-0 font-mono text-[10px] text-muted-foreground tabular-nums">
              {metric.thresholdLabel}
            </p>
          )}
        </div>
        <span className={agentReleasesDeltaBadgeVariants({ tone: delta.tone })}>{delta.text}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ReleaseMetricSideBox
          caption={`${labels.baselineLabel} (${baselineVersion})`}
          valueText={formatReleaseMetricValue(metric.baselineValue, metric.unit, formatValue)}
          barPercent={bars.baselinePct}
          highlighted={false}
        />
        <ReleaseMetricSideBox
          caption={`${labels.candidateLabel} (${candidateVersion})`}
          valueText={formatReleaseMetricValue(metric.candidateValue, metric.unit, formatValue)}
          barPercent={bars.candidatePct}
          highlighted
        />
      </div>
    </article>
  );
};

interface ReleasesMetricsSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}

const ReleasesMetricsSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
}: ReleasesMetricsSectionProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-releases-metrics"
    className="flex min-w-0 flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.metricsHeading}</h2>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.baselineVersionPrefix} {release.baselineVersion} vs {labels.candidateVersionPrefix}{" "}
        {release.version}
      </span>
    </div>
    <div className="grid grid-cols-1 gap-2.5 @[620px]:grid-cols-2">
      {release.metrics.map((metric) => (
        <ReleaseMetricCard
          key={metric.id}
          metric={metric}
          baselineVersion={release.baselineVersion}
          candidateVersion={release.version}
          labels={labels}
          formatValue={formatValue}
        />
      ))}
    </div>
  </section>
);

const ReleaseGateIcon = ({ status }: { status: AgentReleaseGate["status"] }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "blocked") {
    return <ShieldOff className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "overridden") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <RefreshCw className="size-3.5 shrink-0 text-info" aria-hidden="true" />;
};

const ReleaseGateActions = ({
  release,
  gate,
  labels,
  onReviewGate,
}: {
  release: AgentReleaseRecord;
  gate: AgentReleaseGate;
  labels: AgentReleasesLabels;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}) => (
  <div className="flex items-center gap-1.5">
    <button
      type="button"
      data-slot="agent-releases-gate-recheck"
      onClick={() => onReviewGate(release, gate, "recheck")}
      className={agentReleasesSubtleButtonClass}
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      <span>{labels.recheckGateAction}</span>
    </button>
    {(gate.status === "blocked" || gate.status === "rechecking") && (
      <button
        type="button"
        data-slot="agent-releases-gate-override"
        onClick={() => onReviewGate(release, gate, "override")}
        className={agentReleasesSubtleButtonClass}
      >
        <ShieldCheck className="size-3" aria-hidden="true" />
        <span>{labels.overrideGateAction}</span>
      </button>
    )}
  </div>
);

const ReleaseGateCard = ({
  release,
  gate,
  labels,
  onReviewGate,
}: {
  release: AgentReleaseRecord;
  gate: AgentReleaseGate;
  labels: AgentReleasesLabels;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}) => (
  <article
    data-slot="agent-releases-gate-card"
    data-gate-id={gate.id}
    data-gate-status={gate.status}
    className={agentReleasesGateCardVariants({ status: gate.status })}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <ReleaseGateIcon status={gate.status} />
        <h3 className="m-0 truncate text-xs font-semibold text-foreground">{gate.name}</h3>
      </div>
      <span className={agentReleasesGateStatusVariants({ status: gate.status })}>
        {getReleaseGateStatusLabel(gate.status, labels)}
      </span>
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{gate.detail}</p>
    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {gate.category}
        </span>
        {gate.metricSummary && (
          <span className="font-mono text-[10.5px] tabular-nums">{gate.metricSummary}</span>
        )}
      </div>
      <ReleaseGateActions
        release={release}
        gate={gate}
        labels={labels}
        onReviewGate={onReviewGate}
      />
    </div>
  </article>
);

interface ReleasesGatesSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}

const ReleasesGatesSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
  onReviewGate,
}: ReleasesGatesSectionProps) => {
  const passedCount = countPassedReleaseGates(release.gates);
  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-releases-gates"
      className="flex min-w-0 flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.gatesHeading}</h2>
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          {labels.gateSummary(
            formatReleaseNumber(passedCount, formatValue),
            formatReleaseNumber(release.gates.length, formatValue),
          )}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {release.gates.map((gate) => (
          <ReleaseGateCard
            key={gate.id}
            release={release}
            gate={gate}
            labels={labels}
            onReviewGate={onReviewGate}
          />
        ))}
      </div>
    </section>
  );
};
const diffLineSign = (type: AgentReleasePromptDiffLine["type"]): string => {
  if (type === "added") return "+";
  if (type === "removed") return "-";
  return " ";
};

const ReleaseDiffFilterBar = ({
  filter,
  labels,
  onChange,
}: {
  filter: AgentReleaseDiffFilter;
  labels: AgentReleasesLabels;
  onChange: (next: AgentReleaseDiffFilter) => void;
}) => (
  <fieldset className="m-0 flex items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.diffFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={filter === "all"}
      onClick={() => onChange("all")}
      className={agentReleasesFilterChipVariants({ active: filter === "all" })}
    >
      {labels.diffFilterAll}
    </button>
    <button
      type="button"
      aria-pressed={filter === "changes"}
      onClick={() => onChange("changes")}
      className={agentReleasesFilterChipVariants({ active: filter === "changes" })}
    >
      {labels.diffFilterChanges}
    </button>
  </fieldset>
);

const ReleaseDiffTable = ({
  lines,
  emptyHint,
}: {
  lines: readonly AgentReleasePromptDiffLine[];
  emptyHint: string;
}) => {
  if (lines.length === 0) {
    return (
      <p className="m-0 rounded-xl border border-dashed border-border/60 bg-card px-4 py-6 text-center text-xs text-muted-foreground">
        {emptyHint}
      </p>
    );
  }
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="agent-releases-diff-lines"
      className="overflow-x-auto rounded-xl border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {lines.map((line) => (
        <div
          key={line.id}
          data-slot="agent-releases-diff-row"
          data-diff-type={line.type}
          className={agentReleasesDiffRowVariants({ type: line.type })}
        >
          <span className="select-none text-right text-muted-foreground">
            {line.lineNumberBaseline ?? ""}
          </span>
          <span className="select-none text-right text-muted-foreground">
            {line.lineNumberCandidate ?? ""}
          </span>
          <span className="select-none text-center font-semibold">{diffLineSign(line.type)}</span>
          <span className="whitespace-pre-wrap break-words">{line.content}</span>
        </div>
      ))}
    </div>
  );
};

interface ReleasesPromptDiffSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}

const ReleasesPromptDiffSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
}: ReleasesPromptDiffSectionProps) => {
  const [diffFilter, setDiffFilter] = useState<AgentReleaseDiffFilter>("all");
  const stats = countPromptDiffChanges(release.promptDiff);
  const visibleLines = filterPromptDiffLines(release.promptDiff, diffFilter);

  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-releases-diff"
      className="flex flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <FileDiff className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-semibold text-foreground">{labels.diffHeading}</h2>
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {release.baselineVersion} → {release.version}
          </span>
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground tabular-nums">
            {labels.diffSummary(
              formatReleaseNumber(stats.added, formatValue),
              formatReleaseNumber(stats.removed, formatValue),
            )}
          </span>
        </div>
        <ReleaseDiffFilterBar filter={diffFilter} labels={labels} onChange={setDiffFilter} />
      </div>
      <ReleaseDiffTable lines={visibleLines} emptyHint={labels.emptyDiffHint} />
    </section>
  );
};
const EMPTY_RELEASES_DATA: AgentReleasesData = {
  title: "",
  releases: [],
};

const useReleasesState = <TSource,>(props: AgentReleasesScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentReleasesData, TSource>(props);
  const model = adapted ?? EMPTY_RELEASES_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RELEASES_LABELS, ...props.labels }),
    [props.labels],
  );
  const [selectedReleaseId, setSelectedReleaseId] = useReleasesControlledState(
    props.selectedReleaseId,
    props.defaultSelectedReleaseId ?? model.releases[0]?.id ?? "",
    props.onSelectRelease,
  );
  const [overrides, setOverrides] = useState<Record<string, ReleaseRuntimeOverride>>({});
  const effectiveReleases = useMemo(
    () =>
      model.releases.map((release) =>
        applyReleaseRuntimeOverride(
          release,
          Object.hasOwn(overrides, release.id) ? overrides[release.id] : undefined,
        ),
      ),
    [model.releases, overrides],
  );
  const activeRelease = useMemo(
    () =>
      effectiveReleases.find((release) => release.id === selectedReleaseId) ?? effectiveReleases[0],
    [effectiveReleases, selectedReleaseId],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentReleasesDataEmpty(adapted)),
    effectiveReleases,
    activeRelease,
    setSelectedReleaseId,
    setOverrides,
  };
};

interface ReleasesWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useReleasesState>;
  formatValue?: (value: number) => string;
  onPromoteRelease?: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease?: (release: AgentReleaseRecord) => void;
  onReviewGate?: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}

const updatePromoteOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
): Record<string, ReleaseRuntimeOverride> => {
  const nextIdx = Math.min(release.stages.length - 1, release.currentStageIndex + 1);
  return {
    ...prev,
    [release.id]: {
      gateStatuses: prev[release.id]?.gateStatuses ?? {},
      stageIndex: nextIdx,
      status: nextIdx >= release.stages.length - 1 ? "promoted" : "rolling",
    },
  };
};

const updateRollbackOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
): Record<string, ReleaseRuntimeOverride> => ({
  ...prev,
  [release.id]: {
    gateStatuses: prev[release.id]?.gateStatuses ?? {},
    stageIndex: prev[release.id]?.stageIndex ?? release.currentStageIndex,
    status: "rolled_back",
  },
});

const updateGateOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
  gateId: string,
  action: AgentReleaseGateAction,
): Record<string, ReleaseRuntimeOverride> => ({
  ...prev,
  [release.id]: {
    ...prev[release.id],
    gateStatuses: {
      ...prev[release.id]?.gateStatuses,
      [gateId]: nextGateStatusFromAction(action),
    },
  },
});

const useReleasesActions = (p: ReleasesWorkspaceProps) => ({
  handlePromote: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => {
    p.state.setOverrides((prev) => updatePromoteOverride(prev, release));
    p.onPromoteRelease?.(release, nextStage);
  },
  handleRollback: (release: AgentReleaseRecord) => {
    p.state.setOverrides((prev) => updateRollbackOverride(prev, release));
    p.onRollbackRelease?.(release);
  },
  handleReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => {
    p.state.setOverrides((prev) => updateGateOverride(prev, release, gate.id, action));
    p.onReviewGate?.(release, gate, action);
  },
});

const ReleasesBodyGrid = ({
  uid,
  release,
  labels,
  formatValue,
  actions,
}: {
  uid: string;
  release: AgentReleaseRecord;
  labels: ReturnType<typeof useReleasesState>["labels"];
  formatValue?: (value: number) => string;
  actions: ReturnType<typeof useReleasesActions>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${agentReleasesScrollAreaClass} flex flex-col gap-3.5 bg-card p-4`}
  >
    <ReleasesRolloutSection
      regionLabel={`${labels.rolloutRegionLabel} (${uid})`}
      release={release}
      labels={labels}
      formatValue={formatValue}
      onPromoteRelease={actions.handlePromote}
      onRollbackRelease={actions.handleRollback}
    />
    <div className="grid grid-cols-1 gap-4 @[940px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <ReleasesMetricsSection
        regionLabel={`${labels.metricsRegionLabel} (${uid})`}
        release={release}
        labels={labels}
        formatValue={formatValue}
      />
      <ReleasesGatesSection
        regionLabel={`${labels.gatesRegionLabel} (${uid})`}
        release={release}
        labels={labels}
        formatValue={formatValue}
        onReviewGate={actions.handleReviewGate}
      />
    </div>
    <ReleasesPromptDiffSection
      regionLabel={`${labels.diffRegionLabel} (${uid})`}
      release={release}
      labels={labels}
      formatValue={formatValue}
    />
  </div>
);

const ReleasesWorkspace = (props: ReleasesWorkspaceProps) => {
  const actions = useReleasesActions(props);
  const activeRelease = props.state.activeRelease;
  if (!activeRelease) return null;

  return (
    <>
      <ReleasesHeaderBar
        title={props.state.model.title}
        subtitle={props.state.model.subtitle}
        agentName={props.state.model.agentName}
        releases={props.state.effectiveReleases}
        activeRelease={activeRelease}
        labels={props.state.labels}
        onSelectRelease={props.state.setSelectedReleaseId}
      />
      <ReleasesBodyGrid
        uid={props.uid}
        release={activeRelease}
        labels={props.state.labels}
        formatValue={props.formatValue}
        actions={actions}
      />
    </>
  );
};

const wrapReleasesShell = <TSource,>(
  props: AgentReleasesScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentReleasesScreen = <TSource = AgentReleasesData,>(
  props: AgentReleasesScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useReleasesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentReleasesProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-releases-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentReleasesRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ReleasesWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onPromoteRelease={props.onPromoteRelease}
          onRollbackRelease={props.onRollbackRelease}
          onReviewGate={props.onReviewGate}
        />
      </DataState>
    </div>
  );

  return wrapReleasesShell(props, domProps, screenNode);
};

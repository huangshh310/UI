// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  Check,
  CheckCircle2,
  Clock,
  FlaskConical,
  GitBranch,
  RotateCw,
  TrendingDown,
  TrendingUp,
  Undo2,
  XCircle,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const evalsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const evalsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const evalsVersionBarCardVariants = cva(
  "box-border flex min-w-0 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-lg border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/75 text-foreground shadow-[0_0_0_1px_var(--ui-ring)]",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const evalsDiffLineVariants = cva(
  "grid grid-cols-[2rem_2rem_1rem_minmax(0,1fr)] items-start gap-2 px-3 py-1 font-mono text-[11.5px] leading-relaxed",
  {
    variants: {
      type: {
        context: "bg-transparent text-muted-foreground",
        added: "bg-success/12 text-success",
        removed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { type: "context" },
  },
);

export const evalsReviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-warning/14 text-warning",
        accepted: "bg-success/12 text-success",
        reverted: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const evalsCaseStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        pending: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const evalsFilterTabVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const evalsReviewBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      intent: {
        accept:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        acceptActive: "bg-success/14 text-success",
        revert:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        revertActive: "bg-destructive/14 text-destructive",
      },
    },
    defaultVariants: { intent: "accept" },
  },
);

export const evalsHeaderClass =
  "sticky top-0 z-(--ui-z-sticky) box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const evalsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-5";

export const evalsCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const evalsSelectClass =
  "box-border h-7 min-w-[120px] cursor-pointer rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const evalsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const evalsActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type EvalCaseStatus = "passed" | "failed" | "pending";
export type EvalCaseFilter = "all" | EvalCaseStatus;
export type EvalDiffLineType = "context" | "added" | "removed";
export type EvalReviewDecision = "accepted" | "reverted";
export type EvalReviewStatus = "pending" | EvalReviewDecision;

export interface EvalVersionItem {
  id: string;
  label: string;
  passRate: number;
  deltaPercent: number;
  passedCount: number;
  failedCount: number;
  pendingCount: number;
  updatedAt?: string;
  summary?: string;
}

export interface EvalDiffLine {
  id: string;
  type: EvalDiffLineType;
  oldLineNumber?: number;
  newLineNumber?: number;
  content: string;
}

export interface EvalPromptDiffItem {
  id: string;
  versionId?: string;
  title: string;
  section?: string;
  reviewStatus?: EvalReviewStatus;
  lines: readonly EvalDiffLine[];
}

export interface EvalTestCaseItem {
  id: string;
  versionId?: string;
  name: string;
  category?: string;
  inputSummary: string;
  expectedOutput: string;
  actualOutput: string;
  status: EvalCaseStatus;
  latencyMs?: number;
  score?: number;
}

export interface EvalReviewChangePayload {
  changeId: string;
  versionId: string;
  decision: EvalReviewDecision;
}

export interface EvalsScreenData {
  title?: string;
  subtitle?: string;
  suiteName?: string;
  defaultVersionId?: string;
  versions: readonly EvalVersionItem[];
  diffChanges: readonly EvalPromptDiffItem[];
  cases: readonly EvalTestCaseItem[];
}

export interface EvalsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  versionFilterLabel: string;
  rerunAllAction: string;
  versionsHeading: string;
  versionsSubtitle: string;
  versionBarAriaLabel: (label: string, passRate: string) => string;
  passSummaryText: (passed: number, failed: number, pending: number) => string;
  diffHeading: string;
  diffSubtitle: string;
  diffEmptyHint: string;
  reviewPendingBadge: string;
  reviewAcceptedBadge: string;
  reviewRevertedBadge: string;
  acceptChangeAction: string;
  revertChangeAction: string;
  acceptChangeAriaLabel: (title: string) => string;
  revertChangeAriaLabel: (title: string) => string;
  casesHeading: string;
  caseFilterGroupLabel: string;
  filterAllTab: string;
  filterPassedTab: string;
  filterFailedTab: string;
  filterPendingTab: string;
  statusPassedBadge: string;
  statusFailedBadge: string;
  statusPendingBadge: string;
  inputSummaryLabel: string;
  expectedLabel: string;
  actualLabel: string;
  rerunCaseAction: string;
  rerunCaseAriaLabel: (name: string) => string;
  casesEmptyHint: string;
}

export interface EvalsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedVersionId?: string;
  defaultSelectedVersionId?: string;
  caseStatusFilter?: EvalCaseFilter;
  defaultCaseStatusFilter?: EvalCaseFilter;
  reviewDecisions?: Readonly<Record<string, EvalReviewStatus>>;
  defaultReviewDecisions?: Readonly<Record<string, EvalReviewStatus>>;
  onSelectVersion?: (version: EvalVersionItem) => void;
  onRerunAll?: (version: EvalVersionItem) => void;
  onReviewChange?: (payload: EvalReviewChangePayload) => void;
  onCaseStatusFilterChange?: (filter: EvalCaseFilter) => void;
  onRerunCase?: (testCase: EvalTestCaseItem, versionId: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<EvalsScreenLabels>;
}

export type EvalsScreenProps<TSource = EvalsScreenData> = EvalsScreenBaseProps &
  DataSourceProps<EvalsScreenData, TSource>;
const EVALS_TREND_W = 460;
const EVALS_TREND_H = 148;
const TREND_PAD_L = 38;
const TREND_PAD_R = 16;
const TREND_PAD_T = 14;
const TREND_PAD_B = 24;

const DEFAULT_EVALS_LABELS: EvalsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "提示词评测工作台",
  defaultSubtitle: "对比各提示词版本的自动化通过率趋势，审阅行级变更并逐条重跑回归用例。",
  versionFilterLabel: "评测版本",
  rerunAllAction: "重跑全部用例",
  versionsHeading: "各版本通过率对比",
  versionsSubtitle: "点击版本柱条切换当前评测版本及下方变更差异与用例明细",
  versionBarAriaLabel: (label, passRate) => `版本 ${label}，通过率 ${passRate}`,
  passSummaryText: (passed, failed, pending) => `通过 ${passed} · 失败 ${failed} · 待测 ${pending}`,
  diffHeading: "提示词变更差异（Prompt Diff）",
  diffSubtitle: "逐块审阅提示词修订并确认采纳或回退",
  diffEmptyHint: "当前版本暂无待审阅的提示词变更差异。",
  reviewPendingBadge: "待审阅",
  reviewAcceptedBadge: "已采纳",
  reviewRevertedBadge: "已回退",
  acceptChangeAction: "采纳",
  revertChangeAction: "回退",
  acceptChangeAriaLabel: (title) => `采纳变更「${title}」`,
  revertChangeAriaLabel: (title) => `回退变更「${title}」`,
  casesHeading: "测试用例列表",
  caseFilterGroupLabel: "按测试状态筛选用例",
  filterAllTab: "全部",
  filterPassedTab: "通过",
  filterFailedTab: "失败",
  filterPendingTab: "待测",
  statusPassedBadge: "通过",
  statusFailedBadge: "失败",
  statusPendingBadge: "待测",
  inputSummaryLabel: "输入摘要",
  expectedLabel: "预期结果",
  actualLabel: "实际结果",
  rerunCaseAction: "重跑",
  rerunCaseAriaLabel: (name) => `重跑用例「${name}」`,
  casesEmptyHint: "当前筛选状态下暂无测试用例。",
};

const isEvalsDataEmpty = (data?: EvalsScreenData): boolean => {
  if (!data) return true;
  return data.versions.length === 0 && data.diffChanges.length === 0 && data.cases.length === 0;
};

const formatEvalPassRate = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : `${value.toFixed(1)}%`;

const formatEvalDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

const resolveEvalDeltaDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

const resolveDiffForVersion = (
  changes: readonly EvalPromptDiffItem[],
  versionId: string,
): readonly EvalPromptDiffItem[] => {
  if (!versionId) return changes;
  const scoped = changes.filter((item) => !item.versionId || item.versionId === versionId);
  return scoped.length > 0 ? scoped : changes;
};

const resolveCasesForVersion = (
  cases: readonly EvalTestCaseItem[],
  versionId: string,
): readonly EvalTestCaseItem[] => {
  if (!versionId) return cases;
  const scoped = cases.filter((item) => !item.versionId || item.versionId === versionId);
  return scoped.length > 0 ? scoped : cases;
};

const countEvalCasesByStatus = (cases: readonly EvalTestCaseItem[]) => {
  let passed = 0;
  let failed = 0;
  let pending = 0;
  for (const item of cases) {
    if (item.status === "passed") passed += 1;
    else if (item.status === "failed") failed += 1;
    else pending += 1;
  }
  return { all: cases.length, passed, failed, pending };
};

const computeEvalCaseMetrics = (cases: readonly EvalTestCaseItem[]) => {
  let latencyTotal = 0;
  let latencyCount = 0;
  let scoreTotal = 0;
  let scoreCount = 0;
  for (const item of cases) {
    if (item.latencyMs !== undefined) {
      latencyTotal += item.latencyMs;
      latencyCount += 1;
    }
    if (item.score !== undefined) {
      scoreTotal += item.score;
      scoreCount += 1;
    }
  }
  return {
    avgLatencyMs: latencyCount > 0 ? Math.round(latencyTotal / latencyCount) : null,
    avgScore: scoreCount > 0 ? scoreTotal / scoreCount : null,
  };
};

const computeEvalTrendGeometry = (versions: readonly EvalVersionItem[]) => {
  const rates = versions.map((item) => item.passRate);
  const low = rates.length > 0 ? Math.max(0, Math.floor((Math.min(...rates) - 8) / 10) * 10) : 0;
  const high = 100;
  const span = Math.max(10, high - low);
  const innerW = EVALS_TREND_W - TREND_PAD_L - TREND_PAD_R;
  const innerH = EVALS_TREND_H - TREND_PAD_T - TREND_PAD_B;
  const toY = (val: number) => TREND_PAD_T + innerH - ((val - low) / span) * innerH;
  const toX = (idx: number) =>
    versions.length <= 1
      ? TREND_PAD_L + innerW / 2
      : TREND_PAD_L + (idx / (versions.length - 1)) * innerW;

  const points = versions.map((version, idx) => ({
    version,
    x: toX(idx),
    y: toY(version.passRate),
  }));
  const linePath = points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const baselineY = TREND_PAD_T + innerH;
  const areaPath =
    first && last
      ? `${linePath} L${last.x.toFixed(1)},${baselineY.toFixed(1)} L${first.x.toFixed(1)},${baselineY.toFixed(1)} Z`
      : "";
  const ticks = [low, Math.round((low + high) / 2), high].map((value) => ({
    value,
    y: toY(value),
  }));
  return { points, linePath, areaPath, ticks };
};

const filterEvalCases = (
  cases: readonly EvalTestCaseItem[],
  filter: EvalCaseFilter,
): readonly EvalTestCaseItem[] => {
  if (filter === "all") return cases;
  return cases.filter((item) => item.status === filter);
};

const countDiffLineChanges = (lines: readonly EvalDiffLine[]) => {
  let added = 0;
  let removed = 0;
  for (const line of lines) {
    if (line.type === "added") added += 1;
    else if (line.type === "removed") removed += 1;
  }
  return { added, removed };
};

const collectInitialReviewMap = (
  changes: readonly EvalPromptDiffItem[],
  defaults?: Readonly<Record<string, EvalReviewStatus>>,
): Record<string, EvalReviewStatus> => {
  const result: Record<string, EvalReviewStatus> = Object.create(null) as Record<
    string,
    EvalReviewStatus
  >;
  for (const item of changes) {
    result[item.id] = item.reviewStatus ?? "pending";
  }
  if (defaults) {
    for (const key of Object.keys(defaults)) {
      const value = defaults[key];
      if (value) result[key] = value;
    }
  }
  return result;
};

const readReviewStatus = (
  map: Readonly<Record<string, EvalReviewStatus>>,
  changeId: string,
  fallback?: EvalReviewStatus,
): EvalReviewStatus => {
  if (Object.hasOwn(map, changeId)) return map[changeId] ?? "pending";
  return fallback ?? "pending";
};

const resolveEvalStatusLabel = (status: EvalCaseStatus, labels: EvalsScreenLabels): string => {
  if (status === "passed") return labels.statusPassedBadge;
  if (status === "failed") return labels.statusFailedBadge;
  return labels.statusPendingBadge;
};

const resolveEvalReviewLabel = (status: EvalReviewStatus, labels: EvalsScreenLabels): string => {
  if (status === "accepted") return labels.reviewAcceptedBadge;
  if (status === "reverted") return labels.reviewRevertedBadge;
  return labels.reviewPendingBadge;
};

const useEvalsControlledState = <T,>(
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

const stripEvalsProps = (props: EvalsScreenBaseProps & { data?: unknown; adapter?: unknown }) => {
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
    selectedVersionId: _svi,
    defaultSelectedVersionId: _dsvi,
    caseStatusFilter: _csf,
    defaultCaseStatusFilter: _dcsf,
    reviewDecisions: _rd,
    defaultReviewDecisions: _drd,
    onSelectVersion: _osv,
    onRerunAll: _ora,
    onReviewChange: _orc,
    onCaseStatusFilterChange: _ocf,
    onRerunCase: _orcase,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const EvalsTrendTicks = ({ ticks }: { ticks: readonly { value: number; y: number }[] }) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value}>
        <line
          x1={38}
          x2={EVALS_TREND_W - 16}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={32}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {tick.value}%
        </text>
      </g>
    ))}
  </>
);

const EvalsTrendNodes = ({
  points,
  activeVersionId,
}: {
  points: readonly { version: EvalVersionItem; x: number; y: number }[];
  activeVersionId: string;
}) => (
  <>
    {points.map((pt) => {
      const active = pt.version.id === activeVersionId;
      return (
        <g key={pt.version.id}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r={active ? 4.5 : 3}
            fill={active ? "var(--ui-primary)" : "var(--ui-card)"}
            stroke="var(--ui-primary)"
            strokeWidth={2}
          />
          <text
            x={pt.x}
            y={EVALS_TREND_H - 6}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {pt.version.label}
          </text>
        </g>
      );
    })}
  </>
);

const EvalsTrendSvg = ({
  versions,
  activeVersionId,
}: {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
}) => {
  const geo = useMemo(() => computeEvalTrendGeometry(versions), [versions]);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${EVALS_TREND_W} ${EVALS_TREND_H}`}
      className="h-36 w-full overflow-visible"
    >
      <EvalsTrendTicks ticks={geo.ticks} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-primary)" fillOpacity={0.07} />}
      {geo.linePath && (
        <path
          d={geo.linePath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <EvalsTrendNodes points={geo.points} activeVersionId={activeVersionId} />
    </svg>
  );
};

interface EvalsVersionBarCardProps {
  version: EvalVersionItem;
  selected: boolean;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (version: EvalVersionItem) => void;
}

const EvalsVersionBarCard = (props: EvalsVersionBarCardProps) => {
  const rateText = formatEvalPassRate(props.version.passRate, props.formatValue);
  const direction = resolveEvalDeltaDirection(props.version.deltaPercent);
  const barWidthPct = Math.max(8, Math.min(100, Math.round(props.version.passRate)));

  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.versionBarAriaLabel(props.version.label, rateText)}
      data-slot="evals-version-bar"
      onClick={() => props.onSelect(props.version)}
      className={evalsVersionBarCardVariants({ selected: props.selected })}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-foreground">
          {props.version.label}
        </span>
        <span className={evalsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatEvalDelta(props.version.deltaPercent)}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${barWidthPct}%` }}
          className={
            props.selected
              ? "h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
              : "h-full rounded-full bg-primary/45 transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
          }
        />
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
          {rateText}
        </span>
        <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {props.labels.passSummaryText(
            props.version.passedCount,
            props.version.failedCount,
            props.version.pendingCount,
          )}
        </span>
      </div>
    </button>
  );
};

interface EvalsVersionChartProps {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectVersion: (version: EvalVersionItem) => void;
}

const EvalsVersionChart = (props: EvalsVersionChartProps) => (
  <section data-slot="evals-versions-section" className={evalsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">
        {props.labels.versionsHeading}
      </h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.versionsSubtitle}</p>
    </div>
    <EvalsTrendSvg versions={props.versions} activeVersionId={props.activeVersionId} />
    <div className="grid grid-cols-1 gap-2 @[460px]:grid-cols-2">
      {props.versions.map((version) => (
        <EvalsVersionBarCard
          key={version.id}
          version={version}
          selected={version.id === props.activeVersionId}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelect={props.onSelectVersion}
        />
      ))}
    </div>
  </section>
);
const EvalsDiffCodeLine = ({ line }: { line: EvalDiffLine }) => {
  const symbol = line.type === "added" ? "+" : line.type === "removed" ? "-" : " ";
  return (
    <div className={evalsDiffLineVariants({ type: line.type })}>
      <span className="text-right text-[10px] text-muted-foreground tabular-nums select-none">
        {line.oldLineNumber ?? ""}
      </span>
      <span className="text-right text-[10px] text-muted-foreground tabular-nums select-none">
        {line.newLineNumber ?? ""}
      </span>
      <span className="text-center font-semibold select-none">{symbol}</span>
      <span className="break-words whitespace-pre-wrap">{line.content}</span>
    </div>
  );
};

const EvalsDiffReviewActions = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => (
  <div className="flex items-center gap-1.5">
    <button
      type="button"
      aria-pressed={reviewStatus === "accepted"}
      aria-label={labels.acceptChangeAriaLabel(change.title)}
      data-slot="evals-accept-change-btn"
      onClick={() => onReview(change.id, "accepted")}
      className={evalsReviewBtnVariants({
        intent: reviewStatus === "accepted" ? "acceptActive" : "accept",
      })}
    >
      <Check className="size-3" aria-hidden="true" />
      {labels.acceptChangeAction}
    </button>
    <button
      type="button"
      aria-pressed={reviewStatus === "reverted"}
      aria-label={labels.revertChangeAriaLabel(change.title)}
      data-slot="evals-revert-change-btn"
      onClick={() => onReview(change.id, "reverted")}
      className={evalsReviewBtnVariants({
        intent: reviewStatus === "reverted" ? "revertActive" : "revert",
      })}
    >
      <Undo2 className="size-3" aria-hidden="true" />
      {labels.revertChangeAction}
    </button>
  </div>
);

const EvalsDiffBlockHeader = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => {
  const counts = countDiffLineChanges(change.lines);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-secondary/35 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <h3 className="m-0 text-xs font-semibold text-foreground">{change.title}</h3>
        {change.section && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {change.section}
          </span>
        )}
        <span className="font-mono text-[10.5px] text-success tabular-nums">+{counts.added}</span>
        <span className="font-mono text-[10.5px] text-destructive tabular-nums">
          -{counts.removed}
        </span>
        <span className={evalsReviewBadgeVariants({ status: reviewStatus })}>
          {resolveEvalReviewLabel(reviewStatus, labels)}
        </span>
      </div>
      <EvalsDiffReviewActions
        change={change}
        reviewStatus={reviewStatus}
        labels={labels}
        onReview={onReview}
      />
    </div>
  );
};

const EvalsDiffBlock = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => (
  <article
    data-slot="evals-diff-block"
    className="flex flex-col overflow-hidden rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <EvalsDiffBlockHeader
      change={change}
      reviewStatus={reviewStatus}
      labels={labels}
      onReview={onReview}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto py-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {change.lines.map((line) => (
        <EvalsDiffCodeLine key={line.id} line={line} />
      ))}
    </div>
  </article>
);

interface EvalsPromptDiffSectionProps {
  changes: readonly EvalPromptDiffItem[];
  reviewMap: Readonly<Record<string, EvalReviewStatus>>;
  labels: EvalsScreenLabels;
  onReviewChange: (changeId: string, decision: EvalReviewDecision) => void;
}

const EvalsPromptDiffSection = ({
  changes,
  reviewMap,
  labels,
  onReviewChange,
}: EvalsPromptDiffSectionProps) => (
  <section data-slot="evals-diff-section" className={evalsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.diffHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.diffSubtitle}</p>
    </div>
    {changes.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 p-3.5 text-xs text-muted-foreground">
        {labels.diffEmptyHint}
      </p>
    ) : (
      <div className="flex flex-col gap-3">
        {changes.map((change) => (
          <EvalsDiffBlock
            key={change.id}
            change={change}
            reviewStatus={readReviewStatus(reviewMap, change.id, change.reviewStatus)}
            labels={labels}
            onReview={onReviewChange}
          />
        ))}
      </div>
    )}
  </section>
);
const EvalsCaseFilterTabs = ({
  filter,
  counts,
  labels,
  onChangeFilter,
}: {
  filter: EvalCaseFilter;
  counts: { all: number; passed: number; failed: number; pending: number };
  labels: EvalsScreenLabels;
  onChangeFilter: (next: EvalCaseFilter) => void;
}) => {
  const tabs: { id: EvalCaseFilter; label: string; count: number }[] = [
    { id: "all", label: labels.filterAllTab, count: counts.all },
    { id: "passed", label: labels.filterPassedTab, count: counts.passed },
    { id: "failed", label: labels.filterFailedTab, count: counts.failed },
    { id: "pending", label: labels.filterPendingTab, count: counts.pending },
  ];

  return (
    <div
      role="tablist"
      aria-label={labels.caseFilterGroupLabel}
      className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={filter === tab.id}
          data-slot="evals-case-filter-tab"
          onClick={() => onChangeFilter(tab.id)}
          className={evalsFilterTabVariants({ active: filter === tab.id })}
        >
          <span>{tab.label}</span>
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
};

const EvalsCaseNameCell = ({
  item,
  labels,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
}) => (
  <td className="max-w-[260px] px-3 py-2.5 align-top">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-foreground">{item.name}</span>
      {item.category && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {item.category}
        </span>
      )}
    </div>
    <p className="m-0 mt-1 text-[11px] text-muted-foreground">
      <span className="font-medium text-foreground/80">{labels.inputSummaryLabel}：</span>
      {item.inputSummary}
    </p>
  </td>
);

const EvalsCaseMetricsCell = ({ item }: { item: EvalTestCaseItem }) => (
  <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
    <div className="flex flex-col items-end gap-0.5">
      {item.score !== undefined && (
        <span className="font-semibold text-foreground">{item.score.toFixed(2)}</span>
      )}
      {item.latencyMs !== undefined && (
        <span className="text-[11px] text-muted-foreground">{item.latencyMs}ms</span>
      )}
      {item.score === undefined && item.latencyMs === undefined && (
        <span className="text-[11px] text-muted-foreground">—</span>
      )}
    </div>
  </td>
);

const EvalsCaseTableRow = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <tr
    data-slot="evals-case-item"
    className="border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/35 motion-reduce:transition-none"
  >
    <EvalsCaseNameCell item={item} labels={labels} />
    <td className="max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-foreground">
      {item.expectedOutput}
    </td>
    <td
      className={
        item.status === "failed"
          ? "max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-destructive"
          : "max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-foreground"
      }
    >
      {item.actualOutput}
    </td>
    <td className="px-3 py-2.5 align-top">
      <span className={evalsCaseStatusBadgeVariants({ status: item.status })}>
        {item.status === "passed" && <CheckCircle2 className="size-3" aria-hidden="true" />}
        {item.status === "failed" && <XCircle className="size-3" aria-hidden="true" />}
        {item.status === "pending" && <Clock className="size-3" aria-hidden="true" />}
        {resolveEvalStatusLabel(item.status, labels)}
      </span>
    </td>
    <EvalsCaseMetricsCell item={item} />
    <td className="px-3 py-2.5 text-right align-top">
      <button
        type="button"
        aria-label={labels.rerunCaseAriaLabel(item.name)}
        data-slot="evals-rerun-case-btn"
        onClick={() => onRerunCase(item)}
        className={evalsActionBtnClass}
      >
        <RotateCw className="size-3" aria-hidden="true" />
        {labels.rerunCaseAction}
      </button>
    </td>
  </tr>
);

const EvalsCasesTable = ({
  visibleCases,
  labels,
  onRerunCase,
}: {
  visibleCases: readonly EvalTestCaseItem[];
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full min-w-[680px] border-collapse text-left">
      <thead>
        <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.inputSummaryLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.expectedLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.actualLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            状态
          </th>
          <th scope="col" className="px-3 py-2 text-right font-medium">
            评分 / 耗时
          </th>
          <th scope="col" className="px-3 py-2 text-right font-medium">
            {labels.rerunCaseAction}
          </th>
        </tr>
      </thead>
      <tbody>
        {visibleCases.map((item) => (
          <EvalsCaseTableRow key={item.id} item={item} labels={labels} onRerunCase={onRerunCase} />
        ))}
      </tbody>
    </table>
  </div>
);

interface EvalsCasesSectionProps {
  allCases: readonly EvalTestCaseItem[];
  visibleCases: readonly EvalTestCaseItem[];
  filter: EvalCaseFilter;
  labels: EvalsScreenLabels;
  onChangeFilter: (next: EvalCaseFilter) => void;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}

const EvalsCasesSection = (props: EvalsCasesSectionProps) => {
  const counts = countEvalCasesByStatus(props.allCases);
  return (
    <section data-slot="evals-cases-section" className={evalsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-[13px] font-semibold text-foreground">
          {props.labels.casesHeading}
        </h2>
        <EvalsCaseFilterTabs
          filter={props.filter}
          counts={counts}
          labels={props.labels}
          onChangeFilter={props.onChangeFilter}
        />
      </div>
      {props.visibleCases.length === 0 ? (
        <p className="m-0 rounded-lg bg-secondary/35 p-3.5 text-xs text-muted-foreground">
          {props.labels.casesEmptyHint}
        </p>
      ) : (
        <EvalsCasesTable
          visibleCases={props.visibleCases}
          labels={props.labels}
          onRerunCase={props.onRerunCase}
        />
      )}
    </section>
  );
};
const EvalsVersionSelect = ({
  versions,
  activeVersionId,
  label,
  onSelectVersion,
}: {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
  label: string;
  onSelectVersion: (version: EvalVersionItem) => void;
}) => {
  const versionSelectId = useId();
  if (versions.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={versionSelectId} className="text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      <select
        id={versionSelectId}
        value={activeVersionId}
        onChange={(event) => {
          const target = versions.find((item) => item.id === event.target.value);
          if (target) onSelectVersion(target);
        }}
        className={evalsSelectClass}
      >
        {versions.map((ver) => (
          <option key={ver.id} value={ver.id}>
            {ver.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface EvalsHeaderProps {
  title?: string;
  subtitle?: string;
  suiteName?: string;
  versions: readonly EvalVersionItem[];
  activeVersion: EvalVersionItem | null;
  labels: EvalsScreenLabels;
  onSelectVersion: (version: EvalVersionItem) => void;
  onRerunAll: () => void;
}

const EvalsHeader = (props: EvalsHeaderProps) => (
  <header data-slot="evals-header" className={evalsHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <FlaskConical className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      {props.suiteName && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground">
          <GitBranch className="size-3 text-info" aria-hidden="true" />
          {props.suiteName}
        </span>
      )}
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[960px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <EvalsVersionSelect
        versions={props.versions}
        activeVersionId={props.activeVersion?.id ?? ""}
        label={props.labels.versionFilterLabel}
        onSelectVersion={props.onSelectVersion}
      />
      <button
        type="button"
        data-slot="evals-rerun-all-btn"
        disabled={!props.activeVersion}
        onClick={props.onRerunAll}
        className={evalsPrimaryBtnClass}
      >
        <RotateCw className="size-3.5" aria-hidden="true" />
        {props.labels.rerunAllAction}
      </button>
    </div>
  </header>
);

const EvalsKpiCard = ({
  label,
  value,
  meta,
  badge,
}: {
  label: string;
  value: string;
  meta?: string;
  badge?: ReactNode;
}) => (
  <article
    data-slot="evals-kpi-card"
    className="box-border flex min-w-0 flex-col gap-2 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-[11.5px] font-medium text-muted-foreground">{label}</span>
      {badge}
    </div>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </span>
      {meta && (
        <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {meta}
        </span>
      )}
    </div>
  </article>
);

const resolvePerfSummary = (
  cases: readonly EvalTestCaseItem[],
  diffCount: number,
  updatedAt?: string,
) => {
  const metrics = computeEvalCaseMetrics(cases);
  if (metrics.avgScore !== null) {
    return {
      label: "平均评分",
      value: metrics.avgScore.toFixed(2),
      meta: metrics.avgLatencyMs !== null ? `${metrics.avgLatencyMs}ms` : updatedAt,
    };
  }
  if (metrics.avgLatencyMs !== null) {
    return { label: "平均延迟", value: `${metrics.avgLatencyMs}ms`, meta: updatedAt };
  }
  return { label: "变更块", value: String(diffCount), meta: updatedAt };
};

const EvalsFailedBadge = ({ count }: { count: number }) => (
  <span
    className={
      count > 0
        ? "inline-flex rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-destructive tabular-nums"
        : "inline-flex rounded-[5px] bg-success/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-success tabular-nums"
    }
  >
    {count > 0 ? "需回归" : "全部通过"}
  </span>
);

const EvalsPassDeltaBadge = ({ deltaPercent }: { deltaPercent: number }) => {
  const direction = resolveEvalDeltaDirection(deltaPercent);
  return (
    <span className={evalsDeltaBadgeVariants({ direction })}>
      {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
      {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
      {formatEvalDelta(deltaPercent)}
    </span>
  );
};

interface EvalsKpiGridProps {
  activeVersion: EvalVersionItem | null;
  cases: readonly EvalTestCaseItem[];
  diffCount: number;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
}

const EvalsKpiGrid = (props: EvalsKpiGridProps) => {
  const version = props.activeVersion;
  if (!version) return null;
  const totalCount = version.passedCount + version.failedCount + version.pendingCount;
  const perf = resolvePerfSummary(props.cases, props.diffCount, version.updatedAt);

  return (
    <section
      data-slot="evals-kpi-grid"
      className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[960px]:grid-cols-4"
    >
      <EvalsKpiCard
        label="当前通过率"
        value={formatEvalPassRate(version.passRate, props.formatValue)}
        meta={version.label}
        badge={<EvalsPassDeltaBadge deltaPercent={version.deltaPercent} />}
      />
      <EvalsKpiCard
        label="通过用例"
        value={`${version.passedCount}/${totalCount}`}
        meta={`${props.labels.filterPendingTab} ${version.pendingCount}`}
      />
      <EvalsKpiCard
        label="失败用例"
        value={String(version.failedCount)}
        badge={<EvalsFailedBadge count={version.failedCount} />}
      />
      <EvalsKpiCard label={perf.label} value={perf.value} meta={perf.meta} />
    </section>
  );
};
const EMPTY_EVALS_DATA: EvalsScreenData = {
  versions: [],
  diffChanges: [],
  cases: [],
};

const useEvalsControls = <TSource,>(props: EvalsScreenProps<TSource>, model: EvalsScreenData) => {
  const initialVersionId =
    props.defaultSelectedVersionId ??
    model.defaultVersionId ??
    model.versions[model.versions.length - 1]?.id ??
    "";
  const [selectedVersionId, setSelectedVersionId] = useEvalsControlledState<string>(
    props.selectedVersionId,
    initialVersionId,
  );
  const [caseStatusFilter, setCaseStatusFilter] = useEvalsControlledState<EvalCaseFilter>(
    props.caseStatusFilter,
    props.defaultCaseStatusFilter ?? "all",
    props.onCaseStatusFilterChange,
  );
  const [internalReviews, setInternalReviews] = useState<Record<string, EvalReviewStatus>>(() =>
    collectInitialReviewMap(model.diffChanges, props.defaultReviewDecisions),
  );
  const activeVersion = useMemo(
    () =>
      model.versions.find((item) => item.id === selectedVersionId) ??
      model.versions[model.versions.length - 1] ??
      null,
    [model.versions, selectedVersionId],
  );
  return {
    activeVersion,
    activeVersionId: activeVersion?.id ?? "",
    setSelectedVersionId,
    caseStatusFilter,
    setCaseStatusFilter,
    reviewMap: props.reviewDecisions ?? internalReviews,
    setInternalReviews,
  };
};

const useEvalsActions = <TSource,>(
  props: EvalsScreenProps<TSource>,
  controls: ReturnType<typeof useEvalsControls<TSource>>,
) => {
  const handleSelectVersion = useCallback(
    (version: EvalVersionItem) => {
      controls.setSelectedVersionId(version.id);
      props.onSelectVersion?.(version);
    },
    [controls, props],
  );
  const handleRerunAll = useCallback(() => {
    if (controls.activeVersion) props.onRerunAll?.(controls.activeVersion);
  }, [controls.activeVersion, props]);
  const handleReviewChange = useCallback(
    (changeId: string, decision: EvalReviewDecision) => {
      if (props.reviewDecisions === undefined) {
        controls.setInternalReviews((prev) => ({ ...prev, [changeId]: decision }));
      }
      props.onReviewChange?.({ changeId, versionId: controls.activeVersionId, decision });
    },
    [controls, props],
  );
  const handleRerunCase = useCallback(
    (testCase: EvalTestCaseItem) => props.onRerunCase?.(testCase, controls.activeVersionId),
    [controls.activeVersionId, props],
  );
  return { handleSelectVersion, handleRerunAll, handleReviewChange, handleRerunCase };
};

const useEvalsState = <TSource,>(props: EvalsScreenProps<TSource>) => {
  const adapted = useAdaptedData<EvalsScreenData, TSource>(props);
  const model = useMemo<EvalsScreenData>(() => adapted ?? EMPTY_EVALS_DATA, [adapted]);
  const labels = useMemo<EvalsScreenLabels>(
    () => ({ ...DEFAULT_EVALS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useEvalsControls(props, model);
  const actions = useEvalsActions(props, controls);
  const versionDiffs = useMemo(
    () => resolveDiffForVersion(model.diffChanges, controls.activeVersionId),
    [controls.activeVersionId, model.diffChanges],
  );
  const versionCases = useMemo(
    () => resolveCasesForVersion(model.cases, controls.activeVersionId),
    [controls.activeVersionId, model.cases],
  );
  const visibleCases = useMemo(
    () => filterEvalCases(versionCases, controls.caseStatusFilter),
    [controls.caseStatusFilter, versionCases],
  );

  return {
    model,
    labels,
    ...controls,
    ...actions,
    versionDiffs,
    versionCases,
    visibleCases,
    resolvedStatus: resolveDataStatus(props.status, isEvalsDataEmpty(adapted)),
  };
};

const EvalsMainSplitRow = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useEvalsState<TSource>>;
  formatValue?: (val: number) => string;
}) => {
  const hasVersions = state.model.versions.length > 0;
  return (
    <div
      className={
        hasVersions
          ? "grid grid-cols-1 gap-4 @[960px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1.25fr)]"
          : "grid grid-cols-1 gap-4"
      }
    >
      {hasVersions && (
        <EvalsVersionChart
          versions={state.model.versions}
          activeVersionId={state.activeVersionId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectVersion={state.handleSelectVersion}
        />
      )}
      <EvalsPromptDiffSection
        changes={state.versionDiffs}
        reviewMap={state.reviewMap}
        labels={state.labels}
        onReviewChange={state.handleReviewChange}
      />
    </div>
  );
};

const EvalsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useEvalsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <EvalsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      suiteName={state.model.suiteName}
      versions={state.model.versions}
      activeVersion={state.activeVersion}
      labels={state.labels}
      onSelectVersion={state.handleSelectVersion}
      onRerunAll={state.handleRerunAll}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={evalsScrollClass}
    >
      <EvalsKpiGrid
        activeVersion={state.activeVersion}
        cases={state.versionCases}
        diffCount={state.versionDiffs.length}
        labels={state.labels}
        formatValue={formatValue}
      />
      <EvalsMainSplitRow state={state} formatValue={formatValue} />
      <EvalsCasesSection
        allCases={state.versionCases}
        visibleCases={state.visibleCases}
        filter={state.caseStatusFilter}
        labels={state.labels}
        onChangeFilter={state.setCaseStatusFilter}
        onRerunCase={state.handleRerunCase}
      />
    </div>
  </div>
);

export const EvalsScreen = <TSource = EvalsScreenData,>(props: EvalsScreenProps<TSource>) => {
  const state = useEvalsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripEvalsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="evals-screen"
      className={cn(evalsRootVariants({ inShell }), !inShell && props.className)}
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
        <EvalsBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};

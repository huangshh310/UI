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
  GitBranch,
  RotateCw,
  TrendingDown,
  TrendingUp,
  Undo2,
  XCircle,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const evalsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const evalsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const evalsVersionBarCardVariants = cva(
  "box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary text-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const evalsDiffLineVariants = cva(
  "grid grid-cols-[2.25rem_2.25rem_1.25rem_minmax(0,1fr)] items-start gap-2 px-3 py-1 font-mono text-xs leading-relaxed",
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
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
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
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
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
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const evalsReviewBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      intent: {
        accept: "border-border bg-card text-foreground hover:bg-accent",
        acceptActive: "border-success bg-success/12 text-success",
        revert: "border-border bg-card text-foreground hover:bg-accent",
        revertActive: "border-destructive bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { intent: "accept" },
  },
);

export const evalsHeaderClass =
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const evalsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const evalsCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const evalsSelectClass =
  "box-border h-9 min-w-[144px] cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const evalsPrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const evalsActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.suiteName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <GitBranch className="size-3 text-info" aria-hidden="true" />
              {props.suiteName}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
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
    </div>
  </header>
);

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
  const barHeightPct = Math.max(12, Math.min(100, Math.round(props.version.passRate)));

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
      <div aria-hidden="true" className="flex h-20 items-end rounded-lg bg-muted p-1.5">
        <div
          style={{ height: `${barHeightPct}%` }}
          className={
            props.selected
              ? "w-full rounded-md bg-primary transition-[height] duration-(--ui-duration-fast)"
              : "w-full rounded-md bg-primary/45 transition-[height] duration-(--ui-duration-fast)"
          }
        />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-base font-semibold text-foreground tabular-nums">
          {rateText}
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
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
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.versionsHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.versionsSubtitle}</p>
    </div>
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2 @[820px]:grid-cols-4">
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
}) => {
  const counts = countDiffLineChanges(change.lines);
  return (
    <article
      data-slot="evals-diff-block"
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="m-0 text-xs font-semibold text-foreground">{change.title}</h3>
          {change.section && (
            <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {change.section}
            </span>
          )}
          <span className="font-mono text-[11px] text-success">+{counts.added}</span>
          <span className="font-mono text-[11px] text-destructive">-{counts.removed}</span>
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
};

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
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.diffHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.diffSubtitle}</p>
    </div>
    {changes.length === 0 ? (
      <p className="m-0 rounded-xl border border-border bg-background p-4 text-xs text-muted-foreground">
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
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1"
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

const EvalsCaseComparison = ({
  item,
  labels,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
}) => (
  <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-2">
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
      <div className="mb-1 text-[10px] font-medium text-muted-foreground">
        {labels.expectedLabel}
      </div>
      <div className="font-mono text-[11px] text-foreground">{item.expectedOutput}</div>
    </div>
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
      <div className="mb-1 text-[10px] font-medium text-muted-foreground">{labels.actualLabel}</div>
      <div
        className={
          item.status === "failed"
            ? "font-mono text-[11px] text-destructive"
            : "font-mono text-[11px] text-foreground"
        }
      >
        {item.actualOutput}
      </div>
    </div>
  </div>
);

const EvalsCaseRowHeader = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-foreground">{item.name}</span>
      {item.category && (
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {item.category}
        </span>
      )}
      <span className={evalsCaseStatusBadgeVariants({ status: item.status })}>
        {item.status === "passed" && <CheckCircle2 className="size-3" aria-hidden="true" />}
        {item.status === "failed" && <XCircle className="size-3" aria-hidden="true" />}
        {item.status === "pending" && <Clock className="size-3" aria-hidden="true" />}
        {resolveEvalStatusLabel(item.status, labels)}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {item.latencyMs !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.latencyMs}ms
        </span>
      )}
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
    </div>
  </div>
);

const EvalsCaseRow = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <li
    data-slot="evals-case-item"
    className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5"
  >
    <EvalsCaseRowHeader item={item} labels={labels} onRerunCase={onRerunCase} />
    <p className="m-0 text-xs text-muted-foreground">
      <strong className="font-medium text-foreground">{labels.inputSummaryLabel}：</strong>
      {item.inputSummary}
    </p>
    <EvalsCaseComparison item={item} labels={labels} />
  </li>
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
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.casesHeading}</h2>
        <EvalsCaseFilterTabs
          filter={props.filter}
          counts={counts}
          labels={props.labels}
          onChangeFilter={props.onChangeFilter}
        />
      </div>
      {props.visibleCases.length === 0 ? (
        <p className="m-0 rounded-xl border border-border bg-background p-4 text-xs text-muted-foreground">
          {props.labels.casesEmptyHint}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {props.visibleCases.map((item) => (
            <EvalsCaseRow
              key={item.id}
              item={item}
              labels={props.labels}
              onRerunCase={props.onRerunCase}
            />
          ))}
        </ul>
      )}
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
      {state.model.versions.length > 0 && (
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
        className="flex min-h-full flex-1 flex-col"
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

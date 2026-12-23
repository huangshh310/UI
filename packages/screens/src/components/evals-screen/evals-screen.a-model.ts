import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  EvalCaseFilter,
  EvalCaseStatus,
  EvalDiffLine,
  EvalPromptDiffItem,
  EvalReviewStatus,
  EvalsScreenBaseProps,
  EvalsScreenData,
  EvalsScreenLabels,
  EvalTestCaseItem,
  EvalVersionItem,
} from "./evals-screen.types.js";

export const EVALS_TREND_W = 460;
export const EVALS_TREND_H = 148;
const TREND_PAD_L = 38;
const TREND_PAD_R = 16;
const TREND_PAD_T = 14;
const TREND_PAD_B = 24;

export const DEFAULT_EVALS_LABELS: EvalsScreenLabels = {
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

export const isEvalsDataEmpty = (data?: EvalsScreenData): boolean => {
  if (!data) return true;
  return data.versions.length === 0 && data.diffChanges.length === 0 && data.cases.length === 0;
};

export const formatEvalPassRate = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : `${value.toFixed(1)}%`;

export const formatEvalDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

export const resolveEvalDeltaDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

export const resolveDiffForVersion = (
  changes: readonly EvalPromptDiffItem[],
  versionId: string,
): readonly EvalPromptDiffItem[] => {
  if (!versionId) return changes;
  const scoped = changes.filter((item) => !item.versionId || item.versionId === versionId);
  return scoped.length > 0 ? scoped : changes;
};

export const resolveCasesForVersion = (
  cases: readonly EvalTestCaseItem[],
  versionId: string,
): readonly EvalTestCaseItem[] => {
  if (!versionId) return cases;
  const scoped = cases.filter((item) => !item.versionId || item.versionId === versionId);
  return scoped.length > 0 ? scoped : cases;
};

export const countEvalCasesByStatus = (cases: readonly EvalTestCaseItem[]) => {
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

export const computeEvalCaseMetrics = (cases: readonly EvalTestCaseItem[]) => {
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

export const computeEvalTrendGeometry = (versions: readonly EvalVersionItem[]) => {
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

export const filterEvalCases = (
  cases: readonly EvalTestCaseItem[],
  filter: EvalCaseFilter,
): readonly EvalTestCaseItem[] => {
  if (filter === "all") return cases;
  return cases.filter((item) => item.status === filter);
};

export const countDiffLineChanges = (lines: readonly EvalDiffLine[]) => {
  let added = 0;
  let removed = 0;
  for (const line of lines) {
    if (line.type === "added") added += 1;
    else if (line.type === "removed") removed += 1;
  }
  return { added, removed };
};

export const collectInitialReviewMap = (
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

export const readReviewStatus = (
  map: Readonly<Record<string, EvalReviewStatus>>,
  changeId: string,
  fallback?: EvalReviewStatus,
): EvalReviewStatus => {
  if (Object.hasOwn(map, changeId)) return map[changeId] ?? "pending";
  return fallback ?? "pending";
};

export const resolveEvalStatusLabel = (
  status: EvalCaseStatus,
  labels: EvalsScreenLabels,
): string => {
  if (status === "passed") return labels.statusPassedBadge;
  if (status === "failed") return labels.statusFailedBadge;
  return labels.statusPendingBadge;
};

export const resolveEvalReviewLabel = (
  status: EvalReviewStatus,
  labels: EvalsScreenLabels,
): string => {
  if (status === "accepted") return labels.reviewAcceptedBadge;
  if (status === "reverted") return labels.reviewRevertedBadge;
  return labels.reviewPendingBadge;
};

export const useEvalsControlledState = <T>(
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

export const stripEvalsProps = (
  props: EvalsScreenBaseProps & { data?: unknown; adapter?: unknown },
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

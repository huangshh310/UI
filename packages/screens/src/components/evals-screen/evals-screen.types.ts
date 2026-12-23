import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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

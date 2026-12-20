import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, Ref } from "react";

export type ReviewRisk = "high" | "medium" | "low";

export type ReviewFilter = "all" | "high" | "unsure";

export type ReviewOrder = "risk" | "oldest" | "given";

export type ReviewSurface = "clean" | "classic";

export interface ReviewFlaggedSpan {
  text: string;
  note: string;
  source?: string;
}

export type ReviewTextPart = string | ReviewFlaggedSpan;

export type ReviewText = string | readonly ReviewTextPart[];

export interface ReviewCenterField {
  key?: string;
  label: string;
  value: ReviewText;
}

export interface ReviewFile {
  path: string;
  added?: number;
  removed?: number;
  diff?: string;
  start?: number;
  notes?: readonly ReviewFlaggedSpan[];
}

export interface ReviewStep {
  title: string;
  tool?: string;
  icon?: ReactNode;
  detail?: ReviewText;
  flagged?: boolean;
  note?: string;
}

export interface ReviewCenterSource {
  label: string;
  icon?: ReactNode;
}

export interface ReviewItem {
  id: string;
  title: string;
  agent: string;
  model?: string;
  icon?: ReactNode;
  type: string;
  risk: ReviewRisk;
  confidence: number;
  createdAt: number;
  reasoning?: string;
  fields?: readonly ReviewCenterField[];
  body?: ReviewText;
  bodyLabel?: string;
  format?: "text" | "code";
  files?: readonly ReviewFile[];
  steps?: readonly ReviewStep[];
  sources?: readonly ReviewCenterSource[];
}

export type ReviewCenterData = readonly ReviewItem[];

export interface ReviewDecisionResult {
  decision: "approve" | "reject";
  reason?: string;
  text?: string;
  fields?: Record<string, string>;
}

export interface ReviewDraft {
  text?: string;
  fields?: Record<string, string>;
}

export interface ReviewCenterHandle {
  approve: () => void;
  reject: (reason?: string) => void;
  edit: () => void;
  setDraft: (draft: ReviewDraft) => void;
  save: () => void;
  cancel: () => void;
  skip: () => void;
  next: () => void;
  previous: () => void;
  undo: () => void;
  peek: (index: number) => void;
  select: (id: string) => void;
}

export interface ReviewCenterLabels extends DataStateLabels {
  title: string;
  riskHigh: string;
  riskMedium: string;
  allCaughtUpTitle: string;
  allCaughtUpDescription: (reviewed: number, total: number) => string;
  reasoning: string;
  reviewedSuffix: string;
  longestWait: (age: string) => string;
  justNow: string;
  approved: string;
  approvedEdited: string;
  rejected: string;
  rejectedWithReason: (reason: string) => string;
  undo: string;
  filterAll: string;
  filterHigh: string;
  filterUnsure: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  queueAriaLabel: string;
  skippedTag: string;
  noMatchingItems: string;
  approve: string;
  edit: string;
  reject: string;
  skip: string;
  saveAndApprove: string;
  cancel: string;
  reasonLabel: string;
  customReasonPlaceholder: string;
  customReasonAriaLabel: string;
  confirmReject: string;
  bodyLabel: string;
  editBodyAriaLabel: string;
  flagCount: (count: number) => string;
  flaggedAriaLabel: (text: string) => string;
  agentNoteTitle: string;
  closeNote: string;
  announcedDecision: (decision: "approve" | "reject", pending: number) => string;
  defaultReasons: readonly string[];
}

export interface ReviewCenterBaseProps
  extends Omit<ComponentProps<"div">, "ref" | "children" | "title">, DataStatusProps {
  ref?: Ref<ReviewCenterHandle>;
  /** 兼容旧用法的待审列表；推荐使用 data + adapter */
  items?: readonly ReviewItem[];
  title?: ReactNode;
  reviewed?: number;
  total?: number;
  sla?: number;
  now?: number;
  lowConfidence?: number;
  reasons?: readonly string[];
  order?: ReviewOrder;
  /** 受控筛选态 */
  filter?: ReviewFilter;
  /** 非受控初始筛选态 */
  defaultFilter?: ReviewFilter;
  /** 受控选中项 ID */
  selectedId?: string | null;
  /** 非受控初始选中项 ID */
  defaultSelectedId?: string | null;
  /** 受控搜索词 */
  search?: string;
  /** 非受控初始搜索词 */
  defaultSearch?: string;
  searchable?: boolean;
  surface?: ReviewSurface;
  /** 覆盖等待时长或创建时间的展示格式 */
  formatDate?: (createdAt: number, now: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ReviewCenterLabels>;
  onFilterChange?: (filter: ReviewFilter) => void;
  onSelectedIdChange?: (id: string | null) => void;
  onSearchChange?: (search: string) => void;
  onDecide?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onUndo?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onSkip?: (item: ReviewItem) => void;
}

export type ReviewCenterProps<TSource = ReviewCenterData> = ReviewCenterBaseProps &
  DataSourceProps<ReviewCenterData, TSource>;

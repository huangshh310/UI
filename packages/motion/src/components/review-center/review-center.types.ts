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

export interface ReviewCenterProps extends Omit<ComponentProps<"div">, "ref" | "children"> {
  ref?: Ref<ReviewCenterHandle>;
  items: readonly ReviewItem[];
  title?: string;
  reviewed?: number;
  total?: number;
  sla?: number;
  now?: number;
  lowConfidence?: number;
  reasons?: readonly string[];
  order?: ReviewOrder;
  filter?: ReviewFilter;
  defaultFilter?: ReviewFilter;
  searchable?: boolean;
  surface?: ReviewSurface;
  onFilterChange?: (filter: ReviewFilter) => void;
  onDecide?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onUndo?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onSkip?: (item: ReviewItem) => void;
}

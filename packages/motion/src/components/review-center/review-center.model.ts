import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ReviewCenterField,
  ReviewCenterLabels,
  ReviewFilter,
  ReviewFlaggedSpan,
  ReviewItem,
  ReviewOrder,
  ReviewRisk,
  ReviewText,
  ReviewTextPart,
} from "./review-center.types.js";

export const DEFAULT_REVIEW_CENTER_LABELS: ReviewCenterLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "当前暂无待审批项",
  title: "审阅中心",
  riskHigh: "高风险",
  riskMedium: "中风险",
  allCaughtUpTitle: "全部审阅完成",
  allCaughtUpDescription: (reviewed, total) =>
    `已完成 ${reviewed} / ${total} 项审批，新的待审项会自动出现在左侧队列。`,
  reasoning: "依据",
  reviewedSuffix: "已审",
  longestWait: (age) => `最长等待 ${age}`,
  justNow: "刚刚",
  approved: "已批准",
  approvedEdited: "已修改并批准",
  rejected: "已拒绝",
  rejectedWithReason: (reason) => `已拒绝 · ${reason}`,
  undo: "撤销",
  filterAll: "全部",
  filterHigh: "高风险",
  filterUnsure: "存疑",
  searchPlaceholder: "检索待审项…",
  searchAriaLabel: "检索待审项",
  queueAriaLabel: "待审队列",
  skippedTag: " · 已跳过",
  noMatchingItems: "当前筛选下无待审项",
  approve: "批准",
  edit: "编辑",
  reject: "拒绝",
  skip: "跳过",
  saveAndApprove: "修改后批准",
  cancel: "取消",
  reasonLabel: "原因",
  customReasonPlaceholder: "或输入自定义拒绝原因…",
  customReasonAriaLabel: "自定义拒绝原因",
  confirmReject: "确认拒绝",
  bodyLabel: "内容",
  editBodyAriaLabel: "编辑内容",
  flagCount: (count) => `${count} 处存疑`,
  flaggedAriaLabel: (text) => `存疑片段：${text}`,
  agentNoteTitle: "Agent 批注",
  closeNote: "关闭批注",
  announcedDecision: (decision, pending) =>
    `${decision === "approve" ? "已批准" : "已拒绝"}，当前待审 ${pending} 项`,
  defaultReasons: ["信息有误", "风险过高", "未获授权", "其他"],
};

const RISK_WEIGHT: Record<ReviewRisk, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function toTextParts(value?: ReviewText): readonly ReviewTextPart[] {
  if (!value) return [];
  return typeof value === "string" ? [value] : value;
}

export function flattenReviewText(value?: ReviewText): string {
  return toTextParts(value)
    .map((part) => (typeof part === "string" ? part : part.text))
    .join("");
}

export function collectItemFlags(item: ReviewItem): ReviewFlaggedSpan[] {
  const flags: ReviewFlaggedSpan[] = [];
  const pushParts = (parts?: ReviewText) => {
    for (const part of toTextParts(parts)) {
      if (typeof part !== "string") flags.push(part);
    }
  };
  for (const field of item.fields ?? []) pushParts(field.value);
  pushParts(item.body);
  for (const file of item.files ?? []) flags.push(...(file.notes ?? []));
  for (const step of item.steps ?? []) {
    pushParts(step.detail);
    if (step.note) flags.push({ text: step.title, note: step.note });
  }
  return flags;
}

export function sortQueue(items: readonly ReviewItem[], order: ReviewOrder): ReviewItem[] {
  const copy = [...items];
  if (order === "given") return copy;
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库早于 es2023，已复制数组
  copy.sort((a, b) => {
    if (order === "risk") {
      const diff = RISK_WEIGHT[a.risk] - RISK_WEIGHT[b.risk];
      if (diff !== 0) return diff;
    }
    return a.createdAt - b.createdAt;
  });
  return copy;
}

export function matchesSearch(item: ReviewItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = `${item.title} ${item.type} ${item.agent} ${item.reasoning ?? ""}`.toLowerCase();
  return haystack.includes(q);
}

export function filterQueue(
  items: readonly ReviewItem[],
  filter: ReviewFilter,
  lowConfidence: number,
  search: string,
): ReviewItem[] {
  return items.filter((item) => {
    if (!matchesSearch(item, search)) return false;
    if (filter === "high") return item.risk === "high";
    if (filter === "unsure") return item.confidence < lowConfidence;
    return true;
  });
}

export function formatWaitAge(createdAt: number, now: number, justNow = "刚刚"): string {
  const minutes = Math.max(0, Math.floor((now - createdAt) / 60_000));
  if (minutes === 0) return justNow;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function getSlaTone(createdAt: number, now: number, sla: number): "ok" | "warn" | "breach" {
  if (sla <= 0) return "ok";
  const elapsed = now - createdAt;
  if (elapsed >= sla) return "breach";
  if (elapsed >= sla * 0.75) return "warn";
  return "ok";
}

export function canEditItem(item: ReviewItem): boolean {
  return Boolean(item.body !== undefined || (item.fields && item.fields.length > 0));
}

export function fieldId(field: ReviewCenterField, index: number): string {
  return field.key ?? `f-${index}-${field.label}`;
}

export function createInitialDraft(item: ReviewItem): {
  text: string;
  fields: Record<string, string>;
} {
  const fields: Record<string, string> = Object.create(null);
  (item.fields ?? []).forEach((field, index) => {
    fields[fieldId(field, index)] = flattenReviewText(field.value);
  });
  return { text: flattenReviewText(item.body), fields };
}

export interface DiffLine {
  kind: "add" | "del" | "ctx" | "hunk";
  num: string;
  content: string;
}

export function parseDiffLines(diff: string, start = 1): DiffLine[] {
  let lineNo = start;
  return diff.split("\n").map((raw) => {
    if (raw.startsWith("@@")) return { kind: "hunk", num: "", content: raw };
    if (raw.startsWith("+")) return { kind: "add", num: String(lineNo++), content: raw.slice(1) };
    if (raw.startsWith("-")) return { kind: "del", num: String(lineNo), content: raw.slice(1) };
    const text = raw.startsWith(" ") ? raw.slice(1) : raw;
    return { kind: "ctx", num: String(lineNo++), content: text };
  });
}

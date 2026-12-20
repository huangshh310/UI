/**
 * ExtractionReview 的内部模型：色调、字段分类、原文高亮切分、默认文案与默认原因。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ExtractionReviewLabels,
  FieldOrigin,
  ReviewDoc,
  ReviewField,
  ReviewReason,
} from "./extraction-review.types.js";

const defaultNumberFormat = new Intl.NumberFormat();

export const formatExtractionCount = (value: number): string => defaultNumberFormat.format(value);

export const DEFAULT_EXTRACTION_REVIEW_LABELS: ExtractionReviewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待核对文档",
  title: "抽取结果核对",
  documentsNav: "文档列表",
  fieldsList: "抽取字段",
  casesList: "失败案例",
  casesTitle: "失败案例",
  casesSubtitle: (modelName) => `${modelName} 在每次查找前都会参考这些教训`,
  casesEmpty: "暂无失败案例。",
  fieldsEmpty: "未抽取出任何字段。",
  docTextEmpty: "该文档暂无正文内容。",
  docTextAriaLabel: (title) => `${title} 正文`,
  inputLabel: "输入原文",
  defaultSourceName: "输入原文",
  reading: "读取中…",
  readingTooltip: "正在读取文档内容…",
  fromInputCount: (matched, total) => `${matched}/${total} 来自原文`,
  fromInputTooltip: "原文中逐词匹配的字段占比",
  whereItCameFrom: "来源轨迹",
  pickFieldHint: "选择一个字段以查看它的值来源",
  emptyValue: "空值",
  notInInput: "原文未提及",
  emptyExplanation: "原文未提及且未触发外部查询，保持留空以避免臆测。",
  badgeWrong: "已标错误",
  badgeChecked: "已核对",
  badgeLookup: "外部查询",
  badgeInput: "来自原文",
  badgeEmpty: "原文未提及",
  readingSr: "读取中",
  markedWrongSr: "已标错误",
  looksRight: "确认正确",
  checkedByYou: "已确认正确",
  markAsWrong: "标记错误",
  savedAsCase: "已保存为失败案例",
  rightValueLabel: "正确值",
  whatWentWrong: "错误原因",
  cancel: "取消",
  saveCase: "保存为失败案例",
  modelLookedUp: (modelName) => `${modelName} 执行了外部查询`,
  sourceReturned: (source, record) => `${source} 返回 ${record}`,
  avoidedPrefix: "已避免 ",
  avoidedCount: (formatted) => `${formatted} 次`,
  newBadge: "新增",
};

export const EXR_TONES = ["blue", "purple", "teal", "orange", "pink", "green"] as const;
export type ExrTone = (typeof EXR_TONES)[number];
export type ExrFieldKind = "input" | "lookup" | "empty";

export const exrTone = (index: number): ExrTone => EXR_TONES[index % EXR_TONES.length] ?? "blue";

export const exrFieldKind = (field: ReviewField): ExrFieldKind =>
  field.from ? "lookup" : field.quote ? "input" : "empty";

export const exrSourceName = (
  field: ReviewField,
  doc: ReviewDoc,
  fallback = DEFAULT_EXTRACTION_REVIEW_LABELS.defaultSourceName,
): string => field.from?.source ?? doc.source?.name ?? fallback;

export const exrFieldLogo = (field: ReviewField, doc: ReviewDoc) =>
  field.from?.logo ?? doc.source?.logo;

export const EXR_DEFAULT_REASONS: readonly ReviewReason[] = [
  {
    label: "记录匹配错误",
    lesson: (field, source) => `提取 ${field} 前需先将 ${source} 记录与输入原文核对一致`,
  },
  {
    label: "数据已过期",
    lesson: (field, source) => `从 ${source} 实时读取 ${field}，避免复用历史缓存结果`,
  },
  {
    label: "原文误读",
    lesson: (field) => `严格按原文提取 ${field}，不要随意取整或改写格式`,
  },
];

export const exrDefaultReason = (
  reasons: readonly ReviewReason[],
  origin: FieldOrigin | undefined,
): ReviewReason => {
  if (reasons.length === 0) return EXR_DEFAULT_REASONS[0]!;
  return origin ? reasons[0]! : reasons[reasons.length - 1]!;
};

export interface ExrQuoteRange {
  start: number;
  end: number;
  fieldId: string;
  fieldIndex: number;
}

export interface ExrTextSegment {
  text: string;
  fieldId?: string;
  fieldIndex?: number;
}

export const exrHighlight = (text: string, fields: readonly ReviewField[]): ExrTextSegment[] => {
  const hay = text.toLowerCase();
  const ranges: ExrQuoteRange[] = [];
  fields.forEach((field, fieldIndex) => {
    if (exrFieldKind(field) !== "input" || !field.quote) return;
    const needle = field.quote.toLowerCase();
    if (needle.length === 0) return;
    let from = 0;
    while (from <= hay.length - needle.length) {
      const at = hay.indexOf(needle, from);
      if (at < 0) return;
      const end = at + needle.length;
      if (!ranges.some((range) => at < range.end && end > range.start)) {
        ranges.push({ start: at, end, fieldId: field.id, fieldIndex });
        return;
      }
      from = at + 1;
    }
  });
  ranges.sort((a, b) => a.start - b.start);
  const segments: ExrTextSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start) });
    segments.push({
      text: text.slice(range.start, range.end),
      fieldId: range.fieldId,
      fieldIndex: range.fieldIndex,
    });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
};

export const exrFieldTitle = (field: ReviewField): string => {
  if (field.quote) return `“${field.quote}”`;
  if (field.from?.call) return field.from.call;
  if (field.from?.record) return field.from.record;
  return field.label;
};

export interface ExrMarkCell {
  on: boolean;
  tone: ExrTone;
  delay: number;
}

export const exrModelCells = (id: string): ExrMarkCell[] => {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 16777619) >>> 0;
  }
  const cells: ExrMarkCell[] = [];
  for (let i = 0; i < 9; i += 1) {
    const mixed = Math.imul(hash ^ ((i + 1) * 2654435761), 1597334677) >>> 0;
    cells.push({ on: mixed % 5 < 2, tone: exrTone(i % 3), delay: i * 90 });
  }
  if (cells.filter((cell) => cell.on).length < 2) {
    cells[4]!.on = true;
    cells[0]!.on = true;
  }
  return cells;
};

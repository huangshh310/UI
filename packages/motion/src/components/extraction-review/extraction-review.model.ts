/**
 * ExtractionReview 的内部模型：色调、字段分类、原文高亮切分与默认原因。
 */
import type {
  FieldOrigin,
  ReviewDoc,
  ReviewField,
  ReviewReason,
} from "./extraction-review.types.js";

export type ExrFieldState = { status: "checked" } | { status: "wrong"; right?: string };

export const EXR_TONES = ["blue", "purple", "teal", "orange", "pink", "green"] as const;
export type ExrTone = (typeof EXR_TONES)[number];
export type ExrFieldKind = "input" | "lookup" | "empty";

export const exrTone = (index: number): ExrTone => EXR_TONES[index % EXR_TONES.length] ?? "blue";

export const exrFieldKind = (field: ReviewField): ExrFieldKind =>
  field.from ? "lookup" : field.quote ? "input" : "empty";

export const exrSourceName = (field: ReviewField, doc: ReviewDoc): string =>
  field.from?.source ?? doc.source?.name ?? "input";

export const exrFieldLogo = (field: ReviewField, doc: ReviewDoc) =>
  field.from?.logo ?? doc.source?.logo;

export const EXR_DEFAULT_REASONS: readonly ReviewReason[] = [
  {
    label: "Wrong record",
    lesson: (field, source) => `Match the ${source} record to the input before taking ${field}`,
  },
  {
    label: "Out of date",
    lesson: (field, source) => `Read ${field} fresh from ${source} – don't reuse an older answer`,
  },
  {
    label: "Misread",
    lesson: (field) => `Copy ${field} exactly as it stands – don't round or reformat it`,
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

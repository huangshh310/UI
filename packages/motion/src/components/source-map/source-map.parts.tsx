"use client";

import { cn } from "@matt-ui/utils";
import type { SourceField, SourceMapItem, SourceMapLabels } from "./source-map.types.js";
import { SM_TONE_CLASSES } from "./source-map.variants.js";

interface TextSegment {
  text: string;
  fieldId?: string;
  toneIdx?: number;
}

export function buildHighlightedSegments(doc: SourceMapItem): TextSegment[] {
  const matches: { start: number; end: number; fieldId: string; toneIdx: number }[] = [];
  let toneCursor = 0;

  for (const field of doc.fields) {
    if (!field.quote) continue;
    const pos = doc.text.indexOf(field.quote);
    if (pos < 0) continue;
    const end = pos + field.quote.length;
    const overlaps = matches.some((m) => pos < m.end && end > m.start);
    if (!overlaps) {
      matches.push({
        start: pos,
        end,
        fieldId: field.id,
        toneIdx: toneCursor % SM_TONE_CLASSES.length,
      });
    }
    toneCursor += 1;
  }

  matches.sort((a, b) => a.start - b.start);
  const out: TextSegment[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) out.push({ text: doc.text.slice(cursor, m.start) });
    out.push({ text: doc.text.slice(m.start, m.end), fieldId: m.fieldId, toneIdx: m.toneIdx });
    cursor = m.end;
  }
  if (cursor < doc.text.length) out.push({ text: doc.text.slice(cursor) });
  return out;
}

export function mapFieldToneIndices(doc: SourceMapItem): Map<string, number> {
  const map = new Map<string, number>();
  let idx = 0;
  for (const f of doc.fields) {
    if (f.quote && doc.text.includes(f.quote)) {
      map.set(f.id, idx % SM_TONE_CLASSES.length);
      idx += 1;
    }
  }
  return map;
}

export function HighlightedPaper(props: {
  doc: SourceMapItem;
  activeFieldId: string | null;
  onFocusField: (id: string) => void;
}) {
  const segments = buildHighlightedSegments(props.doc);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 原文容器支持键盘纵向滚动查看长文档引用
      tabIndex={0}
      data-slot="source-map-paper"
      className="max-h-[17rem] overflow-y-auto rounded-xl bg-muted/40 p-3 text-xs leading-6 text-card-foreground ring-1 ring-border/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring group-data-[surface=classic]/sm:bg-muted/25"
    >
      <p className="m-0 font-semibold text-card-foreground">{props.doc.title}</p>
      {props.doc.meta && (
        <p className="m-0 mb-2 text-[11px] text-muted-foreground">{props.doc.meta}</p>
      )}
      <p className="m-0 whitespace-pre-wrap leading-7 text-muted-foreground">
        {segments.map((seg, i) => {
          const fieldId = seg.fieldId;
          if (!fieldId || seg.toneIdx === undefined) return <span key={i}>{seg.text}</span>;
          const tone = SM_TONE_CLASSES[seg.toneIdx] ?? SM_TONE_CLASSES[0];
          const isActive = props.activeFieldId === seg.fieldId;
          const isDim = props.activeFieldId !== null && !isActive;
          return (
            <button
              key={`${fieldId}-${i}`}
              data-sm-quote={fieldId}
              type="button"
              onClick={() => props.onFocusField(fieldId)}
              className={cn(
                "m-0 inline cursor-pointer appearance-none rounded px-1 py-0.5 font-sans text-xs leading-5 font-medium border-0 ring-1 transition-opacity",
                tone.mark,
                isActive && "ring-2",
                isDim && "opacity-35",
              )}
            >
              {seg.text}
            </button>
          );
        })}
      </p>
    </div>
  );
}

export function FieldOriginPill({
  field,
  inInput,
  labels,
}: {
  field: SourceField;
  inInput: boolean;
  labels: SourceMapLabels;
}) {
  if (field.flag) {
    return (
      <span className="shrink-0 rounded-md bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-destructive ring-1 ring-destructive/40 group-data-[surface=classic]/sm:rounded-full">
        {labels.fixed}
      </span>
    );
  }
  if (field.from) {
    return (
      <span
        title={field.from.call ?? field.from.source}
        className="shrink-0 rounded-md border border-dashed border-border px-1.5 py-0.5 text-[10.5px] text-muted-foreground group-data-[surface=classic]/sm:rounded-full"
      >
        {field.from.source}
      </span>
    );
  }
  if (inInput) {
    return (
      <span className="shrink-0 rounded-md bg-card px-1.5 py-0.5 text-[10.5px] text-muted-foreground ring-1 ring-border group-data-[surface=classic]/sm:rounded-full">
        {labels.fromSource}
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground group-data-[surface=classic]/sm:rounded-full">
      {labels.notInSource}
    </span>
  );
}

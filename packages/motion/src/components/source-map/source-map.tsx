"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, FileText, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FieldOriginPill, HighlightedPaper, mapFieldToneIndices } from "./source-map.parts.js";
import type { SourceDoc, SourceField, SourceMapProps } from "./source-map.types.js";
import {
  SM_TONE_CLASSES,
  smCard,
  smCardHead,
  smGrid,
  smInnerBox,
  smRoot,
} from "./source-map.variants.js";
import { SourceMapWires } from "./source-map.wires.js";

interface FieldItemRowProps {
  field: SourceField;
  toneIdx?: number;
  active: boolean;
  dimmed: boolean;
  onActivate: () => void;
  onHover: (hovering: boolean) => void;
}

function FieldValueDisplay({ field }: { field: SourceField }) {
  if (field.flag?.fixed) {
    return (
      <span className="truncate font-medium text-card-foreground">
        <span className="mr-1 text-muted-foreground line-through">{field.value}</span>
        <span>{field.flag.fixed}</span>
      </span>
    );
  }
  return field.value ? (
    <span className="truncate font-medium text-card-foreground">{field.value}</span>
  ) : null;
}

function FieldItemRow({ field, toneIdx, active, dimmed, onActivate, onHover }: FieldItemRowProps) {
  const inInput = toneIdx !== undefined;
  const tone = inInput ? (SM_TONE_CLASSES[toneIdx] ?? SM_TONE_CLASSES[0]) : null;
  return (
    <button
      type="button"
      data-sm-field={field.id}
      aria-pressed={active}
      onClick={onActivate}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-muted/45 px-2.5 py-1.5 text-start font-sans text-xs transition-[background-color,opacity] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        active && "bg-muted ring-1 ring-trail-strong/60",
        dimmed && "opacity-40",
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <span
          className={cn(
            "shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-medium",
            tone ? tone.chip : "bg-muted text-muted-foreground",
          )}
        >
          {field.label}
        </span>
        <span className="hidden text-[10.5px] text-muted-foreground @min-[26rem]/sm:inline">
          {field.type}
        </span>
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <FieldValueDisplay field={field} />
        <FieldOriginPill field={field} inInput={inInput} />
      </span>
    </button>
  );
}

interface InputDocCardProps {
  doc: SourceDoc;
  docIndex: number;
  totalDocs: number;
  playing: boolean;
  activeFieldId: string | null;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFocusField: (id: string) => void;
}

function DocPager({
  docIndex,
  totalDocs,
  onPrev,
  onNext,
}: {
  docIndex: number;
  totalDocs: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (totalDocs <= 1) return null;
  const btnCls =
    "m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted";
  return (
    <div className="mt-2.5 flex items-center justify-center gap-3 text-xs text-muted-foreground">
      <button type="button" aria-label="上一份文档" onClick={onPrev} className={btnCls}>
        <ChevronLeft size={14} />
      </button>
      <span className="tabular-nums">
        {docIndex + 1} / {totalDocs}
      </span>
      <button type="button" aria-label="下一份文档" onClick={onNext} className={btnCls}>
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

function InputDocCard(props: InputDocCardProps) {
  return (
    <div data-sm-input="true" className={smCard}>
      <div className={smCardHead}>
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-muted text-card-foreground"
          >
            <FileText size={13} />
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-xs font-semibold text-card-foreground">
              {props.doc.source ?? "输入文档"}
            </p>
            <p className="m-0 text-[10.5px] text-muted-foreground">原文输入</p>
          </div>
        </div>
        {props.totalDocs > 1 && (
          <button
            type="button"
            aria-label={props.playing ? "暂停轮播" : "自动轮播"}
            onClick={props.onTogglePlay}
            className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
          >
            {props.playing ? <Pause size={12} /> : <Play size={12} />}
          </button>
        )}
      </div>
      <div className={smInnerBox}>
        <HighlightedPaper
          activeFieldId={props.activeFieldId}
          doc={props.doc}
          onFocusField={props.onFocusField}
        />
        <DocPager
          docIndex={props.docIndex}
          onNext={props.onNext}
          onPrev={props.onPrev}
          totalDocs={props.totalDocs}
        />
      </div>
    </div>
  );
}

function OutputFieldsCard(props: {
  doc: SourceDoc;
  modelName: string;
  modelSubtitle: string;
  toneMap: Map<string, number>;
  activeFieldId: string | null;
  onHover: (id: string | null) => void;
  onActivate: (field: SourceField) => void;
}) {
  return (
    <div data-sm-output="true" className={smCard}>
      <div className={smCardHead}>
        <div className="min-w-0">
          <p className="m-0 truncate text-xs font-semibold text-card-foreground">
            {props.modelName}
          </p>
          <p className="m-0 text-[10.5px] text-muted-foreground">{props.modelSubtitle}</p>
        </div>
        <span
          aria-live="polite"
          className="shrink-0 rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-trail-strong ring-1 ring-trail-strong/35 tabular-nums group-data-[surface=classic]/sm:rounded-full"
        >
          {props.toneMap.size}/{props.doc.fields.length} 来自原文
        </span>
      </div>
      <div className={cn(smInnerBox, "flex flex-col gap-1.5")}>
        {props.doc.fields.map((field) => (
          <FieldItemRow
            key={field.id}
            field={field}
            toneIdx={props.toneMap.get(field.id)}
            active={props.activeFieldId === field.id}
            dimmed={props.activeFieldId !== null && props.activeFieldId !== field.id}
            onHover={(h) => props.onHover(h ? field.id : null)}
            onActivate={() => props.onActivate(field)}
          />
        ))}
      </div>
    </div>
  );
}

function stripSourceMapProps(raw: SourceMapProps) {
  const {
    docs: _d,
    model: _m,
    autoPlay: _ap,
    selected: _s,
    onSelect: _os,
    onFill: _of,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useSourceMapState(raw: SourceMapProps) {
  const [docIndex, setDocIndex] = useState(0);
  const [playing, setPlaying] = useState(raw.autoPlay ?? false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const total = raw.docs.length;
  const doc = raw.docs[docIndex % Math.max(1, total)];
  const activeFieldId = raw.selected ?? hoveredId ?? pickedId;

  useEffect(() => {
    if (!playing || total <= 1 || activeFieldId) return;
    const timer = window.setInterval(() => setDocIndex((i) => (i + 1) % total), 4500);
    return () => window.clearInterval(timer);
  }, [playing, total, activeFieldId]);

  const toneMap = useMemo(
    () => (doc ? mapFieldToneIndices(doc) : new Map<string, number>()),
    [doc],
  );
  return {
    doc,
    docIndex,
    setDocIndex,
    total,
    playing,
    setPlaying,
    activeFieldId,
    setHoveredId,
    setPickedId,
    toneMap,
  };
}

export function SourceMap(raw: SourceMapProps) {
  const s = useSourceMapState(raw);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  if (!s.doc) return null;
  const currentDoc = s.doc;

  return (
    <div
      {...stripSourceMapProps(raw)}
      data-slot="source-map"
      data-surface={raw.surface ?? "clean"}
      className={cn(smRoot, raw.className)}
    >
      <div ref={gridRef} className={smGrid}>
        <SourceMapWires
          activeFieldId={s.activeFieldId}
          docId={currentDoc.id}
          gridRef={gridRef}
          reduced={reduced}
          toneMap={s.toneMap}
        />
        <InputDocCard
          activeFieldId={s.activeFieldId}
          doc={currentDoc}
          docIndex={s.docIndex % s.total}
          onFocusField={(id) => s.setPickedId((cur) => (cur === id ? null : id))}
          onNext={() => s.setDocIndex((i) => (i + 1) % s.total)}
          onPrev={() => s.setDocIndex((i) => (i - 1 + s.total) % s.total)}
          onTogglePlay={() => s.setPlaying((v) => !v)}
          playing={s.playing}
          totalDocs={s.total}
        />
        <OutputFieldsCard
          activeFieldId={s.activeFieldId}
          doc={currentDoc}
          modelName={raw.model?.name ?? "字段提取器"}
          modelSubtitle={raw.model?.subtitle ?? "结构化输出"}
          onActivate={(field) => {
            s.setPickedId((cur) => (cur === field.id ? null : field.id));
            raw.onSelect?.(field, currentDoc);
          }}
          onHover={s.setHoveredId}
          toneMap={s.toneMap}
        />
      </div>
    </div>
  );
}

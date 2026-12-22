"use client";

/**
 * SourceMap 的输入文档卡与输出字段卡。
 */
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, FileText, Pause, Play } from "lucide-react";
import { FieldOriginPill, HighlightedPaper } from "./source-map.parts.js";
import type { SourceField, SourceMapItem, SourceMapLabels } from "./source-map.types.js";
import { SM_TONE_CLASSES, smCard, smCardHead, smInnerBox } from "./source-map.variants.js";

interface FieldItemRowProps {
  field: SourceField;
  toneIdx?: number;
  active: boolean;
  dimmed: boolean;
  labels: SourceMapLabels;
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

function FieldItemRow({
  field,
  toneIdx,
  active,
  dimmed,
  labels,
  onActivate,
  onHover,
}: FieldItemRowProps) {
  const inInput = toneIdx !== undefined;
  const tone = inInput ? (SM_TONE_CLASSES[toneIdx] ?? SM_TONE_CLASSES[0]) : null;
  return (
    <button
      type="button"
      data-sm-field={field.id}
      data-slot="source-map-field"
      aria-pressed={active}
      onClick={onActivate}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-muted/45 px-2.5 py-1.5 text-start font-sans text-xs transition-[background-color,opacity] hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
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
        <FieldOriginPill field={field} inInput={inInput} labels={labels} />
      </span>
    </button>
  );
}

interface InputDocCardProps {
  doc: SourceMapItem;
  docIndex: number;
  totalDocs: number;
  playing: boolean;
  activeFieldId: string | null;
  labels: SourceMapLabels;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFocusField: (id: string) => void;
}

function DocPager({
  docIndex,
  totalDocs,
  labels,
  onPrev,
  onNext,
}: {
  docIndex: number;
  totalDocs: number;
  labels: SourceMapLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (totalDocs <= 1) return null;
  const btnCls =
    "m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted";
  return (
    <div
      data-slot="source-map-pager"
      className="mt-2.5 flex items-center justify-center gap-3 text-xs text-muted-foreground"
    >
      <button type="button" aria-label={labels.prevDoc} onClick={onPrev} className={btnCls}>
        <ChevronLeft aria-hidden="true" size={14} />
      </button>
      <span className="tabular-nums">{labels.pager(docIndex + 1, totalDocs)}</span>
      <button type="button" aria-label={labels.nextDoc} onClick={onNext} className={btnCls}>
        <ChevronRight aria-hidden="true" size={14} />
      </button>
    </div>
  );
}

function InputDocHeader({
  source,
  totalDocs,
  playing,
  labels,
  onTogglePlay,
}: {
  source?: string;
  totalDocs: number;
  playing: boolean;
  labels: SourceMapLabels;
  onTogglePlay: () => void;
}) {
  return (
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
            {source ?? labels.inputSource}
          </p>
          <p className="m-0 text-[10.5px] text-muted-foreground">{labels.inputCaption}</p>
        </div>
      </div>
      {totalDocs > 1 && (
        <button
          type="button"
          aria-label={playing ? labels.pause : labels.play}
          aria-pressed={playing}
          onClick={onTogglePlay}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          {playing ? <Pause aria-hidden="true" size={12} /> : <Play aria-hidden="true" size={12} />}
        </button>
      )}
    </div>
  );
}

export function InputDocCard(props: InputDocCardProps) {
  return (
    <div data-sm-input="true" data-slot="source-map-input" className={smCard}>
      <InputDocHeader
        source={props.doc.source}
        totalDocs={props.totalDocs}
        playing={props.playing}
        labels={props.labels}
        onTogglePlay={props.onTogglePlay}
      />
      <div className={smInnerBox}>
        <HighlightedPaper
          activeFieldId={props.activeFieldId}
          doc={props.doc}
          onFocusField={props.onFocusField}
        />
        <DocPager
          docIndex={props.docIndex}
          labels={props.labels}
          onNext={props.onNext}
          onPrev={props.onPrev}
          totalDocs={props.totalDocs}
        />
      </div>
    </div>
  );
}

export function OutputFieldsCard(props: {
  doc: SourceMapItem;
  labels: SourceMapLabels;
  modelName: string;
  modelSubtitle: string;
  toneMap: Map<string, number>;
  activeFieldId: string | null;
  onHover: (id: string | null) => void;
  onActivate: (field: SourceField) => void;
}) {
  return (
    <div data-sm-output="true" data-slot="source-map-output" className={smCard}>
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
          {props.labels.matched(props.toneMap.size, props.doc.fields.length)}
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
            labels={props.labels}
            onHover={(h) => props.onHover(h ? field.id : null)}
            onActivate={() => props.onActivate(field)}
          />
        ))}
      </div>
    </div>
  );
}

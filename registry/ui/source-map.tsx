// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SourceMap：结构化提取字段与原始文档引用片段的溯源映射视图。
 * 文档与字段由使用者提供（data，可经 adapter 转换）；当前文档、自动轮播与选中字段均支持受控与非受控，
 * 并提供加载、空、错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, FileText, Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type RefObject, useEffect, useMemo, useRef, useState } from "react";

export const smRoot = "group/sm @container/sm w-full font-sans text-card-foreground";

export const smGrid = [
  "relative grid grid-cols-1 gap-4 @min-[42rem]/sm:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @min-[42rem]/sm:items-start @min-[42rem]/sm:gap-12",
].join(" ");

export const smCard = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/sm:rounded-[18px] group-data-[surface=classic]/sm:bg-muted/80 group-data-[surface=classic]/sm:p-1.5",
].join(" ");

export const smCardHead = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5",
  "group-data-[surface=classic]/sm:border-b-0 group-data-[surface=classic]/sm:px-2.5 group-data-[surface=classic]/sm:pt-1.5 group-data-[surface=classic]/sm:pb-2",
].join(" ");

export const smInnerBox = [
  "p-3",
  "group-data-[surface=classic]/sm:rounded-xl group-data-[surface=classic]/sm:bg-card group-data-[surface=classic]/sm:ring-1 group-data-[surface=classic]/sm:ring-border/80",
].join(" ");

export const SM_TONE_CLASSES = [
  {
    chip: "bg-card text-trail-strong ring-1 ring-trail-strong/35",
    mark: "bg-trail-strong/15 text-card-foreground ring-trail-strong/45",
  },
  {
    chip: "bg-card text-card-foreground ring-1 ring-context-file/55",
    mark: "bg-context-file/18 text-card-foreground ring-context-file/50",
  },
  {
    chip: "bg-card text-card-foreground ring-1 ring-context-tool/55",
    mark: "bg-context-tool/18 text-card-foreground ring-context-tool/50",
  },
  {
    chip: "bg-card text-warning ring-1 ring-warning/45",
    mark: "bg-conflict/18 text-card-foreground ring-conflict/50",
  },
  {
    chip: "bg-card text-commit-release ring-1 ring-commit-release/40",
    mark: "bg-commit-release/18 text-card-foreground ring-commit-release/50",
  },
  {
    chip: "bg-card text-success ring-1 ring-success/45",
    mark: "bg-kept/18 text-card-foreground ring-kept/50",
  },
] as const;
export type SourceMapSurface = "clean" | "classic";

/** 不在原文中的字段的外部来源 */
export interface SourceFieldOrigin {
  source: string;
  call?: string;
  record?: string;
}

export interface SourceField {
  id: string;
  label: string;
  type: string;
  value?: string;
  /** 原文中的引用片段；命中时与原文配色高亮 */
  quote?: string;
  from?: SourceFieldOrigin;
  /** 纠错信息：fixed 为纠正后的值 */
  flag?: { fixed?: string };
}

/** 一份输入文档及其提取字段：组件数据模型的列表条目 */
export interface SourceMapItem {
  id: string;
  title: string;
  text: string;
  fields: readonly SourceField[];
  /** 文档来源名称，默认 labels.inputSource */
  source?: string;
  meta?: string;
}

export interface SourceMapModel {
  id: string;
  name: string;
  subtitle?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SourceMapLabels extends DataStateLabels {
  /** 文档未提供 source 时的来源名称 */
  inputSource: string;
  inputCaption: string;
  /** 未提供 model 时的提取器名称 */
  modelName: string;
  modelSubtitle: string;
  prevDoc: string;
  nextDoc: string;
  play: string;
  pause: string;
  pager: (index: number, total: number) => string;
  /** 输出卡片计数：命中原文的字段数 / 字段总数 */
  matched: (matched: number, total: number) => string;
  fixed: string;
  fromSource: string;
  notInSource: string;
}

export interface SourceMapBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect">, DataStatusProps {
  model?: SourceMapModel;
  /** 受控的当前文档序号 */
  docIndex?: number;
  /** 非受控的初始文档序号 */
  defaultDocIndex?: number;
  /** 翻页或轮播切换文档时回调 */
  onDocIndexChange?: (index: number) => void;
  /** 受控的自动轮播状态 */
  playing?: boolean;
  /** 非受控的初始自动轮播状态 */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** 受控的选中字段 id，null 表示未选中 */
  selected?: string | null;
  /** 非受控的初始选中字段 */
  defaultSelected?: string | null;
  /** 选中字段变化时回调（点击字段或原文高亮片段） */
  onSelectedChange?: (fieldId: string | null) => void;
  /** 点击输出字段时回调该字段与所在文档 */
  onSelect?: (field: SourceField, doc: SourceMapItem) => void;
  surface?: SourceMapSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<SourceMapLabels>;
}

export type SourceMapProps<TSource = readonly SourceMapItem[]> = SourceMapBaseProps &
  DataSourceProps<readonly SourceMapItem[], TSource>;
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

function InputDocCard(props: InputDocCardProps) {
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

function OutputFieldsCard(props: {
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
export const DEFAULT_SOURCE_MAP_LABELS: SourceMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可溯源的文档",
  inputSource: "输入文档",
  inputCaption: "原文输入",
  modelName: "字段提取器",
  modelSubtitle: "结构化输出",
  prevDoc: "上一份文档",
  nextDoc: "下一份文档",
  play: "自动轮播",
  pause: "暂停轮播",
  pager: (index, total) => `${index} / ${total}`,
  matched: (matched, total) => `${matched}/${total} 来自原文`,
  fixed: "已纠错",
  fromSource: "来自原文",
  notInSource: "未在原文中",
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（允许 null），变更始终回调 onChange */
const useControllable = <T,>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
};
interface TextSegment {
  text: string;
  fieldId?: string;
  toneIdx?: number;
}

function buildHighlightedSegments(doc: SourceMapItem): TextSegment[] {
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

function mapFieldToneIndices(doc: SourceMapItem): Map<string, number> {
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

function HighlightedPaper(props: {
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

function FieldOriginPill({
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
const WIRE_COLORS = [
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
  "var(--ui-conflict)",
  "var(--ui-commit-release)",
  "var(--ui-kept)",
] as const;

interface WireGeom {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  d: string;
  color: string;
}

function measureSourceWires(el: HTMLDivElement, toneMap: Map<string, number>) {
  const root = el.getBoundingClientRect();
  const leftCard = el.querySelector<HTMLElement>("[data-sm-input]");
  const rightCard = el.querySelector<HTMLElement>("[data-sm-output]");
  if (!leftCard || !rightCard)
    return { width: root.width, height: root.height, wires: [] as WireGeom[] };
  const lr = leftCard.getBoundingClientRect();
  const rr = rightCard.getBoundingClientRect();
  const x0 = lr.right - root.left;
  const x1 = rr.left - root.left;
  if (x1 - x0 < 12) return { width: root.width, height: root.height, wires: [] as WireGeom[] };
  const wires: WireGeom[] = [];
  toneMap.forEach((toneIdx, fieldId) => {
    const quoteEl = leftCard.querySelector<HTMLElement>(`[data-sm-quote="${fieldId}"]`);
    const rowEl = rightCard.querySelector<HTMLElement>(`[data-sm-field="${fieldId}"]`);
    if (!quoteEl || !rowEl) return;
    const qr = quoteEl.getBoundingClientRect();
    const fr = rowEl.getBoundingClientRect();
    const y0 = Math.max(lr.top + 52, Math.min(lr.bottom - 14, qr.top + qr.height / 2)) - root.top;
    const y1 = fr.top + fr.height / 2 - root.top;
    const mx = (x0 + x1) / 2;
    wires.push({
      id: fieldId,
      x0,
      y0,
      x1,
      y1,
      d: `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`,
      color: WIRE_COLORS[toneIdx % WIRE_COLORS.length] ?? "var(--ui-trail)",
    });
  });
  return { width: root.width, height: root.height, wires };
}

function useMeasuredWires(gridRef: RefObject<HTMLDivElement | null>, toneMap: Map<string, number>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [wires, setWires] = useState<WireGeom[]>([]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const update = () => {
      const res = measureSourceWires(el, toneMap);
      setSize({ width: res.width, height: res.height });
      setWires(res.wires);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gridRef, toneMap]);

  return { size, wires };
}

function SourceWireItem({
  w,
  index,
  isActive,
  dimmed,
  reduced,
}: {
  w: WireGeom;
  index: number;
  isActive: boolean;
  dimmed: boolean;
  reduced: boolean;
}) {
  return (
    <g opacity={dimmed ? 0.16 : isActive ? 1 : 0.72}>
      <motion.path
        d={w.d}
        fill="none"
        stroke={w.color}
        strokeWidth={isActive ? 2 : 1.35}
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.42, delay: index * 0.06 }}
      />
      <circle
        cx={w.x0}
        cy={w.y0}
        r={3.25}
        fill="var(--ui-card)"
        stroke={w.color}
        strokeWidth={1.5}
      />
      <circle
        cx={w.x1}
        cy={w.y1}
        r={3.25}
        fill="var(--ui-card)"
        stroke={w.color}
        strokeWidth={1.5}
      />
    </g>
  );
}

function SourceMapWires({
  gridRef,
  docId,
  toneMap,
  activeFieldId,
  reduced,
}: {
  gridRef: RefObject<HTMLDivElement | null>;
  docId: string;
  toneMap: Map<string, number>;
  activeFieldId: string | null;
  reduced: boolean;
}) {
  const { size, wires } = useMeasuredWires(gridRef, toneMap);
  if (size.width < 10 || wires.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 z-[2] hidden @min-[42rem]/sm:block"
    >
      {wires.map((w, i) => (
        <SourceWireItem
          dimmed={activeFieldId !== null && activeFieldId !== w.id}
          index={i}
          isActive={activeFieldId === w.id}
          key={`${docId}-${w.id}`}
          reduced={reduced}
          w={w}
        />
      ))}
    </svg>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SourceMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    model: _model,
    docIndex: _docIndex,
    defaultDocIndex: _defaultDocIndex,
    onDocIndexChange: _onDocIndexChange,
    playing: _playing,
    defaultPlaying: _defaultPlaying,
    onPlayingChange: _onPlayingChange,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onSelect: _onSelect,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_DOCS: readonly SourceMapItem[] = [];

function useSourceMapState(props: SourceMapBaseProps, docs: readonly SourceMapItem[]) {
  const total = docs.length;
  const [rawIndex, setDocIndex] = useControllable(
    props.docIndex,
    props.defaultDocIndex ?? 0,
    props.onDocIndexChange,
  );
  const [playing, setPlaying] = useControllable(
    props.playing,
    props.defaultPlaying ?? false,
    props.onPlayingChange,
  );
  const [selectedId, setSelectedId] = useControllable<string | null>(
    props.selected,
    props.defaultSelected ?? null,
    props.onSelectedChange,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const docIndex = total > 0 ? ((rawIndex % total) + total) % total : 0;
  const doc = docs[docIndex];
  const activeFieldId = hoveredId ?? selectedId;
  const step = (delta: number) => setDocIndex((docIndex + delta + total) % total);
  const toggleSelected = (id: string) => setSelectedId(selectedId === id ? null : id);

  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    if (!playing || total <= 1 || activeFieldId) return;
    const timer = window.setInterval(() => stepRef.current(1), 4500);
    return () => window.clearInterval(timer);
  }, [playing, total, activeFieldId]);

  const toneMap = useMemo(
    () => (doc ? mapFieldToneIndices(doc) : new Map<string, number>()),
    [doc],
  );
  return {
    doc,
    docIndex,
    total,
    playing,
    setPlaying,
    activeFieldId,
    setHoveredId,
    toggleSelected,
    step,
    toneMap,
  };
}

interface SourceMapGridProps {
  props: SourceMapBaseProps;
  docs: readonly SourceMapItem[];
  labels: SourceMapLabels;
}

function SourceMapGrid({ props, docs, labels }: SourceMapGridProps) {
  const s = useSourceMapState(props, docs);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const currentDoc = s.doc;
  if (!currentDoc) return null;

  return (
    <div ref={gridRef} data-slot="source-map-grid" className={smGrid}>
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
        docIndex={s.docIndex}
        labels={labels}
        onFocusField={s.toggleSelected}
        onNext={() => s.step(1)}
        onPrev={() => s.step(-1)}
        onTogglePlay={() => s.setPlaying(!s.playing)}
        playing={s.playing}
        totalDocs={s.total}
      />
      <OutputFieldsCard
        activeFieldId={s.activeFieldId}
        doc={currentDoc}
        labels={labels}
        modelName={props.model?.name ?? labels.modelName}
        modelSubtitle={props.model?.subtitle ?? labels.modelSubtitle}
        onActivate={(field) => {
          s.toggleSelected(field.id);
          props.onSelect?.(field, currentDoc);
        }}
        onHover={s.setHoveredId}
        toneMap={s.toneMap}
      />
    </div>
  );
}

export function SourceMap<TSource = readonly SourceMapItem[]>(props: SourceMapProps<TSource>) {
  const docs = useAdaptedData(props) ?? EMPTY_DOCS;
  const status: DataStatus = resolveDataStatus(props.status, docs.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_SOURCE_MAP_LABELS, ...props.labels }), [props.labels]);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="source-map"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(smRoot, props.className)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        <SourceMapGrid props={props} docs={docs} labels={labels} />
      </DataState>
    </div>
  );
}

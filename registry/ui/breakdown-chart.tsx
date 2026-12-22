// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const bcRoot =
  "@container/bc group/bc relative w-full max-w-[35rem] font-sans text-card-foreground";

export const bcFrame = [
  "relative overflow-visible rounded-2xl bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/bc:rounded-[20px] group-data-[surface=classic]/bc:bg-muted/55 group-data-[surface=classic]/bc:p-2 group-data-[surface=classic]/bc:shadow-none",
].join(" ");

export const bcInner = [
  "flex flex-col",
  "group-data-[surface=classic]/bc:rounded-[14px] group-data-[surface=classic]/bc:bg-card group-data-[surface=classic]/bc:ring-1 group-data-[surface=classic]/bc:ring-border/75",
].join(" ");

export const bcPickerBtn = [
  "m-0 flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border/85 bg-card px-2.5 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/bc:rounded-full group-data-[surface=classic]/bc:px-3",
].join(" ");

export const bcMenuPanel =
  "absolute start-0 top-full z-30 mt-1.5 min-w-full rounded-xl border border-border/85 bg-popover p-1 text-popover-foreground shadow-[var(--ui-shadow-md)] focus:outline-none";
export type BreakdownChartSurface = "clean" | "classic";

export type BreakdownRecord = Record<string, string | number>;

export interface BreakdownDimensionValue {
  value: string;
  label?: string;
  color?: string;
  icon?: ReactNode;
}

export interface BreakdownDimension {
  key: string;
  label: string;
  values: readonly (string | BreakdownDimensionValue)[];
}

export interface BreakdownMeasure {
  key: string;
  label: string;
  unit?: string;
  field?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface BreakdownChartData {
  records: readonly BreakdownRecord[];
  dimensions: readonly BreakdownDimension[];
  measures: readonly BreakdownMeasure[];
}

export interface BreakdownSliceSelection {
  sliceKey: string;
  value: string;
  label: string;
  total: number;
}

export interface BreakdownChartLabels extends DataStateLabels {
  title: string;
  measure: string;
  slice: string;
  segment: string;
  none: string;
  showAll: string;
  noSegmentHint: string;
  pickerOptions: (label: string) => string;
  pickerAria: (label: string, current: string) => string;
  barAria: (label: string, value: string, unit: string) => string;
  tooltipTotal: (value: string, unit: string) => string;
  tableAria: (sliceLabel: string) => string;
  legendAria: (segmentLabel: string) => string;
  legendFallback: string;
  measureFallback: string;
  sliceFallback: string;
}

export interface BreakdownChartBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  measure?: string;
  defaultMeasure?: string;
  onMeasureChange?: (key: string) => void;
  slice?: string;
  defaultSlice?: string;
  onSliceChange?: (key: string) => void;
  segment?: string;
  defaultSegment?: string;
  onSegmentChange?: (key: string) => void;
  hiddenSegments?: readonly string[];
  defaultHiddenSegments?: readonly string[];
  onHiddenSegmentsChange?: (segments: string[]) => void;
  onSliceSelect?: (selection: BreakdownSliceSelection) => void;
  surface?: BreakdownChartSurface;
  palette?: readonly string[];
  formatValue?: (value: number) => string;
  labels?: Partial<BreakdownChartLabels>;
}

export type BreakdownChartProps<TSource = BreakdownChartData> = BreakdownChartBaseProps &
  DataSourceProps<BreakdownChartData, TSource>;
interface NormalizedDimVal {
  value: string;
  label: string;
  color: string;
  icon?: ReactNode;
}

interface BreakdownView {
  surface: BreakdownChartSurface;
  reduced: boolean;
  labels: BreakdownChartLabels;
  formatValue: (value: number) => string;
}

export const DEFAULT_BREAKDOWN_CHART_LABELS: BreakdownChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无分布数据",
  title: "工作量分布",
  measure: "指标",
  slice: "分组",
  segment: "堆叠",
  none: "无",
  showAll: "显示全部",
  noSegmentHint: "选择堆叠维度以拆分柱状图",
  pickerOptions: (label) => `${label}选项`,
  pickerAria: (label, current) => `${label}：${current}`,
  barAria: (label, value, unit) => (unit ? `${label}：${value} ${unit}` : `${label}：${value}`),
  tooltipTotal: (value, unit) => (unit ? `共 ${value} ${unit}` : `共 ${value}`),
  tableAria: (sliceLabel) => `${sliceLabel}分布明细`,
  legendAria: (segmentLabel) => `${segmentLabel}——点击显示或隐藏`,
  legendFallback: "图例",
  measureFallback: "数值",
  sliceFallback: "分类",
};

const CLEAN_PALETTE = [
  "var(--ui-destructive)",
  "var(--ui-context-tools)",
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "color-mix(in oklab, var(--ui-foreground) 30%, var(--ui-card))",
  "var(--ui-kept)",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

const CLASSIC_PALETTE = [
  "var(--ui-context-user)",
  "var(--ui-context-file)",
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "color-mix(in oklab, var(--ui-foreground) 30%, var(--ui-card))",
  "var(--ui-kept)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

function normalizeDimValues(
  dim: BreakdownDimension | undefined,
  surface: BreakdownChartSurface,
  customPalette?: readonly string[],
): NormalizedDimVal[] {
  if (!dim) return [];
  const basePalette = surface === "classic" ? CLASSIC_PALETTE : CLEAN_PALETTE;
  const palette = customPalette?.length ? customPalette : basePalette;
  return dim.values.map((entry, idx) => {
    const fallbackColor = palette[idx % palette.length] ?? "var(--ui-trail-strong)";
    if (typeof entry === "string") {
      return { value: entry, label: entry, color: fallbackColor };
    }
    return {
      value: entry.value,
      label: entry.label ?? entry.value,
      color: entry.color ?? fallbackColor,
      icon: entry.icon,
    };
  });
}

interface SliceRowData {
  slice: NormalizedDimVal;
  visibleTotal: number;
  allSegments: {
    seg: NormalizedDimVal;
    value: number;
    hidden: boolean;
  }[];
}

function recordMeasureAmount(rec: BreakdownRecord, measure: BreakdownMeasure): number {
  if (!measure.field) return 1;
  const raw = rec[measure.field];
  return typeof raw === "number" && Number.isFinite(raw) ? Math.max(0, raw) : 0;
}

function accumulateGrid(
  records: readonly BreakdownRecord[],
  sliceKey: string,
  segKey: string | null,
  measure: BreakdownMeasure,
) {
  const totals = new Map<string, number>();
  const cells = new Map<string, number>();
  for (const rec of records) {
    const sv = String(rec[sliceKey] ?? "");
    const amt = recordMeasureAmount(rec, measure);
    totals.set(sv, (totals.get(sv) ?? 0) + amt);
    if (segKey) {
      const cellKey = `${sv}\u0000${String(rec[segKey] ?? "")}`;
      cells.set(cellKey, (cells.get(cellKey) ?? 0) + amt);
    }
  }
  return { totals, cells };
}

function computeBreakdownData(params: {
  records: readonly BreakdownRecord[];
  sliceDim: BreakdownDimension | undefined;
  segmentDim: BreakdownDimension | undefined;
  measure: BreakdownMeasure | undefined;
  hiddenSegments: ReadonlySet<string>;
  surface: BreakdownChartSurface;
  palette?: readonly string[];
}) {
  const { records, sliceDim, segmentDim, measure, hiddenSegments, surface, palette } = params;
  const sliceVals = normalizeDimValues(sliceDim, surface, palette);
  const segVals = normalizeDimValues(segmentDim, surface, palette);
  if (!sliceDim || !measure) {
    return { rows: [] as SliceRowData[], segVals, grandTotal: 0, maxVisible: 10 };
  }

  const { totals, cells } = accumulateGrid(records, sliceDim.key, segmentDim?.key ?? null, measure);
  let grandTotal = 0;
  let maxVisible = 0;

  const rows: SliceRowData[] = sliceVals.map((slice) => {
    if (!segmentDim) {
      const v = Math.round((totals.get(slice.value) ?? 0) * 100) / 100;
      grandTotal += v;
      if (v > maxVisible) maxVisible = v;
      return { slice, visibleTotal: v, allSegments: [] };
    }
    const allSegments = segVals.map((seg) => {
      const value = Math.round((cells.get(`${slice.value}\u0000${seg.value}`) ?? 0) * 100) / 100;
      return { seg, value, hidden: hiddenSegments.has(seg.value) };
    });
    const visibleTotal = allSegments.reduce((sum, s) => sum + (s.hidden ? 0 : s.value), 0);
    grandTotal += visibleTotal;
    if (visibleTotal > maxVisible) maxVisible = visibleTotal;
    return { slice, visibleTotal, allSegments };
  });

  return { rows, segVals, grandTotal, maxVisible };
}

function computeNiceAxis(maxValue: number): { maxTick: number; ticks: number[] } {
  const safeMax = Math.max(1, maxValue);
  const rawStep = safeMax / 5;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const tickCount = Math.max(2, Math.ceil(safeMax / step));
  const maxTick = tickCount * step;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * step);
  return { maxTick, ticks };
}

export function formatBreakdownNum(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  return Number.isInteger(safe)
    ? new Intl.NumberFormat(undefined).format(safe)
    : new Intl.NumberFormat(undefined, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(safe);
}
interface PickerOption {
  value: string;
  label: string;
}

function usePickerDismiss(
  open: boolean,
  ref: RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, onClose]);
}

function handlePickerKey(
  e: KeyboardEvent<HTMLDivElement>,
  count: number,
  activeIdx: number,
  setActiveIdx: (next: number) => void,
  onPickIndex: (idx: number) => void,
) {
  const nav: Record<string, number> = {
    ArrowDown: (activeIdx + 1) % count,
    ArrowUp: (activeIdx - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  if (Object.hasOwn(nav, e.key)) {
    e.preventDefault();
    setActiveIdx(nav[e.key]!);
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    onPickIndex(activeIdx);
  }
}

function PickerOptionRow({
  opt,
  selected,
  highlighted,
  onHover,
  onPick,
}: {
  opt: PickerOption;
  selected: boolean;
  highlighted: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs transition-colors",
        highlighted
          ? "bg-muted font-medium text-foreground"
          : "bg-transparent text-popover-foreground",
      )}
      onClick={onPick}
      onMouseEnter={onHover}
      type="button"
    >
      <span className="truncate">{opt.label}</span>
      {selected ? (
        <Check aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" />
      ) : null}
    </button>
  );
}

interface PickerMenuProps {
  ariaLabel: string;
  options: readonly PickerOption[];
  value: string;
  onSelect: (val: string) => void;
  onClose: () => void;
}

function PickerMenuContent(p: PickerMenuProps) {
  const reduced = Boolean(useReducedMotion());
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      p.options.findIndex((o) => o.value === p.value),
    ),
  );
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const pickAt = (idx: number) => {
    const opt = p.options[idx];
    if (opt) p.onSelect(opt.value);
    p.onClose();
  };

  return (
    <motion.div
      ref={panelRef}
      aria-label={p.ariaLabel}
      tabIndex={-1}
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14, ease: "easeOut" }}
      onKeyDown={(e) => handlePickerKey(e, p.options.length, focusIdx, setFocusIdx, pickAt)}
      className={bcMenuPanel}
    >
      {p.options.map((opt, idx) => (
        <PickerOptionRow
          highlighted={idx === focusIdx}
          key={opt.value}
          onHover={() => setFocusIdx(idx)}
          onPick={() => pickAt(idx)}
          opt={opt}
          selected={opt.value === p.value}
        />
      ))}
    </motion.div>
  );
}

function DimensionPicker({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly PickerOption[];
  labels: BreakdownChartLabels;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value)?.label ?? value;
  usePickerDismiss(open, wrapRef, () => setOpen(false));

  return (
    <div ref={wrapRef} className="relative flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      <button
        aria-expanded={open}
        aria-label={labels.pickerAria(label, current)}
        className={bcPickerBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span className="truncate">{current}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
      <AnimatePresence>
        {open ? (
          <PickerMenuContent
            ariaLabel={labels.pickerOptions(label)}
            onClose={() => setOpen(false)}
            onSelect={onChange}
            options={options}
            value={value}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
function TooltipBreakdownList({
  row,
  unit,
  view,
}: {
  row: SliceRowData;
  unit: string;
  view: BreakdownView;
}) {
  const visibleSegs = row.allSegments
    .filter((s) => !s.hidden && s.value > 0)
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
    .sort((a, b) => b.value - a.value);

  if (visibleSegs.length === 0) {
    return (
      <p className="m-0 mt-1.5 text-[11px] text-muted-foreground">
        {view.labels.tooltipTotal(view.formatValue(row.visibleTotal), unit)}
      </p>
    );
  }
  return (
    <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0 text-[11px]">
      {visibleSegs.map((s) => (
        <li className="flex items-center justify-between gap-2" key={s.seg.value}>
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: s.seg.color }}
            />
            <span className="truncate">{s.seg.label}</span>
          </span>
          <span className="font-medium tabular-nums text-popover-foreground">
            {view.formatValue(s.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BarTooltip({
  row,
  placeLeft,
  unit,
  view,
}: {
  row: SliceRowData;
  placeLeft: boolean;
  unit: string;
  view: BreakdownView;
}) {
  return (
    <motion.output
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "pointer-events-none absolute top-2 z-20 w-40 rounded-xl border border-border/85 bg-popover p-2.5 text-xs text-popover-foreground shadow-[var(--ui-shadow-md)]",
        placeLeft ? "right-full mr-1" : "left-full ml-1",
      )}
      exit={view.reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
      initial={view.reduced ? false : { opacity: 0, y: 4 }}
      transition={view.reduced ? { duration: 0 } : { duration: 0.14 }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5 font-semibold">
        <span className="flex min-w-0 items-center gap-1.5">
          {row.slice.icon ? <span className="shrink-0">{row.slice.icon}</span> : null}
          <span className="truncate">{row.slice.label}</span>
        </span>
        <span className="shrink-0 tabular-nums">{view.formatValue(row.visibleTotal)}</span>
      </div>
      <TooltipBreakdownList row={row} unit={unit} view={view} />
    </motion.output>
  );
}

function BarStackVisual({
  row,
  maxTick,
  classic,
  reduced,
}: {
  row: SliceRowData;
  maxTick: number;
  classic: boolean;
  reduced: boolean;
}) {
  const trans = reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" as const };
  const totalPct = row.visibleTotal > 0 ? Math.max(2, (row.visibleTotal / maxTick) * 100) : 0;
  const visible = row.allSegments.filter((s) => !s.hidden && s.value > 0);
  if (row.allSegments.length === 0) {
    return (
      <motion.span
        animate={{ height: `${totalPct}%` }}
        className={cn("block w-3 bg-trail", !classic && "rounded-t-[5px]")}
        initial={reduced ? false : { height: 0 }}
        transition={trans}
      />
    );
  }
  return (
    <motion.span
      animate={{ height: `${totalPct}%` }}
      className={cn(
        "flex w-3 flex-col-reverse justify-start gap-[1.5px] overflow-hidden",
        !classic && "rounded-t-[5px]",
      )}
      initial={reduced ? false : { height: 0 }}
      transition={trans}
    >
      {visible.map((seg) => (
        <span
          className="block min-h-[2px] w-full"
          key={seg.seg.value}
          style={{ backgroundColor: seg.seg.color, flexBasis: 0, flexGrow: seg.value }}
        />
      ))}
    </motion.span>
  );
}

function SliceAxisLabel({ row, active }: { row: SliceRowData; active: boolean }) {
  if (row.slice.icon) {
    return active ? (
      <span className="inline-flex items-center gap-1 rounded-md border border-border/85 bg-card px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-card-foreground shadow-2xs">
        <span aria-hidden="true">{row.slice.icon}</span>
        <span>{row.slice.label}</span>
      </span>
    ) : (
      <span aria-hidden="true" className="text-muted-foreground">
        {row.slice.icon}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "max-w-full truncate text-[11px]",
        active ? "font-semibold text-card-foreground" : "text-muted-foreground",
      )}
    >
      {row.slice.label}
    </span>
  );
}

interface BarColumnProps {
  row: SliceRowData;
  idx: number;
  totalCols: number;
  maxTick: number;
  unit: string;
  active: boolean;
  dimmed: boolean;
  view: BreakdownView;
  onActivate: () => void;
  onDeactivate: () => void;
  onSelect?: () => void;
}

const BAR_BTN_BASE =
  "m-0 relative flex h-[11.5rem] w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

function BarColumnButton(p: BarColumnProps) {
  const ariaLabel = p.view.labels.barAria(
    p.row.slice.label,
    p.view.formatValue(p.row.visibleTotal),
    p.unit,
  );
  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <button
        aria-label={ariaLabel}
        className={cn(BAR_BTN_BASE, p.dimmed ? "opacity-25" : "opacity-100")}
        onBlur={p.onDeactivate}
        onClick={p.onSelect}
        onFocus={p.onActivate}
        onMouseEnter={p.onActivate}
        onMouseLeave={p.onDeactivate}
        type="button"
      >
        {p.active && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-7 rounded-t-md bg-muted/55"
          />
        )}
        <span className="relative z-[1] flex h-full w-full items-end justify-center">
          <BarStackVisual
            classic={p.view.surface === "classic"}
            maxTick={p.maxTick}
            reduced={p.view.reduced}
            row={p.row}
          />
        </span>
      </button>
      <div className="relative mt-2 flex h-6 items-center justify-center">
        <SliceAxisLabel active={p.active} row={p.row} />
      </div>
      <AnimatePresence>
        {p.active && (
          <BarTooltip
            placeLeft={p.idx >= Math.ceil(p.totalCols / 2)}
            row={p.row}
            unit={p.unit}
            view={p.view}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PlotGridLines({
  ticks,
  maxTick,
  view,
}: {
  ticks: readonly number[];
  maxTick: number;
  view: BreakdownView;
}) {
  const classic = view.surface === "classic";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[11.5rem]">
      {ticks.map((tick) => (
        <div
          className="absolute inset-x-0 flex translate-y-1/2 items-center gap-2"
          key={tick}
          style={{ bottom: `${(tick / maxTick) * 100}%` }}
        >
          <span
            className={cn(
              "block min-w-0 flex-1 border-t",
              tick === 0
                ? "border-border/80"
                : classic
                  ? "border-dashed border-border/65"
                  : "border-border/45",
            )}
          />
          <span className="w-7 shrink-0 text-right text-[10.5px] leading-none tabular-nums text-muted-foreground">
            {view.formatValue(tick)}
          </span>
        </div>
      ))}
    </div>
  );
}

function BreakdownPlot({
  rows,
  maxVisible,
  unit,
  activeSlice,
  view,
  onHoverSlice,
  onSelectRow,
}: {
  rows: readonly SliceRowData[];
  maxVisible: number;
  unit: string;
  activeSlice: string | null;
  view: BreakdownView;
  onHoverSlice: (sliceVal: string | null) => void;
  onSelectRow?: (row: SliceRowData) => void;
}) {
  const { maxTick, ticks } = computeNiceAxis(maxVisible);

  return (
    <div data-slot="breakdown-plot" className="relative px-4 pt-3 pb-2">
      <div className="relative pr-9">
        <PlotGridLines maxTick={maxTick} ticks={ticks} view={view} />
        <div className="relative z-[1] flex items-end justify-between gap-1">
          {rows.map((row, idx) => (
            <BarColumnButton
              active={activeSlice === row.slice.value}
              dimmed={activeSlice !== null && activeSlice !== row.slice.value}
              idx={idx}
              key={row.slice.value}
              maxTick={maxTick}
              onActivate={() => onHoverSlice(row.slice.value)}
              onDeactivate={() => onHoverSlice(null)}
              onSelect={onSelectRow ? () => onSelectRow(row) : undefined}
              row={row}
              totalCols={rows.length}
              unit={unit}
              view={view}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
const EMPTY_BREAKDOWN_DATA: BreakdownChartData = {
  records: [],
  dimensions: [],
  measures: [],
};

function isBreakdownEmpty(adapted: BreakdownChartData | undefined): boolean {
  return (
    !adapted ||
    adapted.records.length === 0 ||
    adapted.dimensions.length === 0 ||
    adapted.measures.length === 0
  );
}

function stripChartProps<TSource>(raw: BreakdownChartProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    measure: _m,
    defaultMeasure: _dm,
    onMeasureChange: _omc,
    slice: _sl,
    defaultSlice: _ds,
    onSliceChange: _osc,
    segment: _sg,
    defaultSegment: _dg,
    onSegmentChange: _ogc,
    hiddenSegments: _hs,
    defaultHiddenSegments: _dhs,
    onHiddenSegmentsChange: _ohsc,
    onSliceSelect: _oss,
    surface: _sf,
    palette: _pl,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useControllableKey(
  controlled: string | undefined,
  initial: string,
  fallback: string,
  onChange?: (next: string) => void,
) {
  const [inner, setInner] = useState(initial);
  const value = controlled ?? (inner || fallback);
  const set = (next: string) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, set] as const;
}

function useHiddenSegmentsState(raw: BreakdownChartBaseProps) {
  const [innerHidden, setInnerHidden] = useState<string[]>(() => [
    ...(raw.defaultHiddenSegments ?? []),
  ]);
  const hiddenList = raw.hiddenSegments ?? innerHidden;
  const hiddenSegments = useMemo(() => new Set(hiddenList), [hiddenList]);
  const commitHidden = (next: string[]) => {
    if (raw.hiddenSegments === undefined) setInnerHidden(next);
    raw.onHiddenSegmentsChange?.(next);
  };
  const toggleSegment = (val: string) => {
    const next = hiddenSegments.has(val)
      ? hiddenList.filter((item) => item !== val)
      : [...hiddenList, val];
    commitHidden(next);
  };
  return { hiddenSegments, commitHidden, toggleSegment, showAll: () => commitHidden([]) };
}

function useBreakdownState(raw: BreakdownChartBaseProps, dataset: BreakdownChartData) {
  const firstMeasure = dataset.measures[0]?.key ?? "";
  const firstSlice = dataset.dimensions[0]?.key ?? "";
  const secondDim = dataset.dimensions[1]?.key ?? "none";

  const [measureKey, changeMeasure] = useControllableKey(
    raw.measure,
    raw.defaultMeasure ?? firstMeasure,
    firstMeasure,
    raw.onMeasureChange,
  );
  const [sliceKey, setSliceKey] = useControllableKey(
    raw.slice,
    raw.defaultSlice ?? firstSlice,
    firstSlice,
    raw.onSliceChange,
  );
  const [segmentKey, setSegmentKey] = useControllableKey(
    raw.segment,
    raw.defaultSegment ?? secondDim,
    secondDim,
    raw.onSegmentChange,
  );
  const [activeSlice, setActiveSlice] = useState<string | null>(null);
  const { hiddenSegments, commitHidden, toggleSegment, showAll } = useHiddenSegmentsState(raw);

  const changeSegment = (next: string) => {
    setSegmentKey(next);
    commitHidden([]);
  };
  const changeSlice = (next: string) => {
    setSliceKey(next);
    setActiveSlice(null);
    if (next === segmentKey) changeSegment("none");
  };

  return {
    measureKey,
    changeMeasure,
    sliceKey,
    changeSlice,
    segmentKey,
    changeSegment,
    hiddenSegments,
    toggleSegment,
    showAll,
    activeSlice,
    setActiveSlice,
  };
}

function useBreakdownComputed(
  dataset: BreakdownChartData,
  state: ReturnType<typeof useBreakdownState>,
  view: BreakdownView,
  palette?: readonly string[],
) {
  const measure = dataset.measures.find((m) => m.key === state.measureKey) ?? dataset.measures[0];
  const sliceDim =
    dataset.dimensions.find((d) => d.key === state.sliceKey) ?? dataset.dimensions[0];
  const segmentDim =
    state.segmentKey === "none"
      ? undefined
      : dataset.dimensions.find((d) => d.key === state.segmentKey);
  const data = useMemo(
    () =>
      computeBreakdownData({
        records: dataset.records,
        sliceDim,
        segmentDim,
        measure,
        hiddenSegments: state.hiddenSegments,
        surface: view.surface,
        palette,
      }),
    [dataset.records, sliceDim, segmentDim, measure, state.hiddenSegments, view.surface, palette],
  );
  return { measure, sliceDim, segmentDim, data };
}
function BreakdownTableHead({
  sliceLabel,
  measureLabel,
  segVals,
  hiddenSegments,
  classic,
}: {
  sliceLabel: string;
  measureLabel: string;
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  classic: boolean;
}) {
  const thBase = cn(
    "py-2 font-medium text-muted-foreground whitespace-nowrap",
    classic ? "text-[11px]" : "text-[10.5px] tracking-wider uppercase",
  );
  return (
    <thead>
      <tr className="border-b border-border/70">
        <th className={cn(thBase, "pr-2 pl-4 text-left")}>{sliceLabel}</th>
        <th className={cn(thBase, "px-2 text-right")}>{measureLabel}</th>
        {segVals.map((seg) => {
          const hidden = hiddenSegments.has(seg.value);
          return (
            <th
              className={cn(thBase, "px-2 text-right last:pr-4", hidden && "line-through")}
              key={seg.value}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mr-1 inline-block size-2 rounded-[2px] align-middle",
                  hidden && "opacity-35",
                )}
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

function TableSliceRow({
  row,
  active,
  formatValue,
  onEnter,
  onLeave,
}: {
  row: SliceRowData;
  active: boolean;
  formatValue: (value: number) => string;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <tr
      className={cn(
        "border-b border-border/55 transition-colors last:border-b-0",
        active ? "bg-muted/65" : "hover:bg-muted/35",
      )}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <td className="py-2 pr-2 pl-4 font-medium whitespace-nowrap text-card-foreground">
        {row.slice.icon ? (
          <span aria-hidden="true" className="mr-2 inline-flex align-middle">
            {row.slice.icon}
          </span>
        ) : null}
        {row.slice.label}
      </td>
      <td className="px-2 py-2 text-right font-semibold tabular-nums text-card-foreground">
        {formatValue(row.visibleTotal)}
      </td>
      {row.allSegments.map((s) => (
        <td
          className={cn(
            "px-2 py-2 text-right tabular-nums text-muted-foreground last:pr-4",
            s.hidden && "line-through",
          )}
          key={s.seg.value}
        >
          {formatValue(s.value)}
        </td>
      ))}
    </tr>
  );
}

interface BreakdownLinkedTableProps {
  sliceLabel: string;
  measureLabel: string;
  rows: readonly SliceRowData[];
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  activeSlice: string | null;
  view: BreakdownView;
  onHoverSlice: (val: string | null) => void;
}

function BreakdownLinkedTable(p: BreakdownLinkedTableProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整明细列
      tabIndex={0}
      data-slot="breakdown-table"
      className="overflow-x-auto border-t border-border/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table
        aria-label={p.view.labels.tableAria(p.sliceLabel)}
        className="w-full border-collapse text-xs"
      >
        <BreakdownTableHead
          classic={p.view.surface === "classic"}
          hiddenSegments={p.hiddenSegments}
          measureLabel={p.measureLabel}
          segVals={p.segVals}
          sliceLabel={p.sliceLabel}
        />
        <tbody>
          {p.rows.map((row) => (
            <TableSliceRow
              active={p.activeSlice === row.slice.value}
              formatValue={p.view.formatValue}
              key={row.slice.value}
              onEnter={() => p.onHoverSlice(row.slice.value)}
              onLeave={() => p.onHoverSlice(null)}
              row={row}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LegendChipButton({
  seg,
  visible,
  onToggle,
}: {
  seg: NormalizedDimVal;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-pressed={visible}
      className={cn(
        "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-1.5 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        visible
          ? "bg-transparent font-medium text-card-foreground hover:bg-muted/60"
          : "bg-muted/60 text-muted-foreground line-through hover:bg-muted",
      )}
      onClick={onToggle}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn("inline-block size-2 rounded-[2px]", !visible && "opacity-35")}
        style={{ backgroundColor: seg.color }}
      />
      <span>{seg.label}</span>
    </button>
  );
}

interface LegendFooterProps {
  segmentLabel?: string;
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  classic: boolean;
  labels: BreakdownChartLabels;
  onToggleSegment: (val: string) => void;
  onShowAll: () => void;
}

function BreakdownLegendFooter(p: LegendFooterProps) {
  const wrapCls = cn(
    "flex flex-wrap items-center justify-between gap-2 text-xs",
    p.classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-2.5",
  );
  if (p.segVals.length === 0) {
    return (
      <div data-slot="breakdown-legend" className={wrapCls}>
        <span className="text-muted-foreground">{p.labels.noSegmentHint}</span>
      </div>
    );
  }
  return (
    <div data-slot="breakdown-legend" className={wrapCls}>
      <div
        aria-label={p.labels.legendAria(p.segmentLabel ?? p.labels.legendFallback)}
        className="flex flex-wrap items-center gap-2"
      >
        {p.segVals.map((seg) => (
          <LegendChipButton
            key={seg.value}
            onToggle={() => p.onToggleSegment(seg.value)}
            seg={seg}
            visible={!p.hiddenSegments.has(seg.value)}
          />
        ))}
      </div>
      {p.hiddenSegments.size > 0 ? (
        <button
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1.5 py-0.5 text-xs font-medium text-card-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={p.onShowAll}
          type="button"
        >
          {p.labels.showAll}
        </button>
      ) : null}
    </div>
  );
}
function ChartHeaderBar({
  titleId,
  title,
  grandTotal,
  unit,
  showTotal,
  view,
}: {
  titleId: string;
  title: ReactNode;
  grandTotal: number;
  unit?: string;
  showTotal: boolean;
  view: BreakdownView;
}) {
  const classic = view.surface === "classic";
  return (
    <div
      data-slot="breakdown-header"
      className={cn(
        "flex items-baseline justify-between gap-2",
        classic ? "px-2.5 pt-1 pb-2" : "px-4 pt-4 pb-1",
      )}
    >
      <p
        id={titleId}
        className="m-0 text-[15px] leading-6 font-semibold tracking-tight text-card-foreground"
      >
        {title}
      </p>
      {showTotal ? (
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <strong className="text-sm font-semibold text-card-foreground">
            {view.formatValue(grandTotal)}
          </strong>
          {unit ? <span className="text-xs text-muted-foreground">{unit}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

function PickerToolbar({
  dataset,
  state,
  view,
}: {
  dataset: BreakdownChartData;
  state: ReturnType<typeof useBreakdownState>;
  view: BreakdownView;
}) {
  const measureOpts = dataset.measures.map((m) => ({ value: m.key, label: m.label }));
  const sliceOpts = dataset.dimensions.map((d) => ({ value: d.key, label: d.label }));
  const segmentOpts = [
    { value: "none", label: view.labels.none },
    ...dataset.dimensions
      .filter((d) => d.key !== state.sliceKey)
      .map((d) => ({ value: d.key, label: d.label })),
  ];

  return (
    <div
      data-slot="breakdown-toolbar"
      className="grid grid-cols-1 gap-2.5 px-4 pt-2.5 pb-1 @min-[24rem]/bc:grid-cols-3"
    >
      <DimensionPicker
        label={view.labels.measure}
        labels={view.labels}
        onChange={state.changeMeasure}
        options={measureOpts}
        value={state.measureKey}
      />
      <DimensionPicker
        label={view.labels.slice}
        labels={view.labels}
        onChange={state.changeSlice}
        options={sliceOpts}
        value={state.sliceKey}
      />
      <DimensionPicker
        label={view.labels.segment}
        labels={view.labels}
        onChange={state.changeSegment}
        options={segmentOpts}
        value={state.segmentKey}
      />
    </div>
  );
}

function BreakdownChartBody({
  dataset,
  state,
  computed,
  view,
  onSliceSelect,
}: {
  dataset: BreakdownChartData;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
  view: BreakdownView;
  onSliceSelect?: (selection: BreakdownSliceSelection) => void;
}) {
  const { measure, sliceDim, data } = computed;
  const handleSelectRow = onSliceSelect
    ? (row: SliceRowData) =>
        onSliceSelect({
          sliceKey: sliceDim?.key ?? state.sliceKey,
          value: row.slice.value,
          label: row.slice.label,
          total: row.visibleTotal,
        })
    : undefined;
  return (
    <>
      <PickerToolbar dataset={dataset} state={state} view={view} />
      <BreakdownPlot
        activeSlice={state.activeSlice}
        maxVisible={data.maxVisible}
        onHoverSlice={state.setActiveSlice}
        onSelectRow={handleSelectRow}
        rows={data.rows}
        unit={measure?.unit ?? ""}
        view={view}
      />
      <BreakdownLinkedTable
        activeSlice={state.activeSlice}
        hiddenSegments={state.hiddenSegments}
        measureLabel={measure?.label ?? view.labels.measureFallback}
        onHoverSlice={state.setActiveSlice}
        rows={data.rows}
        segVals={data.segVals}
        sliceLabel={sliceDim?.label ?? view.labels.sliceFallback}
        view={view}
      />
    </>
  );
}

function useBreakdownView(raw: BreakdownChartBaseProps): BreakdownView {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_BREAKDOWN_CHART_LABELS, ...raw.labels }),
    [raw.labels],
  );
  return { surface, reduced, labels, formatValue: raw.formatValue ?? formatBreakdownNum };
}

interface BreakdownFrameProps {
  raw: BreakdownChartBaseProps;
  dataset: BreakdownChartData;
  status: DataStatus;
  titleId: string;
  view: BreakdownView;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
}

function BreakdownDataRegion(p: BreakdownFrameProps) {
  return (
    <div className={cn(p.status !== "success" && "px-4 py-4")}>
      <DataState
        status={p.status}
        error={p.raw.error}
        onRetry={p.raw.onRetry}
        loadingState={p.raw.loadingState}
        emptyState={p.raw.emptyState}
        errorState={p.raw.errorState}
        labels={p.view.labels}
        skeletonRows={5}
      >
        <BreakdownChartBody
          computed={p.computed}
          dataset={p.dataset}
          onSliceSelect={p.raw.onSliceSelect}
          state={p.state}
          view={p.view}
        />
      </DataState>
    </div>
  );
}

function BreakdownFrame(p: BreakdownFrameProps) {
  const classic = p.view.surface === "classic";
  const settled = p.status === "success";
  const header = (
    <ChartHeaderBar
      grandTotal={p.computed.data.grandTotal}
      showTotal={settled}
      title={p.raw.title ?? p.view.labels.title}
      titleId={p.titleId}
      unit={p.computed.measure?.unit}
      view={p.view}
    />
  );
  const legend = settled ? (
    <BreakdownLegendFooter
      classic={classic}
      hiddenSegments={p.state.hiddenSegments}
      labels={p.view.labels}
      onShowAll={p.state.showAll}
      onToggleSegment={p.state.toggleSegment}
      segVals={p.computed.data.segVals}
      segmentLabel={p.computed.segmentDim?.label}
    />
  ) : null;

  return (
    <div className={bcFrame}>
      {classic ? header : null}
      <div className={bcInner}>
        {!classic ? header : null}
        <BreakdownDataRegion {...p} />
        {!classic ? legend : null}
      </div>
      {classic ? legend : null}
    </div>
  );
}

export function BreakdownChart<TSource = BreakdownChartData>(raw: BreakdownChartProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isBreakdownEmpty(adapted));
  const dataset = adapted ?? EMPTY_BREAKDOWN_DATA;
  const titleId = useId();
  const view = useBreakdownView(raw);
  const state = useBreakdownState(raw, dataset);
  const computed = useBreakdownComputed(dataset, state, view, raw.palette);

  return (
    <div
      {...stripChartProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(bcRoot, raw.className)}
      data-slot="breakdown-chart"
      data-surface={view.surface}
      data-status={status}
    >
      <BreakdownFrame
        computed={computed}
        dataset={dataset}
        raw={raw}
        state={state}
        status={status}
        titleId={titleId}
        view={view}
      />
    </div>
  );
}

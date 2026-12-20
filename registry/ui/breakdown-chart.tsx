// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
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
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export interface BreakdownChartProps extends Omit<ComponentProps<"div">, "children"> {
  records: readonly BreakdownRecord[];
  dimensions: readonly BreakdownDimension[];
  measures: readonly BreakdownMeasure[];
  title?: string;
  defaultMeasure?: string;
  defaultSlice?: string;
  defaultSegment?: string;
  surface?: BreakdownChartSurface;
}
interface NormalizedDimVal {
  value: string;
  label: string;
  color: string;
  icon?: ReactNode;
}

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
): NormalizedDimVal[] {
  if (!dim) return [];
  const palette = surface === "classic" ? CLASSIC_PALETTE : CLEAN_PALETTE;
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
}) {
  const { records, sliceDim, segmentDim, measure, hiddenSegments, surface } = params;
  const sliceVals = normalizeDimValues(sliceDim, surface);
  const segVals = normalizeDimValues(segmentDim, surface);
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

function formatBreakdownNum(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  return Number.isInteger(safe) ? safe.toLocaleString("en-US") : safe.toFixed(1);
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
  label: string;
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
      aria-label={`${p.label}选项`}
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
  onChange,
}: {
  label: string;
  value: string;
  options: readonly PickerOption[];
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
        aria-label={`${label}：${current}`}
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
            label={label}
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
function TooltipBreakdownList({ row, unit }: { row: SliceRowData; unit: string }) {
  const visibleSegs = row.allSegments
    .filter((s) => !s.hidden && s.value > 0)
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
    .sort((a, b) => b.value - a.value);

  if (visibleSegs.length === 0) {
    return (
      <p className="m-0 mt-1.5 text-[11px] text-muted-foreground">
        共 {formatBreakdownNum(row.visibleTotal)} {unit}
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
            {formatBreakdownNum(s.value)}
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
  reduced,
}: {
  row: SliceRowData;
  placeLeft: boolean;
  unit: string;
  reduced: boolean;
}) {
  return (
    <motion.output
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "pointer-events-none absolute top-2 z-20 w-40 rounded-xl border border-border/85 bg-popover p-2.5 text-xs text-popover-foreground shadow-[var(--ui-shadow-md)]",
        placeLeft ? "right-full mr-1" : "left-full ml-1",
      )}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
      initial={reduced ? false : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14 }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5 font-semibold">
        <span className="flex min-w-0 items-center gap-1.5">
          {row.slice.icon ? <span className="shrink-0">{row.slice.icon}</span> : null}
          <span className="truncate">{row.slice.label}</span>
        </span>
        <span className="shrink-0 tabular-nums">{formatBreakdownNum(row.visibleTotal)}</span>
      </div>
      <TooltipBreakdownList row={row} unit={unit} />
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
  classic: boolean;
  reduced: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}

function BarColumnButton(p: BarColumnProps) {
  const ariaLabel = p.unit
    ? `${p.row.slice.label}：${formatBreakdownNum(p.row.visibleTotal)} ${p.unit}`
    : `${p.row.slice.label}：${formatBreakdownNum(p.row.visibleTotal)}`;

  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <button
        aria-label={ariaLabel}
        className={cn(
          "m-0 relative flex h-[11.5rem] w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.dimmed ? "opacity-25" : "opacity-100",
        )}
        onBlur={p.onDeactivate}
        onFocus={p.onActivate}
        onMouseEnter={p.onActivate}
        onMouseLeave={p.onDeactivate}
        type="button"
      >
        {p.active ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-7 rounded-t-md bg-muted/55"
          />
        ) : null}
        <span className="relative z-[1] flex h-full w-full items-end justify-center">
          <BarStackVisual classic={p.classic} maxTick={p.maxTick} reduced={p.reduced} row={p.row} />
        </span>
      </button>
      <div className="relative mt-2 flex h-6 items-center justify-center">
        <SliceAxisLabel active={p.active} row={p.row} />
      </div>
      <AnimatePresence>
        {p.active ? (
          <BarTooltip
            placeLeft={p.idx >= Math.ceil(p.totalCols / 2)}
            reduced={p.reduced}
            row={p.row}
            unit={p.unit}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function PlotGridLines({
  ticks,
  maxTick,
  classic,
}: {
  ticks: readonly number[];
  maxTick: number;
  classic: boolean;
}) {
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
            {formatBreakdownNum(tick)}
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
  surface,
  reduced,
  onHoverSlice,
}: {
  rows: readonly SliceRowData[];
  maxVisible: number;
  unit: string;
  activeSlice: string | null;
  surface: BreakdownChartSurface;
  reduced: boolean;
  onHoverSlice: (sliceVal: string | null) => void;
}) {
  const { maxTick, ticks } = computeNiceAxis(maxVisible);
  const classic = surface === "classic";

  return (
    <div className="relative px-4 pt-3 pb-2">
      <div className="relative pr-9">
        <PlotGridLines classic={classic} maxTick={maxTick} ticks={ticks} />
        <div className="relative z-[1] flex items-end justify-between gap-1">
          {rows.map((row, idx) => (
            <BarColumnButton
              active={activeSlice === row.slice.value}
              classic={classic}
              dimmed={activeSlice !== null && activeSlice !== row.slice.value}
              idx={idx}
              key={row.slice.value}
              maxTick={maxTick}
              onActivate={() => onHoverSlice(row.slice.value)}
              onDeactivate={() => onHoverSlice(null)}
              reduced={reduced}
              row={row}
              totalCols={rows.length}
              unit={unit}
            />
          ))}
        </div>
      </div>
    </div>
  );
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
  onEnter,
  onLeave,
}: {
  row: SliceRowData;
  active: boolean;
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
        {formatBreakdownNum(row.visibleTotal)}
      </td>
      {row.allSegments.map((s) => (
        <td
          className={cn(
            "px-2 py-2 text-right tabular-nums text-muted-foreground last:pr-4",
            s.hidden && "line-through",
          )}
          key={s.seg.value}
        >
          {formatBreakdownNum(s.value)}
        </td>
      ))}
    </tr>
  );
}

function BreakdownLinkedTable({
  sliceLabel,
  measureLabel,
  rows,
  segVals,
  hiddenSegments,
  activeSlice,
  surface,
  onHoverSlice,
}: {
  sliceLabel: string;
  measureLabel: string;
  rows: readonly SliceRowData[];
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  activeSlice: string | null;
  surface: BreakdownChartSurface;
  onHoverSlice: (val: string | null) => void;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整明细列
      tabIndex={0}
      className="overflow-x-auto border-t border-border/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table aria-label={`${sliceLabel}分布明细`} className="w-full border-collapse text-xs">
        <BreakdownTableHead
          classic={surface === "classic"}
          hiddenSegments={hiddenSegments}
          measureLabel={measureLabel}
          segVals={segVals}
          sliceLabel={sliceLabel}
        />
        <tbody>
          {rows.map((row) => (
            <TableSliceRow
              active={activeSlice === row.slice.value}
              key={row.slice.value}
              onEnter={() => onHoverSlice(row.slice.value)}
              onLeave={() => onHoverSlice(null)}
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
        "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-1.5 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
      <div className={wrapCls}>
        <span className="text-muted-foreground">选择堆叠维度以拆分柱状图</span>
      </div>
    );
  }
  return (
    <div className={wrapCls}>
      <div
        aria-label={`${p.segmentLabel ?? "图例"}——点击显示或隐藏`}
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
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1.5 py-0.5 text-xs font-medium text-card-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={p.onShowAll}
          type="button"
        >
          显示全部
        </button>
      ) : null}
    </div>
  );
}
function stripChartProps(raw: BreakdownChartProps) {
  const {
    records: _r,
    dimensions: _d,
    measures: _m,
    title: _t,
    defaultMeasure: _dm,
    defaultSlice: _ds,
    defaultSegment: _dg,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useBreakdownState(raw: BreakdownChartProps) {
  const firstMeasure = raw.measures[0]?.key ?? "";
  const firstSlice = raw.dimensions[0]?.key ?? "";
  const secondDim = raw.dimensions[1]?.key ?? "none";

  const [measureKey, setMeasureKey] = useState(raw.defaultMeasure ?? firstMeasure);
  const [sliceKey, setSliceKey] = useState(raw.defaultSlice ?? firstSlice);
  const [segmentKey, setSegmentKey] = useState(raw.defaultSegment ?? secondDim);
  const [hiddenSegments, setHiddenSegments] = useState<Set<string>>(() => new Set());
  const [activeSlice, setActiveSlice] = useState<string | null>(null);

  const changeSlice = (next: string) => {
    setSliceKey(next);
    setActiveSlice(null);
    if (next === segmentKey) {
      setSegmentKey("none");
      setHiddenSegments(new Set());
    }
  };
  const changeSegment = (next: string) => {
    setSegmentKey(next);
    setHiddenSegments(new Set());
  };
  const toggleSegment = (val: string) => {
    setHiddenSegments((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };
  const showAll = () => setHiddenSegments(new Set());

  return {
    measureKey,
    setMeasureKey,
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
  raw: BreakdownChartProps,
  state: ReturnType<typeof useBreakdownState>,
  surface: BreakdownChartSurface,
) {
  const measure = raw.measures.find((m) => m.key === state.measureKey) ?? raw.measures[0];
  const sliceDim = raw.dimensions.find((d) => d.key === state.sliceKey) ?? raw.dimensions[0];
  const segmentDim =
    state.segmentKey === "none"
      ? undefined
      : raw.dimensions.find((d) => d.key === state.segmentKey);
  const data = useMemo(
    () =>
      computeBreakdownData({
        records: raw.records,
        sliceDim,
        segmentDim,
        measure,
        hiddenSegments: state.hiddenSegments,
        surface,
      }),
    [raw.records, sliceDim, segmentDim, measure, state.hiddenSegments, surface],
  );
  return { measure, sliceDim, segmentDim, data };
}

function ChartHeaderBar({
  title,
  grandTotal,
  unit,
  classic,
}: {
  title: string;
  grandTotal: number;
  unit?: string;
  classic: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-2",
        classic ? "px-2.5 pt-1 pb-2" : "px-4 pt-4 pb-1",
      )}
    >
      <p className="m-0 text-[15px] leading-6 font-semibold tracking-tight text-card-foreground">
        {title}
      </p>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <strong className="text-sm font-semibold text-card-foreground">
          {formatBreakdownNum(grandTotal)}
        </strong>
        {unit ? <span className="text-xs text-muted-foreground">{unit}</span> : null}
      </div>
    </div>
  );
}

function PickerToolbar({
  raw,
  state,
}: {
  raw: BreakdownChartProps;
  state: ReturnType<typeof useBreakdownState>;
}) {
  const measureOpts = raw.measures.map((m) => ({ value: m.key, label: m.label }));
  const sliceOpts = raw.dimensions.map((d) => ({ value: d.key, label: d.label }));
  const segmentOpts = [
    { value: "none", label: "无" },
    ...raw.dimensions
      .filter((d) => d.key !== state.sliceKey)
      .map((d) => ({ value: d.key, label: d.label })),
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5 px-4 pt-2.5 pb-1 @min-[24rem]/bc:grid-cols-3">
      <DimensionPicker
        label="指标"
        onChange={state.setMeasureKey}
        options={measureOpts}
        value={state.measureKey}
      />
      <DimensionPicker
        label="分组"
        onChange={state.changeSlice}
        options={sliceOpts}
        value={state.sliceKey}
      />
      <DimensionPicker
        label="堆叠"
        onChange={state.changeSegment}
        options={segmentOpts}
        value={state.segmentKey}
      />
    </div>
  );
}

function BreakdownChartBody({
  raw,
  state,
  computed,
  surface,
  reduced,
}: {
  raw: BreakdownChartProps;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
  surface: BreakdownChartSurface;
  reduced: boolean;
}) {
  const { measure, sliceDim, data } = computed;
  return (
    <>
      <PickerToolbar raw={raw} state={state} />
      <BreakdownPlot
        activeSlice={state.activeSlice}
        maxVisible={data.maxVisible}
        onHoverSlice={state.setActiveSlice}
        reduced={reduced}
        rows={data.rows}
        surface={surface}
        unit={measure?.unit ?? ""}
      />
      <BreakdownLinkedTable
        activeSlice={state.activeSlice}
        hiddenSegments={state.hiddenSegments}
        measureLabel={measure?.label ?? "数值"}
        onHoverSlice={state.setActiveSlice}
        rows={data.rows}
        segVals={data.segVals}
        sliceLabel={sliceDim?.label ?? "分类"}
        surface={surface}
      />
    </>
  );
}

export function BreakdownChart(raw: BreakdownChartProps) {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const title = raw.title ?? "工作量分布";
  const state = useBreakdownState(raw);
  const computed = useBreakdownComputed(raw, state, surface);
  const header = (
    <ChartHeaderBar
      classic={classic}
      grandTotal={computed.data.grandTotal}
      title={title}
      unit={computed.measure?.unit}
    />
  );
  const legend = (
    <BreakdownLegendFooter
      classic={classic}
      hiddenSegments={state.hiddenSegments}
      onShowAll={state.showAll}
      onToggleSegment={state.toggleSegment}
      segVals={computed.data.segVals}
      segmentLabel={computed.segmentDim?.label}
    />
  );

  return (
    <div
      {...stripChartProps(raw)}
      className={cn(bcRoot, raw.className)}
      data-slot="breakdown-chart"
      data-surface={surface}
    >
      <div className={bcFrame}>
        {classic ? header : null}
        <div className={bcInner}>
          {!classic ? header : null}
          <BreakdownChartBody
            computed={computed}
            raw={raw}
            reduced={reduced}
            state={state}
            surface={surface}
          />
          {!classic ? legend : null}
        </div>
        {classic ? legend : null}
      </div>
    </div>
  );
}

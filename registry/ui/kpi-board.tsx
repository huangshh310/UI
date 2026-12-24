// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Box, Calendar, Check, ChevronDown, ListFilter, SlidersHorizontal } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const kpiBoardRootClass = (className?: string): string =>
  cn(
    "@container/kb relative box-border flex w-full max-w-[960px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    className,
  );

export const kpiBoardGridClass = (surface: KpiBoardSurface): string =>
  cn("grid grid-cols-1 @[600px]/kb:grid-cols-6", surface === "classic" ? "gap-2" : "gap-3");

export const kpiBoardTitleClass = (surface: KpiBoardSurface): string =>
  cn(
    "m-0 text-foreground",
    surface === "classic"
      ? "text-[17px] leading-6 font-semibold tracking-[-0.015em]"
      : "text-[15px] leading-6 font-medium tracking-[-0.01em]",
  );

export const kpiBoardCardClass = (surface: KpiBoardSurface, extra?: string): string =>
  cn(
    "relative box-border flex min-w-0 flex-col bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[20px] border border-border p-5 shadow-xs"
      : "rounded-[10px] px-4 pt-3.5 pb-4 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    extra,
  );

export const kpiBoardValueClass = (surface: KpiBoardSurface, small = false): string => {
  if (small) {
    return cn(
      "m-0 truncate font-medium tracking-[-0.015em] text-foreground tabular-nums",
      surface === "classic" ? "text-[22px] leading-7 font-semibold" : "text-xl leading-7",
    );
  }
  return cn(
    "m-0 truncate tracking-[-0.015em] text-foreground tabular-nums",
    surface === "classic"
      ? "text-[28px] leading-[34px] font-semibold"
      : "text-2xl leading-8 font-medium",
  );
};

export const kpiBoardDeltaClass = (surface: KpiBoardSurface, good: boolean): string => {
  if (surface === "classic") {
    return cn(
      "inline-flex items-center gap-1 text-[13px] leading-5 font-semibold tabular-nums",
      good ? "text-success" : "text-destructive",
    );
  }
  return cn(
    "inline-flex h-5 items-center gap-1 rounded-[5px] px-1.5 text-xs leading-4 font-medium tabular-nums",
    good ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
  );
};

export const kpiBoardPickerBtnClass = (surface: KpiBoardSurface): string =>
  cn(
    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150",
    "hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "rounded-lg border border-border shadow-xs"
      : "rounded-md shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]",
  );

export const kpiBoardActionBtnClass = (surface: KpiBoardSurface, full = false): string =>
  cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 bg-card font-medium text-foreground transition-colors duration-150",
    "hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    full ? "h-8 w-full rounded-lg text-xs" : "h-7 shrink-0 rounded-md px-2.5 text-xs",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]",
  );
export type KpiBoardSurface = "clean" | "classic";

export type KpiValueFormat = "money" | "number";

export interface KpiBoardOption {
  id: string;
  label: string;
}

export interface KpiBoardPoint {
  label: string;
  value: number | null;
}

export interface KpiBoardStatItem {
  id: string;
  label: string;
  format?: KpiValueFormat;
  formatValue?: (value: number) => string;
  lowerIsBetter?: boolean;
  previous: number;
  points: readonly KpiBoardPoint[];
}

export interface KpiBoardOverviewSeries {
  previousTotal?: number;
  current: readonly KpiBoardPoint[];
  previous: readonly KpiBoardPoint[];
}

export interface KpiBoardOverviewData {
  label: string;
  format?: KpiValueFormat;
  segments?: Readonly<Record<string, KpiBoardOverviewSeries>>;
  series?: KpiBoardOverviewSeries;
}

export interface KpiBoardFocusData {
  title: string;
  subtitle?: string;
  metricLabel: string;
  unit: string;
  unitOne?: string;
  previous: number;
  points: readonly KpiBoardPoint[];
}

export interface KpiBoardRangeData {
  stats: readonly KpiBoardStatItem[];
  overview: KpiBoardOverviewData;
  focus: KpiBoardFocusData;
}

export type KpiBoardDataset = Readonly<Record<string, KpiBoardRangeData>>;

export interface KpiBoardAction {
  label: string;
  onClick?: () => void;
}

export interface KpiBoardLabels extends DataStateLabels {
  regionLabel: string;
  dateRangeLabel: string;
  segmentFilterLabel: string;
  deltaUpSr: string;
  deltaDownSr: string;
  sparklineAriaLabel: (metricLabel: string) => string;
}

export interface KpiBoardBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: KpiBoardSurface;
  title?: ReactNode;
  ranges?: readonly KpiBoardOption[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  segments?: readonly KpiBoardOption[];
  segment?: string;
  defaultSegment?: string;
  onSegmentChange?: (id: string) => void;
  compareLabel?: string;
  currentLabel?: string;
  previousLabel?: string;
  formatMoney?: (value: number) => string;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  action?: KpiBoardAction;
  labels?: Partial<KpiBoardLabels>;
}

export type KpiBoardProps<TSource = KpiBoardDataset> = KpiBoardBaseProps &
  DataSourceProps<KpiBoardDataset, TSource>;
const DEFAULT_KPI_BOARD_LABELS: KpiBoardLabels = {
  loading: "正在加载经营指标看板…",
  empty: "暂无经营指标数据",
  error: "经营指标加载失败",
  retry: "重试",
  regionLabel: "核心经营指标看板",
  dateRangeLabel: "统计周期",
  segmentFilterLabel: "细分维度",
  deltaUpSr: "上升",
  deltaDownSr: "下降",
  sparklineAriaLabel: (metricLabel) => `${metricLabel}趋势图，使用左右方向键查看逐日数值`,
};

const defaultFormatKpiMoney = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  const fractionDigits = Math.abs(safe) >= 10000 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safe);
};

const formatKpiNumber = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return Math.round(safe).toLocaleString("en-US");
};

const formatKpiMetric = (
  value: number,
  format: KpiValueFormat | undefined,
  formatMoney: (v: number) => string,
  custom?: (v: number) => string,
): string => {
  if (custom) return custom(value);
  if (format === "money") return formatMoney(value);
  return formatKpiNumber(value);
};

const sumKpiPoints = (points: readonly KpiBoardPoint[]): number => {
  let total = 0;
  for (const pt of points) {
    if (typeof pt.value === "number" && Number.isFinite(pt.value)) total += pt.value;
  }
  return total;
};

interface KpiDeltaSummary {
  percent: number;
  direction: "up" | "down";
  good: boolean;
  formatted: string;
}

const computeKpiDelta = (
  current: number,
  previous: number,
  lowerIsBetter = false,
): KpiDeltaSummary | null => {
  if (!Number.isFinite(previous) || previous <= 0) return null;
  const rawPct = ((current - previous) / previous) * 100;
  if (!Number.isFinite(rawPct)) return null;
  const direction: "up" | "down" = rawPct >= 0 ? "up" : "down";
  const good = lowerIsBetter ? rawPct <= 0 : rawPct >= 0;
  const abs = Math.abs(rawPct);
  const formatted = `${abs >= 10 ? abs.toFixed(1).replace(/\.0$/, "") : abs.toFixed(1)}%`;
  return { percent: rawPct, direction, good, formatted };
};

const formatFocusMetric = (value: number, unit: string, unitOne?: string): string => {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const resolvedUnit = rounded === 1 ? (unitOne ?? unit.replace(/s$/, "")) : unit;
  return `${rounded.toLocaleString("en-US")} ${resolvedUnit}`;
};

interface PlotCoord {
  x: number;
  y: number;
  value: number;
  label: string;
}

interface BuiltSeriesPaths {
  line: string;
  area: string;
  coords: (PlotCoord | null)[];
}

const computeSeriesBounds = (groups: readonly (readonly KpiBoardPoint[])[]) => {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const pts of groups) {
    for (const pt of pts) {
      if (typeof pt.value !== "number" || !Number.isFinite(pt.value)) continue;
      if (pt.value < min) min = pt.value;
      if (pt.value > max) max = pt.value;
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1 };
  const pad = Math.max(1e-3, (max - min) * 0.14);
  return { min: Math.max(0, min - pad), max: max + pad };
};

const buildSegmentedPaths = (
  points: readonly KpiBoardPoint[],
  width: number,
  height: number,
  min: number,
  max: number,
): BuiltSeriesPaths => {
  const span = Math.max(1e-6, max - min);
  const count = points.length;
  const coords: (PlotCoord | null)[] = points.map((pt, idx) => {
    if (typeof pt.value !== "number" || !Number.isFinite(pt.value)) return null;
    const x = count <= 1 ? width / 2 : (idx / (count - 1)) * width;
    const y = 4 + (1 - (pt.value - min) / span) * (height - 8);
    return { x, y, value: pt.value, label: pt.label };
  });

  const lineParts: string[] = [];
  const areaParts: string[] = [];
  let seg: PlotCoord[] = [];

  const flush = () => {
    if (seg.length === 0) return;
    const d = seg
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    lineParts.push(d);
    if (seg.length >= 2) {
      const first = seg[0];
      const last = seg[seg.length - 1];
      if (first && last) {
        areaParts.push(`${d} L${last.x.toFixed(1)},${height} L${first.x.toFixed(1)},${height} Z`);
      }
    }
    seg = [];
  };

  for (const c of coords) {
    if (c) seg.push(c);
    else flush();
  }
  flush();

  return { line: lineParts.join(" "), area: areaParts.join(" "), coords };
};

const resolveOverviewSeries = (
  overview: KpiBoardOverviewData,
  segmentId: string | undefined,
): KpiBoardOverviewSeries => {
  if (overview.segments && segmentId && Object.hasOwn(overview.segments, segmentId)) {
    const matched = overview.segments[segmentId];
    if (matched) return matched;
  }
  if (overview.segments) {
    const firstKey = Object.keys(overview.segments)[0];
    const fallback = firstKey ? overview.segments[firstKey] : undefined;
    if (fallback) return fallback;
  }
  return overview.series ?? { current: [], previous: [] };
};

const nextKpiMenuIndex = (key: string, current: number, total: number): number | null => {
  if (total <= 0) return null;
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

const nextKpiScrubIndex = (
  key: string,
  current: number | null,
  total: number,
): number | null | undefined => {
  if (total <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(total - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? total - 1 : Math.max(0, current - 1);
  return undefined;
};
/** 直接写入文本节点避免数字滚动动画逐帧触发 React 重渲染 */
function KpiRollingValue({
  value,
  format,
  className,
  staticText,
}: {
  value: number;
  format: (v: number) => string;
  className?: string;
  staticText?: string;
}) {
  const nodeRef = useRef<HTMLParagraphElement | null>(null);
  const prevRef = useRef<number>(value);
  const reducedMotion = Boolean(useReducedMotion());
  const display = staticText ?? format(value);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || staticText !== undefined) return;
    const from = prevRef.current;
    prevRef.current = value;
    if (reducedMotion || Math.abs(from - value) < 1e-6) {
      node.textContent = format(value);
      return;
    }
    const ctrl = animate(from, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (nodeRef.current) nodeRef.current.textContent = format(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, format, reducedMotion, staticText]);

  return (
    <p ref={nodeRef} data-kpi-value="" className={className}>
      {display}
    </p>
  );
}

function KpiDeltaRow({
  delta,
  compareLabel,
  surface,
  labels,
}: {
  delta: KpiDeltaSummary | null;
  compareLabel: string;
  surface: KpiBoardSurface;
  labels: KpiBoardLabels;
}) {
  if (!delta) return null;
  return (
    <div data-kpi-delta-row="" className="flex flex-wrap items-center gap-1.5">
      <span
        data-kpi-delta=""
        data-good={delta.good ? "true" : "false"}
        className={kpiBoardDeltaClass(surface, delta.good)}
      >
        <span aria-hidden="true" className="text-[9px] leading-none">
          {delta.direction === "up" ? "▲" : "▼"}
        </span>
        <span className="sr-only">
          {delta.direction === "up" ? labels.deltaUpSr : labels.deltaDownSr}
        </span>
        <span>{delta.formatted}</span>
      </span>
      <span className="text-xs leading-4 text-muted-foreground">{compareLabel}</span>
    </div>
  );
}

function useDismissPicker(
  open: boolean,
  wrapElRef: MutableRefObject<HTMLDivElement | null>,
  triggerElRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapElRef.current && !wrapElRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerElRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerElRef, wrapElRef]);
}

function PickerMenuItem({
  option,
  checked,
  onMountEl,
  onPick,
  onKeyDown,
}: {
  option: KpiBoardOption;
  checked: boolean;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onPick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onPick}
      onKeyDown={onKeyDown}
      className="flex h-7 w-full cursor-pointer items-center justify-between gap-3 rounded-md border-0 bg-transparent px-2 text-left text-xs text-popover-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
    >
      <span className={checked ? "font-medium" : "font-normal"}>{option.label}</span>
      <Check
        size={13}
        strokeWidth={2}
        aria-hidden="true"
        className={`shrink-0 text-signal ${checked ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}

function PickerMenuList({
  options,
  activeId,
  ariaLabel,
  onSelect,
}: {
  options: readonly KpiBoardOption[];
  activeId: string;
  ariaLabel: string;
  onSelect: (id: string) => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKey = (idx: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = nextKpiMenuIndex(event.key, idx, options.length);
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={ariaLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 flex min-w-[144px] flex-col gap-0.5 rounded-[10px] bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border"
    >
      {options.map((opt, idx) => (
        <PickerMenuItem
          key={opt.id}
          option={opt}
          checked={opt.id === activeId}
          onMountEl={(el) => {
            itemRefs.current[idx] = el;
          }}
          onPick={() => onSelect(opt.id)}
          onKeyDown={(event) => handleKey(idx, event)}
        />
      ))}
    </div>
  );
}

interface KpiDropdownPickerProps {
  options: readonly KpiBoardOption[];
  value: string;
  ariaLabel: string;
  icon: ReactNode;
  surface: KpiBoardSurface;
  onChange: (nextId: string) => void;
}

function KpiDropdownPicker(p: KpiDropdownPickerProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissPicker(open, wrapRef, triggerRef, () => setOpen(false));
  const activeOption = p.options.find((opt) => opt.id === p.value) ?? p.options[0];
  if (!activeOption) return null;

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={p.ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={kpiBoardPickerBtnClass(p.surface)}
      >
        <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
          {p.icon}
        </span>
        <span>{activeOption.label}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground"
        />
      </button>
      {open ? (
        <PickerMenuList
          options={p.options}
          activeId={activeOption.id}
          ariaLabel={p.ariaLabel}
          onSelect={(nextId) => {
            p.onChange(nextId);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
const pointerIndex = (event: ReactPointerEvent<HTMLInputElement>, count: number): number => {
  const rect = event.currentTarget.getBoundingClientRect();
  const ratio =
    rect.width > 0 ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) : 0;
  return Math.round(ratio * Math.max(0, count - 1));
};

const clampKpiPct = (x: number, width: number, edge = 14): number =>
  Math.min(100 - edge, Math.max(edge, (x / width) * 100));

function KpiPlotScrubber({
  count,
  activeIndex,
  ariaLabel,
  valueText,
  onChange,
}: {
  count: number;
  activeIndex: number | null;
  ariaLabel: string;
  valueText?: string;
  onChange: (next: number | null) => void;
}) {
  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const next = nextKpiScrubIndex(event.key, activeIndex, count);
    if (next === undefined) return;
    event.preventDefault();
    onChange(next);
  };

  return (
    <input
      type="range"
      data-kb-scrubber=""
      min={0}
      max={Math.max(0, count - 1)}
      value={activeIndex ?? 0}
      aria-label={ariaLabel}
      aria-valuetext={valueText}
      onChange={(event) => onChange(Number(event.target.value))}
      onPointerMove={(event) => {
        if (count > 0) onChange(pointerIndex(event, count));
      }}
      onPointerLeave={() => onChange(null)}
      onBlur={() => onChange(null)}
      onKeyDown={onKeyDown}
      className="absolute inset-0 z-10 m-0 h-full w-full cursor-crosshair appearance-none opacity-0"
    />
  );
}

function SparklineHoverMarker({ height, coord }: { height: number; coord: PlotCoord | null }) {
  if (!coord) return null;
  return (
    <g>
      <line
        x1={coord.x}
        y1={0}
        x2={coord.x}
        y2={height}
        stroke="var(--ui-border-strong)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={coord.x}
        cy={coord.y}
        r="3.2"
        fill="var(--ui-signal)"
        stroke="var(--ui-card)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function SparklineSvg({
  w,
  height,
  gradId,
  built,
  activeCoord,
  reducedMotion,
}: {
  w: number;
  height: number;
  gradId: string;
  built: BuiltSeriesPaths;
  activeCoord: PlotCoord | null;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ui-signal)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--ui-signal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {built.area ? <path d={built.area} fill={`url(#${gradId})`} /> : null}
      {built.line ? (
        <motion.path
          key={built.line}
          d={built.line}
          fill="none"
          stroke="var(--ui-signal)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.45 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}
      <SparklineHoverMarker height={height} coord={activeCoord} />
    </svg>
  );
}

function SparklineAxis({ points }: { points: readonly KpiBoardPoint[] }) {
  if (points.length === 0) return null;
  return (
    <div className="flex items-center justify-between text-[11px] leading-4 text-muted-foreground tabular-nums select-none">
      <span>{points[0]?.label ?? ""}</span>
      <span>{points[points.length - 1]?.label ?? ""}</span>
    </div>
  );
}

interface KpiSparklineChartProps {
  points: readonly KpiBoardPoint[];
  ariaLabel: string;
  formatValue: (value: number) => string;
  height?: number;
  showAxis?: boolean;
  showTag?: boolean;
  onActivePointChange?: (point: KpiBoardPoint | null) => void;
}

function SparklineFloatingTag({
  coord,
  width,
  formatValue,
}: {
  coord: PlotCoord;
  width: number;
  formatValue: (v: number) => string;
}) {
  return (
    <div
      data-kb-tag=""
      style={{ left: `${clampKpiPct(coord.x, width, 20)}%` }}
      className="pointer-events-none absolute -top-7 z-20 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-background tabular-nums shadow-sm"
    >
      {formatValue(coord.value)} <span className="opacity-75">{coord.label}</span>
    </div>
  );
}

function KpiSparklineChart(p: KpiSparklineChartProps) {
  const gradId = `kb-spark-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const w = 240;
  const height = p.height ?? 56;
  const built = useMemo(() => {
    const { min, max } = computeSeriesBounds([p.points]);
    return buildSegmentedPaths(p.points, w, height, min, max);
  }, [p.points, height]);

  const activeCoord = activeIdx !== null ? (built.coords[activeIdx] ?? null) : null;
  const setIdx = (next: number | null) => {
    setActiveIdx(next);
    p.onActivePointChange?.(next !== null ? (p.points[next] ?? null) : null);
  };

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div
        style={{ height }}
        className="relative w-full rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
      >
        <SparklineSvg
          w={w}
          height={height}
          gradId={gradId}
          built={built}
          activeCoord={activeCoord}
          reducedMotion={reducedMotion}
        />
        <KpiPlotScrubber
          count={p.points.length}
          activeIndex={activeIdx}
          ariaLabel={p.ariaLabel}
          valueText={
            activeCoord ? `${p.formatValue(activeCoord.value)} ${activeCoord.label}` : undefined
          }
          onChange={setIdx}
        />
        {(p.showTag ?? true) && activeCoord ? (
          <SparklineFloatingTag coord={activeCoord} width={w} formatValue={p.formatValue} />
        ) : null}
      </div>
      {(p.showAxis ?? true) ? <SparklineAxis points={p.points} /> : null}
    </div>
  );
}
function OverviewTooltip({
  curr,
  prev,
  width,
  currentLabel,
  previousLabel,
  formatValue,
}: {
  curr: PlotCoord;
  prev: PlotCoord | null;
  width: number;
  currentLabel: string;
  previousLabel: string;
  formatValue: (v: number) => string;
}) {
  return (
    <div
      data-kb-overview-tooltip=""
      style={{ left: `${clampKpiPct(curr.x, width, 18)}%` }}
      className="pointer-events-none absolute top-1 z-20 min-w-[148px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-border"
    >
      <p className="m-0 mb-1 font-medium text-foreground">{curr.label}</p>
      <div className="flex items-center justify-between gap-3 tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <span className="h-0.5 w-2.5 rounded-full bg-signal" />
          {currentLabel}
        </span>
        <span className="font-medium text-foreground">{formatValue(curr.value)}</span>
      </div>
      {prev ? (
        <div className="mt-0.5 flex items-center justify-between gap-3 tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-0.5 w-2.5 border-t border-dashed border-signal/60" />
            {previousLabel}
          </span>
          <span className="text-muted-foreground">{formatValue(prev.value)}</span>
        </div>
      ) : null}
    </div>
  );
}

function OverviewHoverMarkers({
  h,
  activeCurr,
  activePrev,
}: {
  h: number;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
}) {
  if (!activeCurr) return null;
  return (
    <g>
      <line
        x1={activeCurr.x}
        y1={0}
        x2={activeCurr.x}
        y2={h}
        stroke="var(--ui-border-strong)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {activePrev ? (
        <circle
          cx={activePrev.x}
          cy={activePrev.y}
          r="3"
          fill="var(--ui-signal)"
          fillOpacity="0.45"
          stroke="var(--ui-card)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <circle
        cx={activeCurr.x}
        cy={activeCurr.y}
        r="4"
        fill="var(--ui-signal)"
        stroke="var(--ui-card)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function OverviewSeriesPaths({
  gradId,
  currBuilt,
  prevBuilt,
}: {
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
}) {
  return (
    <>
      {prevBuilt.line ? (
        <path
          d={prevBuilt.line}
          fill="none"
          stroke="var(--ui-signal)"
          strokeOpacity="0.35"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {currBuilt.area ? <path d={currBuilt.area} fill={`url(#${gradId})`} /> : null}
      {currBuilt.line ? (
        <path
          d={currBuilt.line}
          fill="none"
          stroke="var(--ui-signal)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </>
  );
}

interface OverviewSvgProps {
  w: number;
  h: number;
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
}

function OverviewSvg(p: OverviewSvgProps) {
  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={p.gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ui-signal)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--ui-signal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <OverviewSeriesPaths gradId={p.gradId} currBuilt={p.currBuilt} prevBuilt={p.prevBuilt} />
      <OverviewHoverMarkers h={p.h} activeCurr={p.activeCurr} activePrev={p.activePrev} />
    </svg>
  );
}

function OverviewGridlines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col justify-between"
    >
      <span className="h-[0.5px] w-full bg-border/75" />
      <span className="h-[0.5px] w-full bg-border/75" />
      <span className="h-[0.5px] w-full bg-border/75" />
    </div>
  );
}

function OverviewAxis({ points }: { points: readonly KpiBoardPoint[] }) {
  if (points.length === 0) return null;
  const midIdx = Math.floor(points.length / 2);
  return (
    <div className="flex items-center justify-between text-[11px] leading-4 text-muted-foreground tabular-nums select-none">
      <span>{points[0]?.label ?? ""}</span>
      <span>{points[midIdx]?.label ?? ""}</span>
      <span>{points[points.length - 1]?.label ?? ""}</span>
    </div>
  );
}

interface KpiOverviewChartProps {
  current: readonly KpiBoardPoint[];
  previous: readonly KpiBoardPoint[];
  ariaLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatValue: (value: number) => string;
}

interface OverviewPlotAreaProps {
  w: number;
  h: number;
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
  activeIdx: number | null;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
  count: number;
  ariaLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatValue: (value: number) => string;
  onChange: (next: number | null) => void;
}

function OverviewPlotArea(p: OverviewPlotAreaProps) {
  return (
    <div className="relative h-[136px] w-full rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
      <OverviewGridlines />
      <OverviewSvg
        w={p.w}
        h={p.h}
        gradId={p.gradId}
        currBuilt={p.currBuilt}
        prevBuilt={p.prevBuilt}
        activeCurr={p.activeCurr}
        activePrev={p.activePrev}
      />
      <KpiPlotScrubber
        count={p.count}
        activeIndex={p.activeIdx}
        ariaLabel={p.ariaLabel}
        valueText={
          p.activeCurr ? `${p.activeCurr.label} ${p.formatValue(p.activeCurr.value)}` : undefined
        }
        onChange={p.onChange}
      />
      {p.activeCurr ? (
        <OverviewTooltip
          curr={p.activeCurr}
          prev={p.activePrev}
          width={p.w}
          currentLabel={p.currentLabel}
          previousLabel={p.previousLabel}
          formatValue={p.formatValue}
        />
      ) : null}
    </div>
  );
}

function KpiOverviewChart({
  current,
  previous,
  ariaLabel,
  currentLabel,
  previousLabel,
  formatValue,
}: KpiOverviewChartProps) {
  const gradId = `kb-over-${useId()}`;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const w = 480;
  const h = 136;

  const { currBuilt, prevBuilt } = useMemo(() => {
    const { min, max } = computeSeriesBounds([current, previous]);
    return {
      currBuilt: buildSegmentedPaths(current, w, h, min, max),
      prevBuilt: buildSegmentedPaths(previous, w, h, min, max),
    };
  }, [current, previous]);

  const activeCurr = activeIdx !== null ? (currBuilt.coords[activeIdx] ?? null) : null;
  const activePrev = activeIdx !== null ? (prevBuilt.coords[activeIdx] ?? null) : null;

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col justify-end gap-1.5">
      <OverviewPlotArea
        w={w}
        h={h}
        gradId={gradId}
        currBuilt={currBuilt}
        prevBuilt={prevBuilt}
        activeIdx={activeIdx}
        activeCurr={activeCurr}
        activePrev={activePrev}
        count={current.length}
        ariaLabel={ariaLabel}
        currentLabel={currentLabel}
        previousLabel={previousLabel}
        formatValue={formatValue}
        onChange={setActiveIdx}
      />
      <OverviewAxis points={current} />
    </div>
  );
}
function KpiTopStatCard({
  item,
  surface,
  compareLabel,
  formatMoney,
  labels,
}: {
  item: KpiBoardStatItem;
  surface: KpiBoardSurface;
  compareLabel: string;
  formatMoney: (value: number) => string;
  labels: KpiBoardLabels;
}) {
  const total = sumKpiPoints(item.points);
  const delta = computeKpiDelta(total, item.previous, item.lowerIsBetter);
  const formatter = useCallback(
    (v: number) => formatKpiMetric(v, item.format, formatMoney, item.formatValue),
    [item.format, item.formatValue, formatMoney],
  );

  return (
    <article
      data-kb-stat={item.id}
      className={kpiBoardCardClass(
        surface,
        cn("@[600px]/kb:col-span-2", surface === "classic" ? "gap-4" : "gap-3"),
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="m-0 truncate text-[13px] leading-5 text-muted-foreground">{item.label}</p>
        <KpiRollingValue value={total} format={formatter} className={kpiBoardValueClass(surface)} />
        <KpiDeltaRow delta={delta} compareLabel={compareLabel} surface={surface} labels={labels} />
      </div>
      <KpiSparklineChart
        points={item.points}
        ariaLabel={labels.sparklineAriaLabel(item.label)}
        formatValue={formatter}
      />
    </article>
  );
}

interface KpiOverviewCardProps {
  overview: KpiBoardOverviewData;
  segments?: readonly KpiBoardOption[];
  activeSegment?: string;
  onSegmentChange: (next: string) => void;
  surface: KpiBoardSurface;
  compareLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatMoney: (value: number) => string;
  labels: KpiBoardLabels;
}

function OverviewCardHead({
  p,
  total,
  delta,
  formatter,
}: {
  p: KpiOverviewCardProps;
  total: number;
  delta: ReturnType<typeof computeKpiDelta>;
  formatter: (v: number) => string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 truncate text-[13px] leading-5 text-muted-foreground">
          {p.overview.label}
        </p>
        <KpiRollingValue
          value={total}
          format={formatter}
          className={kpiBoardValueClass(p.surface)}
        />
        <KpiDeltaRow
          delta={delta}
          compareLabel={p.compareLabel}
          surface={p.surface}
          labels={p.labels}
        />
      </div>
      {p.segments && p.segments.length > 0 && p.activeSegment ? (
        <KpiDropdownPicker
          options={p.segments}
          value={p.activeSegment}
          ariaLabel={p.labels.segmentFilterLabel}
          icon={<ListFilter size={13} strokeWidth={1.7} />}
          surface={p.surface}
          onChange={p.onSegmentChange}
        />
      ) : null}
    </div>
  );
}

function KpiOverviewCard(p: KpiOverviewCardProps) {
  const series = resolveOverviewSeries(p.overview, p.activeSegment);
  const total = sumKpiPoints(series.current);
  const prevTotal = series.previousTotal ?? sumKpiPoints(series.previous);
  const delta = computeKpiDelta(total, prevTotal);
  const formatter = useCallback(
    (v: number) => formatKpiMetric(v, p.overview.format ?? "money", p.formatMoney),
    [p.overview.format, p.formatMoney],
  );

  return (
    <article
      data-kb-overview=""
      className={kpiBoardCardClass(p.surface, "@[600px]/kb:col-span-6 @[820px]/kb:col-span-4")}
    >
      <OverviewCardHead p={p} total={total} delta={delta} formatter={formatter} />
      <KpiOverviewChart
        current={series.current}
        previous={series.previous}
        ariaLabel={p.labels.sparklineAriaLabel(p.overview.label)}
        currentLabel={p.currentLabel}
        previousLabel={p.previousLabel}
        formatValue={formatter}
      />
    </article>
  );
}
function FocusCardHeader({
  focus,
  icon,
  setup,
  surface,
}: {
  focus: KpiBoardFocusData;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  surface: KpiBoardSurface;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2",
        surface === "classic" && "border-b border-border/80 pb-3.5",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-lg bg-secondary/75 text-muted-foreground ring-1 ring-border/70",
            surface === "classic" ? "size-9 rounded-[9px]" : "size-8",
          )}
        >
          {icon ?? <Box size={15} strokeWidth={1.6} />}
        </span>
        <div className="min-w-0">
          <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
            {focus.title}
          </p>
          {focus.subtitle ? (
            <p className="m-0 mt-0.5 truncate text-xs leading-4 text-muted-foreground">
              {focus.subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {setup ? (
        <button type="button" onClick={setup.onClick} className={kpiBoardActionBtnClass(surface)}>
          <SlidersHorizontal size={12} strokeWidth={1.7} aria-hidden="true" />
          <span>{setup.label}</span>
        </button>
      ) : null}
    </div>
  );
}

function FocusCardFooter({
  previousLabel,
  currentLabel,
  previousTotal,
  currentTotal,
  action,
  surface,
}: {
  previousLabel: string;
  currentLabel: string;
  previousTotal: number;
  currentTotal: number;
  action?: KpiBoardAction;
  surface: KpiBoardSurface;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4 tabular-nums">
        <span className="text-muted-foreground">
          {previousLabel} <span>{formatKpiNumber(previousTotal)}</span>
        </span>
        <span className="text-muted-foreground">
          {currentLabel}{" "}
          <strong className="font-medium text-foreground">{formatKpiNumber(currentTotal)}</strong>
        </span>
      </div>
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className={kpiBoardActionBtnClass(surface, true)}
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

interface KpiFocusCardProps {
  focus: KpiBoardFocusData;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  action?: KpiBoardAction;
  surface: KpiBoardSurface;
  compareLabel: string;
  currentLabel: string;
  previousLabel: string;
  labels: KpiBoardLabels;
}

function FocusMetricSummary({
  p,
  total,
  delta,
  formatUnit,
  scrubText,
}: {
  p: KpiFocusCardProps;
  total: number;
  delta: ReturnType<typeof computeKpiDelta>;
  formatUnit: (v: number) => string;
  scrubText?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="m-0 text-xs leading-4 text-muted-foreground">{p.focus.metricLabel}</p>
      <KpiRollingValue
        value={total}
        format={formatUnit}
        staticText={scrubText}
        className={kpiBoardValueClass(p.surface, true)}
      />
      <KpiDeltaRow
        delta={delta}
        compareLabel={p.compareLabel}
        surface={p.surface}
        labels={p.labels}
      />
      <output aria-live="polite" className="sr-only">
        {scrubText ?? ""}
      </output>
    </div>
  );
}

function KpiFocusCard(p: KpiFocusCardProps) {
  const [scrubPoint, setScrubPoint] = useState<KpiBoardPoint | null>(null);
  const total = sumKpiPoints(p.focus.points);
  const delta = computeKpiDelta(total, p.focus.previous);
  const formatUnit = useCallback(
    (v: number) => formatFocusMetric(v, p.focus.unit, p.focus.unitOne),
    [p.focus.unit, p.focus.unitOne],
  );
  const scrubText =
    scrubPoint && typeof scrubPoint.value === "number"
      ? `${formatUnit(scrubPoint.value)} · ${scrubPoint.label}`
      : undefined;

  return (
    <article
      data-kb-focus=""
      className={kpiBoardCardClass(
        p.surface,
        "justify-between gap-3 @[600px]/kb:col-span-6 @[820px]/kb:col-span-2",
      )}
    >
      <FocusCardHeader focus={p.focus} icon={p.icon} setup={p.setup} surface={p.surface} />
      <FocusMetricSummary
        p={p}
        total={total}
        delta={delta}
        formatUnit={formatUnit}
        scrubText={scrubText}
      />
      <KpiSparklineChart
        points={p.focus.points}
        ariaLabel={p.labels.sparklineAriaLabel(p.focus.metricLabel)}
        formatValue={formatUnit}
        height={64}
        showAxis={false}
        showTag={false}
        onActivePointChange={setScrubPoint}
      />
      <FocusCardFooter
        previousLabel={p.previousLabel}
        currentLabel={p.currentLabel}
        previousTotal={p.focus.previous}
        currentTotal={total}
        action={p.action}
        surface={p.surface}
      />
    </article>
  );
}
const pickKpiSectionAttrs = (
  props: KpiBoardProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    title: _ti,
    ranges: _rg,
    range: _ra,
    defaultRange: _dr,
    onRangeChange: _orc,
    segments: _sg,
    segment: _se,
    defaultSegment: _ds,
    onSegmentChange: _osc,
    compareLabel: _cl,
    currentLabel: _cul,
    previousLabel: _pl,
    formatMoney: _fm,
    icon: _ic,
    setup: _set,
    action: _act,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const deriveRanges = (
  ranges: readonly KpiBoardOption[] | undefined,
  dataset: KpiBoardDataset | undefined,
): readonly KpiBoardOption[] => {
  if (ranges && ranges.length > 0) return ranges;
  if (!dataset) return [];
  return Object.keys(dataset).map((id) => ({ id, label: id }));
};

const resolveKpiDefaults = (props: KpiBoardProps<unknown>, ranges: readonly KpiBoardOption[]) => {
  const firstRange = ranges[0]?.id ?? "";
  const firstSeg = props.segments?.[0]?.id ?? "";
  return {
    firstRange,
    firstSeg,
    initRange: props.defaultRange ?? firstRange,
    initSeg: props.defaultSegment ?? firstSeg,
  };
};

function useKpiBoardControls(
  props: KpiBoardProps<unknown>,
  ranges: readonly KpiBoardOption[],
  dataset: KpiBoardDataset | undefined,
) {
  const d = resolveKpiDefaults(props, ranges);
  const [innerRange, setInnerRange] = useState(d.initRange);
  const [innerSeg, setInnerSeg] = useState(d.initSeg);
  const activeRange = props.range ?? (innerRange || d.firstRange);
  const activeSegment = props.segment ?? (innerSeg || d.firstSeg || undefined);
  const rangeData = dataset?.[activeRange] ?? dataset?.[d.firstRange];

  return {
    activeRange,
    activeSegment,
    rangeData,
    onRangeChange: (nextId: string) => {
      if (props.range === undefined) setInnerRange(nextId);
      props.onRangeChange?.(nextId);
    },
    onSegmentChange: (nextId: string) => {
      if (props.segment === undefined) setInnerSeg(nextId);
      props.onSegmentChange?.(nextId);
    },
  };
}

interface KpiBoardBodyProps {
  rangeData: KpiBoardRangeData;
  ranges: readonly KpiBoardOption[];
  activeRange: string;
  onRangeChange: (id: string) => void;
  activeSegment?: string;
  onSegmentChange: (id: string) => void;
  props: KpiBoardProps<unknown>;
  surface: KpiBoardSurface;
  labels: KpiBoardLabels;
}

function KpiBoardHeader(p: KpiBoardBodyProps) {
  return (
    <div className="flex min-h-7 flex-wrap items-center justify-between gap-2.5">
      <h2 className={kpiBoardTitleClass(p.surface)}>{p.props.title ?? "核心经营看板"}</h2>
      {p.ranges.length > 0 ? (
        <KpiDropdownPicker
          options={p.ranges}
          value={p.activeRange}
          ariaLabel={p.labels.dateRangeLabel}
          icon={<Calendar size={13} strokeWidth={1.7} />}
          surface={p.surface}
          onChange={p.onRangeChange}
        />
      ) : null}
    </div>
  );
}

function KpiBoardBody(p: KpiBoardBodyProps) {
  const compareLabel = p.props.compareLabel ?? "较上一周期";
  const currentLabel = p.props.currentLabel ?? "本周期";
  const previousLabel = p.props.previousLabel ?? "上一周期";
  const formatMoney = p.props.formatMoney ?? defaultFormatKpiMoney;

  return (
    <div className="flex flex-col gap-3">
      <KpiBoardHeader {...p} />
      <div className={kpiBoardGridClass(p.surface)}>
        {p.rangeData.stats.map((item) => (
          <KpiTopStatCard
            key={item.id}
            item={item}
            surface={p.surface}
            compareLabel={compareLabel}
            formatMoney={formatMoney}
            labels={p.labels}
          />
        ))}
        <KpiOverviewCard
          overview={p.rangeData.overview}
          segments={p.props.segments}
          activeSegment={p.activeSegment}
          onSegmentChange={p.onSegmentChange}
          surface={p.surface}
          compareLabel={compareLabel}
          currentLabel={currentLabel}
          previousLabel={previousLabel}
          formatMoney={formatMoney}
          labels={p.labels}
        />
        <KpiFocusCard
          focus={p.rangeData.focus}
          icon={p.props.icon}
          setup={p.props.setup}
          action={p.props.action}
          surface={p.surface}
          compareLabel={compareLabel}
          currentLabel={currentLabel}
          previousLabel={previousLabel}
          labels={p.labels}
        />
      </div>
    </div>
  );
}

export function KpiBoard<TSource = KpiBoardDataset>(props: KpiBoardProps<TSource>) {
  const sectionId = useId();
  const dataset = useAdaptedData<KpiBoardDataset, TSource>(props);
  const surface = props.surface ?? "clean";
  const ranges = useMemo(() => deriveRanges(props.ranges, dataset), [props.ranges, dataset]);
  const ctrl = useKpiBoardControls(props as KpiBoardProps<unknown>, ranges, dataset);
  const labels = useMemo(() => ({ ...DEFAULT_KPI_BOARD_LABELS, ...props.labels }), [props.labels]);

  return (
    <section
      aria-label={`${labels.regionLabel} ${sectionId}`}
      data-surface={surface}
      className={kpiBoardRootClass(props.className)}
      {...pickKpiSectionAttrs(props as KpiBoardProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, !ctrl.rangeData)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="w-full"
      >
        {ctrl.rangeData ? (
          <KpiBoardBody
            rangeData={ctrl.rangeData}
            ranges={ranges}
            activeRange={ctrl.activeRange}
            onRangeChange={ctrl.onRangeChange}
            activeSegment={ctrl.activeSegment}
            onSegmentChange={ctrl.onSegmentChange}
            props={props as KpiBoardProps<unknown>}
            surface={surface}
            labels={labels}
          />
        ) : null}
      </DataState>
    </section>
  );
}

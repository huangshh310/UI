import { motion, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useId,
  useMemo,
  useState,
} from "react";
import {
  type BuiltSeriesPaths,
  buildSegmentedPaths,
  computeSeriesBounds,
  nextKpiScrubIndex,
  type PlotCoord,
} from "./kpi-board.a-model.js";
import type { KpiBoardPoint } from "./kpi-board.types.js";

const pointerIndex = (event: ReactPointerEvent<HTMLInputElement>, count: number): number => {
  const rect = event.currentTarget.getBoundingClientRect();
  const ratio =
    rect.width > 0 ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) : 0;
  return Math.round(ratio * Math.max(0, count - 1));
};

export const clampKpiPct = (x: number, width: number, edge = 14): number =>
  Math.min(100 - edge, Math.max(edge, (x / width) * 100));

export function KpiPlotScrubber({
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

export interface KpiSparklineChartProps {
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

export function KpiSparklineChart(p: KpiSparklineChartProps) {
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

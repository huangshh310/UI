import { motion } from "motion/react";
import type { LinePointCoord } from "./revenue-chat.a-model.js";
import type { PreparedLineSeries } from "./revenue-chat.b-line-parts.js";
import type { RevenueForecastChart, RevenueTrendChart } from "./revenue-chat.types.js";

function RcLineGrid({ w, h, gradId }: { w: number; h: number; gradId: string }) {
  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ui-palette-blue)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--ui-palette-blue)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.18, 0.52, 0.86].map((ratio) => (
        <line
          key={ratio}
          x1={0}
          y1={h * ratio}
          x2={w}
          y2={h * ratio}
          stroke="var(--ui-border)"
          strokeOpacity="0.65"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

function RcLineSecondaryPaths({
  gradId,
  isForecast,
  prepared,
  reducedMotion,
}: {
  gradId: string;
  isForecast: boolean;
  prepared: PreparedLineSeries;
  reducedMotion: boolean;
}) {
  const drawInit = reducedMotion ? false : { pathLength: 0 };
  const drawTr = { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const };
  const secStroke = isForecast ? "var(--ui-palette-blue)" : "var(--ui-muted-foreground)";

  return (
    <>
      {!isForecast && prepared.primary.area ? (
        <path d={prepared.primary.area} fill={`url(#${gradId})`} />
      ) : null}
      {prepared.target?.path ? (
        <path
          d={prepared.target.path}
          fill="none"
          stroke="var(--ui-palette-green)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      ) : null}
      {prepared.secondary.path ? (
        <motion.path
          d={prepared.secondary.path}
          fill="none"
          stroke={secStroke}
          strokeOpacity={isForecast ? 0.9 : 0.45}
          strokeWidth="1.6"
          strokeDasharray="4 4"
          initial={drawInit}
          animate={{ pathLength: 1 }}
          transition={drawTr}
        />
      ) : null}
    </>
  );
}

function RcLineHoverDot({ pt, r, fill }: { pt: LinePointCoord | null; r: string; fill: string }) {
  if (!pt) return null;
  return (
    <circle
      cx={pt.x}
      cy={pt.y}
      r={r}
      fill={fill}
      stroke="var(--ui-card)"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function RcLineHoverOverlay({
  h,
  kind,
  primary,
  secondary,
}: {
  h: number;
  kind: "trend" | "forecast";
  primary: LinePointCoord | null;
  secondary: LinePointCoord | null;
}) {
  const guideX = primary?.x ?? secondary?.x ?? null;
  const secFill = kind === "forecast" ? "var(--ui-palette-blue)" : "var(--ui-muted-foreground)";

  return (
    <>
      {guideX !== null ? (
        <line
          x1={guideX}
          y1={4}
          x2={guideX}
          y2={h - 4}
          stroke="var(--ui-border-strong)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <RcLineHoverDot pt={primary} r="3.5" fill="var(--ui-palette-blue)" />
      <RcLineHoverDot pt={secondary} r="3" fill={secFill} />
    </>
  );
}

interface RcLinePlotSvgProps {
  w: number;
  h: number;
  gradId: string;
  chart: RevenueTrendChart | RevenueForecastChart;
  prepared: PreparedLineSeries;
  hoverIdx: number | null;
  reducedMotion: boolean;
}

export function RcLinePlotSvg(p: RcLinePlotSvgProps) {
  const activePrimary =
    p.hoverIdx !== null ? (p.prepared.primary.coords[p.hoverIdx] ?? null) : null;
  const activeSecondary =
    p.hoverIdx !== null ? (p.prepared.secondary.coords[p.hoverIdx] ?? null) : null;
  const drawInit = p.reducedMotion ? false : { pathLength: 0 };

  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
    >
      <RcLineGrid w={p.w} h={p.h} gradId={p.gradId} />
      <RcLineSecondaryPaths
        gradId={p.gradId}
        isForecast={p.chart.kind === "forecast"}
        prepared={p.prepared}
        reducedMotion={p.reducedMotion}
      />
      {p.prepared.primary.path ? (
        <motion.path
          d={p.prepared.primary.path}
          fill="none"
          stroke="var(--ui-palette-blue)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={drawInit}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}
      <RcLineHoverOverlay
        h={p.h}
        kind={p.chart.kind}
        primary={activePrimary}
        secondary={activeSecondary}
      />
    </svg>
  );
}

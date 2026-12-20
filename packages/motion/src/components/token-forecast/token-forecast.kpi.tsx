"use client";

import { cn } from "@matt-ui/utils";
import {
  CHART_H,
  CHART_W,
  PAD_B,
  PAD_L,
  PAD_R,
  PAD_T,
  type ForecastGeometry,
} from "./token-forecast.model.js";
import type { TokenForecastLabels } from "./token-forecast.types.js";

export const ForecastSvgDefs = ({
  gradId,
  stripeId,
  fanMaskId,
  fanGradId,
}: {
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  fanGradId: string;
}) => (
  <defs>
    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="var(--ui-context-file)" stopOpacity="0.16" />
      <stop offset="100%" stopColor="var(--ui-context-file)" stopOpacity="0" />
    </linearGradient>
    <pattern
      id={stripeId}
      width="7"
      height="7"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(-45)"
    >
      <line
        x1="0"
        y1="0"
        x2="0"
        y2="7"
        stroke="var(--ui-card)"
        strokeOpacity="0.65"
        strokeWidth="2.2"
      />
    </pattern>
    <linearGradient id={fanGradId} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="white" stopOpacity="1" />
      <stop offset="82%" stopColor="white" stopOpacity="0.95" />
      <stop offset="100%" stopColor="white" stopOpacity="0" />
    </linearGradient>
    <mask id={fanMaskId}>
      <rect
        x={PAD_L}
        y={PAD_T}
        width={CHART_W - PAD_L - PAD_R}
        height={CHART_H - PAD_T - PAD_B}
        fill={`url(#${fanGradId})`}
      />
    </mask>
  </defs>
);

export const ForecastCoordItem = ({
  c,
  accent,
  hitW,
  bottomY,
  onSelectIdx,
}: {
  c: ForecastGeometry["coords"][number];
  accent: boolean;
  hitW: number;
  bottomY: number;
  onSelectIdx: (idx: number) => void;
}) => (
  <g>
    {accent && (
      <circle
        cx={c.x}
        cy={c.y}
        r="2.8"
        fill="var(--ui-card)"
        stroke="var(--ui-context-user)"
        strokeWidth="1.6"
      />
    )}
    {c.point.tick && (
      <text
        x={c.x}
        y={CHART_H - 6}
        textAnchor="middle"
        fontSize="10"
        fill="var(--ui-muted-foreground)"
      >
        {c.point.tick}
      </text>
    )}
    <rect
      x={c.x - hitW / 2}
      y={PAD_T}
      width={hitW}
      height={bottomY - PAD_T}
      fill="transparent"
      onMouseEnter={() => onSelectIdx(c.index)}
    />
  </g>
);

export const ForecastSvgGrid = ({
  geo,
  format,
}: {
  geo: ForecastGeometry;
  format: (n: number) => string;
}) => (
  <>
    {geo.yTicks.map((val) => {
      const y = PAD_T + (1 - val / geo.maxY) * (CHART_H - PAD_T - PAD_B);
      return (
        <g key={val}>
          <line
            x1={PAD_L}
            y1={y}
            x2={CHART_W - PAD_R}
            y2={y}
            stroke="var(--ui-border)"
            strokeOpacity="0.7"
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
          <text
            x={PAD_L - 6}
            y={y + 3}
            textAnchor="end"
            fontSize="10"
            fill="var(--ui-muted-foreground)"
          >
            {val === 0 ? "0" : format(val)}
          </text>
        </g>
      );
    })}
  </>
);

function formatSignedPct(n: number): string {
  return n >= 0 ? `+${n}%` : `${n}%`;
}

export interface ForecastKpiProps {
  geo: ForecastGeometry;
  labels: Pick<TokenForecastLabels, "used" | "forecast" | "sinceEvent">;
  unit: string;
  format: (n: number) => string;
}

export const ForecastKpiStrip = ({ geo, labels, unit, format }: ForecastKpiProps) => (
  <div
    data-slot="token-forecast-kpi"
    className="grid grid-cols-1 gap-2 @min-[26rem]/tkf:grid-cols-3"
  >
    <div className="rounded-xl bg-muted/55 px-3 py-2.5">
      <p className="m-0 text-[11px] text-muted-foreground">{labels.used}</p>
      <p className="m-0 mt-1 flex items-baseline gap-1">
        <strong className="text-lg font-semibold text-foreground">{format(geo.usedNow)}</strong>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </p>
    </div>
    <div className="rounded-xl bg-muted/55 px-3 py-2.5">
      <p className="m-0 text-[11px] text-muted-foreground">{labels.forecast}</p>
      <p className="m-0 mt-1 flex flex-wrap items-baseline gap-1.5">
        <strong className="text-lg font-semibold text-foreground">{format(geo.forecastEnd)}</strong>
        <span className="text-xs text-muted-foreground">{unit}</span>
        <span className="inline-flex items-center gap-1 rounded bg-(--ui-context-tools)/18 px-1.5 py-0.5 text-[11px] font-medium text-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-(--ui-context-tools)" />
          <span>{formatSignedPct(geo.forecastDeltaPct)}</span>
        </span>
      </p>
    </div>
    {geo.sinceLastEventPct !== null && geo.lastEventLabel && (
      <div className="rounded-xl bg-muted/55 px-3 py-2.5">
        <p className="m-0 truncate text-[11px] text-muted-foreground">
          {labels.sinceEvent(geo.lastEventLabel)}
        </p>
        <p
          className={cn("m-0 mt-1 flex items-center gap-1.5 text-lg font-semibold text-foreground")}
        >
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-(--ui-context-user)"
          />
          <span>{formatSignedPct(geo.sinceLastEventPct)}</span>
        </p>
      </div>
    )}
  </div>
);

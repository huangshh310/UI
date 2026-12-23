"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  computeEvalTrendGeometry,
  EVALS_TREND_H,
  EVALS_TREND_W,
  formatEvalDelta,
  formatEvalPassRate,
  resolveEvalDeltaDirection,
} from "./evals-screen.a-model.js";
import type { EvalsScreenLabels, EvalVersionItem } from "./evals-screen.types.js";
import {
  evalsCardClass,
  evalsDeltaBadgeVariants,
  evalsVersionBarCardVariants,
} from "./evals-screen.variants.js";

const EvalsTrendTicks = ({ ticks }: { ticks: readonly { value: number; y: number }[] }) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value}>
        <line
          x1={38}
          x2={EVALS_TREND_W - 16}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={32}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {tick.value}%
        </text>
      </g>
    ))}
  </>
);

const EvalsTrendNodes = ({
  points,
  activeVersionId,
}: {
  points: readonly { version: EvalVersionItem; x: number; y: number }[];
  activeVersionId: string;
}) => (
  <>
    {points.map((pt) => {
      const active = pt.version.id === activeVersionId;
      return (
        <g key={pt.version.id}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r={active ? 4.5 : 3}
            fill={active ? "var(--ui-primary)" : "var(--ui-card)"}
            stroke="var(--ui-primary)"
            strokeWidth={2}
          />
          <text
            x={pt.x}
            y={EVALS_TREND_H - 6}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {pt.version.label}
          </text>
        </g>
      );
    })}
  </>
);

const EvalsTrendSvg = ({
  versions,
  activeVersionId,
}: {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
}) => {
  const geo = useMemo(() => computeEvalTrendGeometry(versions), [versions]);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${EVALS_TREND_W} ${EVALS_TREND_H}`}
      className="h-36 w-full overflow-visible"
    >
      <EvalsTrendTicks ticks={geo.ticks} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-primary)" fillOpacity={0.07} />}
      {geo.linePath && (
        <path
          d={geo.linePath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <EvalsTrendNodes points={geo.points} activeVersionId={activeVersionId} />
    </svg>
  );
};

interface EvalsVersionBarCardProps {
  version: EvalVersionItem;
  selected: boolean;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (version: EvalVersionItem) => void;
}

const EvalsVersionBarCard = (props: EvalsVersionBarCardProps) => {
  const rateText = formatEvalPassRate(props.version.passRate, props.formatValue);
  const direction = resolveEvalDeltaDirection(props.version.deltaPercent);
  const barWidthPct = Math.max(8, Math.min(100, Math.round(props.version.passRate)));

  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.versionBarAriaLabel(props.version.label, rateText)}
      data-slot="evals-version-bar"
      onClick={() => props.onSelect(props.version)}
      className={evalsVersionBarCardVariants({ selected: props.selected })}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-foreground">
          {props.version.label}
        </span>
        <span className={evalsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatEvalDelta(props.version.deltaPercent)}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${barWidthPct}%` }}
          className={
            props.selected
              ? "h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
              : "h-full rounded-full bg-primary/45 transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
          }
        />
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
          {rateText}
        </span>
        <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {props.labels.passSummaryText(
            props.version.passedCount,
            props.version.failedCount,
            props.version.pendingCount,
          )}
        </span>
      </div>
    </button>
  );
};

export interface EvalsVersionChartProps {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectVersion: (version: EvalVersionItem) => void;
}

export const EvalsVersionChart = (props: EvalsVersionChartProps) => (
  <section data-slot="evals-versions-section" className={evalsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">
        {props.labels.versionsHeading}
      </h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.versionsSubtitle}</p>
    </div>
    <EvalsTrendSvg versions={props.versions} activeVersionId={props.activeVersionId} />
    <div className="grid grid-cols-1 gap-2 @[460px]:grid-cols-2">
      {props.versions.map((version) => (
        <EvalsVersionBarCard
          key={version.id}
          version={version}
          selected={version.id === props.activeVersionId}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelect={props.onSelectVersion}
        />
      ))}
    </div>
  </section>
);

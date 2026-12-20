"use client";

import { cn } from "@matt-ui/utils";
import {
  Activity,
  AlignLeft,
  ArrowRightToLine,
  CircleDot,
  Cpu,
  Database,
  Type,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import {
  type AxisTick,
  type ComputedStep,
  type InferenceTraceComputed,
} from "./inference-trace.model.js";
import type { InferenceTraceStepKind } from "./inference-trace.types.js";
import {
  itrcBarBase,
  itrcGridCols,
  itrcRow,
  itrcTrackCell,
  STEP_BAR_STYLE,
} from "./inference-trace.variants.js";

const DEFAULT_KIND_ICONS: Record<InferenceTraceStepKind, ReactNode> = {
  load: <Cpu className="size-3.5" aria-hidden="true" />,
  tokenize: <Type className="size-3.5" aria-hidden="true" />,
  prefill: <ArrowRightToLine className="size-3.5" aria-hidden="true" />,
  cache: <Database className="size-3.5" aria-hidden="true" />,
  decode: <AlignLeft className="size-3.5" aria-hidden="true" />,
  stream: <Activity className="size-3.5" aria-hidden="true" />,
  other: <CircleDot className="size-3.5" aria-hidden="true" />,
};

const TraceAxisHeader = ({ ticks }: { ticks: AxisTick[] }) => (
  <div className={cn(itrcGridCols, "hidden @min-[26.25rem]/itrc:grid pb-1")} aria-hidden="true">
    <span />
    <div className="relative h-4">
      {ticks.map((tick, index) => {
        const isLast = index === ticks.length - 1;
        return (
          <span
            key={tick.ms}
            style={isLast ? { right: 0 } : { left: `${tick.pct}%` }}
            className={cn(
              "absolute top-0 whitespace-nowrap text-[11px] leading-none text-muted-foreground tabular-nums",
              index === 0 || isLast ? "translate-x-0" : "-translate-x-1/2",
            )}
          >
            {tick.label}
          </span>
        );
      })}
    </div>
    <span />
  </div>
);

const StepTrackBar = ({ item, reducedMotion }: { item: ComputedStep; reducedMotion: boolean }) => {
  if (item.state === "waiting") return null;
  const isRunning = item.state === "running";
  return (
    <div
      data-slot="inference-trace-bar"
      data-kind={item.kind}
      data-state={item.state}
      style={{
        left: `${item.leftPct}%`,
        width: `${item.widthPct}%`,
        ...STEP_BAR_STYLE[item.kind],
      }}
      className={cn(itrcBarBase, "absolute top-1/2 -translate-y-1/2")}
    >
      {isRunning && !reducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "220%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 right-0 w-0.5 bg-white/85"
          />
        </>
      )}
    </div>
  );
};

const StepTrackCell = ({
  item,
  ticks,
  firstTokenPct,
  reducedMotion,
}: {
  item: ComputedStep;
  ticks: AxisTick[];
  firstTokenPct: number | null;
  reducedMotion: boolean;
}) => (
  <div className={itrcTrackCell}>
    {ticks.map((tick) => (
      <span
        key={tick.ms}
        aria-hidden="true"
        style={tick.pct >= 100 ? { right: 0 } : { left: `${tick.pct}%` }}
        className="pointer-events-none absolute inset-y-0 w-px bg-border/55"
      />
    ))}
    {firstTokenPct !== null && (
      <span
        aria-hidden="true"
        style={{ left: `${firstTokenPct}%` }}
        className="pointer-events-none absolute inset-y-0 z-10 w-px border-l border-dashed border-(--ui-trail)"
      />
    )}
    <StepTrackBar item={item} reducedMotion={reducedMotion} />
  </div>
);

const StepLabelCell = ({ item }: { item: ComputedStep }) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
      {item.step.icon ?? DEFAULT_KIND_ICONS[item.kind]}
    </span>
    <span
      title={item.step.label}
      className={cn(
        "truncate font-medium",
        item.state === "waiting" ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {item.step.label}
    </span>
    {item.step.detail && (
      <span
        title={item.step.detail}
        className="truncate text-xs text-muted-foreground @min-[26.25rem]/itrc:hidden @min-[32.5rem]/itrc:inline"
      >
        {item.step.detail}
      </span>
    )}
  </div>
);

const TraceStepRow = ({
  item,
  ticks,
  firstTokenPct,
  reducedMotion,
  formatDuration,
}: {
  item: ComputedStep;
  ticks: AxisTick[];
  firstTokenPct: number | null;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) => (
  <li
    data-slot="inference-trace-step"
    data-state={item.state}
    data-kind={item.kind}
    className={itrcRow}
  >
    <StepLabelCell item={item} />
    <span
      className={cn(
        "justify-self-end text-xs tabular-nums @min-[26.25rem]/itrc:order-last",
        item.state === "running" ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      {item.state === "waiting" ? "–" : formatDuration(item.elapsedMs)}
    </span>
    <StepTrackCell
      item={item}
      ticks={ticks}
      firstTokenPct={firstTokenPct}
      reducedMotion={reducedMotion}
    />
  </li>
);

export const TraceChart = ({
  computed,
  reducedMotion,
  formatDuration,
}: {
  computed: InferenceTraceComputed;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) => (
  <div data-slot="inference-trace-chart" className="grid grid-cols-1 min-w-0">
    <TraceAxisHeader ticks={computed.ticks} />
    <ul className="m-0 grid grid-cols-1 min-w-0 list-none p-0">
      {computed.steps.map((item) => (
        <TraceStepRow
          key={item.step.id}
          item={item}
          ticks={computed.ticks}
          firstTokenPct={computed.firstTokenPct}
          reducedMotion={reducedMotion}
          formatDuration={formatDuration}
        />
      ))}
    </ul>
  </div>
);

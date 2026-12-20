"use client";

import { cn } from "@matt-ui/utils";
import { Check, Cpu, Gauge, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import type { InferenceTraceComputed } from "./inference-trace.model.js";
import type { InferenceTraceLabels, InferenceTraceModel } from "./inference-trace.types.js";

/** 渲染所需的文案与格式化 */
export interface TraceView {
  labels: InferenceTraceLabels;
  formatDuration: (ms: number) => string;
  formatValue: (value: number, decimals: number) => string;
  reducedMotion: boolean;
}
import {
  itrcBadge,
  itrcBadgeDone,
  itrcBadgeRunning,
  itrcHeader,
  itrcIconBox,
  itrcSummary,
} from "./inference-trace.variants.js";

const TraceStatusBadge = ({
  computed,
  view: { labels, reducedMotion, formatDuration },
}: {
  computed: InferenceTraceComputed;
  view: TraceView;
}) => (
  <span
    data-slot="inference-trace-status"
    data-done={computed.done ? "true" : "false"}
    className={cn(itrcBadge, computed.done ? itrcBadgeDone : itrcBadgeRunning)}
  >
    {computed.done ? (
      <motion.span
        key="done-icon"
        initial={reducedMotion ? false : { scale: 0.65, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 24 }
        }
        className="inline-flex items-center"
      >
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      </motion.span>
    ) : (
      <LoaderCircle
        className="size-3.5 animate-spin text-(--ui-trail) motion-reduce:animate-none"
        aria-hidden="true"
      />
    )}
    <span>
      {computed.done ? labels.done : labels.running} {formatDuration(computed.badgeMs)}
    </span>
  </span>
);

export const TraceHeader = ({
  model,
  fallbackName,
  computed,
  view,
}: {
  model?: InferenceTraceModel;
  fallbackName: string;
  computed: InferenceTraceComputed | null;
  view: TraceView;
}) => (
  <div data-slot="inference-trace-header" className={itrcHeader}>
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={itrcIconBox} aria-hidden="true">
        {model?.icon ?? <Cpu className="size-4 text-(--ui-trail)" />}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground group-data-[surface=clean]/itrc:font-medium">
          {model?.name ?? fallbackName}
        </p>
        {model?.detail && <p className="truncate text-xs text-muted-foreground">{model.detail}</p>}
      </div>
    </div>
    {computed && <TraceStatusBadge computed={computed} view={view} />}
  </div>
);

export const TraceSummaryBar = ({
  computed,
  firstToken,
  tokens,
  speed,
  view: { labels, formatDuration, formatValue },
}: {
  computed: InferenceTraceComputed;
  firstToken?: number | undefined;
  tokens?: number | undefined;
  speed?: number | undefined;
  view: TraceView;
}) => {
  const showFt = computed.firstTokenReached && firstToken !== undefined;
  const showSpeed = computed.firstTokenReached && speed !== undefined && speed > 0;
  const showTokens = computed.firstTokenReached && tokens !== undefined;

  return (
    <div data-slot="inference-trace-summary" className={itrcSummary}>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-px border-l border-dashed border-(--ui-trail)"
        />
        <span className="text-muted-foreground">{labels.firstToken}</span>
        <span className="font-semibold text-foreground">
          {showFt ? formatDuration(firstToken) : "–"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="flex items-center gap-1.5">
          <Gauge className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="font-semibold text-foreground">
            {showSpeed ? labels.speed(formatValue(speed, 1)) : "–"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">{labels.tokens}</span>
          <span className="font-semibold text-foreground">
            {showTokens ? formatValue(tokens, 0) : "–"}
          </span>
        </div>
      </div>
    </div>
  );
};

"use client";

import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle, Play, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { formatEta, formatSpeed } from "./model-pull.model.js";
import type { ModelPullPhase } from "./model-pull.types.js";
import { mplFooter, mplPrimaryBtn } from "./model-pull.variants.js";

const PHASE_STEPS: { id: ModelPullPhase; label: string }[] = [
  { id: "pulling", label: "拉取" },
  { id: "verifying", label: "校验" },
  { id: "loading", label: "载入" },
  { id: "ready", label: "就绪" },
];

const PHASE_ORDER: Record<ModelPullPhase, number> = {
  pulling: 0,
  verifying: 1,
  loading: 2,
  ready: 3,
  failed: -1,
};

const PullPhaseTrail = ({ phase }: { phase: ModelPullPhase }) => {
  const currentIdx = PHASE_ORDER[phase];
  return (
    <ol className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0">
      {PHASE_STEPS.map((step, idx) => {
        const isCurrent = phase !== "failed" && idx === currentIdx;
        const isPast = phase === "ready" || (phase !== "failed" && idx < currentIdx);
        return (
          <li
            key={step.id}
            className={cn(
              "inline-flex items-center gap-1 font-medium",
              isCurrent && phase !== "ready"
                ? "text-foreground"
                : isPast
                  ? "text-foreground"
                  : "text-muted-foreground",
            )}
          >
            {isCurrent && phase !== "ready" && (
              <LoaderCircle
                className="size-3 animate-spin text-(--ui-trail) motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            <span>{step.label}</span>
            {isPast && (
              <Check className="size-3 text-success" strokeWidth={2.5} aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export interface PullFooterProps {
  phase: ModelPullPhase;
  speed?: number;
  eta?: number;
  loadPct: number;
  verifiedCount: number;
  totalLayers: number;
  error: string;
  reducedMotion: boolean;
  onRun?: () => void;
  onRetry?: () => void;
}

const PullLoadingMeter = ({
  loadPct,
  reducedMotion,
}: {
  loadPct: number;
  reducedMotion: boolean;
}) => (
  <span className="inline-flex items-center gap-2 text-muted-foreground">
    <span>载入显存</span>
    <span className="relative h-1.5 w-16 overflow-hidden rounded-full bg-border/80">
      <motion.span
        initial={false}
        animate={{ width: `${Math.min(100, Math.max(0, loadPct))}%` }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 rounded-full bg-(--ui-trail)"
      />
    </span>
    <span className="font-medium text-foreground">{Math.round(loadPct)}%</span>
  </span>
);

const PullFooterRight = (p: PullFooterProps) => {
  if (p.phase === "pulling") {
    return (
      <span className="text-muted-foreground">
        {p.speed !== undefined && (
          <strong className="font-medium text-foreground">{formatSpeed(p.speed)}</strong>
        )}
        {p.eta !== undefined && <span className="ms-2">剩余 {formatEta(p.eta)}</span>}
      </span>
    );
  }
  if (p.phase === "verifying")
    return (
      <span className="text-muted-foreground">
        已校验 {p.verifiedCount} / {p.totalLayers}
      </span>
    );
  if (p.phase === "loading")
    return <PullLoadingMeter loadPct={p.loadPct} reducedMotion={p.reducedMotion} />;
  if (p.phase === "ready" && p.onRun) {
    return (
      <button type="button" onClick={p.onRun} className={mplPrimaryBtn}>
        <Play className="size-3" aria-hidden="true" />
        <span>运行模型</span>
      </button>
    );
  }
  if (p.phase === "failed") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-destructive">{p.error}</span>
        {p.onRetry && (
          <button type="button" onClick={p.onRetry} className={mplPrimaryBtn}>
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>重试</span>
          </button>
        )}
      </div>
    );
  }
  return null;
};

export const PullFooterBar = (props: PullFooterProps) => (
  <div data-slot="model-pull-footer" className={mplFooter}>
    <PullPhaseTrail phase={props.phase} />
    <div className="flex items-center gap-2 tabular-nums">
      <PullFooterRight {...props} />
    </div>
  </div>
);

"use client";

import { cn } from "@matt-ui/utils";
import {
  AlertCircle,
  Braces,
  Check,
  Cpu,
  FileText,
  Layers,
  LoaderCircle,
  Type,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { resolveLayerStatus, type ModelPullView } from "./model-pull.model.js";
import type {
  ModelPullLabels,
  ModelPullPhase,
  PullLayer,
  PullLayerKind,
  PullLayerStatus,
  PullModel,
} from "./model-pull.types.js";
import { mplBadge, mplIconBox, mplLayerRow } from "./model-pull.variants.js";

const LAYER_ICONS: Record<PullLayerKind, ReactNode> = {
  weights: <Layers className="size-3.5" aria-hidden="true" />,
  tokenizer: <Type className="size-3.5" aria-hidden="true" />,
  template: <Braces className="size-3.5" aria-hidden="true" />,
  license: <FileText className="size-3.5" aria-hidden="true" />,
  other: <FileText className="size-3.5" aria-hidden="true" />,
};

const BAR_COLORS: Record<PullLayerStatus, string> = {
  waiting: "var(--ui-border)",
  pulling: "var(--ui-trail)",
  verifying: "var(--ui-context-tools)",
  done: "var(--ui-context-summary)",
  failed: "var(--ui-destructive)",
};

function resolveBadgeMeta(
  phase: ModelPullPhase,
  pullPct: number,
  loadPct: number,
  labels: ModelPullLabels,
) {
  if (phase === "ready") {
    return {
      text: labels.badgeReady,
      cls: "bg-success/14 text-success dark:bg-success/18",
      icon: <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />,
    };
  }
  if (phase === "failed") {
    return {
      text: labels.badgeFailed,
      cls: "bg-destructive/14 text-destructive",
      icon: <AlertCircle className="size-3" aria-hidden="true" />,
    };
  }
  const text =
    phase === "pulling"
      ? labels.badgePulling(pullPct)
      : phase === "verifying"
        ? labels.badgeVerifying
        : labels.badgeLoading(loadPct);
  return {
    text,
    cls: "bg-(--ui-trail)/12 text-foreground",
    icon: (
      <LoaderCircle
        className="size-3 animate-spin text-(--ui-trail) motion-reduce:animate-none"
        aria-hidden="true"
      />
    ),
  };
}

export const PullFallbackHeader = ({ title, titleId }: { title: ReactNode; titleId: string }) => (
  <div data-slot="model-pull-header" className="flex items-center gap-2.5">
    <div className={mplIconBox} aria-hidden="true">
      <Cpu className="size-4" />
    </div>
    <p
      id={titleId}
      className="truncate font-semibold text-foreground group-data-[surface=clean]/mpl:font-medium"
    >
      {title}
    </p>
  </div>
);

export const PullHeader = ({
  model,
  totalBytes,
  phase,
  pullPct,
  loadPct,
  titleId,
  view,
}: {
  model: PullModel;
  totalBytes: number;
  phase: ModelPullPhase;
  pullPct: number;
  loadPct: number;
  titleId: string;
  view: ModelPullView;
}) => {
  const badge = resolveBadgeMeta(phase, pullPct, loadPct, view.labels);
  const formattedTotal = view.formatBytes(totalBytes);
  const subtitle = model.detail ? `${model.detail} · ${formattedTotal}` : formattedTotal;
  return (
    <div
      data-slot="model-pull-header"
      className="flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className={mplIconBox} aria-hidden="true">
          {model.icon ?? <Cpu className="size-4" />}
        </div>
        <div className="min-w-0">
          <p
            id={titleId}
            className="truncate font-semibold text-foreground group-data-[surface=clean]/mpl:font-medium"
          >
            {model.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <span data-slot="model-pull-status" data-phase={phase} className={cn(mplBadge, badge.cls)}>
        {badge.icon}
        <span>{badge.text}</span>
      </span>
    </div>
  );
};

function LayerStatusGlyph({ status }: { status: PullLayerStatus }) {
  return (
    <span className="inline-flex size-3.5 items-center justify-center">
      {status === "done" && (
        <Check className="size-3.5 text-success" strokeWidth={2.5} aria-hidden="true" />
      )}
      {status === "failed" && (
        <AlertCircle className="size-3.5 text-destructive" aria-hidden="true" />
      )}
    </span>
  );
}

function calcLayerPct(layer: PullLayer, status: PullLayerStatus): number {
  if (status === "done" || layer.size <= 0) return 100;
  return Math.round(Math.min(1, Math.max(0, layer.done / layer.size)) * 100);
}

const LayerBar = ({
  pct,
  status,
  reducedMotion,
}: {
  pct: number;
  status: PullLayerStatus;
  reducedMotion: boolean;
}) => (
  <div className="relative col-span-4 mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted @min-[26rem]/mpl:col-span-1 @min-[26rem]/mpl:mt-0">
    <motion.span
      initial={false}
      animate={{ width: `${pct}%`, backgroundColor: BAR_COLORS[status] }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-y-0 left-0 overflow-hidden rounded-full"
    >
      {status === "pulling" && !reducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "220%" }}
          transition={{ duration: 1.35, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
      )}
    </motion.span>
  </div>
);

export const PullLayerRow = ({
  layer,
  phase,
  view,
}: {
  layer: PullLayer;
  phase: ModelPullPhase;
  view: ModelPullView;
}) => {
  const status = resolveLayerStatus(layer, phase);
  const pct = calcLayerPct(layer, status);
  const sizeText =
    status === "done"
      ? view.formatBytes(layer.size)
      : `${view.formatBytes(layer.done)} / ${view.formatBytes(layer.size)}`;

  return (
    <li data-slot="model-pull-layer" data-status={status} className={mplLayerRow}>
      <span className="inline-flex size-4 items-center justify-center text-muted-foreground">
        {LAYER_ICONS[layer.kind ?? "other"]}
      </span>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate font-medium text-foreground">{layer.label}</span>
        {layer.part && (
          <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[11px] leading-none text-muted-foreground">
            {layer.part}
          </span>
        )}
      </div>
      <LayerBar pct={pct} status={status} reducedMotion={view.reducedMotion} />
      <span className="justify-self-end text-xs text-muted-foreground tabular-nums">
        {sizeText}
      </span>
      <LayerStatusGlyph status={status} />
    </li>
  );
};

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ModelPull：展示本地模型分片下载、摘要校验、载入显存与就绪/重试全生命周期的拉取进度卡片。 */

import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Braces,
  Check,
  Cpu,
  FileText,
  Layers,
  LoaderCircle,
  Play,
  RotateCcw,
  Type,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useMemo } from "react";

export const mplRoot = [
  "group/mpl @container/mpl box-border grid grid-cols-1 min-w-0 w-full max-w-[33.75rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-[18px] data-[surface=classic]:p-[18px]",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const mplIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/mpl:size-[34px] group-data-[surface=classic]/mpl:rounded-[10px]",
].join(" ");

export const mplBadge = [
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/mpl:h-[26px] group-data-[surface=classic]/mpl:rounded-full group-data-[surface=classic]/mpl:px-3 group-data-[surface=classic]/mpl:font-semibold",
].join(" ");

export const mplLayerRow = [
  "grid min-w-0 items-center gap-x-2.5 min-h-8",
  "grid-cols-[1rem_minmax(0,1fr)_auto_0.875rem] @min-[26rem]/mpl:grid-cols-[1rem_8.75rem_minmax(0,1fr)_6.25rem_0.875rem]",
].join(" ");

export const mplFooter = [
  "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-3 py-2 text-xs",
  "group-data-[surface=classic]/mpl:rounded-xl group-data-[surface=classic]/mpl:px-3.5 group-data-[surface=classic]/mpl:py-2.5",
].join(" ");

export const mplPrimaryBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/mpl:rounded-full",
].join(" ");
export type ModelPullSurface = "clean" | "classic";

export type ModelPullPhase = "pulling" | "verifying" | "loading" | "ready" | "failed";

export type PullLayerKind = "weights" | "tokenizer" | "template" | "license" | "other";

export type PullLayerStatus = "waiting" | "pulling" | "verifying" | "done" | "failed";

export interface PullModel {
  name: string;
  detail?: string;
  icon?: ReactNode;
}

export interface PullLayer {
  id: string;
  label: string;
  /** 层总字节数 */
  size: number;
  /** 已下载字节数 */
  done: number;
  /** 可选分片标签，如 "1 / 3" */
  part?: string;
  kind?: PullLayerKind;
  digest?: string;
  status?: PullLayerStatus;
}

export interface ModelPullProps extends Omit<ComponentProps<"article">, "title"> {
  model: PullModel;
  layers: PullLayer[];
  phase: ModelPullPhase;
  /** 当前下载速率（bytes/s） */
  speed?: number;
  /** 剩余秒数 */
  eta?: number;
  /** 载入显存比例 0..1 */
  loaded?: number;
  /** 失败原因文案 */
  error?: string;
  onRun?: () => void;
  onRetry?: () => void;
  surface?: ModelPullSurface;
  title?: string;
}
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

interface PullFooterProps {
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

const PullFooterBar = (props: PullFooterProps) => (
  <div data-slot="model-pull-footer" className={mplFooter}>
    <PullPhaseTrail phase={props.phase} />
    <div className="flex items-center gap-2 tabular-nums">
      <PullFooterRight {...props} />
    </div>
  </div>
);
export function formatBytes(bytes: number): string {
  const safe = Math.max(0, bytes);
  if (safe < 1024) return `${Math.round(safe)} B`;
  if (safe < 1024 ** 2) return `${(safe / 1024).toFixed(1)} KB`;
  if (safe < 1024 ** 3) return `${Math.round(safe / 1024 ** 2)} MB`;
  return `${(safe / 1024 ** 3).toFixed(1)} GB`;
}

export function formatSpeed(bytesPerSec: number): string {
  const safe = Math.max(0, bytesPerSec);
  if (safe >= 1024 ** 3) return `${(safe / 1024 ** 3).toFixed(1)} GB/s`;
  if (safe >= 1024 ** 2) return `${Math.round(safe / 1024 ** 2)} MB/s`;
  return `${Math.round(safe / 1024)} KB/s`;
}

export function formatEta(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function resolveLayerStatus(layer: PullLayer, phase: ModelPullPhase): PullLayerStatus {
  if (layer.status) return layer.status;
  if (phase === "ready" || phase === "loading") return "done";
  if (layer.done >= layer.size && layer.size > 0) return "done";
  if (phase === "failed") return "failed";
  if (phase === "verifying") return "verifying";
  return layer.done > 0 ? "pulling" : "waiting";
}

export function computePullTotals(layers: readonly PullLayer[], phase: ModelPullPhase, loaded = 0) {
  const totalBytes = layers.reduce((acc, l) => acc + Math.max(0, l.size), 0);
  const doneBytes = layers.reduce((acc, l) => acc + Math.min(l.size, Math.max(0, l.done)), 0);
  const pullPct = totalBytes > 0 ? Math.round((doneBytes / totalBytes) * 100) : 0;
  const loadPct = Math.round(Math.max(0, Math.min(1, loaded)) * 100);
  const verifiedCount = layers.filter((l) => resolveLayerStatus(l, phase) === "done").length;

  return { totalBytes, doneBytes, pullPct, loadPct, verifiedCount };
}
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

function resolveBadgeMeta(phase: ModelPullPhase, pullPct: number, loadPct: number) {
  if (phase === "ready") {
    return {
      text: "就绪",
      cls: "bg-success/14 text-success dark:bg-success/18",
      icon: <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />,
    };
  }
  if (phase === "failed") {
    return {
      text: "失败",
      cls: "bg-destructive/14 text-destructive",
      icon: <AlertCircle className="size-3" aria-hidden="true" />,
    };
  }
  const text =
    phase === "pulling"
      ? `拉取中 ${pullPct}%`
      : phase === "verifying"
        ? "校验中"
        : `载入中 ${loadPct}%`;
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

const PullHeader = ({
  model,
  totalBytes,
  phase,
  pullPct,
  loadPct,
}: {
  model: PullModel;
  totalBytes: number;
  phase: ModelPullPhase;
  pullPct: number;
  loadPct: number;
}) => {
  const badge = resolveBadgeMeta(phase, pullPct, loadPct);
  const subtitle = model.detail
    ? `${model.detail} · ${formatBytes(totalBytes)}`
    : formatBytes(totalBytes);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className={mplIconBox} aria-hidden="true">
          {model.icon ?? <Cpu className="size-4" />}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground group-data-[surface=clean]/mpl:font-medium">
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

const PullLayerRow = ({
  layer,
  phase,
  reducedMotion,
}: {
  layer: PullLayer;
  phase: ModelPullPhase;
  reducedMotion: boolean;
}) => {
  const status = resolveLayerStatus(layer, phase);
  const pct = calcLayerPct(layer, status);
  const sizeText =
    status === "done"
      ? formatBytes(layer.size)
      : `${formatBytes(layer.done)} / ${formatBytes(layer.size)}`;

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
      <LayerBar pct={pct} status={status} reducedMotion={reducedMotion} />
      <span className="justify-self-end text-xs text-muted-foreground tabular-nums">
        {sizeText}
      </span>
      <LayerStatusGlyph status={status} />
    </li>
  );
};
function stripModelPullProps(props: ModelPullProps) {
  const {
    model: _m,
    layers: _l,
    phase: _p,
    speed: _sp,
    eta: _e,
    loaded: _ld,
    error: _er,
    onRun: _or,
    onRetry: _rt,
    surface: _sf,
    title: _t,
    className: _c,
    ...rest
  } = props;
  return rest;
}

export function ModelPull(props: ModelPullProps) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const totals = useMemo(
    () => computePullTotals(props.layers, props.phase, props.loaded ?? 0),
    [props.layers, props.phase, props.loaded],
  );

  return (
    <article
      aria-label={props.title ?? "模型拉取进度"}
      data-slot="model-pull"
      data-surface={surface}
      data-phase={props.phase}
      className={cn(mplRoot, props.className)}
      {...stripModelPullProps(props)}
    >
      <PullHeader
        model={props.model}
        totalBytes={totals.totalBytes}
        phase={props.phase}
        pullPct={totals.pullPct}
        loadPct={totals.loadPct}
      />
      <ul className="m-0 grid grid-cols-1 min-w-0 list-none gap-1.5 p-0">
        {props.layers.map((layer) => (
          <PullLayerRow
            key={layer.id}
            layer={layer}
            phase={props.phase}
            reducedMotion={reducedMotion}
          />
        ))}
      </ul>
      <PullFooterBar
        phase={props.phase}
        speed={props.speed}
        eta={props.eta}
        loadPct={totals.loadPct}
        verifiedCount={totals.verifiedCount}
        totalLayers={props.layers.length}
        error={props.error ?? "下载已中断"}
        reducedMotion={reducedMotion}
        onRun={props.onRun}
        onRetry={props.onRetry}
      />
    </article>
  );
}

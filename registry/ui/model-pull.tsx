// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ModelPull：展示本地模型分片下载、摘要校验、载入显存与就绪/重试全生命周期的拉取进度卡片。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与运行、重试回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelPullData {
  model: PullModel;
  layers: PullLayer[];
  phase: ModelPullPhase;
  /** 当前下载速率（bytes/s） */
  speed?: number;
  /** 剩余秒数 */
  eta?: number;
  /** 载入显存比例 0..1 */
  loaded?: number;
  /** 阶段失败时的原因文案 */
  failureReason?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ModelPullLabels extends DataStateLabels {
  defaultTitle: string;
  phasePulling: string;
  phaseVerifying: string;
  phaseLoading: string;
  phaseReady: string;
  badgePulling: (pct: number) => string;
  badgeVerifying: string;
  badgeLoading: (pct: number) => string;
  badgeReady: string;
  badgeFailed: string;
  etaRemaining: (eta: string) => string;
  verifiedProgress: (verified: number, total: number) => string;
  loadingVram: string;
  runModel: string;
  retryPull: string;
  interrupted: string;
}

export interface ModelPullBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题与可访问名称 */
  title?: ReactNode;
  surface?: ModelPullSurface;
  /** 覆盖字节大小格式化 */
  formatValue?: (bytes: number) => string;
  /** 覆盖下载速率格式化 */
  formatSpeed?: (bytesPerSec: number) => string;
  /** 覆盖剩余时长格式化 */
  formatEta?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelPullLabels>;
  /** 就绪阶段点击运行按钮时触发；未提供时不渲染入口 */
  onRun?: (model: PullModel) => void;
}

export type ModelPullProps<TSource = ModelPullData> = ModelPullBaseProps &
  DataSourceProps<ModelPullData, TSource>;
const PHASE_ORDER: Record<ModelPullPhase, number> = {
  pulling: 0,
  verifying: 1,
  loading: 2,
  ready: 3,
  failed: -1,
};

const PullPhaseTrail = ({ phase, view }: { phase: ModelPullPhase; view: ModelPullView }) => {
  const currentIdx = PHASE_ORDER[phase];
  const steps: { id: ModelPullPhase; label: string }[] = [
    { id: "pulling", label: view.labels.phasePulling },
    { id: "verifying", label: view.labels.phaseVerifying },
    { id: "loading", label: view.labels.phaseLoading },
    { id: "ready", label: view.labels.phaseReady },
  ];

  return (
    <ol
      data-slot="model-pull-phases"
      className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0"
    >
      {steps.map((step, idx) => {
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
  model: PullModel;
  phase: ModelPullPhase;
  speed?: number;
  eta?: number;
  loadPct: number;
  verifiedCount: number;
  totalLayers: number;
  failureReason: string;
  view: ModelPullView;
  onRun?: (model: PullModel) => void;
  onRetry?: () => void;
}

const PullLoadingMeter = ({ loadPct, view }: { loadPct: number; view: ModelPullView }) => (
  <span className="inline-flex items-center gap-2 text-muted-foreground">
    <span>{view.labels.loadingVram}</span>
    <span className="relative h-1.5 w-16 overflow-hidden rounded-full bg-border/80">
      <motion.span
        initial={false}
        animate={{ width: `${Math.min(100, Math.max(0, loadPct))}%` }}
        transition={
          view.reducedMotion ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
        }
        className="absolute inset-y-0 left-0 rounded-full bg-(--ui-trail)"
      />
    </span>
    <span className="font-medium text-foreground">{Math.round(loadPct)}%</span>
  </span>
);

const PullFooterRight = (p: PullFooterProps) => {
  const { view } = p;
  if (p.phase === "pulling") {
    return (
      <span className="text-muted-foreground">
        {p.speed !== undefined && (
          <strong className="font-medium text-foreground">{view.formatSpeed(p.speed)}</strong>
        )}
        {p.eta !== undefined && (
          <span className="ms-2">{view.labels.etaRemaining(view.formatEta(p.eta))}</span>
        )}
      </span>
    );
  }
  if (p.phase === "verifying") {
    return (
      <span className="text-muted-foreground">
        {view.labels.verifiedProgress(p.verifiedCount, p.totalLayers)}
      </span>
    );
  }
  if (p.phase === "loading") return <PullLoadingMeter loadPct={p.loadPct} view={view} />;
  if (p.phase === "ready" && p.onRun) {
    return (
      <button type="button" onClick={() => p.onRun?.(p.model)} className={mplPrimaryBtn}>
        <Play className="size-3" aria-hidden="true" />
        <span>{view.labels.runModel}</span>
      </button>
    );
  }
  if (p.phase === "failed") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-destructive">{p.failureReason}</span>
        {p.onRetry && (
          <button type="button" onClick={p.onRetry} className={mplPrimaryBtn}>
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>{view.labels.retryPull}</span>
          </button>
        )}
      </div>
    );
  }
  return null;
};

const PullFooterBar = (props: PullFooterProps) => (
  <div data-slot="model-pull-footer" className={mplFooter}>
    <PullPhaseTrail phase={props.phase} view={props.view} />
    <div className="flex items-center gap-2 tabular-nums">
      <PullFooterRight {...props} />
    </div>
  </div>
);
export const DEFAULT_MODEL_PULL_LABELS: ModelPullLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无模型拉取任务",
  defaultTitle: "模型拉取进度",
  phasePulling: "拉取",
  phaseVerifying: "校验",
  phaseLoading: "载入",
  phaseReady: "就绪",
  badgePulling: (pct) => `拉取中 ${pct}%`,
  badgeVerifying: "校验中",
  badgeLoading: (pct) => `载入中 ${pct}%`,
  badgeReady: "就绪",
  badgeFailed: "失败",
  etaRemaining: (eta) => `剩余 ${eta}`,
  verifiedProgress: (verified, total) => `已校验 ${verified} / ${total}`,
  loadingVram: "载入显存",
  runModel: "运行模型",
  retryPull: "重试",
  interrupted: "下载已中断",
};

interface ModelPullView {
  labels: ModelPullLabels;
  formatBytes: (bytes: number) => string;
  formatSpeed: (bytesPerSec: number) => string;
  formatEta: (seconds: number) => string;
  reducedMotion: boolean;
}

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

const PullFallbackHeader = ({ title, titleId }: { title: ReactNode; titleId: string }) => (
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

const PullHeader = ({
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

const PullLayerRow = ({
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
function stripModelPullProps<TSource>(props: ModelPullProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    surface: _surface,
    formatValue: _formatValue,
    formatSpeed: _formatSpeed,
    formatEta: _formatEta,
    labels: _labels,
    onRun: _onRun,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePullView(props: ModelPullBaseProps): ModelPullView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_MODEL_PULL_LABELS, ...props.labels }), [props.labels]);
  return {
    labels,
    formatBytes: props.formatValue ?? formatBytes,
    formatSpeed: props.formatSpeed ?? formatSpeed,
    formatEta: props.formatEta ?? formatEta,
    reducedMotion,
  };
}

function ModelPullContent({
  data,
  view,
  onRun,
  onRetry,
}: {
  data: ModelPullData;
  view: ModelPullView;
  onRun?: ModelPullBaseProps["onRun"];
  onRetry?: ModelPullBaseProps["onRetry"];
}) {
  const totals = useMemo(
    () => computePullTotals(data.layers, data.phase, data.loaded ?? 0),
    [data.layers, data.phase, data.loaded],
  );
  return (
    <>
      <ul
        data-slot="model-pull-layers"
        className="m-0 grid min-w-0 grid-cols-1 list-none gap-1.5 p-0"
      >
        {data.layers.map((layer) => (
          <PullLayerRow key={layer.id} layer={layer} phase={data.phase} view={view} />
        ))}
      </ul>
      <PullFooterBar
        model={data.model}
        phase={data.phase}
        speed={data.speed}
        eta={data.eta}
        loadPct={totals.loadPct}
        verifiedCount={totals.verifiedCount}
        totalLayers={data.layers.length}
        failureReason={data.failureReason ?? view.labels.interrupted}
        view={view}
        onRun={onRun}
        onRetry={onRetry}
      />
    </>
  );
}

function PullHeaderRegion({
  settled,
  title,
  titleId,
  view,
}: {
  settled: ModelPullData | undefined;
  title: ModelPullBaseProps["title"];
  titleId: string;
  view: ModelPullView;
}) {
  const totals = useMemo(
    () => (settled ? computePullTotals(settled.layers, settled.phase, settled.loaded ?? 0) : null),
    [settled],
  );
  if (!settled || !totals) {
    return <PullFallbackHeader title={title ?? view.labels.defaultTitle} titleId={titleId} />;
  }
  return (
    <PullHeader
      model={settled.model}
      totalBytes={totals.totalBytes}
      phase={settled.phase}
      pullPct={totals.pullPct}
      loadPct={totals.loadPct}
      titleId={titleId}
      view={view}
    />
  );
}

export function ModelPull<TSource = ModelPullData>(props: ModelPullProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const view = usePullView(props);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="model-pull"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-phase={settled?.phase}
      className={cn(mplRoot, props.className)}
      {...stripModelPullProps(props)}
    >
      <PullHeaderRegion settled={settled} title={props.title} titleId={titleId} view={view} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        {settled && (
          <ModelPullContent
            data={settled}
            view={view}
            onRun={props.onRun}
            onRetry={props.onRetry}
          />
        )}
      </DataState>
    </article>
  );
}

import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  ModelCascadeLabels,
  ModelCascadeProps,
  ModelCascadeSurface,
  ModelCascadeTone,
} from "./model-cascade.types.js";

export const MCAS_COLORS: Record<ModelCascadeTone | "wireIdle", string> = {
  blue: "var(--ui-palette-blue)",
  purple: "var(--ui-palette-purple)",
  pink: "var(--ui-palette-pink)",
  wireIdle: "var(--ui-border-strong)",
};

export const DEFAULT_MODEL_CASCADE_LABELS: ModelCascadeLabels = {
  loading: "正在加载模型级联拓扑",
  empty: "暂无级联请求记录",
  error: "模型级联数据加载失败",
  retry: "重试",
  regionLabel: "模型级联路由拓扑",
  defaultSourceName: "财务归档夹",
  defaultArrived: "刚刚到达",
  emptyRequestTitle: "等待新票据到达",
  emptyRequestBody: "新单据进入后将在此展示正文摘要、结算字段与最终落点层级。",
  pendingOutput: "status: pending",
  costPer1kFormat: (amount) => `${amount} / 1k`,
  costEachFormat: (amount) => `${amount} / 单`,
  costPer1kMetric: "每千次成本",
  medianTimeMetric: "中位耗时",
  savedMetric: "节省成本",
  versusLabel: (value) => `对比 ${value}`,
};

export const mcasRootClass = (className?: string) =>
  cn(
    "@container/mcas relative box-border w-full max-w-[772px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mcasStageGridClass =
  "relative grid w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.45fr)] gap-x-12 gap-y-[22px] @max-[640px]/mcas:grid-cols-1 @max-[640px]/mcas:gap-y-4";

const ACTIVE_CLEAN_GLOW: Record<ModelCascadeTone, string> = {
  blue: "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_26%,transparent)]",
  purple:
    "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-purple)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-purple)_26%,transparent)]",
  pink: "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-pink)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-pink)_26%,transparent)]",
};

const ACTIVE_CLASSIC_GLOW: Record<ModelCascadeTone, string> = {
  blue: "border-palette-blue/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_28%,transparent)]",
  purple:
    "border-palette-purple/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-purple)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-purple)_28%,transparent)]",
  pink: "border-palette-pink/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-pink)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-pink)_28%,transparent)]",
};

export const mcasCardClass = (
  surface: ModelCascadeSurface,
  active = false,
  tone: ModelCascadeTone = "blue",
) =>
  cn(
    "relative z-1 min-w-0 rounded-2xl bg-card text-card-foreground transition-[box-shadow,border-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    active && (surface === "classic" ? ACTIVE_CLASSIC_GLOW[tone] : ACTIVE_CLEAN_GLOW[tone]),
  );

export const mcasSummaryTileClass = (surface: ModelCascadeSurface) =>
  cn(
    "relative z-1 min-w-0 rounded-xl bg-card px-3 py-2.5 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-4px_rgba(0,0,0,0.07)]",
  );

export const mcasStateWrapClass = (surface: ModelCascadeSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const MCAS_TONE_FILL: Record<ModelCascadeTone, string> = {
  blue: "bg-palette-blue",
  purple: "bg-palette-purple",
  pink: "bg-palette-pink",
};

export const MCAS_TONE_ICON_BOX: Record<ModelCascadeTone, string> = {
  blue: "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-blue)_11%,transparent)]",
  purple:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-purple)_11%,transparent)]",
  pink: "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-pink)_11%,transparent)]",
};

export const MCAS_TONE_PILL: Record<ModelCascadeTone, string> = {
  blue: "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-blue)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-info",
  purple:
    "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-purple)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-[color-mix(in_srgb,var(--ui-palette-purple)_74%,var(--ui-foreground))]",
  pink: "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-pink)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-commit-release",
};

export const MCAS_CLS = {
  incomingSlot:
    "col-start-1 row-start-1 row-end-4 self-center @max-[640px]/mcas:col-auto @max-[640px]/mcas:row-auto",
  tierSlot: "col-start-2 @max-[640px]/mcas:col-auto",
  summarySlot:
    "col-start-2 m-0 grid grid-cols-3 gap-2.5 @max-[640px]/mcas:col-auto @max-[480px]/mcas:grid-cols-1",
  sourceIconBox:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-info-soft text-info",
  eventBox: "mt-3 min-h-[96px] rounded-lg bg-secondary/55 p-3",
  settledBar:
    "mt-2.5 flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-secondary/45 px-2.5",
  metaPill:
    "inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5 font-mono text-[11px] leading-4 text-muted-foreground tabular-nums",
  shareOutput:
    "min-w-[38px] shrink-0 text-right font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  matrixStrip:
    "mt-2.5 flex min-h-[52px] flex-wrap content-start gap-[2px] rounded-lg bg-secondary/55 p-2",
  squareBase: "block size-[7px] shrink-0 rounded-[1.5px]",
  metricTerm: "text-[11px] leading-4 text-muted-foreground",
  metricValueRow: "mt-1 m-0 flex flex-wrap items-baseline gap-1.5",
  metricMain: "font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  metricSaved: "font-mono text-sm leading-5 font-semibold text-success tabular-nums",
  metricSub: "font-mono text-[11px] leading-4 text-muted-foreground tabular-nums",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,baseline,window,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ModelCascadeProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitModelCascadeProps = (
  props: ModelCascadeProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};

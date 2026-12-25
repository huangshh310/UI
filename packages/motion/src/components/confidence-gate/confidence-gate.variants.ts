import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  ConfidenceGateDotKind,
  ConfidenceGateLabels,
  ConfidenceGateProps,
  ConfidenceGateRoute,
  ConfidenceGateSurface,
} from "./confidence-gate.types.js";

export const CGT_COLORS = {
  blue: "var(--ui-palette-blue)",
  pink: "var(--ui-palette-pink)",
  red: "var(--ui-palette-red)",
  wireIdle: "var(--ui-border-strong)",
} as const;

export const DEFAULT_CONFIDENCE_GATE_LABELS: ConfidenceGateLabels = {
  loading: "正在加载置信度门禁",
  empty: "暂无置信度决策数据",
  error: "置信度门禁加载失败",
  retry: "重试",
  regionLabel: "置信度门禁分流拓扑",
  defaultSourceName: "工单邮箱",
  defaultArrived: "刚刚到达",
  defaultModelName: "意图门禁",
  defaultModelSubtitle: "识别意图并按阈值分流",
  humanReviewLabel: "人工复核",
  autoExecuteLabel: "自动执行",
  autoTargetSubtitle: "自动退款、回复或分流",
  humanTargetSubtitle: "支持值守组",
  decisionsCount: (count) => `${count} 条决策`,
  automatedMetric: "自动放行",
  accuracyMetric: "准确率",
  caughtMetric: "拦截异常",
  caughtOf: (caught, total) => `${caught} / ${total}`,
  sliderLabel: "调节自动放行置信度阈值",
  sliderValueText: (thresholdText, autoPct) => `${thresholdText}：${autoPct}% 自动放行`,
  emptyDecisionTitle: "等待新决策到达",
  emptyDecisionBody: "新请求到达后将在此展示事件正文、预测意图与实时置信度得分。",
};

export const cgtRootClass = (className?: string) =>
  cn(
    "@container/cgt relative box-border w-full max-w-[780px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const cgtStageGridClass =
  "relative grid w-full grid-cols-[minmax(0,0.95fr)_minmax(0,1.3fr)_minmax(0,0.85fr)] items-center gap-x-9 @max-[760px]/cgt:grid-cols-1 @max-[760px]/cgt:gap-y-4";

export const cgtCardClass = (surface: ConfidenceGateSurface, active = false) =>
  cn(
    "relative z-1 min-w-0 rounded-2xl bg-card text-card-foreground transition-[box-shadow,border-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    active &&
      (surface === "classic"
        ? "border-palette-blue/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_26%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_30%,transparent)]"
        : "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_38%,transparent),0_4px_16px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_24%,transparent)]"),
  );

export const cgtStateWrapClass = (surface: ConfidenceGateSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const cgtScorePillClass = (route: ConfidenceGateRoute) =>
  cn(
    "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 font-mono text-[11px] leading-4 font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    route === "auto"
      ? "bg-info-soft text-info"
      : "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-commit-release",
  );

export const cgtDotClass = (kind: ConfidenceGateDotKind) => {
  if (kind === "wrong") return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-red";
  if (kind === "auto") return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-blue/50";
  return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-pink/45";
};

export const CGT_CLS = {
  iconBox:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-secondary/75 text-foreground",
  eventBox: "mt-3 min-h-[96px] rounded-lg bg-secondary/55 p-3",
  predictionBar:
    "mt-2.5 flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-secondary/45 px-2.5",
  plotShell: "mt-3 rounded-lg bg-secondary/55 p-3",
  plotArea: "relative h-[112px] w-full select-none",
  bucketGrid: "grid h-full w-full grid-cols-10 items-end gap-1 pt-6",
  bucketCol: "grid h-full grid-cols-2 content-end justify-items-center gap-[2px] overflow-hidden",
  rangeInput: "peer absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize opacity-0",
  thresholdFlag:
    "pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-signal px-1.5 py-0.5 font-mono text-[11px] leading-4 font-semibold text-signal-foreground tabular-nums shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
  thresholdLine:
    "pointer-events-none absolute top-5 bottom-0 w-[1.5px] -translate-x-1/2 bg-palette-blue",
  axisRow:
    "mt-1.5 flex items-center justify-between font-mono text-[10px] leading-3 text-muted-foreground tabular-nums",
  metricsList: "mt-2.5 grid grid-cols-3 gap-2",
  metricTile: "rounded-lg border border-border/60 bg-secondary/35 px-2.5 py-2",
  metricTerm: "text-[11px] leading-4 text-muted-foreground",
  metricValue: "mt-0.5 font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  countPill:
    "inline-flex min-w-7 shrink-0 items-center justify-center rounded-md bg-secondary px-1.5 py-0.5 font-mono text-xs leading-4 font-medium text-foreground tabular-nums",
  countBadge:
    "inline-flex shrink-0 items-center rounded-md bg-secondary/80 px-2 py-0.5 text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  autoIconWrap:
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info",
  humanIconWrap:
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)]",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,threshold,defaultThreshold,onThresholdChange,min,window,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ConfidenceGateProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitConfidenceGateProps = (
  props: ConfidenceGateProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};

import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  ToolCallLensLabels,
  ToolCallLensOutcome,
  ToolCallLensProps,
  ToolCallLensRange,
  ToolCallLensSurface,
  ToolCallLensTrend,
} from "./tool-call-lens.types.js";

export const TLN_BAR_COLORS: Record<ToolCallLensOutcome, { active: string; muted: string }> = {
  ok: { active: "#ee93bb", muted: "#f8d6e5" },
  slow: { active: "#df3f8e", muted: "#f3bdd8" },
  error: { active: "#8c1450", muted: "#dcb1c5" },
  denied: { active: "#a3a3ab", muted: "#ececee" },
};

const RANGE_LABELS: Record<ToolCallLensRange, string> = {
  "24h": "近 24 小时全部时段",
  "7d": "近 7 天全部时段",
  "30d": "近 30 天全部时段",
};

export const DEFAULT_TOOL_CALL_LENS_LABELS: ToolCallLensLabels = {
  loading: "正在加载工具调用透视",
  empty: "暂无工具调用记录",
  error: "工具调用透视加载失败",
  retry: "重试",
  regionLabel: "工具调用延迟透视面板",
  defaultTitle: "工具调用透视",
  defaultSubtitle: "客户支持智能体",
  rangeLegend: "统计时间范围",
  outcomeLegend: "按调用结果筛选",
  p95Label: "p95",
  fullRangeSpan: (range) => RANGE_LABELS[range],
  slowerBadge: (pct) => `↗ 慢 ${pct}%`,
  fasterBadge: (pct) => `↘ 快 ${pct}%`,
  steadyBadge: "与往常持平",
  windowStartLabel: "时间窗起点",
  windowEndLabel: "时间窗终点",
  clearWindowLabel: "清除时间窗",
  plotHint: "拖拽图上任意时段即可透视延迟分布与异常原因",
  steadyExplanation: "该时段工具调用表现平稳，未检测到异常延迟尖峰",
  emptyWindowExplanation: "所选时段内暂无工具调用记录",
  slowWindowExplanation: (p95, slowCount, errorCount) =>
    `该时段 p95 延迟升至 ${p95}ms，包含 ${slowCount} 次偏慢调用与 ${errorCount} 次异常`,
  outcomeOk: "正常",
  outcomeSlow: "偏慢",
  outcomeError: "异常",
  outcomeDenied: "已拒绝",
  callsMetric: "调用次数",
  p50Metric: "p50",
  errorsMetric: "错误数",
  unitMs: "ms",
};

export const tlnRootClass = (surface: ToolCallLensSurface, className?: string) =>
  cn(
    "@container/tln relative box-border w-full max-w-[728px] min-w-0 rounded-xl bg-card font-sans text-card-foreground antialiased [&_*]:box-border",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    className,
  );

export const tlnRangeBtnClass = (active: boolean) =>
  cn(
    "inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2 text-xs leading-4 tabular-nums transition-colors duration-(--ui-duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
    active
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent font-normal text-muted-foreground hover:text-foreground",
  );

export const tlnTrendBadgeClass = (trend: ToolCallLensTrend) => {
  const base =
    "inline-flex items-center rounded-md px-2 py-0.5 text-xs leading-4 font-medium tabular-nums";
  if (trend === "slower") {
    return cn(
      base,
      "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-commit-release",
    );
  }
  if (trend === "faster") {
    return cn(base, "bg-success-soft text-success");
  }
  return cn(base, "bg-secondary text-muted-foreground");
};

const OUTCOME_TONES: Record<ToolCallLensOutcome, { base: string; selected: string }> = {
  ok: {
    base: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_10%,transparent)] text-commit-release border-transparent",
    selected: "border-commit-release/50 ring-1 ring-commit-release/30",
  },
  slow: {
    base: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_16%,transparent)] text-commit-release border-transparent",
    selected: "border-commit-release/60 ring-1 ring-commit-release/35",
  },
  error: {
    base: "bg-destructive-soft text-destructive border-transparent",
    selected: "border-destructive/50 ring-1 ring-destructive/30",
  },
  denied: {
    base: "bg-secondary text-muted-foreground border-transparent",
    selected: "border-border-strong ring-1 ring-border-strong",
  },
};

export const tlnOutcomeChipClass = (
  outcome: ToolCallLensOutcome,
  active: boolean,
  dimmed: boolean,
) =>
  cn(
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs leading-4 font-medium tabular-nums transition-[opacity,border-color,box-shadow] duration-(--ui-duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
    OUTCOME_TONES[outcome].base,
    active && OUTCOME_TONES[outcome].selected,
    dimmed && "opacity-45 hover:opacity-80",
  );

export const TLN_CLS = {
  content: "flex flex-col gap-3 p-4",
  header: "flex h-7 items-center justify-between gap-2",
  titleGroup: "flex min-w-0 items-center gap-2",
  divider: "h-3.5 w-px shrink-0 bg-border @max-[420px]/tln:hidden",
  fieldset: "m-0 min-w-0 border-0 p-0",
  explainBar:
    "flex min-h-[34px] items-center gap-2 rounded-lg border border-border/60 bg-card px-3 py-1.5 text-xs leading-5",
  summaryGrid: "grid grid-cols-3 gap-2 @max-[420px]/tln:grid-cols-1",
  summaryCard: "rounded-lg border border-border/60 bg-card px-3 py-2.5",
  summaryTerm: "flex items-center gap-1.5 text-[11px] leading-4 text-muted-foreground",
  summaryValue:
    "mt-1.5 flex items-baseline gap-1 text-base leading-5 font-semibold text-foreground tabular-nums",
  windowPill:
    "pointer-events-auto absolute top-0 inline-flex h-6 -translate-x-1/2 items-center gap-1.5 rounded-md bg-signal px-2 text-[11px] leading-4 font-medium whitespace-nowrap text-signal-foreground shadow-xs",
  clearBtn:
    "inline-flex size-4 cursor-pointer items-center justify-center rounded-xs text-signal-foreground/85 transition-colors hover:bg-signal-foreground/15 hover:text-signal-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-foreground motion-reduce:transition-none",
  rangeSlider:
    "sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-1 focus-visible:z-20 focus-visible:h-5 focus-visible:w-28 focus-visible:rounded focus-visible:bg-card focus-visible:px-1 focus-visible:ring-2 focus-visible:ring-ring",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,range,defaultRange,onRangeChange,slowAfter,explain,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ToolCallLensProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitToolCallLensProps = (
  props: ToolCallLensProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};

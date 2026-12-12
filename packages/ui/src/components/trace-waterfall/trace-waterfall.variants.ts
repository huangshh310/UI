/**
 * TraceWaterfall 的条带颜色、行内图标配色与状态样式。
 */
import type { TraceWaterfallKind, TraceWaterfallStatus } from "./trace-waterfall.types.js";

export const TRACE_WATERFALL_KIND_META: Record<
  TraceWaterfallKind,
  { label: string; bar: string; icon: string; dot: string }
> = {
  agent: {
    label: "代理",
    // 子代理：深色外框 + 斜纹填充，与实心 LLM / 工具条区分
    bar: "border border-solid border-slate-400/70 bg-[repeating-linear-gradient(45deg,var(--color-slate-400)_0px,var(--color-slate-400)_3px,transparent_3px,transparent_7px)] dark:border-slate-300/60",
    icon: "text-violet-600 dark:text-violet-300",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
  llm: {
    label: "LLM",
    bar: "bg-gradient-to-r from-violet-500/85 to-indigo-500/80 dark:from-violet-400/80 dark:to-indigo-400/75",
    icon: "text-violet-600 dark:text-violet-300",
    dot: "bg-violet-500 dark:bg-violet-400",
  },
  tool: {
    label: "工具",
    bar: "bg-teal-500/85 dark:bg-teal-400/75",
    icon: "text-teal-600 dark:text-teal-300",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
};

export const TRACE_WATERFALL_FAILED_BAR = "bg-rose-500/85 dark:bg-rose-400/80";

export const TRACE_WATERFALL_STATUS_META: Record<TraceWaterfallStatus, { label: string }> = {
  running: { label: "运行中" },
  done: { label: "已完成" },
  failed: { label: "失败" },
};

export const TRACE_WATERFALL_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

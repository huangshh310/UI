"use client";

/**
 * TraceWaterfall：用时间轴条带展示一次智能体运行里 LLM、工具与子代理各自花了多久、花了多少钱。
 * 顶部汇总耗时、成本、Token 与调用数；时间刻度网格贯穿条形区，运行中条带带高光尾迹，
 * live 模式下内部时钟推进 now 线右移；子代理子树可折叠，每行可展开查看详情，最慢调用带标记。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { TracePanel } from "./trace-waterfall.parts.js";
import type { TraceWaterfallProps } from "./trace-waterfall.types.js";
import { formatTraceCost } from "./trace-waterfall.utils.js";
import { useTraceWaterfall } from "./use-trace-waterfall.js";

export const TraceWaterfall = ({
  root,
  now,
  live = false,
  startedAt,
  openId,
  defaultOpenId,
  onOpenChange,
  markSlowest = true,
  minRange = 1000,
  formatCost = formatTraceCost,
  title = "运行追踪",
  className,
  ...props
}: TraceWaterfallProps) => {
  const landmarkId = useId();
  const state = useTraceWaterfall({
    root,
    now,
    startedAt,
    live,
    openId,
    defaultOpenId,
    onOpenChange,
    markSlowest,
    minRange,
  });

  return (
    <section
      data-slot="trace-waterfall"
      aria-label={`${title} ${landmarkId}`}
      className={cn(
        "@container flex w-full flex-col gap-2.5 rounded-2xl border border-solid border-border/75 bg-card p-3 font-sans text-foreground shadow-sm dark:border-white/10",
        className,
      )}
      {...props}
    >
      <TracePanel state={state} live={live} formatCost={formatCost} title={title} />
    </section>
  );
};

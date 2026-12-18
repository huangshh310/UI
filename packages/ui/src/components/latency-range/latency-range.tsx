"use client";

import { cn } from "@matt-ui/utils";
import { Activity, ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { LatencyChart } from "./latency-range.chart.js";
import { latencyInterval, latencyMs, latencySeries } from "./latency-range.model.js";
import type { LatencyRangeProps } from "./latency-range.types.js";
import { latencyRangeVariants } from "./latency-range.variants.js";

type LatencyPanelProps = Pick<LatencyRangeProps, "points" | "target" | "formatMs"> & {
  title: string;
};

function LatencyPanel({ points, target, title, formatMs }: LatencyPanelProps) {
  const { series, ceiling } = useMemo(() => latencySeries(points, target), [points, target]);
  const latest = series.at(-1);

  return latest ? (
    <div className="col-span-full row-start-2 grid min-h-[150px] grid-cols-[42%_minmax(0,1fr)] rounded-xl bg-card text-card-foreground tabular-nums shadow-xs ring-1 ring-border @min-[400px]:grid-cols-[40%_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col items-start justify-center border-0 border-r border-solid border-border px-2.5 py-3 [overflow-wrap:anywhere] @min-[400px]:px-4.5">
        <span className="mb-2.5 max-w-full rounded-sm px-2 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-border">
          当前 <span className="text-muted-foreground">·</span>{" "}
          <span className="text-commit-release">{(formatMs ?? latencyMs)(latest.p95)}</span>
        </span>
        <div className="text-[15px] leading-6 font-medium tracking-tight @min-[400px]:text-lg">
          {latencyInterval(latest, formatMs)}
        </div>
        <div
          className={cn(
            "mt-0.5 text-xs leading-4",
            latest.p95 > target ? "text-commit-release" : "text-muted-foreground",
          )}
        >
          {latest.p95 > target ? "超过目标" : "范围稳定"}
        </div>
      </div>
      <LatencyChart
        title={title}
        points={series}
        target={target}
        ceiling={ceiling}
        formatMs={formatMs}
      />
    </div>
  ) : (
    <div className="col-span-full row-start-2 grid min-h-[150px] place-items-center rounded-xl bg-card text-muted-foreground">
      暂无延迟数据
    </div>
  );
}

export function LatencyRange({
  points,
  target,
  title = "延迟范围",
  icon = <Activity className="size-4" />,
  actionLabel = "打开",
  onAction,
  formatMs,
  className,
  ...props
}: LatencyRangeProps) {
  return (
    <div data-slot="latency-range" className={cn(latencyRangeVariants.frame, className)} {...props}>
      <div className="col-start-1 row-start-1 flex min-h-12 min-w-0 items-center gap-2.5 px-3">
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-lg bg-card text-(--ui-ltrc-pink) shadow-xs ring-1 ring-border"
        >
          {icon}
        </span>
        <h2 className="m-0 truncate text-sm leading-5 font-medium" title={title}>
          {title}
        </h2>
      </div>
      <LatencyPanel points={points} target={target} title={title} formatMs={formatMs} />
      {onAction && (
        <button type="button" className={latencyRangeVariants.action} onClick={() => onAction()}>
          <span className="truncate">{actionLabel}</span>
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

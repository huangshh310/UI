import { cn } from "@matt-ui/utils";
import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Ruler } from "./critical-path.chart.js";
import { difference, type Run } from "./critical-path.model.js";
import type { TimelineState } from "./critical-path.state.js";
import type { CriticalPathLabels } from "./critical-path.types.js";
import { resetClass } from "./critical-path.variants.js";

/** 图表各部件共享的输入 */
export interface ChartProps {
  run: Run;
  state: TimelineState;
  title: string;
  format: (ms: number) => string;
  labels: CriticalPathLabels;
}

/** 标题栏外壳：标题、副标题与右侧操作；非成功态同样渲染，保持框架可见 */
export function PathTitleBar({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className="flex min-h-[60px] items-center justify-between gap-2 px-4 py-2"
      data-slot="critical-path-header"
    >
      <div className="min-w-0">
        <div className="truncate text-[13px] leading-5 font-medium">{title}</div>
        {subtitle && <div className="text-muted-foreground tabular-nums">{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

export function PathHeader({ title, state, format, labels }: Omit<ChartProps, "run">) {
  const {
    timeline: { end, critical },
    edited,
    reset,
    scale,
  } = state;
  const total = critical.reduce((sum, item) => sum + item.duration, 0);
  return (
    <>
      <PathTitleBar
        title={title}
        subtitle={labels.summary(critical.length, format(total), format(end))}
        action={
          <button type="button" disabled={!edited} className={resetClass} onClick={reset}>
            <RotateCcw size={12} aria-hidden />
            {labels.reset}
          </button>
        }
      />
      <div className="relative border-0 border-y border-solid border-border/60">
        <span className="absolute top-1.5 left-4 hidden text-[10px] font-medium tracking-wider text-muted-foreground @min-[520px]/path:inline">
          {labels.laneHeader}
        </span>
        <Ruler scale={scale} format={format} />
      </div>
    </>
  );
}

export function PathFooter({ run, state, format, labels }: Omit<ChartProps, "title">) {
  const { baseEnd } = run;
  const {
    edited,
    timeline: { end },
    announcement,
  } = state;
  return (
    <>
      <div
        className="flex min-h-9 items-center justify-end px-3 text-muted-foreground @min-[520px]/path:pr-8 @min-[520px]/path:pl-(--gutter)"
        data-slot="critical-path-footer"
      >
        {edited ? (
          <span
            className={cn(
              "rounded-sm px-1.5 py-0.5 font-medium tabular-nums",
              end < baseEnd && "bg-success/10 text-success",
              end > baseEnd && "bg-warning/10 text-warning",
            )}
          >
            {difference(end - baseEnd, format, labels)}
          </span>
        ) : (
          <span className="mr-auto hidden @min-[520px]/path:block">{labels.hint}</span>
        )}
      </div>
      <output className="sr-only" aria-atomic="true">
        {announcement}
      </output>
    </>
  );
}

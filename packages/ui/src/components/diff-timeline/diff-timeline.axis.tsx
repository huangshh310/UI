/**
 * DiffTimeline 的坐标轴部件：Y 轴整齐刻度、水平网格/基线与时间轴标签。
 */
import { cn } from "@matt-ui/utils";
import type { PreparedTimeline } from "./diff-timeline.model.js";
import { formatAxisValue, formatClock } from "./diff-timeline.utils.js";
import { DIFF_TIMELINE_CHART } from "./diff-timeline.variants.js";

export const DiffYAxis = ({
  timeline,
  formatValue,
}: {
  timeline: PreparedTimeline;
  formatValue?: (value: number) => string;
}) => (
  <div className="relative h-[156px] text-right text-[11px] leading-4 text-muted-foreground tabular-nums">
    {timeline.yScale.ticks.map((value) => (
      <span
        key={value}
        className="absolute right-2.5 -translate-y-1/2"
        style={{ top: `${(1 - value / timeline.yScale.max) * 100}%` }}
      >
        {formatValue ? formatValue(value) : formatAxisValue(value)}
      </span>
    ))}
  </div>
);

export const DiffGridLines = ({ timeline }: { timeline: PreparedTimeline }) => (
  <>
    {timeline.yScale.ticks.map((value) => {
      const y = 0.5 + (1 - value / timeline.yScale.max) * (DIFF_TIMELINE_CHART.height - 1);
      const base = value === 0;
      return (
        <line
          key={value}
          x1="0"
          x2={DIFF_TIMELINE_CHART.width}
          y1={y}
          y2={y}
          className="text-foreground"
          stroke="currentColor"
          strokeOpacity={base ? 0.13 : 0.08}
          strokeWidth={1}
          strokeDasharray={base ? undefined : "2 4"}
          vectorEffect="non-scaling-stroke"
        />
      );
    })}
  </>
);

export const DiffXTicks = ({
  timeline,
  formatDuration,
}: {
  timeline: PreparedTimeline;
  formatDuration?: (seconds: number) => string;
}) => (
  <div className="relative mt-1.5 h-4 text-[11px] leading-4 text-muted-foreground tabular-nums">
    {timeline.xTicks.map((tick, index) => {
      const first = index === 0;
      const last = index === timeline.xTicks.length - 1;
      const percent = Math.min(100, (tick / timeline.duration) * 100);
      return (
        <span
          key={tick}
          className={cn(
            "absolute top-0 whitespace-nowrap",
            first ? "left-0" : last ? "right-0" : "-translate-x-1/2",
          )}
          style={first || last ? undefined : { left: `${percent}%` }}
        >
          {formatDuration ? formatDuration(tick) : formatClock(tick)}
        </span>
      );
    })}
  </div>
);

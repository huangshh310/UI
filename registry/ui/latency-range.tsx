// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Activity, ArrowRight } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const latencyRangeVariants = {
  frame:
    "ui-ltrc @container isolate mx-auto grid box-border w-full min-w-0 max-w-[500px] grid-cols-[minmax(0,1fr)_auto] rounded-2xl bg-muted/60 p-0.5 font-sans text-sm leading-5 text-foreground shadow-xs ring-1 ring-border [&_*]:box-border [--ui-ltrc-pink:var(--ui-context-user,var(--context-user))] [--ui-ltrc-orange:var(--ui-conflict,var(--conflict))] [--ui-ltrc-blue:var(--ui-trail,var(--trail))] [--ui-ltrc-bar:color-mix(in_oklab,var(--ui-ltrc-blue)_19%,var(--ui-context-tool,var(--context-tool))_12%)] dark:[--ui-ltrc-bar:color-mix(in_oklab,var(--ui-ltrc-blue)_45%,var(--ui-context-tool,var(--context-tool))_20%)]",
  action:
    "relative col-start-2 row-start-1 m-0 mr-2.5 inline-flex h-7 max-w-[42cqw] cursor-pointer appearance-none items-center justify-center gap-1.5 self-center rounded-md border-0 bg-card px-2.5 py-0 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:bg-muted motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0",
  chart:
    "relative min-w-0 rounded-xl px-2.5 pt-4 select-none has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset @min-[400px]:px-3.5",
  shift:
    "transition-transform duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
  bar: "absolute left-0 h-full -translate-x-1/2 overflow-hidden transition-[clip-path,scale,opacity,background-color] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none starting:scale-y-0",
  tip: "pointer-events-none absolute z-(--ui-z-tooltip) w-32 max-w-full rounded-lg bg-popover px-2.5 py-2 text-xs leading-[18px] text-popover-foreground shadow-md ring-1 ring-border [overflow-wrap:anywhere]",
};
export interface LatencyPoint {
  /** 唯一时段标签，也用于实时更新时追踪所选数据。 */
  label: string;
  /** 响应延迟中位数，单位为毫秒。 */
  p50: number;
  /** 第 95 百分位响应延迟，单位为毫秒。 */
  p95: number;
  runs?: number;
}

export interface LatencyRangeProps extends Omit<ComponentProps<"div">, "children"> {
  /** 从旧到新排列，最后一个有效时段作为当前读数。 */
  points: readonly LatencyPoint[];
  /** p95 目标上限，单位为毫秒。 */
  target: number;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatMs?: (ms: number) => string;
}
interface LatencyChartProps extends Pick<LatencyRangeProps, "points" | "target" | "formatMs"> {
  title: string;
  ceiling: number;
}

interface LatencyBarProps {
  point: LatencyPoint;
  x: number;
  count: number;
  ceiling: number;
  targetY: number;
  latest: boolean;
  dimmed: boolean;
}

function LatencyBar({ point, x, count, ceiling, targetY, latest, dimmed }: LatencyBarProps) {
  const clipped = point.p95 > ceiling;
  const top = Math.max(0, Math.min(96, 100 - (point.p95 / ceiling) * 100));
  // 两端相等时保留短柱。若两端都超出量程，仍为折断标记留出空间。
  const bottom = Math.min((point.p50 / ceiling) * 100, 100 - top - (clipped ? 12 : 4));
  return (
    <div
      className={cn("absolute inset-0", latencyRangeVariants.shift)}
      style={{ transform: `translateX(${x}%)` }}
    >
      <div
        data-slot="latency-bar"
        className={cn(
          latencyRangeVariants.bar,
          latest ? "bg-(--ui-ltrc-blue)" : "bg-(--ui-ltrc-bar)",
          dimmed && "opacity-40",
        )}
        style={{
          width: `min(0.375rem, ${70 / count}%)`,
          clipPath: `inset(${top}% 0 ${bottom}% round var(--ui-radius-full))`,
          transformOrigin: `center ${(100 + top - bottom) / 2}%`,
        }}
      >
        <div
          className={cn(
            "absolute inset-0 origin-top bg-linear-to-t from-(--ui-ltrc-pink) to-(--ui-ltrc-orange)",
            latencyRangeVariants.shift,
          )}
          style={{ transform: `translateY(${top}%) scaleY(${Math.max(0, targetY - top) / 100})` }}
        />
        {clipped && (
          <span
            data-slot="latency-break"
            className="absolute -inset-x-1 top-1.5 h-0.5 -rotate-20 bg-card"
          />
        )}
      </div>
    </div>
  );
}

function LatencyTicks({ points, active }: { points: readonly LatencyPoint[]; active: number }) {
  const count = points.length;
  const long = points.some(({ label }) => label.length > 4);
  const step = Math.ceil(count / (long ? 2 : 4));
  return (
    <div
      aria-hidden="true"
      className="relative mt-2 h-4 text-[11px] leading-4 text-muted-foreground"
    >
      {points.map(({ label }, index) => {
        const distance = count - index - 1;
        if (active >= 0 ? index !== active : distance % step !== 0) return null;
        const x = ((index + 0.5) / count) * 100;
        return (
          <span
            key={label}
            className={cn(
              "absolute truncate",
              active >= 0 ? "max-w-full text-foreground" : long ? "max-w-[48%]" : "max-w-[23%]",
              active < 0 && distance % (step * 2) !== 0 && "@max-[400px]:hidden",
            )}
            style={{ left: `${x}%`, transform: `translateX(-${x}%)` }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function latencyKeyIndex(key: string, active: number, last: number) {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return last;
    case "ArrowDown":
    case "ArrowLeft":
      return active < 0 ? last : Math.max(0, active - 1);
    case "ArrowUp":
    case "ArrowRight":
      return active < 0 ? last : Math.min(last, active + 1);
    default:
      return null;
  }
}

function useLatencySelection(points: readonly LatencyPoint[]) {
  const plot = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  const count = points.length;
  const active = points.findIndex(({ label }) => label === (hover ?? selection));

  function clear() {
    setSelection(null);
    setHover(null);
  }

  function inspect(event: PointerEvent<HTMLInputElement>) {
    const bounds = plot.current!.getBoundingClientRect();
    if (!bounds.width) return;
    const index = Math.floor(((event.clientX - bounds.left) / bounds.width) * count);
    setHover(points[Math.max(0, Math.min(index, count - 1))]!.label);
  }

  function select(index: number) {
    setHover(null);
    setSelection(points[index]!.label);
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && active >= 0) {
      event.stopPropagation();
      clear();
      return;
    }
    const index = latencyKeyIndex(event.key, active, count - 1);
    if (index === null) return;
    event.preventDefault();
    select(index);
  }

  return { plot, active, inspect, navigate, clear, setHover, select };
}

function LatencyPlot({
  points,
  ceiling,
  target,
  active,
}: Pick<LatencyChartProps, "points" | "ceiling" | "target"> & { active: number }) {
  const count = points.length;
  const targetY = 100 - (target / ceiling) * 100;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 overflow-hidden",
        active < 0 &&
          count > 2 &&
          "[mask-image:linear-gradient(to_right,transparent,currentColor_10%)]",
      )}
    >
      {points.map((item, index) => (
        <LatencyBar
          key={item.label}
          point={item}
          count={count}
          ceiling={ceiling}
          targetY={targetY}
          x={((index + 0.5) / count) * 100}
          latest={index === count - 1}
          dimmed={active >= 0 && index !== active}
        />
      ))}
      <div
        className={cn("absolute inset-0", latencyRangeVariants.shift)}
        style={{ transform: `translateY(calc(${targetY}% - 1px))` }}
      >
        <div data-slot="latency-target" className="h-px bg-(--ui-ltrc-pink) opacity-45" />
      </div>
    </div>
  );
}

interface LatencyTipProps extends Pick<LatencyChartProps, "ceiling" | "target" | "formatMs"> {
  tipId: string;
  point: LatencyPoint;
  x: number;
}

function LatencyTip({ tipId, point, x, target, ceiling, formatMs = latencyMs }: LatencyTipProps) {
  return (
    <div className="pointer-events-none absolute inset-x-2.5 top-4 h-24 @min-[400px]:inset-x-3.5">
      <div
        role="tooltip"
        aria-live="polite"
        id={tipId}
        className={latencyRangeVariants.tip}
        style={{
          left: x > 50 ? `calc(${x}% - 8.625rem)` : `min(${x}% + 0.625rem, 100% - 8rem)`,
          top: `calc(${Math.max(0, 100 - (point.p95 / ceiling) * 100)}% - 2.25rem)`,
        }}
      >
        <div className="font-medium">
          {latencyTime(point.label)}
          {point.runs != null && Number.isFinite(point.runs) && point.runs >= 0 && (
            <span className="font-normal text-muted-foreground"> · {point.runs} 次</span>
          )}
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">p95</span>
          <span
            className={cn("text-right font-medium", point.p95 > target && "text-commit-release")}
          >
            {formatMs(point.p95)}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">p50</span>
          <span className="text-right font-medium">{formatMs(point.p50)}</span>
        </div>
        {point.p95 > target && <span className="sr-only">超过目标</span>}
      </div>
    </div>
  );
}

function LatencyChart(props: LatencyChartProps) {
  const { points, target, title, formatMs = latencyMs } = props;
  const tipId = useId();
  const { plot, active, inspect, navigate, clear, setHover, select } = useLatencySelection(points);
  const count = points.length;
  const point = points[active];
  const x = ((active + 0.5) / count) * 100;
  const current = active < 0 ? count - 1 : active;

  return (
    <div className={latencyRangeVariants.chart} data-slot="latency-chart">
      <div ref={plot} data-slot="latency-plot" className="relative h-24">
        <LatencyPlot {...props} active={active} />
      </div>
      <LatencyTicks points={points} active={active} />
      <input
        type="range"
        aria-label={`${title}，${count} 个时段，p95 目标 ${formatMs(target)}，使用左右方向键查看各时段`}
        min={1}
        max={count}
        value={current + 1}
        aria-valuetext={latencyTime(points[current]!.label)}
        aria-describedby={point ? tipId : undefined}
        className="absolute inset-0 m-0 size-full min-w-0 touch-pan-y cursor-default appearance-none border-0 p-0 opacity-0"
        onChange={(event) => select(event.currentTarget.valueAsNumber - 1)}
        onKeyDown={navigate}
        onBlur={clear}
        onPointerMove={inspect}
        onPointerDown={(event) => {
          // 按等宽时段命中，避免原生滑块按拇指宽度偏移读数。
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          inspect(event);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") setHover(null);
        }}
        onPointerCancel={clear}
      />
      {point && <LatencyTip {...props} tipId={tipId} point={point} x={x} />}
    </div>
  );
}
function latencyTime(label: string) {
  return /^(?:[01]?\d|2[0-3])$/.test(label) ? `${label.padStart(2, "0")}:00` : label;
}

function latencyMs(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

function latencyInterval({ p50, p95 }: LatencyPoint, format?: (ms: number) => string) {
  if (format) return `${format(p50)} – ${format(p95)}`;
  return p95 < 1000
    ? `${Math.round(p50)} – ${Math.round(p95)}ms`
    : `${(p50 / 1000).toFixed(1)} – ${(p95 / 1000).toFixed(1)}s`;
}

function latencySeries(points: readonly LatencyPoint[], target: number) {
  const series: LatencyPoint[] = [];
  const peaks: number[] = [];
  for (const point of points) {
    const { p50, p95 } = point;
    if (!Number.isFinite(p50) || !Number.isFinite(p95) || p50 < 0 || p95 < 0) continue;
    const ordered = p50 <= p95 ? point : { ...point, p50: p95, p95: p50 };
    series.push(ordered);
    peaks.push(ordered.p95);
  }

  // 按最近秩取 p90，避免一个极慢的时段把其他柱压扁。目标线也保留顶部余量。
  peaks.sort((a, b) => a - b);
  const usual = peaks[Math.ceil(peaks.length * 0.9) - 1] ?? 0;
  const ceiling = Math.max(1, Math.max(usual, target) * 1.25);
  return { series, ceiling };
}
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

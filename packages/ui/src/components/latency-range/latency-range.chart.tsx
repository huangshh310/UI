import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, type PointerEvent, useId, useRef, useState } from "react";
import { latencyMs, latencyTime } from "./latency-range.model.js";
import type { LatencyRangeItem, LatencyRangeLabels } from "./latency-range.types.js";
import { latencyRangeVariants } from "./latency-range.variants.js";

interface LatencyChartProps {
  points: readonly LatencyRangeItem[];
  target: number;
  formatValue?: (ms: number) => string;
  labels: LatencyRangeLabels;
  title: string;
  ceiling: number;
}

interface LatencyBarProps {
  point: LatencyRangeItem;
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

function LatencyTicks({ points, active }: { points: readonly LatencyRangeItem[]; active: number }) {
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

function useLatencySelection(points: readonly LatencyRangeItem[]) {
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

interface LatencyTipProps extends Pick<
  LatencyChartProps,
  "ceiling" | "target" | "formatValue" | "labels"
> {
  tipId: string;
  point: LatencyRangeItem;
  x: number;
}

function LatencyTip(tip: LatencyTipProps) {
  const { tipId, point, x, target, ceiling, labels, formatValue = latencyMs } = tip;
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
            <span className="font-normal text-muted-foreground"> · {labels.runs(point.runs)}</span>
          )}
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">p95</span>
          <span
            className={cn("text-right font-medium", point.p95 > target && "text-commit-release")}
          >
            {formatValue(point.p95)}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">p50</span>
          <span className="text-right font-medium">{formatValue(point.p50)}</span>
        </div>
        {point.p95 > target && <span className="sr-only">{labels.overTarget}</span>}
      </div>
    </div>
  );
}

export function LatencyChart(props: LatencyChartProps) {
  const { points, target, title, labels, formatValue = latencyMs } = props;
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
        aria-label={labels.chart(title, count, formatValue(target))}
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

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import type { RecapPoint, RecapKind, RecapPeriod } from "./agent-recap.model.js";
import { recapKinds } from "./agent-recap.variants.js";

const samples = 400;
const baseline = 92;

function buildRecapCurve(items: readonly RecapPoint[]) {
  const heights = new Float64Array(samples + 1);
  for (const { position, event } of items) {
    const peak = Math.round(position * samples);
    const amplitude = 58 + Math.min(22, (event.count ?? 1) * 0.75);
    for (let i = Math.max(0, peak - 36); i <= Math.min(samples, peak + 36); i++) {
      const distance = (i - peak) / 9;
      heights[i] = heights[i]! + amplitude * Math.exp(-0.5 * distance * distance);
    }
  }
  const scale = 84 / Math.max(84, ...heights);
  let line = "";
  for (let i = 0; i <= samples; i++) {
    heights[i] = baseline - heights[i]! * scale;
    line += `${i ? "L" : "M"}${i} ${heights[i]!.toFixed(2)}`;
  }
  const dots = items.map((item) => {
    const x = Math.round(item.position * samples);
    return { item, left: `${(x / samples) * 100}%`, top: heights[x]! };
  });
  return { line, dots };
}

type RecapDot = ReturnType<typeof buildRecapCurve>["dots"][number];

function RecapGrid({ period }: { period: RecapPeriod }) {
  const grid = useId();
  const span = period.end - period.start;
  const hour = 3600000;
  const interval = span >= 6 * hour ? Math.ceil(span / (16 * hour)) * hour : Math.max(1, span / 12);
  const width = (interval / Math.max(1, span)) * samples;
  return (
    <svg
      viewBox={`0 0 ${samples} 96`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full text-border"
    >
      <defs>
        <pattern
          id={grid}
          patternUnits="userSpaceOnUse"
          x={(-(period.start % interval) / interval) * width}
          width={width}
          height="24"
        >
          <path
            d={`M0 24V0H${width}`}
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${grid})`} />
    </svg>
  );
}

function RecapWave({ line }: { line: string }) {
  const fill = useId();
  return (
    <svg
      className="block size-full overflow-visible text-foreground"
      viewBox={`0 0 ${samples} 96`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.075" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.005" />
        </linearGradient>
      </defs>
      <path d={`${line}V96H0Z`} fill={`url(#${fill})`} />
      <path
        d={line}
        stroke="currentColor"
        strokeOpacity="0.55"
        vectorEffect="non-scaling-stroke"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RecapHint({ dot }: { dot: RecapDot }) {
  return (
    <span
      data-slot="recap-hint"
      className="absolute max-w-[min(90%,15rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2 py-1 text-[11px] leading-[14px] text-background shadow-sm"
      style={{
        left: `clamp(min(45%, 7.5rem), ${dot.left}, max(55%, 100% - 7.5rem))`,
        top: dot.top - 12,
      }}
    >
      {dot.item.time} · {dot.item.event.title}
    </span>
  );
}

interface RecapChartProps {
  items: readonly RecapPoint[];
  period: RecapPeriod;
  active: string | null;
  changed: ReadonlyMap<string, RecapKind>;
}

export function RecapChart({ items, period, active, changed }: RecapChartProps) {
  const { line, dots } = useMemo(() => buildRecapCurve(items), [items]);
  const selected = active === null ? undefined : dots.find(({ item }) => item.event.id === active);
  return (
    <div aria-hidden="true" className="relative my-3">
      <div className="relative h-24">
        <RecapGrid period={period} />
        <div data-slot="recap-curve" className="absolute inset-0">
          <RecapWave line={line} />
          {dots.map(({ item: { event }, left, top }) => (
            <span
              key={event.id}
              className={cn(
                "absolute size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
                recapKinds[changed.get(event.id) === event.kind ? "done" : event.kind].dot,
                active === event.id && "scale-150",
              )}
              style={{ left, top }}
            />
          ))}
        </div>
        {selected && <RecapHint dot={selected} />}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <time dateTime={new Date(period.start).toISOString()}>
          {period.clock.format(period.start)}
        </time>
        <time dateTime={new Date(period.end).toISOString()}>{period.clock.format(period.end)}</time>
      </div>
    </div>
  );
}

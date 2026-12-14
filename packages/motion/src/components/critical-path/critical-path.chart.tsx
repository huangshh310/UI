import { motion, type Transition } from "motion/react";
import { useId } from "react";
import type { ScheduledSpan, Timeline } from "./critical-path.model.js";
import { durationText } from "./critical-path.model.js";
import { rowHeight } from "./critical-path.variants.js";

export function Ruler({ scale, format }: { scale: number; format: (value: number) => string }) {
  const unit = 10 ** Math.floor(Math.log10(scale / 5));
  const step = [1, 2, 3, 5, 6, 10].find((n) => n * unit >= scale / 5)! * unit;
  return (
    <div aria-hidden className="relative ml-(--gutter) mr-4 h-7 text-muted-foreground">
      {Array.from({ length: Math.ceil((scale * 0.94) / step) }, (_, i) => {
        const ms = i * step;
        const label =
          format === durationText ? format(ms).replace(" 00s", "").replace(" s", "s") : format(ms);
        return (
          <span
            key={i}
            className="absolute top-1.5 max-w-1/5 truncate pl-1 @max-[520px]/path:even:hidden"
            style={{ left: `${(ms / scale) * 100}%` }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function linkPath(source: ScheduledSpan, target: ScheduledSpan, scale: number) {
  const x = (source.end / scale) * 560;
  const y = (source.row + 0.5) * rowHeight;
  const direction = Math.sign(target.row - source.row);
  const near = ((target.start - source.end) / scale) * 560 < 26;
  const toX =
    ((target.start + (near ? Math.min(target.duration / 2, scale / 62) : 0)) / scale) * 560;
  const toY = (target.row + 0.5) * rowHeight - (near ? 13 * direction : 0);
  const bend = near ? toX : Math.min(toX - 6, x + 10);
  const r = Math.min(5, Math.max(0, bend - x));
  const tail = near ? 0 : 5;
  return `M ${x} ${y} H ${bend - r} Q ${bend} ${y} ${bend} ${y + direction * r} V ${toY - direction * tail} Q ${bend} ${toY} ${bend + tail} ${toY} H ${toX}`;
}

export function Connections({
  timeline,
  scale,
  baseEnd,
  transition,
}: {
  timeline: Timeline;
  scale: number;
  baseEnd: number;
  transition: Transition;
}) {
  const id = useId();
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-card-foreground"
      viewBox={`0 0 560 ${timeline.rows.length * rowHeight}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <marker
          id={id}
          markerWidth="7"
          markerHeight="7"
          refX="6"
          refY="3.5"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0 L6 3.5 L0 7 Z" fill="currentColor" />
        </marker>
      </defs>
      <DependencyLinks timeline={timeline} scale={scale} transition={transition} id={id} />
      {timeline.end !== baseEnd && (
        <line
          x1={(560 * baseEnd) / scale}
          x2={(560 * baseEnd) / scale}
          y1="0"
          y2="100%"
          stroke="currentColor"
          strokeDasharray="3 3"
          opacity=".25"
        />
      )}
    </svg>
  );
}

function DependencyLinks({
  timeline,
  scale,
  transition,
  id,
}: {
  timeline: Timeline;
  scale: number;
  transition: Transition;
  id: string;
}) {
  return (
    <>
      {" "}
      {timeline.items.map((item) => (
        <g key={item.span.id}>
          {item.deps.map((dep) => {
            if (dep.row === item.row) return null;
            const critical = item.slack <= 0 && dep.end === item.start - item.wait;
            return (
              <motion.path
                key={dep.span.id}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeDasharray={critical ? undefined : "3 3"}
                markerEnd={`url(#${id})`}
                initial={false}
                animate={{ d: linkPath(dep, item, scale), opacity: critical ? 0.56 : 0.18 }}
                transition={transition}
              />
            );
          })}
        </g>
      ))}
    </>
  );
}

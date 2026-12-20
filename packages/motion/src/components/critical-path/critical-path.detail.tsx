import { UserRound } from "lucide-react";
import type { ScheduledSpan } from "./critical-path.model.js";
import type { CriticalLane, CriticalPathLabels } from "./critical-path.types.js";
import { rowHeight } from "./critical-path.variants.js";

const marks = [504, 383, 341, 511, 381, 455, 365, 469, 341];
const hues = [254, 305, 173, 350, 70, 280, 155, 310, 175];
export function LaneMark({ lane, row }: { lane: CriticalLane; row: number }) {
  if (lane.person) return <UserRound aria-hidden size={14} style={{ color: lane.color }} />;
  const bits = marks[row % marks.length]!;
  return (
    <svg
      aria-hidden
      viewBox="0 0 14 14"
      className="size-3.5 shrink-0"
      style={{ color: lane.color ?? `oklch(from var(--cp-blue) l c ${hues[row % hues.length]})` }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 4.5}
          y={1 + Math.floor(i / 3) * 4.5}
          width="3"
          height="3"
          rx=".6"
          fill="currentColor"
          opacity={bits & (1 << i) ? 1 : 0.12}
        />
      ))}
    </svg>
  );
}

interface SpanDetailProps {
  item: ScheduledSpan;
  lane: CriticalLane;
  scale: number;
  format: (ms: number) => string;
  labels: CriticalPathLabels;
  id: string;
  rows: number;
}

export function SpanDetail({ item, lane, scale, format, labels, id, rows }: SpanDetailProps) {
  const { span, row } = item;
  const above = row >= rows / 2;
  return (
    <div
      id={id}
      role="tooltip"
      data-slot="critical-path-detail"
      className="absolute z-(--ui-z-popover) w-[264px] max-w-[calc(100%-16px)] rounded-lg bg-card p-3 text-xs leading-4 break-words text-card-foreground shadow-lg ring-1 ring-border select-text"
      style={{
        left: `clamp(8px,calc(var(--gutter) + (100% - var(--gutter) - 16px) * ${item.start / scale}),100% - 272px)`,
        [above ? "bottom" : "top"]: (above ? rows - 1 - row : row) * rowHeight + 37,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <strong className="min-w-0 font-semibold">{span.name}</strong>
        <span className={span.failed ? "text-destructive" : "text-muted-foreground"}>
          {span.failed ? `${labels.failed} · ` : null}
          {labels.kinds[span.kind]}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-muted-foreground">
        <LaneMark lane={lane} row={row} />
        {lane.name}
        {lane.model && " · "}
        {lane.logo}
        {lane.model}
      </div>
      {span.detail && <div className="mt-2 text-muted-foreground">{span.detail}</div>}
      <SpanMetrics item={item} format={format} labels={labels} />
    </div>
  );
}

function SpanMetrics({
  item,
  format,
  labels,
}: Pick<SpanDetailProps, "item" | "format" | "labels">) {
  const { span, duration, slack } = item;
  return (
    <dl className="mt-4 mb-0 grid grid-cols-[64px_1fr] gap-x-2 gap-y-1 [&_dd]:m-0 [&_dt]:text-muted-foreground">
      <dt>{labels.durationTerm}</dt>
      <dd>
        {duration !== span.duration && `${format(span.duration)} → `}
        {format(duration)}
      </dd>
      <dt>{labels.slackTerm}</dt>
      <dd>{slack <= 0 ? labels.noSlack : labels.slackDetail(format(slack))}</dd>
      {!!item.deps.length && (
        <>
          <dt>{labels.after}</dt>
          <dd>{item.deps.map((i) => i.span.name).join(", ")}</dd>
        </>
      )}
      {!!item.next.length && (
        <>
          <dt>{labels.unblocks}</dt>
          <dd>{item.next.map((i) => i.span.name).join(", ")}</dd>
        </>
      )}
    </dl>
  );
}

export function LaneLabels({ lanes }: { lanes: readonly CriticalLane[] }) {
  return (
    <>
      {lanes.map((lane, row) => (
        <div
          key={lane.id}
          aria-hidden
          data-slot="critical-path-lane"
          className="border-0 border-b border-solid border-border/60"
          style={{ height: rowHeight }}
        >
          <div className="flex h-full w-(--gutter) items-center justify-center gap-2 border-0 border-r border-solid border-border/50 @min-[520px]/path:justify-start @min-[520px]/path:px-4">
            <LaneMark lane={lane} row={row} />
            <span className="hidden min-w-0 flex-1 truncate text-[13px] @min-[520px]/path:block">
              {lane.name}
            </span>
            <span className="hidden shrink-0 @min-[520px]/path:flex">{lane.logo}</span>
          </div>
        </div>
      ))}
    </>
  );
}

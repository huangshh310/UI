import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  stateLabel,
  timingLength,
  timingRowHeight,
  type TimingItem,
  type TimingPlan,
  type TimingRow,
} from "./agent-timing.model.js";
import { signalColor, timingLevel } from "./agent-timing.signal.js";
import type { AgentTimingLabels } from "./agent-timing.types.js";
import { timingInk, timingTipClass } from "./agent-timing.variants.js";

function TimingMark({ row }: { row: TimingRow }) {
  const human = row.person.kind === "person";
  const mask = human ? 511 : [175, 341, 495, 365, 427][row.index % 5]!;
  return (
    <svg
      aria-hidden
      className="size-3 shrink-0"
      data-slot={row.active ? "timing-live" : "timing-mark"}
      style={{ color: row.color }}
      viewBox="0 0 12 12"
      fill="currentColor"
    >
      {Array.from({ length: 9 }, (_, n) => (
        <rect
          key={n}
          x={(n % 3) * 4}
          y={Math.floor(n / 3) * 4}
          width={3}
          height={3}
          opacity={mask & (1 << n) ? 1 : 0.18}
          rx={0.5}
        />
      ))}
    </svg>
  );
}

function rowStatus(row: TimingRow, waiting: boolean, labels: AgentTimingLabels) {
  if (row.person.kind === "person") return waiting ? labels.waitingForYou : "";
  if (!row.active) return labels.idle;
  return row.active.state === "waiting" ? labels.waiting : row.active.label;
}

export function TimingNames({
  plan,
  waiting,
  labels,
}: {
  plan: TimingPlan;
  waiting: boolean;
  labels: AgentTimingLabels;
}) {
  return (
    <div aria-hidden data-slot="timing-names">
      {plan.rows.map((row) => {
        const status = rowStatus(row, waiting, labels);
        const color = row.active
          ? signalColor(row.active)
          : row.person.kind === "person" && waiting
            ? "var(--ui-warning,var(--warning))"
            : undefined;
        return (
          <div
            key={row.person.id}
            className="flex items-center gap-2.5 pr-2 @min-[500px]:pr-4"
            style={{ height: timingRowHeight }}
          >
            <TimingMark row={row} />
            <div data-slot="timing-name" className="hidden min-w-0 @min-[500px]:block">
              <div className="truncate text-[12.5px] leading-[18px] font-medium">
                {row.person.name}
              </div>
              {status && (
                <div
                  className="truncate text-[11.5px] leading-4 text-muted-foreground"
                  style={{ color }}
                >
                  <span style={{ color: color ? timingInk : undefined }}>{status}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TimingHeader({
  titleId,
  title,
  plan,
  waiting,
  labels,
  format,
}: {
  titleId: string;
  title?: ReactNode;
  plan: TimingPlan | null;
  waiting: boolean;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}) {
  const calls = plan ? plan.rows.filter((row) => row.active?.state === "tool").length : 0;
  return (
    <div
      data-slot="timing-header"
      className="mb-2 flex flex-col items-start gap-y-1 @min-[500px]:flex-row @min-[500px]:items-center @min-[500px]:justify-between"
    >
      {title && (
        <h2 id={titleId} className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">
          {title}
        </h2>
      )}
      {plan && (
        <div className="ml-auto flex shrink-0 items-center gap-4 text-xs leading-5 text-muted-foreground @max-[500px]:ml-0">
          <output
            aria-live="polite"
            className={cn(waiting && "rounded-md bg-warning/10 px-1.5 text-warning")}
          >
            {waiting ? labels.waiting : calls ? labels.toolCalls(calls) : null}
          </output>
          <span className="font-medium text-card-foreground">{format(plan.elapsed)}</span>
        </div>
      )}
    </div>
  );
}

function TimingTipBody({
  item,
  labels,
  format,
}: {
  item: TimingItem;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}) {
  if ("target" in item) {
    return (
      <>
        <div className="flex items-center gap-1 font-medium">
          {item.row.person.name}
          <ArrowRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
          {item.target.person.name}
        </div>
        <span>{item.label}</span>
        <span className="text-[11px] text-muted-foreground">
          {labels.handoffAt(format(item.at))}
        </span>
      </>
    );
  }
  return (
    <>
      <div className="flex items-center gap-1.5 font-medium">
        <TimingMark row={item.row} />
        {item.row.person.name}
        <span
          style={{ color: signalColor(item) }}
          className="ml-auto shrink-0 rounded-sm bg-current/10 px-1 text-[11px]"
        >
          <span style={{ color: timingInk }}>{stateLabel(item.state, labels)}</span>
        </span>
      </div>
      <span>{item.label}</span>
      <span className="text-[11px] text-muted-foreground">
        {labels.timeRange(
          format(item.at),
          item.running ? labels.now : format(item.end),
          timingLength(item.end - item.at, labels, format),
        )}
      </span>
    </>
  );
}

export function TimingDetail({
  item,
  scale,
  id,
  rows,
  labels,
  format,
}: {
  item: TimingItem;
  scale: number;
  id: string;
  rows: number;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}) {
  const other = "target" in item ? item.target.baseline : item.row.baseline;
  const top = Math.min(item.row.baseline, other) - ("target" in item ? 0 : timingLevel(item));
  const bottom = Math.max(item.row.baseline, other);
  const center = ("target" in item ? item.at : (item.at + item.end) / 2) * scale;
  const above = bottom + 90 > rows * timingRowHeight && top >= 85;
  const anchor = above ? top - 8 : Math.min(bottom + 8, Math.max(0, rows * timingRowHeight - 84));
  return (
    <div
      id={id}
      data-slot="timing-detail"
      role="tooltip"
      className={timingTipClass}
      style={{
        left: `clamp(0px,${center - 85}px,100% - 170px)`,
        top: anchor,
        transform: above ? "translateY(-100%)" : undefined,
      }}
    >
      <TimingTipBody item={item} labels={labels} format={format} />
    </div>
  );
}

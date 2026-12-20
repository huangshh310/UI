import { cn } from "@matt-ui/utils";
import { memo } from "react";
import { compactTokens, usageAt, type Lane } from "./agent-branches.model.js";
import type { AgentBranchesLabels } from "./agent-branches.types.js";

const patterns = [47, 495, 438, 381, 367, 493];
const dots = Array.from({ length: 9 }, (_, i) => 1 << i);
const defaultNumberFormat = new Intl.NumberFormat();

export const BranchMark = memo(function BranchMark({ lane, busy }: { lane: Lane; busy: boolean }) {
  const mask = patterns[lane.index % patterns.length]!;
  return (
    <span aria-hidden="true" className={cn("grid size-3 shrink-0 grid-cols-3 gap-px", lane.color)}>
      {dots.map((bit, i) => (
        <span
          key={bit}
          className={cn(
            "rounded-xs bg-current",
            !(mask & bit) && "opacity-15",
            busy && "motion-safe:animate-pulse",
          )}
          style={
            busy
              ? {
                  animationDelay: `calc(${i} * var(--ui-duration-instant))`,
                  animationDuration: "calc(4 * var(--ui-duration-slow))",
                }
              : undefined
          }
        />
      ))}
    </span>
  );
});

interface ContextProps {
  lane: Lane;
  now: number;
  limit: number;
  active: boolean;
  playing: boolean;
  formatValue?: (tokens: number) => string;
  labels: AgentBranchesLabels;
}

const Meter = ({
  lane,
  limit,
  used,
  started,
  formatValue,
  labels,
}: {
  lane: Lane;
  limit: number;
  used: number;
  started: boolean;
  formatValue?: (tokens: number) => string;
  labels: AgentBranchesLabels;
}) => {
  const over = used > limit;
  const format = formatValue ?? defaultNumberFormat.format;
  const value = started ? labels.tokenUsage(format(used), format(limit), over) : labels.notStarted;
  return (
    <span title={value} className="h-[5px] overflow-hidden rounded-full bg-foreground/10">
      <meter
        className="sr-only"
        aria-label={lane.agent.name}
        value={Math.min(limit, used)}
        max={limit}
        aria-valuetext={value}
      />
      <span
        className={cn(
          "block h-full rounded-full bg-current",
          over ? "text-destructive" : lane.color,
        )}
        style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
      />
    </span>
  );
};

export const BranchContext = ({
  lane,
  now,
  limit,
  active,
  playing,
  formatValue,
  labels,
}: ContextProps) => {
  const started = now >= lane.start;
  const used = started ? usageAt(lane, now) : 0;
  const over = used > limit;
  const displayValue = formatValue ? formatValue(used) : compactTokens(used);
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,35%)_1fr_2.5rem] items-center gap-2 rounded-md px-1 py-0.5 text-[11px]",
        active ? "bg-accent text-foreground" : "text-muted-foreground",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <BranchMark lane={lane} busy={playing && started && now < lane.end} />
        <span className="truncate" title={lane.agent.name}>
          {lane.agent.name}
        </span>
      </span>
      <Meter
        lane={lane}
        started={started}
        used={used}
        limit={limit}
        formatValue={formatValue}
        labels={labels}
      />
      <span
        aria-hidden="true"
        className={cn(
          "text-right tabular-nums",
          over ? "font-semibold text-destructive" : started && "text-foreground",
        )}
      >
        {started ? displayValue : "–"}
        {over && "!"}
      </span>
    </div>
  );
};

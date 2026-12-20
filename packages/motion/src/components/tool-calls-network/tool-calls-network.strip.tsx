import { cn } from "@matt-ui/utils";
import { callDuration } from "./tool-calls-network.helpers.js";
import type { NetworkCall } from "./tool-calls-network.types.js";

function getOverviewBarColor(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive/80";
  return call.kind === "llm" ? "bg-context-file/80" : "bg-trail/85";
}

interface NetworkOverviewStripProps {
  calls: readonly NetworkCall[];
  minStart: number;
  span: number;
  now: number;
  live?: boolean;
  format: (ms: number) => string;
}

const OVERVIEW_TICKS = [0.25, 0.5, 0.75] as const;

function OverviewBar({
  call,
  idx,
  minStart,
  span,
  now,
}: {
  call: NetworkCall;
  idx: number;
  minStart: number;
  span: number;
  now: number;
}) {
  const left = ((call.start - minStart) / span) * 100;
  const width = Math.max(1.8, (callDuration(call, now) / span) * 100);
  return (
    <span
      className={cn("absolute h-[3px] rounded-full", getOverviewBarColor(call))}
      style={{ left: `${left}%`, width: `${width}%`, top: `${48 + (idx % 4) * 12}%` }}
    />
  );
}

export function NetworkOverviewStrip({
  calls,
  minStart,
  span,
  now,
  live,
  format,
}: NetworkOverviewStripProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="tool-calls-network-overview"
      className="relative h-12 w-full border-b border-border/70 bg-muted/20 px-3 py-1.5"
    >
      <div className="relative h-full w-full overflow-hidden rounded-md border border-border/60 bg-card/85">
        {OVERVIEW_TICKS.map((frac) => (
          <span
            className="pointer-events-none absolute inset-y-0 border-l border-border/60"
            key={frac}
            style={{ left: `${frac * 100}%` }}
          >
            <span className="absolute top-0.5 left-1 text-[9px] leading-none tabular-nums text-muted-foreground">
              {format(Math.round(span * frac))}
            </span>
          </span>
        ))}
        {calls.map((call, idx) => (
          <OverviewBar
            key={call.id}
            call={call}
            idx={idx}
            minStart={minStart}
            span={span}
            now={now}
          />
        ))}
        {live ? (
          <span className="pointer-events-none absolute inset-y-0 right-1 w-[1.5px] bg-trail-strong/75" />
        ) : null}
      </div>
    </div>
  );
}

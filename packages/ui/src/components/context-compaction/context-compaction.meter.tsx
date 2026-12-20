import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { PixelMark } from "./context-compaction.details.js";
import type { ContextEntry } from "./context-compaction.types.js";
import type { CompactionView } from "./context-compaction.utils.js";
import { compactionSweep, entryColors } from "./context-compaction.variants.js";
import type { useContextCompaction } from "./use-context-compaction.js";

export interface CompactionHeadingProps {
  title: ReactNode;
  model?: string;
  busySize: number;
  share?: number;
  threshold: number;
  view: CompactionView;
}

export const CompactionHeading = ({
  title,
  model,
  busySize,
  share,
  threshold,
  view,
}: CompactionHeadingProps) => (
  <div data-slot="context-compaction-header" className="flex h-5 items-center gap-2">
    <span className="min-w-0 truncate font-medium">{title}</span>
    {model && (
      <span
        className={cn(
          "max-w-[40%] truncate rounded-md bg-foreground/5 px-1.5 text-xs leading-5 text-muted-foreground",
          busySize > 0 && "hidden @[380px]:block",
        )}
      >
        {model}
      </span>
    )}
    <span className="ml-auto flex shrink-0 items-center gap-3.5 tabular-nums">
      {busySize > 0 && (
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 rounded-md bg-trail/10 px-2 text-xs leading-5 text-trail-strong"
        >
          <span className="inline-flex motion-safe:animate-[matt-compact-pulse_calc(var(--ui-duration-slow)*2)_infinite]">
            <PixelMark agent />
          </span>
          {view.labels.compactingCount(busySize)}
        </span>
      )}
      {share !== undefined && (
        <span className={cn("text-xs font-medium", share >= threshold && "text-warning")}>
          {Math.round(share * 100)}%
        </span>
      )}
    </span>
  </div>
);

interface MeterProps {
  entries: readonly ContextEntry[];
  limit: number;
  threshold: number;
  busy: ReadonlySet<string>;
  state: ReturnType<typeof useContextCompaction>;
  view: CompactionView;
}

const ThresholdMark = ({ threshold }: { threshold: number }) => (
  <svg
    width="2"
    height="16"
    className="pointer-events-none absolute -top-1 text-conflict"
    style={{ left: `calc(${threshold * 100}% - 1px)` }}
  >
    <path d="M.5 0v16" stroke="currentColor" strokeDasharray="2 2" />
  </svg>
);

const MeterSlices = ({
  entries,
  busy,
  state,
  threshold,
  remaining,
}: MeterProps & { remaining: number }) => (
  <div aria-hidden="true" className="relative mt-4 mb-2">
    <div
      className="flex h-2 overflow-hidden rounded-sm bg-foreground/5"
      onMouseLeave={() => state.highlight()}
    >
      {entries.map((entry) => (
        <span
          key={entry.id}
          onMouseEnter={() => state.highlight(entry.id)}
          style={{ flexGrow: entry.tokens }}
          className={cn(
            "relative h-full basis-0 overflow-hidden bg-current transition-[flex-grow,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
            entryColors[entry.kind],
            (state.active || state.legend) && !state.matches(entry) && "opacity-35",
          )}
        >
          <span className="absolute inset-y-0 right-0 w-px max-w-1/3 bg-card" />
          {busy.has(entry.id) && (
            <span
              className={cn(
                compactionSweep,
                "bg-linear-to-r from-transparent via-card/80 to-transparent",
              )}
            />
          )}
        </span>
      ))}
      <span
        className="basis-0 transition-[flex-grow] duration-(--ui-duration-normal) motion-reduce:transition-none"
        style={{ flexGrow: remaining }}
        onMouseEnter={() => state.highlight()}
      />
    </div>
    <ThresholdMark threshold={threshold} />
  </div>
);

export const CompactionMeter = (props: MeterProps) => {
  const { entries, limit, threshold, view } = props;
  const used = entries.reduce((sum, entry) => sum + entry.tokens, 0);
  const remaining = Math.max(0, limit - used);
  const value = Math.min(used, limit);
  const usedText = view.formatValue(used);
  const limitText = view.formatValue(limit);
  return (
    <div data-slot="context-compaction-meter" className="px-4 pb-2">
      <meter
        className="sr-only"
        aria-label={view.labels.meterAria}
        min={0}
        max={limit}
        value={value}
        aria-valuetext={view.labels.meterValueText(usedText, limitText)}
      />
      <MeterSlices {...props} remaining={remaining} />
      <div className="flex flex-wrap items-center justify-between gap-x-1 text-xs text-muted-foreground tabular-nums">
        <span>
          <span className="font-medium text-card-foreground">{usedText}</span>{" "}
          {view.labels.ofLimit(limitText)}
        </span>
        <span>
          {view.labels.remainingAndThreshold(
            view.formatValue(remaining),
            view.formatValue(Math.round(limit * threshold)),
          )}
        </span>
      </div>
    </div>
  );
};

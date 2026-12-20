import { cn } from "@matt-ui/utils";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import type { RelayClockState } from "./handoff-relay.clock.js";
import { RelayPixelMark } from "./handoff-relay.glyph.js";
import type { RelaySnapshot, RelayView } from "./handoff-relay.model.js";
import type { RelaySurface } from "./handoff-relay.types.js";
import { relayEndBadge, relaySurfaceStyles } from "./handoff-relay.variants.js";

export function RelayHeader({
  headingId,
  title,
  task,
  showMetrics,
  currentTime,
  totalCost,
  view,
  surface,
}: {
  headingId: string;
  title: ReactNode;
  task?: string;
  showMetrics: boolean;
  currentTime: number;
  totalCost: number;
  view: RelayView;
  surface: RelaySurface;
}) {
  return (
    <header
      data-slot="relay-header"
      className={cn(
        "flex items-start justify-between gap-3",
        relaySurfaceStyles[surface].headerPad,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2
          id={headingId}
          className="m-0 truncate text-[14.5px] leading-5 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        {task && <p className="m-0 truncate text-[12px] leading-4 text-muted-foreground">{task}</p>}
      </div>
      {showMetrics && (
        <div className="flex shrink-0 items-baseline gap-2 pt-0.5 text-[12px] leading-4 text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground">{view.formatDuration(currentTime)}</span>
          <span>{view.formatCost(totalCost)}</span>
        </div>
      )}
    </header>
  );
}

function RelayActiveFooterText({ snapshot }: { snapshot: RelaySnapshot }) {
  const active = snapshot.activeAgent;
  const activeSnap = active ? snapshot.agentById.get(active.id) : undefined;
  const tail = active?.doing ?? snapshot.visibleEvents[snapshot.visibleEvents.length - 1]?.text;
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
      {active && activeSnap && (
        <RelayPixelMark
          agentId={active.id}
          tone={activeSnap.tone}
          status={activeSnap.status}
          size="sm"
        />
      )}
      {active && <span className="shrink-0 font-medium text-foreground">{active.name}</span>}
      {tail && <span className="truncate">· {tail}</span>}
    </div>
  );
}

function RelayFooterStatus({
  snapshot,
  playing,
  view,
}: {
  snapshot: RelaySnapshot;
  playing: boolean;
  view: RelayView;
}) {
  if (snapshot.finished) {
    const endKey = snapshot.endStatus ?? "approved";
    const badge = relayEndBadge[endKey];
    return (
      <div className="flex min-w-0 items-center gap-2 text-[12px] text-muted-foreground tabular-nums">
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-md px-1.5 py-px text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.endStatus[endKey]}
        </span>
        <span className="truncate">
          {view.labels.summary(
            view.formatDuration(snapshot.totalDurationMs),
            snapshot.handoffCount,
          )}
        </span>
      </div>
    );
  }

  if (!playing) {
    return (
      <span className="truncate text-[12px] text-muted-foreground tabular-nums">
        {view.labels.pausedAt(view.formatDuration(snapshot.currentTime))}
      </span>
    );
  }

  return <RelayActiveFooterText snapshot={snapshot} />;
}

function RelayFooterButtons({
  finished,
  clock,
  view,
  surface,
}: {
  finished: boolean;
  clock: RelayClockState;
  view: RelayView;
  surface: RelaySurface;
}) {
  const styles = relaySurfaceStyles[surface];
  if (finished) {
    return (
      <button type="button" onClick={clock.restart} className={styles.controlBtn}>
        <RotateCcw aria-hidden="true" className="size-3.5" />
        <span>{view.labels.replay}</span>
      </button>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        aria-label={view.labels.restart}
        onClick={clock.restart}
        className={styles.iconBtn}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={clock.playing ? clock.pause : clock.resume}
        className={styles.controlBtn}
      >
        {clock.playing ? (
          <>
            <Pause aria-hidden="true" className="size-3.5" />
            <span>{view.labels.pause}</span>
          </>
        ) : (
          <>
            <Play aria-hidden="true" className="size-3.5" />
            <span>{view.labels.resume}</span>
          </>
        )}
      </button>
    </div>
  );
}

export function RelayFooter({
  snapshot,
  clock,
  view,
  surface,
}: {
  snapshot: RelaySnapshot;
  clock: RelayClockState;
  view: RelayView;
  surface: RelaySurface;
}) {
  if (clock.controlled) return null;
  return (
    <footer
      data-slot="relay-footer"
      className="flex min-h-[46px] items-center justify-between gap-2 border-t border-border/80 px-4 py-2"
    >
      <RelayFooterStatus snapshot={snapshot} playing={clock.playing} view={view} />
      <RelayFooterButtons
        finished={snapshot.finished}
        clock={clock}
        view={view}
        surface={surface}
      />
    </footer>
  );
}

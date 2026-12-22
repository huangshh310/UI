import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useRef, type KeyboardEvent } from "react";
import type { useRewindState } from "./rewind-branches.hooks.js";
import { LaneRow } from "./rewind-branches.lanes.js";
import { buildTicks, type ResolvedBranch } from "./rewind-branches.model.js";
import { ForkLines, Playhead } from "./rewind-branches.parts.js";
import type { RewindBranchesLabels, RewindFormatUnit } from "./rewind-branches.types.js";
import { rwbBody } from "./rewind-branches.variants.js";

const LANE_HEIGHT = 58;

function ScrubTrack({
  clock,
  duration,
  displayTime,
  labels,
  formatValue,
  onScrub,
}: {
  clock: number;
  duration: number;
  displayTime: number;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onScrub: (next: number) => void;
}) {
  if (duration <= 0) return null;
  const pct = Math.max(0, Math.min(100, (clock / duration) * 100));
  return (
    <div className="relative -mt-6 mb-2 flex h-4 items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none h-[3px] w-full overflow-hidden rounded-full bg-border"
      >
        <span className="block h-full bg-trail/55" style={{ width: `${pct}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={duration}
        step={0.05}
        value={Math.min(duration, Math.max(0, clock))}
        aria-label={labels.scrubAriaLabel}
        aria-valuetext={formatValue(displayTime, "seconds")}
        onChange={(e) => onScrub(Number(e.currentTarget.value))}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      />
    </div>
  );
}

function TimeTicks({
  totalSec,
  axisSec,
  formatValue,
}: {
  totalSec: number;
  axisSec: number;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  const ticks = useMemo(() => buildTicks(totalSec), [totalSec]);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none relative h-0">
        {ticks.map((t, i) => (
          <span
            key={t}
            style={{ left: `${(t / axisSec) * 100}%` }}
            className={cn(
              "absolute -top-4 text-[11px] leading-3 text-muted-foreground tabular-nums",
              i > 0 && "-translate-x-1/2",
            )}
          >
            {formatValue(t, "seconds")}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {ticks.slice(1).map((t) => (
          <span
            key={t}
            style={{ left: `${(t / axisSec) * 100}%` }}
            className="absolute inset-y-0 border-0 border-l border-dashed border-border"
          />
        ))}
      </div>
    </>
  );
}

function LaneGuides({ count }: { count: number }) {
  if (count <= 1) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {Array.from({ length: count - 1 }, (_, i) => (
        <span
          key={i}
          style={{ top: (i + 1) * LANE_HEIGHT - 1 }}
          className="absolute inset-x-0 border-0 border-b border-solid border-border/80"
        />
      ))}
    </div>
  );
}

function useLaneKeyNav(
  rootRef: React.RefObject<HTMLDivElement | null>,
  st: ReturnType<typeof useRewindState>,
) {
  return useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => {
      if (e.key === "Escape") return st.clearLocks();
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const list = st.visibleLanes;
      const idx = list.findIndex((l) => l.branch.id === branchId);
      const next = list[(idx + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length];
      if (!next) return;
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`[data-branch-btn="${next.branch.id}"]`)
        ?.focus();
    },
    [rootRef, st],
  );
}

interface TimelineCanvasProps {
  st: ReturnType<typeof useRewindState>;
  agentId: string;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}

function CanvasLanes({
  st,
  agentId,
  labels,
  formatValue,
  onKeyNav,
}: TimelineCanvasProps & {
  onKeyNav: (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => void;
}) {
  return st.visibleLanes.map((lane: ResolvedBranch, rowIndex: number) => (
    <LaneRow
      key={lane.branch.id}
      lane={lane}
      rowIndex={rowIndex}
      agentId={agentId}
      axisSec={st.model.axisSec}
      laneHeight={LANE_HEIGHT}
      snap={st.snap}
      lineage={st.lineage}
      lockedId={st.lockedId}
      inspector={st.inspector}
      reduced={st.reduced}
      labels={labels}
      formatValue={formatValue}
      onHoverBranch={st.setHoveredId}
      onToggleLock={st.toggleLock}
      onInspect={st.setInspector}
      onKeyNav={onKeyNav}
    />
  ));
}

export function TimelineCanvas({ st, agentId, labels, formatValue }: TimelineCanvasProps) {
  const { model, snap, visibleLanes, rowMap } = st;
  const rootRef = useRef<HTMLDivElement>(null);
  const handleKeyNav = useLaneKeyNav(rootRef, st);
  return (
    <div ref={rootRef} data-slot="rewind-branches-canvas" className={rwbBody}>
      <ScrubTrack
        clock={st.pb.clock}
        duration={model.playbackDuration}
        displayTime={snap.time}
        labels={labels}
        formatValue={formatValue}
        onScrub={st.pb.scrub}
      />
      <div className="relative mt-4" style={{ height: visibleLanes.length * LANE_HEIGHT }}>
        <TimeTicks totalSec={model.totalSec} axisSec={model.axisSec} formatValue={formatValue} />
        <LaneGuides count={visibleLanes.length} />
        <ForkLines
          lanes={model.lanes}
          rowMap={rowMap}
          axisSec={model.axisSec}
          laneHeight={LANE_HEIGHT}
          lineage={st.lineage}
          activeIndex={snap.activeIndex}
          mode={snap.mode}
          reduced={st.reduced}
        />
        <CanvasLanes
          st={st}
          agentId={agentId}
          labels={labels}
          formatValue={formatValue}
          onKeyNav={handleKeyNav}
        />
        <Playhead
          time={snap.time}
          axisSec={model.axisSec}
          mode={snap.mode}
          formatValue={formatValue}
        />
      </div>
    </div>
  );
}

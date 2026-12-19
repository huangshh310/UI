"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useRef, type KeyboardEvent } from "react";
import { useRewindState } from "./rewind-branches.hooks.js";
import { DetailInspector } from "./rewind-branches.inspector.js";
import { LaneRow } from "./rewind-branches.lanes.js";
import {
  buildTicks,
  formatClock,
  getAnnouncement,
  type ResolvedBranch,
} from "./rewind-branches.model.js";
import { ForkLines, Playhead, RunHeader } from "./rewind-branches.parts.js";
import { ContextTray } from "./rewind-branches.tray.js";
import type { RewindBranchesProps } from "./rewind-branches.types.js";
import { rwbBody, rwbCard, rwbFrame, rwbRoot } from "./rewind-branches.variants.js";

const LANE_HEIGHT = 58;

function ScrubTrack({
  clock,
  duration,
  displayTime,
  onScrub,
}: {
  clock: number;
  duration: number;
  displayTime: number;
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
        aria-label="回放时间轴"
        aria-valuetext={formatClock(displayTime)}
        onChange={(e) => onScrub(Number(e.currentTarget.value))}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
      />
    </div>
  );
}

function TimeTicks({ totalSec, axisSec }: { totalSec: number; axisSec: number }) {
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
            {formatClock(t)}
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

function LaneList({
  st,
  agentId,
  onKeyNav,
}: {
  st: ReturnType<typeof useRewindState>;
  agentId: string;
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
      onHoverBranch={st.setHoveredId}
      onToggleLock={st.toggleLock}
      onInspect={st.setInspector}
      onKeyNav={onKeyNav}
    />
  ));
}

function TimelineCanvas({
  st,
  agentId,
}: {
  st: ReturnType<typeof useRewindState>;
  agentId: string;
}) {
  const { model, snap, visibleLanes, rowMap } = st;
  const rootRef = useRef<HTMLDivElement>(null);
  const handleKeyNav = useLaneKeyNav(rootRef, st);
  return (
    <div ref={rootRef} className={rwbBody}>
      <ScrubTrack
        clock={st.pb.clock}
        duration={model.playbackDuration}
        displayTime={snap.time}
        onScrub={st.pb.scrub}
      />
      <div className="relative mt-4" style={{ height: visibleLanes.length * LANE_HEIGHT }}>
        <TimeTicks totalSec={model.totalSec} axisSec={model.axisSec} />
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
        <LaneList st={st} agentId={agentId} onKeyNav={handleKeyNav} />
        <Playhead time={snap.time} axisSec={model.axisSec} mode={snap.mode} />
      </div>
    </div>
  );
}

function stripRewindProps(raw: RewindBranchesProps) {
  const {
    title: _t,
    branches: _b,
    agentId: _ag,
    contextLimit: _c,
    speed: _s,
    speeds: _sp,
    autoPlay: _a,
    showCost: _sc,
    onRewind: _or,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function RewindCard({
  raw,
  st,
  agentId,
}: {
  raw: RewindBranchesProps;
  st: ReturnType<typeof useRewindState>;
  agentId: string;
}) {
  const { model, snap } = st;
  return (
    <div className={rwbCard}>
      <RunHeader
        title={raw.title}
        mode={snap.mode}
        activeName={st.activeName}
        targetCpLabel={snap.targetCpLabel}
        rewindCount={model.rewindCount}
        finalOk={model.finalOk}
        displayTime={snap.time}
        totalSec={model.totalSec}
        speed={st.pb.speed}
        playing={st.pb.playing}
        onCycleSpeed={st.cycleSpeed}
        onStep={st.step}
        onTogglePlay={st.pb.togglePlay}
      />
      <TimelineCanvas st={st} agentId={agentId} />
      <DetailInspector
        lanes={model.lanes}
        target={st.inspector}
        reduced={st.reduced}
        onRewind={raw.onRewind}
        onClose={() => st.setInspector(null)}
      />
    </div>
  );
}

function RewindFrame({
  raw,
  st,
}: {
  raw: RewindBranchesProps;
  st: ReturnType<typeof useRewindState>;
}) {
  const agentId = raw.agentId ?? "agent";
  return (
    <div className={rwbFrame}>
      <RewindCard raw={raw} st={st} agentId={agentId} />
      <ContextTray
        model={st.model}
        visibleLanes={st.visibleLanes}
        agentId={agentId}
        limit={raw.contextLimit ?? 200_000}
        lineage={st.lineage}
        snap={st.snap}
        onlyWinning={st.onlyWinning}
        showCost={raw.showCost ?? true}
        onToggleWinning={st.toggleWinning}
        onToggleLock={st.toggleLock}
      />
    </div>
  );
}

export function RewindBranches(raw: RewindBranchesProps) {
  const st = useRewindState(raw);
  const divProps = stripRewindProps(raw);
  return (
    <div
      {...divProps}
      data-slot="rewind-branches"
      data-surface={raw.surface ?? "clean"}
      className={cn(rwbRoot, raw.className)}
    >
      <RewindFrame raw={raw} st={st} />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {getAnnouncement(st.snap.mode, st.snap.targetCpLabel, st.model.rewindCount)}
      </output>
    </div>
  );
}

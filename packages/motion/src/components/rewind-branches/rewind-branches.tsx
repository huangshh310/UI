"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, type ReactNode } from "react";
import { TimelineCanvas } from "./rewind-branches.canvas.js";
import { useRewindState } from "./rewind-branches.hooks.js";
import { DetailInspector } from "./rewind-branches.inspector.js";
import {
  DEFAULT_REWIND_BRANCHES_LABELS,
  defaultFormatRewindValue,
  getAnnouncement,
} from "./rewind-branches.model.js";
import { RunHeader, RunHeaderFrame } from "./rewind-branches.parts.js";
import { ContextTray } from "./rewind-branches.tray.js";
import type {
  RewindBranchesBaseProps,
  RewindBranchesData,
  RewindBranchesLabels,
  RewindBranchesProps,
  RewindFormatUnit,
} from "./rewind-branches.types.js";
import { rwbCard, rwbFrame, rwbRoot } from "./rewind-branches.variants.js";

function stripRewindProps<TSource>(raw: RewindBranchesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    branches: _b,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    agentId: _ag,
    contextLimit: _c,
    speed: _s,
    defaultSpeed: _ds,
    onSpeedChange: _osc,
    speeds: _sp,
    onlyWinning: _ow,
    defaultOnlyWinning: _dow,
    onOnlyWinningChange: _oowc,
    lockedBranchId: _lbi,
    defaultLockedBranchId: _dlbi,
    onLockedBranchIdChange: _olbic,
    autoPlay: _a,
    showCost: _sc,
    formatValue: _fv,
    labels: _lb,
    onRewind: _or,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface RewindFrameProps {
  title: ReactNode;
  raw: RewindBranchesBaseProps;
  st: ReturnType<typeof useRewindState>;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}

function RewindCard({ title, raw, st, labels, formatValue }: RewindFrameProps) {
  const agentId = raw.agentId ?? "agent";
  const { model, snap } = st;
  return (
    <div data-slot="rewind-branches-card" className={rwbCard}>
      <RunHeader
        title={title}
        mode={snap.mode}
        activeName={st.activeName}
        targetCpLabel={snap.targetCpLabel}
        rewindCount={model.rewindCount}
        finalOk={model.finalOk}
        displayTime={snap.time}
        totalSec={model.totalSec}
        speed={st.pb.speed}
        playing={st.pb.playing}
        labels={labels}
        formatValue={formatValue}
        onCycleSpeed={st.cycleSpeed}
        onStep={st.step}
        onTogglePlay={st.pb.togglePlay}
      />
      <TimelineCanvas st={st} agentId={agentId} labels={labels} formatValue={formatValue} />
      <DetailInspector
        lanes={model.lanes}
        target={st.inspector}
        reduced={st.reduced}
        labels={labels}
        formatValue={formatValue}
        onRewind={raw.onRewind}
        onClose={() => st.setInspector(null)}
      />
    </div>
  );
}

function RewindFrame(props: RewindFrameProps) {
  const { raw, st, labels, formatValue } = props;
  return (
    <div data-slot="rewind-branches-frame" className={rwbFrame}>
      <RewindCard {...props} />
      <ContextTray
        model={st.model}
        visibleLanes={st.visibleLanes}
        agentId={raw.agentId ?? "agent"}
        limit={raw.contextLimit ?? 200_000}
        lineage={st.lineage}
        snap={st.snap}
        onlyWinning={st.onlyWinning}
        showCost={raw.showCost ?? true}
        labels={labels}
        formatValue={formatValue}
        onToggleWinning={st.toggleWinning}
        onToggleLock={st.toggleLock}
      />
    </div>
  );
}

export function RewindBranches<TSource = RewindBranchesData>(raw: RewindBranchesProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const branches = adapted ?? raw.branches ?? [];
  const status = resolveDataStatus(raw.status, branches.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_REWIND_BRANCHES_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const formatValue = raw.formatValue ?? defaultFormatRewindValue;
  const title = raw.title ?? labels.title;
  const st = useRewindState(branches, raw);

  return (
    <div
      {...stripRewindProps(raw)}
      aria-busy={status === "loading" || undefined}
      data-slot="rewind-branches"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(rwbRoot, raw.className)}
    >
      {status === "success" ? (
        <RewindFrame title={title} raw={raw} st={st} labels={labels} formatValue={formatValue} />
      ) : (
        <div data-slot="rewind-branches-frame" className={rwbFrame}>
          <div data-slot="rewind-branches-card" className={rwbCard}>
            <RunHeaderFrame title={title} />
            <DataState
              status={status}
              error={raw.error}
              onRetry={raw.onRetry}
              loadingState={raw.loadingState}
              emptyState={raw.emptyState}
              errorState={raw.errorState}
              labels={labels}
              skeletonRows={4}
              className="p-6"
            />
          </div>
        </div>
      )}
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {status === "success"
          ? getAnnouncement(st.snap.mode, st.snap.targetCpLabel, st.model.rewindCount, labels)
          : ""}
      </output>
    </div>
  );
}

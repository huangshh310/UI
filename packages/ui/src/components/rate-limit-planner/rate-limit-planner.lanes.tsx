"use client";

import { type CSSProperties, useRef } from "react";
import { RunSliderBar } from "./rate-limit-planner.bar.js";
import { RunSettingsPopover } from "./rate-limit-planner.editor.js";
import { type ComputedRunLayout, DAY_MINUTES, toWindowRel } from "./rate-limit-planner.math.js";
import {
  AddRunRow,
  LaneSlotOverlays,
  LaneTrackGuides,
  RunLaneTools,
  RunLaneWho,
} from "./rate-limit-planner.row-parts.js";
import type {
  PlannedRun,
  RateLimitCheckpoint,
  RateLimitMetric,
  RateLimitMetricsConfig,
  RateLimitPlannerLabels,
  RateLimitPool,
} from "./rate-limit-planner.types.js";

interface RunLaneRowProps {
  layout: ComputedRunLayout;
  previewLayout?: ComputedRunLayout;
  selected: boolean;
  editing: boolean;
  metric: RateLimitMetric;
  startHour: number;
  minRel: number;
  verdictId: string;
  pinnable: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: () => void;
  onPatchRun: (patch: Partial<PlannedRun>) => void;
  onToggleEdit: () => void;
  onCloseEdit: () => void;
  onRemove: () => void;
}

function RunLaneActions(props: RunLaneRowProps) {
  const { layout, editing, pinnable, labels } = props;
  const editBtnRef = useRef<HTMLButtonElement | null>(null);
  const { run, locked, running, pinned } = layout;
  const closeAndFocus = () => {
    props.onCloseEdit();
    window.requestAnimationFrame(() => editBtnRef.current?.focus());
  };
  return (
    <>
      <RunLaneTools
        runName={run.name}
        editing={editing}
        running={running}
        pinned={pinned}
        showPin={pinnable || pinned}
        labels={labels}
        editBtnRef={editBtnRef}
        onTogglePin={() => props.onPatchRun({ pinned: !pinned })}
        onRemove={props.onRemove}
        onToggleEdit={props.onToggleEdit}
      />
      {editing && (
        <RunSettingsPopover
          run={run}
          locked={locked}
          pools={props.pools}
          metrics={props.metrics}
          labels={labels}
          onChange={props.onPatchRun}
          onClose={closeAndFocus}
        />
      )}
    </>
  );
}

function RunLaneSlot(props: RunLaneRowProps) {
  return (
    <div data-slot="rate-limit-planner-slot">
      <LaneSlotOverlays layout={props.layout} previewLayout={props.previewLayout} />
      <RunSliderBar
        layout={props.layout}
        selected={props.selected}
        metric={props.metric}
        startHour={props.startHour}
        minRel={props.minRel}
        maxRel={DAY_MINUTES - 60}
        verdictId={props.verdictId}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelect={props.onSelect}
        onMoveStart={(start) => props.onPatchRun({ start })}
        onOpenEdit={props.onToggleEdit}
        onRemove={props.onRemove}
      />
      <RunLaneActions {...props} />
    </div>
  );
}

function RunLaneRow(props: RunLaneRowProps) {
  const { layout, selected, editing, labels } = props;
  return (
    <div
      data-slot="rate-limit-planner-lane"
      data-lane-id={layout.run.id}
      data-on={selected ? "true" : undefined}
      data-locked={layout.locked ? "true" : undefined}
      data-editing={editing ? "true" : undefined}
      style={{ "--k": layout.color } as CSSProperties}
    >
      <RunLaneWho layout={layout} selected={selected} labels={labels} />
      <RunLaneSlot {...props} />
    </div>
  );
}

interface RateLimitLanesProps {
  runLayouts: readonly ComputedRunLayout[];
  previewLayouts?: readonly ComputedRunLayout[] | null;
  selectedId: string | null;
  editingId: string | null;
  metric: RateLimitMetric;
  startHour: number;
  now?: number;
  checkpoint?: RateLimitCheckpoint;
  verdictId: string;
  pinnable: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: (id: string) => void;
  onPatchRun: (id: string, patch: Partial<PlannedRun>) => void;
  onSetEditing: (id: string | null) => void;
  onRemoveRun: (id: string) => void;
  onAddRun: () => void;
}

export function RateLimitLanes(props: RateLimitLanesProps) {
  const { runLayouts, previewLayouts, selectedId, editingId, startHour, now, checkpoint, labels } =
    props;
  const nowRel = now !== undefined ? toWindowRel(now, startHour) : null;
  const cpRel = checkpoint ? toWindowRel(checkpoint.at, startHour) : null;
  const previewMap = previewLayouts
    ? new Map(previewLayouts.map((item) => [item.run.id, item]))
    : null;

  return (
    <fieldset
      data-slot="rate-limit-planner-lanes"
      aria-label={labels.lanesGroup}
      className="m-0 border-0 p-0"
    >
      <LaneTrackGuides nowRel={nowRel} cpRel={cpRel} />
      {runLayouts.map((layout) => (
        <RunLaneRow
          key={layout.run.id}
          layout={layout}
          previewLayout={previewMap?.get(layout.run.id)}
          selected={selectedId === layout.run.id}
          editing={editingId === layout.run.id}
          metric={props.metric}
          startHour={startHour}
          minRel={nowRel ?? 0}
          verdictId={props.verdictId}
          pinnable={props.pinnable}
          pools={props.pools}
          metrics={props.metrics}
          labels={labels}
          formatValue={props.formatValue}
          onSelect={() => props.onSelect(layout.run.id)}
          onPatchRun={(patch) => props.onPatchRun(layout.run.id, patch)}
          onToggleEdit={() =>
            props.onSetEditing(editingId === layout.run.id ? null : layout.run.id)
          }
          onCloseEdit={() => props.onSetEditing(null)}
          onRemove={() => props.onRemoveRun(layout.run.id)}
        />
      ))}
      <AddRunRow label={labels.addRun} onAddRun={props.onAddRun} />
    </fieldset>
  );
}

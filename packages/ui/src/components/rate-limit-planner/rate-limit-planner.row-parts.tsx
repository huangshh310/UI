"use client";

import { MoreHorizontal, Pin, Plus, X } from "lucide-react";
import {
  type ComputedRunLayout,
  DAY_MINUTES,
  formatClockMinutes,
} from "./rate-limit-planner.math.js";
import type { RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

function RunPixelMark({ seed }: { seed: string }) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 2)) & 1) === 1);
  bits[4] = true;
  return (
    <span data-slot="rate-limit-planner-mark" aria-hidden="true">
      {bits.map((on, i) => (
        <i key={i} data-on={on ? "true" : undefined} />
      ))}
    </span>
  );
}

export function RunLaneWho({
  layout,
  selected,
  labels,
}: {
  layout: ComputedRunLayout;
  selected: boolean;
  labels: RateLimitPlannerLabels;
}) {
  const { run, running, pinned, locked } = layout;
  const statusLabel = running
    ? labels.running
    : pinned
      ? labels.pinned
      : formatClockMinutes(run.start);
  return (
    <div data-slot="rate-limit-planner-who">
      <RunPixelMark seed={run.id} />
      <span
        className="min-w-0 truncate"
        style={{ color: locked ? "var(--rlp-muted)" : "var(--rlp-ink)" }}
        title={run.name}
      >
        {run.name}
      </span>
      {run.priority && run.priority !== "normal" && (
        <span
          data-slot="rate-limit-planner-prio"
          data-high={run.priority === "high" ? "true" : undefined}
        >
          {run.priority === "high" ? labels.priorityHighShort : labels.priorityLowShort}
        </span>
      )}
      <span
        className="ml-auto shrink-0 text-[12px] whitespace-nowrap"
        style={{ color: selected ? "var(--k)" : "var(--rlp-muted)" }}
      >
        {statusLabel}
      </span>
    </div>
  );
}

interface RunLaneToolsProps {
  runName: string;
  editing: boolean;
  running: boolean;
  pinned: boolean;
  showPin: boolean;
  labels: RateLimitPlannerLabels;
  editBtnRef: React.RefObject<HTMLButtonElement | null>;
  onTogglePin: () => void;
  onRemove: () => void;
  onToggleEdit: () => void;
}

export function RunLaneTools(props: RunLaneToolsProps) {
  const { runName, editing, running, pinned, showPin, labels, editBtnRef } = props;
  return (
    <span data-slot="rate-limit-planner-tools">
      {showPin && !running && (
        <button
          type="button"
          data-slot="rate-limit-planner-sq"
          data-pinned={pinned ? "true" : undefined}
          aria-label={pinned ? labels.unlockRun(runName) : labels.lockRun(runName)}
          aria-pressed={pinned}
          title={pinned ? labels.unlockTitle : labels.lockTitle}
          onClick={props.onTogglePin}
        >
          <Pin className="size-3" />
        </button>
      )}
      <button
        type="button"
        data-slot="rate-limit-planner-sq"
        aria-label={labels.removeRun(runName)}
        title={labels.removeTitle}
        onClick={props.onRemove}
      >
        <X className="size-3" />
      </button>
      <button
        ref={editBtnRef}
        type="button"
        data-slot="rate-limit-planner-sq"
        aria-label={labels.editRun(runName)}
        aria-haspopup="dialog"
        aria-expanded={editing}
        title={labels.editTitle}
        onClick={props.onToggleEdit}
      >
        <MoreHorizontal className="size-3" />
      </button>
    </span>
  );
}

export function LaneTrackGuides({
  nowRel,
  cpRel,
}: {
  nowRel: number | null;
  cpRel: number | null;
}) {
  return (
    <div data-slot="rate-limit-planner-track" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} data-slot="rate-limit-planner-vline" style={{ left: `${(i + 1) * 12.5}%` }} />
      ))}
      {cpRel !== null && (
        <i
          data-slot="rate-limit-planner-vline"
          data-dashed="true"
          style={{ left: `${(cpRel / DAY_MINUTES) * 100}%` }}
        />
      )}
      {nowRel !== null && (
        <i
          data-slot="rate-limit-planner-vline"
          data-now="true"
          style={{ left: `${(nowRel / DAY_MINUTES) * 100}%` }}
        />
      )}
    </div>
  );
}

export function AddRunRow({ label, onAddRun }: { label: string; onAddRun: () => void }) {
  return (
    <div data-slot="rate-limit-planner-row" data-add-row="true" className="h-[34px]">
      <div data-slot="rate-limit-planner-who">
        <button
          type="button"
          onClick={onAddRun}
          className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[5px] border-0 bg-transparent px-1.5 text-[12.5px] transition-colors hover:bg-[var(--rlp-subtle)]"
          style={{ color: "var(--rlp-muted)" }}
        >
          <Plus aria-hidden="true" className="size-3.5" />
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}

export function LaneSlotOverlays({
  layout,
  previewLayout,
}: {
  layout: ComputedRunLayout;
  previewLayout?: ComputedRunLayout;
}) {
  const showGhost = previewLayout && Math.abs(previewLayout.relStart - layout.relStart) >= 5;
  return (
    <>
      {layout.windowBounds && (
        <span
          data-slot="rate-limit-planner-window"
          aria-hidden="true"
          style={{
            left: `${layout.windowBounds.leftPct.toFixed(2)}%`,
            width: `${layout.windowBounds.widthPct.toFixed(2)}%`,
          }}
        />
      )}
      {showGhost && (
        <span
          data-slot="rate-limit-planner-ghost"
          aria-hidden="true"
          style={{
            left: `min(${previewLayout.leftPct.toFixed(3)}%, calc(100% - 18px))`,
            width: `${previewLayout.widthPct.toFixed(3)}%`,
          }}
        />
      )}
    </>
  );
}

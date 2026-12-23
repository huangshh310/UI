"use client";

import { Bot, Clock, RotateCcw, ShieldCheck } from "lucide-react";
import {
  formatAgentActivityCount,
  getAgentActivityApprovalLabel,
  isAgentActivityScreenEntryUndone,
  type AgentActivityDateGroup,
} from "./agent-activity-screen.a-model.js";
import type {
  AgentActivityScreenEntry,
  AgentActivityScreenLabels,
} from "./agent-activity-screen.types.js";
import {
  agentActivityApprovalBadgeVariants,
  agentActivityGroupCardClass,
  agentActivityNodeDotVariants,
  agentActivityUndoBtnClass,
  agentActivityUndoneBadgeClass,
} from "./agent-activity-screen.variants.js";

const AgentActivityScreenEntryAction = ({
  entry,
  undone,
  labels,
  onUndo,
}: {
  entry: AgentActivityScreenEntry;
  undone: boolean;
  labels: AgentActivityScreenLabels;
  onUndo: (entry: AgentActivityScreenEntry) => void;
}) => {
  if (undone) {
    return (
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span data-slot="agent-activity-undone-badge" className={agentActivityUndoneBadgeClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.undoneStatusLabel}</span>
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {entry.undoneAt ?? labels.undoneJustNowLabel}
        </span>
      </div>
    );
  }
  if (entry.canUndo) {
    return (
      <div className="flex shrink-0 flex-col items-end gap-1">
        <button
          type="button"
          aria-label={labels.undoActivityAriaLabel(entry.summary)}
          onClick={() => onUndo(entry)}
          className={agentActivityUndoBtnClass}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.undoAction}</span>
        </button>
        {entry.undoWindowLabel && (
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {entry.undoWindowLabel}
          </span>
        )}
      </div>
    );
  }
  return (
    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
      {labels.nonUndoableLabel}
    </span>
  );
};

const resolveNodeDotState = (
  entry: AgentActivityScreenEntry,
  undone: boolean,
): "active" | "undoable" | "undone" => {
  if (undone) return "undone";
  return entry.canUndo ? "undoable" : "active";
};

const AgentActivityRowBadges = ({
  entry,
  labels,
}: {
  entry: AgentActivityScreenEntry;
  labels: AgentActivityScreenLabels;
}) => {
  const monogram = entry.appMonogram ?? entry.appName.slice(0, 1).toUpperCase();
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        <span className="inline-flex size-3.5 items-center justify-center rounded-[3px] bg-secondary font-mono text-[9.5px] font-semibold text-info">
          {monogram}
        </span>
        <span>{entry.appName}</span>
      </span>
      {entry.targetLabel && (
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-foreground tabular-nums">
          {entry.targetLabel}
        </span>
      )}
      <span className={agentActivityApprovalBadgeVariants({ mode: entry.approvalMode })}>
        {getAgentActivityApprovalLabel(entry.approvalMode, labels)}
      </span>
    </div>
  );
};

const AgentActivityRowMeta = ({
  entry,
  labels,
}: {
  entry: AgentActivityScreenEntry;
  labels: AgentActivityScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>{entry.timeLabel}</span>
    </span>
    <span className="inline-flex items-center gap-1">
      <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.approverPrefix}
        {entry.approverName}
      </span>
    </span>
    {entry.agentName && (
      <span className="inline-flex items-center gap-1">
        <Bot className="size-3 shrink-0" aria-hidden="true" />
        <span>
          {labels.agentPrefix}
          {entry.agentName}
        </span>
      </span>
    )}
  </div>
);

const AgentActivityRow = ({
  entry,
  undone,
  labels,
  onUndo,
}: {
  entry: AgentActivityScreenEntry;
  undone: boolean;
  labels: AgentActivityScreenLabels;
  onUndo: (entry: AgentActivityScreenEntry) => void;
}) => (
  <li
    data-slot="agent-activity-item"
    data-activity-id={entry.id}
    data-undone={undone ? "true" : "false"}
    className="relative flex items-start gap-3 border-b border-border/50 px-4 py-3 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/30 motion-reduce:transition-none"
  >
    <span
      aria-hidden="true"
      className={`relative z-[1] ${agentActivityNodeDotVariants({ state: resolveNodeDotState(entry, undone) })}`}
    />
    <div className="box-border flex min-w-0 flex-1 flex-col justify-between gap-2 @[680px]:flex-row @[680px]:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AgentActivityRowBadges entry={entry} labels={labels} />
        <p
          className={
            undone
              ? "m-0 text-[13px] leading-snug text-muted-foreground line-through"
              : "m-0 text-[13px] font-medium leading-snug text-foreground"
          }
        >
          {entry.summary}
        </p>
        {entry.detail && (
          <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">{entry.detail}</p>
        )}
        <AgentActivityRowMeta entry={entry} labels={labels} />
      </div>
      <AgentActivityScreenEntryAction
        entry={entry}
        undone={undone}
        labels={labels}
        onUndo={onUndo}
      />
    </div>
  </li>
);

export interface AgentActivityTimelineProps {
  groups: readonly AgentActivityDateGroup[];
  controlledUndoneIds?: readonly string[];
  localUndoneIds: readonly string[];
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onUndoActivity: (entry: AgentActivityScreenEntry) => void;
}

export const AgentActivityTimeline = ({
  groups,
  controlledUndoneIds,
  localUndoneIds,
  labels,
  formatValue,
  onUndoActivity,
}: AgentActivityTimelineProps) => {
  if (groups.length === 0) {
    return (
      <p className="m-0 px-4 py-12 text-center text-xs text-muted-foreground">
        {labels.noMatchingEntries}
      </p>
    );
  }

  return (
    <div data-slot="agent-activity-timeline" className="flex flex-col bg-card">
      {groups.map((group) => (
        <section
          key={group.dateGroup}
          data-slot="agent-activity-date-group"
          className={agentActivityGroupCardClass}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-secondary/25 px-4 py-1.5">
            <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{group.dateGroup}</h2>
            <span className="rounded-[5px] bg-card px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
              {labels.groupCountLabel(formatAgentActivityCount(group.entries.length, formatValue))}
            </span>
          </div>
          <ol className="relative m-0 flex list-none flex-col p-0 before:absolute before:top-0 before:bottom-0 before:left-[19.5px] before:w-px before:bg-border/50">
            {group.entries.map((entry) => (
              <AgentActivityRow
                key={entry.id}
                entry={entry}
                undone={isAgentActivityScreenEntryUndone(
                  entry,
                  controlledUndoneIds,
                  localUndoneIds,
                )}
                labels={labels}
                onUndo={onUndoActivity}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
};

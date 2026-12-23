"use client";

/**
 * AgentHandoffsScreen 水平参与者泳道面板、交接列表视图与角色筛选工具栏。
 */
import { ArrowRight, Clock } from "lucide-react";
import {
  formatHandoffDuration,
  formatHandoffNumber,
  getHandoffRoleLabel,
  getHandoffStatusLabel,
  getParticipantInitial,
  HANDOFF_COL_GAP,
  HANDOFF_COL_WIDTH,
  HANDOFF_LANE_HEIGHT,
  HANDOFF_ROLE_ORDER,
} from "./agent-handoffs-screen.a-model.js";
import { HandoffsConnectorSvg, HandoffSwimlaneRow } from "./agent-handoffs-screen.c-graph.js";
import type {
  AgentHandoffFilter,
  AgentHandoffParticipant,
  AgentHandoffRecord,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsFilterChipVariants,
  agentHandoffsInitialBadgeVariants,
  agentHandoffsListRowVariants,
  agentHandoffsRoleBadgeVariants,
  agentHandoffsScrollAreaClass,
  agentHandoffsStatusBadgeVariants,
} from "./agent-handoffs-screen.variants.js";

const HandoffsFilterStrip = ({
  filter,
  labels,
  onFilterChange,
}: {
  filter: AgentHandoffFilter;
  labels: AgentHandoffsLabels;
  onFilterChange: (next: AgentHandoffFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    <button
      type="button"
      aria-pressed={filter === "all"}
      onClick={() => onFilterChange("all")}
      className={agentHandoffsFilterChipVariants({ active: filter === "all" })}
    >
      {labels.filterAll}
    </button>
    <button
      type="button"
      aria-pressed={filter === "pending_approval"}
      onClick={() => onFilterChange("pending_approval")}
      className={agentHandoffsFilterChipVariants({ active: filter === "pending_approval" })}
    >
      {labels.filterPending}
    </button>
    {HANDOFF_ROLE_ORDER.map((role) => (
      <button
        key={role}
        type="button"
        aria-pressed={filter === role}
        onClick={() => onFilterChange(role)}
        className={agentHandoffsFilterChipVariants({ active: filter === role })}
      >
        {getHandoffRoleLabel(role, labels)}
      </button>
    ))}
  </fieldset>
);

const HandoffsParticipantColumn = ({
  participants,
  labels,
}: {
  participants: readonly AgentHandoffParticipant[];
  labels: AgentHandoffsLabels;
}) => (
  <div className="flex w-[176px] shrink-0 flex-col border-r border-border/50 bg-card">
    <div
      className="h-7 shrink-0 border-b border-border/50 px-3 text-[10.5px] leading-7 font-medium text-muted-foreground"
      aria-hidden="true"
    >
      参与者
    </div>
    {participants.map((participant) => (
      <div
        key={participant.id}
        style={{ height: `${HANDOFF_LANE_HEIGHT}px` }}
        className="box-border flex flex-col justify-center gap-1 border-b border-border/50 px-3"
      >
        <div className="flex items-center gap-1.5">
          <span
            className={agentHandoffsInitialBadgeVariants({ role: participant.role, size: "sm" })}
          >
            {getParticipantInitial(participant.name)}
          </span>
          <p className="m-0 truncate text-xs font-semibold text-foreground">{participant.name}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={agentHandoffsRoleBadgeVariants({ role: participant.role })}>
            {getHandoffRoleLabel(participant.role, labels)}
          </span>
          {participant.subtitle && (
            <p className="m-0 truncate text-[10px] text-muted-foreground">{participant.subtitle}</p>
          )}
        </div>
      </div>
    ))}
  </div>
);

export interface HandoffsSwimlanesPaneProps {
  regionLabel: string;
  participants: readonly AgentHandoffParticipant[];
  handoffs: readonly AgentHandoffRecord[];
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  laneIndexById: ReadonlyMap<string, number>;
  selectedHandoffId: string;
  filter: AgentHandoffFilter;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (next: AgentHandoffFilter) => void;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffsLaneMatrix = (props: HandoffsSwimlanesPaneProps) => (
  <div className="flex min-w-max items-start bg-card">
    <HandoffsParticipantColumn participants={props.participants} labels={props.labels} />
    <div className="flex flex-col">
      <div
        className="flex h-7 items-center border-b border-border/50 px-3"
        style={{ gap: `${HANDOFF_COL_GAP}px` }}
      >
        {props.handoffs.map((handoff) => (
          <span
            key={handoff.id}
            style={{ width: `${HANDOFF_COL_WIDTH}px` }}
            className="shrink-0 text-center font-mono text-[10.5px] text-muted-foreground tabular-nums"
          >
            {props.labels.stepColumnLabel(formatHandoffNumber(handoff.sequence, props.formatValue))}{" "}
            · {handoff.timestamp}
          </span>
        ))}
      </div>
      <div className="relative flex flex-col">
        <HandoffsConnectorSvg
          participantsCount={props.participants.length}
          laneIndexById={props.laneIndexById}
          handoffs={props.handoffs}
        />
        {props.participants.map((participant) => (
          <HandoffSwimlaneRow
            key={participant.id}
            participant={participant}
            handoffs={props.handoffs}
            participantsById={props.participantsById}
            selectedHandoffId={props.selectedHandoffId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectHandoff={props.onSelectHandoff}
          />
        ))}
      </div>
    </div>
  </div>
);

const HandoffRowAgentPill = ({
  participant,
  fallbackId,
}: {
  participant?: AgentHandoffParticipant;
  fallbackId: string;
}) => {
  const name = participant?.name ?? fallbackId;
  return (
    <>
      <span
        className={agentHandoffsInitialBadgeVariants({
          role: participant?.role ?? "agent",
          size: "xs",
        })}
      >
        {getParticipantInitial(name)}
      </span>
      <span className="truncate">{name}</span>
    </>
  );
};

interface HandoffSequenceRowProps {
  handoff: AgentHandoffRecord;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  selected: boolean;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffSequenceRow = (p: HandoffSequenceRowProps) => (
  <button
    type="button"
    data-slot="agent-handoffs-list-row"
    data-handoff-id={p.handoff.id}
    aria-pressed={p.selected}
    onClick={() => p.onSelectHandoff(p.handoff.id)}
    className={agentHandoffsListRowVariants({ selected: p.selected })}
  >
    <span className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        #{formatHandoffNumber(p.handoff.sequence, p.formatValue)}
      </span>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
        <HandoffRowAgentPill participant={p.fromParticipant} fallbackId={p.handoff.fromId} />
        <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        <HandoffRowAgentPill participant={p.toParticipant} fallbackId={p.handoff.toId} />
      </span>
      <span className="truncate text-xs text-muted-foreground">{p.handoff.title}</span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      {p.handoff.approvalReason && (
        <span className="hidden max-w-[200px] truncate rounded-[5px] bg-warning/10 px-1.5 py-0.5 text-[10px] text-warning @[960px]:inline">
          {p.handoff.approvalReason}
        </span>
      )}
      <span className={agentHandoffsStatusBadgeVariants({ status: p.handoff.status })}>
        {getHandoffStatusLabel(p.handoff.status, p.labels)}
      </span>
      <span className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <Clock className="size-2.5" aria-hidden="true" />
        {formatHandoffDuration(p.handoff.durationMs, p.formatValue)}
      </span>
    </span>
  </button>
);

export const HandoffsSwimlanesPane = (props: HandoffsSwimlanesPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-handoffs-swimlanes"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.swimlanesHeading}</h2>
      <HandoffsFilterStrip
        filter={props.filter}
        labels={props.labels}
        onFilterChange={props.onFilterChange}
      />
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentHandoffsScrollAreaClass}
    >
      {props.handoffs.length === 0 ? (
        <p className="m-4 rounded-xl bg-secondary/45 px-4 py-8 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {props.labels.emptyHandoffsHint}
        </p>
      ) : (
        <div className="flex flex-col">
          <div className="overflow-x-auto">
            <HandoffsLaneMatrix {...props} />
          </div>
          <div className="flex flex-col bg-card">
            {props.handoffs.map((handoff) => (
              <HandoffSequenceRow
                key={handoff.id}
                handoff={handoff}
                fromParticipant={props.participantsById.get(handoff.fromId)}
                toParticipant={props.participantsById.get(handoff.toId)}
                selected={handoff.id === props.selectedHandoffId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelectHandoff={props.onSelectHandoff}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  </section>
);

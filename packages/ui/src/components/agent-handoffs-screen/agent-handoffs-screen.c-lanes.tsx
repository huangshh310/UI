"use client";

/**
 * AgentHandoffsScreen 水平参与者泳道面板与角色筛选工具栏。
 */
import { Bot, User, Wrench } from "lucide-react";
import {
  formatHandoffNumber,
  getHandoffRoleLabel,
  HANDOFF_COL_GAP,
  HANDOFF_COL_WIDTH,
  HANDOFF_LANE_GAP,
  HANDOFF_LANE_HEIGHT,
  HANDOFF_ROLE_ORDER,
} from "./agent-handoffs-screen.a-model.js";
import { HandoffsConnectorSvg, HandoffSwimlaneRow } from "./agent-handoffs-screen.c-graph.js";
import type {
  AgentHandoffFilter,
  AgentHandoffParticipant,
  AgentHandoffParticipantRole,
  AgentHandoffRecord,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsFilterChipVariants,
  agentHandoffsRoleBadgeVariants,
  agentHandoffsScrollAreaClass,
} from "./agent-handoffs-screen.variants.js";

const ParticipantRoleIcon = ({ role }: { role: AgentHandoffParticipantRole }) => {
  if (role === "human") return <User className="size-3 shrink-0" aria-hidden="true" />;
  if (role === "tool") return <Wrench className="size-3 shrink-0" aria-hidden="true" />;
  return <Bot className="size-3 shrink-0" aria-hidden="true" />;
};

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
  <div className="flex w-[164px] shrink-0 flex-col" style={{ gap: `${HANDOFF_LANE_GAP}px` }}>
    <div className="h-5" aria-hidden="true" />
    {participants.map((participant) => (
      <div
        key={participant.id}
        style={{ height: `${HANDOFF_LANE_HEIGHT}px` }}
        className="flex flex-col justify-center gap-1 rounded-xl border border-border bg-card px-3"
      >
        <span className={agentHandoffsRoleBadgeVariants({ role: participant.role })}>
          <ParticipantRoleIcon role={participant.role} />
          <span>{getHandoffRoleLabel(participant.role, labels)}</span>
        </span>
        <p className="m-0 truncate text-xs font-semibold text-foreground">{participant.name}</p>
        {participant.subtitle && (
          <p className="m-0 truncate text-[10px] text-muted-foreground">{participant.subtitle}</p>
        )}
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
  <div className="flex min-w-max items-start gap-3">
    <HandoffsParticipantColumn participants={props.participants} labels={props.labels} />
    <div className="flex flex-col" style={{ gap: `${HANDOFF_LANE_GAP}px` }}>
      <div className="flex h-5 items-center px-2" style={{ gap: `${HANDOFF_COL_GAP}px` }}>
        {props.handoffs.map((handoff) => (
          <span
            key={handoff.id}
            style={{ width: `${HANDOFF_COL_WIDTH}px` }}
            className="shrink-0 text-center font-mono text-[10px] text-muted-foreground"
          >
            {props.labels.stepColumnLabel(formatHandoffNumber(handoff.sequence, props.formatValue))}{" "}
            · {handoff.timestamp}
          </span>
        ))}
      </div>
      <div className="relative flex flex-col" style={{ gap: `${HANDOFF_LANE_GAP}px` }}>
        <HandoffsConnectorSvg
          participantsCount={props.participants.length}
          laneIndexById={props.laneIndexById}
          handoffs={props.handoffs}
        />
        {props.participants.map((participant, laneIndex) => (
          <div key={participant.id}>
            <HandoffSwimlaneRow
              participant={participant}
              laneIndex={laneIndex}
              handoffs={props.handoffs}
              participantsById={props.participantsById}
              laneIndexById={props.laneIndexById}
              selectedHandoffId={props.selectedHandoffId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectHandoff={props.onSelectHandoff}
            />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const HandoffsSwimlanesPane = (props: HandoffsSwimlanesPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-handoffs-swimlanes"
    className="flex min-h-0 flex-1 flex-col bg-background"
  >
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-2.5">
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
      className={`${agentHandoffsScrollAreaClass} p-4`}
    >
      {props.handoffs.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.emptyHandoffsHint}
        </p>
      ) : (
        <HandoffsLaneMatrix {...props} />
      )}
    </div>
  </section>
);

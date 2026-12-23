"use client";

/**
 * AgentHandoffsScreen 泳道连接 SVG 与交接节点卡片部件。
 */
import { ArrowRight, Clock } from "lucide-react";
import {
  formatHandoffDuration,
  formatHandoffNumber,
  getHandoffStatusLabel,
  getHandoffStrokeColor,
  getParticipantInitial,
  HANDOFF_COL_GAP,
  HANDOFF_COL_STRIDE,
  HANDOFF_COL_WIDTH,
  HANDOFF_LANE_GAP,
  HANDOFF_LANE_HEIGHT,
  HANDOFF_LANE_STRIDE,
} from "./agent-handoffs-screen.a-model.js";
import type {
  AgentHandoffParticipant,
  AgentHandoffParticipantRole,
  AgentHandoffRecord,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsInitialBadgeVariants,
  agentHandoffsNodeCardVariants,
  agentHandoffsStatusBadgeVariants,
} from "./agent-handoffs-screen.variants.js";

const HandoffConnectorSegment = ({
  handoff,
  colIndex,
  fromIdx,
  toIdx,
}: {
  handoff: AgentHandoffRecord;
  colIndex: number;
  fromIdx: number;
  toIdx: number;
}) => {
  const x = colIndex * HANDOFF_COL_STRIDE + HANDOFF_COL_WIDTH / 2 + 12;
  const goingDown = toIdx > fromIdx;
  const y1 = fromIdx * HANDOFF_LANE_STRIDE + (goingDown ? 60 : 36);
  const y2 = toIdx * HANDOFF_LANE_STRIDE + (goingDown ? 8 : HANDOFF_LANE_HEIGHT - 8);
  const arrowBaseY = goingDown ? y2 - 6 : y2 + 6;
  const stroke = getHandoffStrokeColor(handoff.status);

  return (
    <g>
      <line
        x1={x}
        y1={y1}
        x2={x}
        y2={arrowBaseY}
        stroke={stroke}
        strokeWidth={1.5}
        strokeDasharray={handoff.status === "pending_approval" ? "4 3" : undefined}
      />
      <circle cx={x} cy={y1} r={3} fill={stroke} />
      <polygon
        points={`${x},${y2} ${x - 3.5},${arrowBaseY} ${x + 3.5},${arrowBaseY}`}
        fill={stroke}
      />
    </g>
  );
};

export const HandoffsConnectorSvg = ({
  participantsCount,
  laneIndexById,
  handoffs,
}: {
  participantsCount: number;
  laneIndexById: ReadonlyMap<string, number>;
  handoffs: readonly AgentHandoffRecord[];
}) => {
  if (participantsCount === 0 || handoffs.length === 0) return null;
  const totalWidth = handoffs.length * HANDOFF_COL_STRIDE - HANDOFF_COL_GAP + 24;
  const totalHeight = participantsCount * HANDOFF_LANE_STRIDE - HANDOFF_LANE_GAP;

  return (
    <svg
      aria-hidden="true"
      data-slot="agent-handoffs-connectors"
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      className="pointer-events-none absolute top-0 left-0 z-10 overflow-visible"
    >
      {handoffs.map((handoff, colIndex) => {
        const fromIdx = laneIndexById.get(handoff.fromId);
        const toIdx = laneIndexById.get(handoff.toId);
        if (fromIdx === undefined || toIdx === undefined || fromIdx === toIdx) return null;
        return (
          <HandoffConnectorSegment
            key={handoff.id}
            handoff={handoff}
            colIndex={colIndex}
            fromIdx={fromIdx}
            toIdx={toIdx}
          />
        );
      })}
    </svg>
  );
};

interface HandoffTargetNodeProps {
  handoff: AgentHandoffRecord;
  fromName: string;
  toName: string;
  fromRole: AgentHandoffParticipantRole;
  toRole: AgentHandoffParticipantRole;
  selected: boolean;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffTargetNode = ({
  handoff,
  fromName,
  toName,
  fromRole,
  toRole,
  selected,
  labels,
  formatValue,
  onSelectHandoff,
}: HandoffTargetNodeProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-handoffs-node"
    data-handoff-id={handoff.id}
    data-status={handoff.status}
    onClick={() => onSelectHandoff(handoff.id)}
    className={agentHandoffsNodeCardVariants({ status: handoff.status, selected })}
  >
    <div className="flex w-full items-center justify-between gap-1.5">
      <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-medium text-muted-foreground">
        <span className={agentHandoffsInitialBadgeVariants({ role: fromRole, size: "xs" })}>
          {getParticipantInitial(fromName)}
        </span>
        <ArrowRight className="size-2.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className={agentHandoffsInitialBadgeVariants({ role: toRole, size: "xs" })}>
          {getParticipantInitial(toName)}
        </span>
        <span className="truncate">{toName}</span>
      </span>
      <span className={agentHandoffsStatusBadgeVariants({ status: handoff.status })}>
        {getHandoffStatusLabel(handoff.status, labels)}
      </span>
    </div>
    <p className="m-0 w-full truncate text-xs font-semibold text-foreground">{handoff.title}</p>
    <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
      <span className="truncate">{handoff.payloadSummary}</span>
      <span className="inline-flex shrink-0 items-center gap-0.5 font-mono tabular-nums">
        <Clock className="size-2.5" aria-hidden="true" />
        {formatHandoffDuration(handoff.durationMs, formatValue)}
      </span>
    </div>
  </button>
);

interface HandoffLaneCellProps {
  handoff: AgentHandoffRecord;
  participantId: string;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  selectedHandoffId: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const resolveEndpoint = (
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>,
  id: string,
): { name: string; role: AgentHandoffParticipantRole } => {
  const found = participantsById.get(id);
  return { name: found?.name ?? id, role: found?.role ?? "agent" };
};

const HandoffLaneCell = (p: HandoffLaneCellProps) => {
  const isTarget = p.handoff.toId === p.participantId;
  const isSource = p.handoff.fromId === p.participantId && !isTarget;
  const from = resolveEndpoint(p.participantsById, p.handoff.fromId);
  const to = resolveEndpoint(p.participantsById, p.handoff.toId);
  return (
    <div
      style={{ width: `${HANDOFF_COL_WIDTH}px` }}
      className="relative z-20 flex shrink-0 items-center justify-center"
    >
      {isTarget && (
        <HandoffTargetNode
          handoff={p.handoff}
          fromName={from.name}
          toName={to.name}
          fromRole={from.role}
          toRole={to.role}
          selected={p.handoff.id === p.selectedHandoffId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectHandoff={p.onSelectHandoff}
        />
      )}
      {isSource && (
        <span
          data-slot="agent-handoffs-source-chip"
          className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/55 px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <span>
            {p.labels.handoffFromTag(formatHandoffNumber(p.handoff.sequence, p.formatValue))}
          </span>
        </span>
      )}
    </div>
  );
};

export interface HandoffSwimlaneRowProps {
  participant: AgentHandoffParticipant;
  handoffs: readonly AgentHandoffRecord[];
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  selectedHandoffId: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

export const HandoffSwimlaneRow = (props: HandoffSwimlaneRowProps) => (
  <div
    data-slot="agent-handoffs-swimlane"
    data-participant-id={props.participant.id}
    data-role={props.participant.role}
    style={{ height: `${HANDOFF_LANE_HEIGHT}px` }}
    className="box-border flex items-center border-b border-border/50 bg-card px-3"
  >
    <div className="flex items-center" style={{ gap: `${HANDOFF_COL_GAP}px` }}>
      {props.handoffs.map((handoff) => (
        <HandoffLaneCell
          key={handoff.id}
          handoff={handoff}
          participantId={props.participant.id}
          participantsById={props.participantsById}
          selectedHandoffId={props.selectedHandoffId}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectHandoff={props.onSelectHandoff}
        />
      ))}
    </div>
  </div>
);

"use client";

/**
 * AgentHandoffsScreen 右侧交接上下文载荷详情停靠区。
 */
import { ArrowRight, FileCode2 } from "lucide-react";
import {
  formatHandoffDuration,
  formatHandoffNumber,
  getHandoffRoleLabel,
  getHandoffStatusLabel,
  getParticipantInitial,
} from "./agent-handoffs-screen.a-model.js";
import type {
  AgentHandoffParticipant,
  AgentHandoffRecord,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsInitialBadgeVariants,
  agentHandoffsRoleBadgeVariants,
  agentHandoffsScrollAreaClass,
  agentHandoffsStatusBadgeVariants,
} from "./agent-handoffs-screen.variants.js";

const HandoffEndpointColumn = ({
  caption,
  participant,
  fallback,
  labels,
}: {
  caption: string;
  participant?: AgentHandoffParticipant;
  fallback: string;
  labels: AgentHandoffsLabels;
}) => {
  const name = participant?.name ?? fallback;
  return (
    <div className="min-w-0 space-y-1">
      <p className="m-0 text-[10px] text-muted-foreground">{caption}</p>
      <div className="flex items-center gap-1.5">
        <span
          className={agentHandoffsInitialBadgeVariants({
            role: participant?.role ?? "agent",
            size: "sm",
          })}
        >
          {getParticipantInitial(name)}
        </span>
        <p className="m-0 truncate text-xs font-semibold text-foreground">{name}</p>
      </div>
      {participant && (
        <span className={agentHandoffsRoleBadgeVariants({ role: participant.role })}>
          {getHandoffRoleLabel(participant.role, labels)}
        </span>
      )}
    </div>
  );
};

const HandoffDirectionCard = ({
  from,
  to,
  fromFallback,
  toFallback,
  labels,
}: {
  from?: AgentHandoffParticipant;
  to?: AgentHandoffParticipant;
  fromFallback: string;
  toFallback: string;
  labels: AgentHandoffsLabels;
}) => (
  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <HandoffEndpointColumn
      caption={labels.fromLabel}
      participant={from}
      fallback={fromFallback}
      labels={labels}
    />
    <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
    <HandoffEndpointColumn
      caption={labels.toLabel}
      participant={to}
      fallback={toFallback}
      labels={labels}
    />
  </div>
);

const HandoffPayloadSections = ({
  handoff,
  labels,
}: {
  handoff: AgentHandoffRecord;
  labels: AgentHandoffsLabels;
}) => (
  <>
    <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.payloadSummaryHeading}
      </p>
      <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">{handoff.payloadSummary}</p>
    </div>
    {handoff.approvalReason && (
      <div className="rounded-xl bg-warning/10 p-3 shadow-[0_0_0_0.5px_var(--ui-warning)]">
        <p className="m-0 text-[11px] font-medium text-warning">{labels.approvalReasonHeading}</p>
        <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">
          {handoff.approvalReason}
        </p>
      </div>
    )}
    <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.contextPayloadHeading}
      </p>
      <pre
        data-slot="agent-handoffs-context-payload"
        className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        {handoff.contextPayload}
      </pre>
    </div>
    {handoff.decisionNote && (
      <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.decisionRecordedHeading}
        </p>
        <p className="mt-1 mb-0 text-xs text-foreground">{handoff.decisionNote}</p>
      </div>
    )}
  </>
);

export interface HandoffsDetailPaneProps {
  regionLabel: string;
  handoff?: AgentHandoffRecord;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
}

const HandoffDetailBody = ({
  handoff,
  participantsById,
  labels,
  formatValue,
}: Omit<HandoffsDetailPaneProps, "regionLabel" | "handoff"> & { handoff: AgentHandoffRecord }) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${agentHandoffsScrollAreaClass} flex flex-col gap-3 p-3.5`}
  >
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          #{formatHandoffNumber(handoff.sequence, formatValue)} · {handoff.id}
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {labels.durationLabel} {formatHandoffDuration(handoff.durationMs, formatValue)} ·{" "}
          {handoff.timestamp}
        </span>
      </div>
      <h3 className="m-0 text-xs font-semibold text-foreground">{handoff.title}</h3>
    </div>
    <HandoffDirectionCard
      from={participantsById.get(handoff.fromId)}
      to={participantsById.get(handoff.toId)}
      fromFallback={handoff.fromId}
      toFallback={handoff.toId}
      labels={labels}
    />
    <HandoffPayloadSections handoff={handoff} labels={labels} />
  </div>
);

export const HandoffsDetailPane = ({
  regionLabel,
  handoff,
  participantsById,
  labels,
  formatValue,
}: HandoffsDetailPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agent-handoffs-detail"
    data-handoff-id={handoff?.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[720px]:w-[348px] @[720px]:shrink-0 @[720px]:border-t-0 @[720px]:border-l @[720px]:border-border/60"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-xs font-semibold text-foreground">
          {labels.detailHeading}
        </h2>
      </div>
      {handoff && (
        <span className={agentHandoffsStatusBadgeVariants({ status: handoff.status })}>
          {getHandoffStatusLabel(handoff.status, labels)}
        </span>
      )}
    </div>
    {handoff ? (
      <HandoffDetailBody
        handoff={handoff}
        participantsById={participantsById}
        labels={labels}
        formatValue={formatValue}
      />
    ) : (
      <p className="m-0 p-4 text-xs text-muted-foreground">{labels.emptyDetailHint}</p>
    )}
  </aside>
);

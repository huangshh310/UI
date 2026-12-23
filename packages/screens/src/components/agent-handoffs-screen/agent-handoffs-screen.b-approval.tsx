"use client";

/**
 * AgentHandoffsScreen 顶部单行运行概览栏与内嵌待人工拍板交接审批条。
 */
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import {
  formatHandoffDuration,
  formatHandoffNumber,
  getHandoffRunStatusLabel,
  getParticipantInitial,
} from "./agent-handoffs-screen.a-model.js";
import type {
  AgentHandoffParticipant,
  AgentHandoffRecord,
  AgentHandoffRunStatus,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsApproveButtonClass,
  agentHandoffsInitialBadgeVariants,
  agentHandoffsRejectButtonClass,
  agentHandoffsRunStatusVariants,
} from "./agent-handoffs-screen.variants.js";

export interface HandoffsHeaderBarProps {
  title: string;
  subtitle?: string;
  runId: string;
  runStatus: AgentHandoffRunStatus;
  participantsCount: number;
  handoffsCount: number;
  pendingCount: number;
  totalDurationMs?: number;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
}

export const HandoffsHeaderBar = (props: HandoffsHeaderBarProps) => (
  <header
    data-slot="agent-handoffs-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <GitCompareArrows className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {props.title}
      </h2>
      <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
        {props.labels.runIdPrefix} {props.runId}
      </span>
      {props.subtitle && (
        <span className="hidden truncate text-xs text-muted-foreground @[1040px]:inline">
          · {props.subtitle}
        </span>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentHandoffsRunStatusVariants({ status: props.runStatus })}>
        {getHandoffRunStatusLabel(props.runStatus, props.labels)}
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.participantsSummary(
          formatHandoffNumber(props.participantsCount, props.formatValue),
        )}
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.handoffsSummary(formatHandoffNumber(props.handoffsCount, props.formatValue))}
      </span>
      {props.pendingCount > 0 && (
        <span className="rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium text-warning tabular-nums">
          {props.labels.pendingSummary(formatHandoffNumber(props.pendingCount, props.formatValue))}
        </span>
      )}
      {props.totalDurationMs !== undefined && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          <Clock className="size-3" aria-hidden="true" />
          {formatHandoffDuration(props.totalDurationMs, props.formatValue)}
        </span>
      )}
    </div>
  </header>
);

const ApprovalParticipantBadge = ({
  participant,
  fallbackId,
}: {
  participant?: AgentHandoffParticipant;
  fallbackId: string;
}) => {
  const name = participant?.name ?? fallbackId;
  return (
    <span className="inline-flex items-center gap-1 font-medium text-foreground">
      <span
        className={agentHandoffsInitialBadgeVariants({
          role: participant?.role ?? "agent",
          size: "xs",
        })}
      >
        {getParticipantInitial(name)}
      </span>
      <span>{name}</span>
    </span>
  );
};

interface PendingApprovalSummaryProps {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const PendingApprovalSummary = (p: PendingApprovalSummaryProps) => (
  <div className="min-w-0 space-y-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium text-warning">
        <AlertTriangle className="size-3" aria-hidden="true" />
        <span>{p.labels.pendingBarTitle}</span>
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {p.labels.pendingQueueCount(formatHandoffNumber(p.pendingCount, p.formatValue))}
      </span>
      <button
        type="button"
        onClick={() => p.onSelectHandoff(p.pendingHandoff.id)}
        className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-semibold text-foreground underline decoration-border underline-offset-2 outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        #{formatHandoffNumber(p.pendingHandoff.sequence, p.formatValue)} {p.pendingHandoff.title}
      </button>
    </div>
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <ApprovalParticipantBadge
        participant={p.fromParticipant}
        fallbackId={p.pendingHandoff.fromId}
      />
      <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <ApprovalParticipantBadge participant={p.toParticipant} fallbackId={p.pendingHandoff.toId} />
      <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[11px] text-muted-foreground">
        {p.pendingHandoff.approvalReason ?? p.pendingHandoff.payloadSummary}
      </span>
    </div>
  </div>
);

interface HandoffsPendingBarFormProps {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
  onApproveHandoff: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsPendingBarForm = (props: HandoffsPendingBarFormProps) => {
  const [note, setNote] = useState("");

  return (
    <div className="flex flex-col gap-2 @[900px]:flex-row @[900px]:items-center @[900px]:justify-between">
      <PendingApprovalSummary
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromParticipant={props.fromParticipant}
        toParticipant={props.toParticipant}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectHandoff={props.onSelectHandoff}
      />
      <div className="flex flex-wrap items-center gap-1.5 @[900px]:shrink-0">
        <input
          type="text"
          value={note}
          onChange={(ev) => setNote(ev.target.value)}
          aria-label={props.labels.approvalNoteLabel}
          placeholder={props.labels.approvalNotePlaceholder}
          className="box-border h-7 w-full min-w-[180px] rounded-lg border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus:bg-card focus:shadow-[0_0_0_1px_var(--ui-ring)] @[900px]:w-[220px]"
        />
        <button
          type="button"
          data-slot="agent-handoffs-reject-button"
          onClick={() => {
            props.onRejectHandoff(props.pendingHandoff, note.trim());
            setNote("");
          }}
          className={agentHandoffsRejectButtonClass}
        >
          <Undo2 className="size-3" aria-hidden="true" />
          <span>{props.labels.rejectHandoff}</span>
        </button>
        <button
          type="button"
          data-slot="agent-handoffs-approve-button"
          onClick={() => {
            props.onApproveHandoff(props.pendingHandoff, note.trim());
            setNote("");
          }}
          className={agentHandoffsApproveButtonClass}
        >
          <Check className="size-3" aria-hidden="true" />
          <span>{props.labels.approveHandoff}</span>
        </button>
      </div>
    </div>
  );
};

export interface HandoffsApprovalBarProps {
  regionLabel: string;
  pendingHandoff?: AgentHandoffRecord;
  pendingCount: number;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
  onApproveHandoff: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff: (handoff: AgentHandoffRecord, note: string) => void;
}

export const HandoffsApprovalBar = (props: HandoffsApprovalBarProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-handoffs-approval-bar"
    data-pending={props.pendingHandoff ? "true" : "false"}
    className="shrink-0 border-b border-border/60 bg-card px-4 py-2"
  >
    {props.pendingHandoff ? (
      <HandoffsPendingBarForm
        key={props.pendingHandoff.id}
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromParticipant={props.participantsById.get(props.pendingHandoff.fromId)}
        toParticipant={props.participantsById.get(props.pendingHandoff.toId)}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectHandoff={props.onSelectHandoff}
        onApproveHandoff={props.onApproveHandoff}
        onRejectHandoff={props.onRejectHandoff}
      />
    ) : (
      <p className="m-0 flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{props.labels.allApprovedHint}</span>
      </p>
    )}
  </section>
);

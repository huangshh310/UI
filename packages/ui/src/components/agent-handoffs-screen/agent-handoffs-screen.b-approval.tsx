"use client";

/**
 * AgentHandoffsScreen 顶部运行概览与泳道页内嵌的待人工拍板交接审批操作条。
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
} from "./agent-handoffs-screen.a-model.js";
import type {
  AgentHandoffParticipant,
  AgentHandoffRecord,
  AgentHandoffRunStatus,
  AgentHandoffsLabels,
} from "./agent-handoffs-screen.types.js";
import {
  agentHandoffsApproveButtonClass,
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
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <GitCompareArrows className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {props.labels.runIdPrefix} {props.runId}
          </span>
        </div>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentHandoffsRunStatusVariants({ status: props.runStatus })}>
        {getHandoffRunStatusLabel(props.runStatus, props.labels)}
      </span>
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
        {props.labels.participantsSummary(
          formatHandoffNumber(props.participantsCount, props.formatValue),
        )}
      </span>
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
        {props.labels.handoffsSummary(formatHandoffNumber(props.handoffsCount, props.formatValue))}
      </span>
      {props.pendingCount > 0 && (
        <span className="rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning">
          {props.labels.pendingSummary(formatHandoffNumber(props.pendingCount, props.formatValue))}
        </span>
      )}
      {props.totalDurationMs !== undefined && (
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          <Clock className="size-3" aria-hidden="true" />
          {formatHandoffDuration(props.totalDurationMs, props.formatValue)}
        </span>
      )}
    </div>
  </header>
);

const PendingApprovalSummary = ({
  pendingHandoff,
  pendingCount,
  fromName,
  toName,
  labels,
  formatValue,
  onSelectHandoff,
}: {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromName: string;
  toName: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}) => (
  <div className="min-w-0 space-y-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-semibold text-warning">
        <AlertTriangle className="size-3" aria-hidden="true" />
        <span>{labels.pendingBarTitle}</span>
      </span>
      <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        {labels.pendingQueueCount(formatHandoffNumber(pendingCount, formatValue))}
      </span>
      <button
        type="button"
        onClick={() => onSelectHandoff(pendingHandoff.id)}
        className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-semibold text-foreground underline decoration-border underline-offset-2 outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        #{formatHandoffNumber(pendingHandoff.sequence, formatValue)} {pendingHandoff.title}
      </button>
    </div>
    <p className="m-0 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{fromName}</span>
      <ArrowRight className="size-3 shrink-0" aria-hidden="true" />
      <span className="font-medium text-foreground">{toName}</span>
      <span>·</span>
      <span>{pendingHandoff.approvalReason ?? pendingHandoff.payloadSummary}</span>
    </p>
  </div>
);

interface HandoffsPendingBarFormProps {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromName: string;
  toName: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
  onApproveHandoff: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsPendingBarForm = (props: HandoffsPendingBarFormProps) => {
  const [note, setNote] = useState("");

  return (
    <div className="flex flex-col gap-2.5 @[900px]:flex-row @[900px]:items-center @[900px]:justify-between">
      <PendingApprovalSummary
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromName={props.fromName}
        toName={props.toName}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectHandoff={props.onSelectHandoff}
      />
      <div className="flex flex-wrap items-center gap-2 @[900px]:shrink-0">
        <input
          type="text"
          value={note}
          onChange={(ev) => setNote(ev.target.value)}
          aria-label={props.labels.approvalNoteLabel}
          placeholder={props.labels.approvalNotePlaceholder}
          className="box-border h-8 w-full min-w-[180px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring @[900px]:w-[220px]"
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
          <Undo2 className="size-3.5" aria-hidden="true" />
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
          <Check className="size-3.5" aria-hidden="true" />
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
    className="shrink-0 border-b border-border bg-background px-4 py-2.5"
  >
    {props.pendingHandoff ? (
      <HandoffsPendingBarForm
        key={props.pendingHandoff.id}
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromName={
          props.participantsById.get(props.pendingHandoff.fromId)?.name ??
          props.pendingHandoff.fromId
        }
        toName={
          props.participantsById.get(props.pendingHandoff.toId)?.name ?? props.pendingHandoff.toId
        }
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

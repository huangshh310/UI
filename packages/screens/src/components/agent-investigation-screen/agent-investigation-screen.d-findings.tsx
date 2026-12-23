"use client";

import { Check, LocateFixed, RotateCcw, ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";
import {
  getInvestigationFixStatusLabel,
  getInvestigationRiskLabel,
} from "./agent-investigation-screen.a-model.js";
import type {
  AgentInvestigationFinding,
  AgentInvestigationFixDecision,
  AgentInvestigationFixProposal,
  AgentInvestigationFixStatus,
  AgentInvestigationScreenLabels,
} from "./agent-investigation-screen.types.js";
import {
  agentInvestigationCardClass,
  agentInvestigationDangerBtnClass,
  agentInvestigationFixStatusVariants,
  agentInvestigationPrimaryBtnClass,
  agentInvestigationRiskVariants,
} from "./agent-investigation-screen.variants.js";

export interface InvestigationFixOverride {
  status: AgentInvestigationFixStatus;
  note: string;
}

const InvestigationFindingItem = ({
  finding,
  labels,
  onLocateStep,
}: {
  finding: AgentInvestigationFinding;
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
}) => (
  <article
    data-slot="agent-investigation-finding"
    className="flex flex-col gap-1.5 border-b border-border/50 py-2.5 last:border-b-0 last:pb-0 first:pt-0"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {finding.isRootCause && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-destructive">
            {labels.rootCauseTag}
          </span>
        )}
        <h3 className="m-0 text-xs font-semibold text-foreground">{finding.title}</h3>
      </div>
      {finding.confidencePercent !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.confidencePrefix(String(Math.round(finding.confidencePercent)))}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{finding.detail}</p>
    {finding.relatedStepId && (
      <div className="pt-0.5">
        <button
          type="button"
          onClick={() => onLocateStep(finding.relatedStepId!)}
          className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-info outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <LocateFixed className="size-3" aria-hidden="true" />
          <span>{labels.locateStepAction}</span>
        </button>
      </div>
    )}
  </article>
);

const InvestigationFindingsList = ({
  findings,
  labels,
  onLocateStep,
}: {
  findings: readonly AgentInvestigationFinding[];
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
}) => (
  <section data-slot="agent-investigation-findings" className={agentInvestigationCardClass}>
    <div className="flex items-center gap-1.5 border-b border-border/50 pb-2.5">
      <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.findingsHeading}</h2>
    </div>
    <div className="flex flex-col">
      {findings.map((finding) => (
        <InvestigationFindingItem
          key={finding.id}
          finding={finding}
          labels={labels}
          onLocateStep={onLocateStep}
        />
      ))}
    </div>
  </section>
);

const InvestigationFixDecisionBar = ({
  isPending,
  note,
  finalNote,
  labels,
  onNoteChange,
  onApprove,
  onReject,
}: {
  isPending: boolean;
  note: string;
  finalNote?: string;
  labels: AgentInvestigationScreenLabels;
  onNoteChange: (val: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) => {
  if (!isPending) {
    if (!finalNote) return null;
    return (
      <p className="m-0 rounded-lg bg-secondary/45 px-2.5 py-2 text-xs text-muted-foreground">
        {labels.recordedNotePrefix}：{finalNote}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2 border-t border-border/50 pt-2.5">
      <input
        type="text"
        value={note}
        onChange={(event) => onNoteChange(event.target.value)}
        placeholder={labels.fixNotePlaceholder}
        aria-label={labels.fixNoteLabel}
        className="box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button type="button" onClick={onReject} className={agentInvestigationDangerBtnClass}>
          <X className="size-3.5" aria-hidden="true" />
          <span>{labels.rejectFixAction}</span>
        </button>
        <button type="button" onClick={onApprove} className={agentInvestigationPrimaryBtnClass}>
          <Check className="size-3.5" aria-hidden="true" />
          <span>{labels.approveFixAction}</span>
        </button>
      </div>
    </div>
  );
};

const InvestigationFixDetails = ({
  proposal,
  labels,
}: {
  proposal: AgentInvestigationFixProposal;
  labels: AgentInvestigationScreenLabels;
}) => (
  <>
    <div className="flex flex-col gap-1">
      <h3 className="m-0 text-xs font-semibold text-foreground">{proposal.title}</h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{proposal.summary}</p>
    </div>
    {proposal.targetScope && (
      <span className="self-start rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground">
        {proposal.targetScope}
      </span>
    )}
    {proposal.changes.length > 0 && (
      <div className="flex flex-col gap-1 pt-0.5">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.fixChangesHeading}
        </span>
        <ul className="m-0 list-none divide-y divide-border/50 rounded-lg bg-secondary/45 px-2.5 py-1 pl-2.5 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {proposal.changes.map((item) => (
            <li key={item} className="py-1.5 leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </div>
    )}
    {proposal.rollbackPlan && (
      <p className="m-0 inline-flex items-start gap-1.5 rounded-lg bg-secondary/45 px-2.5 py-2 text-[11px] text-muted-foreground">
        <RotateCcw className="mt-0.5 size-3 shrink-0 text-info" aria-hidden="true" />
        <span>
          {labels.fixRollbackPrefix}：{proposal.rollbackPlan}
        </span>
      </p>
    )}
  </>
);

const InvestigationFixHeader = ({
  risk,
  status,
  labels,
}: {
  risk: AgentInvestigationFixProposal["risk"];
  status: AgentInvestigationFixStatus;
  labels: AgentInvestigationScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
    <div className="flex items-center gap-1.5">
      <ShieldCheck className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.fixHeading}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <span className={agentInvestigationRiskVariants({ risk })}>
        {getInvestigationRiskLabel(risk, labels)}
      </span>
      <span className={agentInvestigationFixStatusVariants({ status })}>
        {getInvestigationFixStatusLabel(status, labels)}
      </span>
    </div>
  </div>
);

const InvestigationFixProposalCard = (p: {
  proposal: AgentInvestigationFixProposal;
  override?: InvestigationFixOverride;
  labels: AgentInvestigationScreenLabels;
  onApproveFix: (decision: AgentInvestigationFixDecision) => void;
  onRejectFix: (decision: AgentInvestigationFixDecision) => void;
}) => {
  const [note, setNote] = useState(p.proposal.decisionNote ?? "");
  const effectiveStatus = p.override?.status ?? p.proposal.status;
  const finalNote = p.override?.note ?? p.proposal.decisionNote;

  return (
    <section
      data-slot="agent-investigation-fix"
      data-status={effectiveStatus}
      className={agentInvestigationCardClass}
    >
      <InvestigationFixHeader risk={p.proposal.risk} status={effectiveStatus} labels={p.labels} />
      <div className="flex flex-col gap-2.5">
        <InvestigationFixDetails proposal={p.proposal} labels={p.labels} />
        <InvestigationFixDecisionBar
          isPending={effectiveStatus === "pending"}
          note={note}
          finalNote={finalNote}
          labels={p.labels}
          onNoteChange={setNote}
          onApprove={() =>
            p.onApproveFix({ fixId: p.proposal.id, title: p.proposal.title, note: note.trim() })
          }
          onReject={() =>
            p.onRejectFix({ fixId: p.proposal.id, title: p.proposal.title, note: note.trim() })
          }
        />
      </div>
    </section>
  );
};

export interface AgentInvestigationSidePanelProps {
  findings: readonly AgentInvestigationFinding[];
  fixProposal?: AgentInvestigationFixProposal;
  fixOverride?: InvestigationFixOverride;
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
  onApproveFix: (decision: AgentInvestigationFixDecision) => void;
  onRejectFix: (decision: AgentInvestigationFixDecision) => void;
}

export const AgentInvestigationSidePanel = (props: AgentInvestigationSidePanelProps) => (
  <div className="flex min-w-0 flex-col gap-4">
    {props.findings.length > 0 && (
      <InvestigationFindingsList
        findings={props.findings}
        labels={props.labels}
        onLocateStep={props.onLocateStep}
      />
    )}
    {props.fixProposal && (
      <InvestigationFixProposalCard
        proposal={props.fixProposal}
        override={props.fixOverride}
        labels={props.labels}
        onApproveFix={props.onApproveFix}
        onRejectFix={props.onRejectFix}
      />
    )}
  </div>
);

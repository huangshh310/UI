"use client";

/**
 * AgentRunScreen 待用户决策的人工审批卡部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, ExternalLink, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { isSafeRunHref, resolveRunRiskLabel } from "./agent-run-screen.a-model.js";
import type {
  AgentRunApproval,
  AgentRunApprovalStatus,
  AgentRunLabels,
} from "./agent-run-screen.types.js";
import {
  agentRunRiskVariants,
  runPrimaryButtonClass,
  runSecondaryButtonClass,
} from "./agent-run-screen.variants.js";

export interface RunApprovalOverride {
  status: AgentRunApprovalStatus;
  comment: string;
}

const ApprovalDecisionBadge = ({
  status,
  labels,
}: {
  status: AgentRunApprovalStatus;
  labels: AgentRunLabels;
}) => {
  if (status === "approved") {
    return (
      <span className="rounded-full bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success">
        {labels.approvedStateLabel}
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="rounded-full bg-destructive/12 px-2 py-0.5 text-[10.5px] font-medium text-destructive">
        {labels.rejectedStateLabel}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning">
      {labels.pendingApprovalLabel}
    </span>
  );
};

const RunApprovalReference = ({ href, labels }: { href?: string; labels: AgentRunLabels }) => {
  if (!href) return null;
  if (isSafeRunHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{labels.openReferenceLink}</span>
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-warning">
      <ShieldAlert className="size-3" aria-hidden="true" />
      <span>{labels.blockedLinkNotice}</span>
    </span>
  );
};

const RunApprovalFooter = ({
  isPending,
  comment,
  finalNote,
  labels,
  onCommentChange,
  onApprove,
  onReject,
}: {
  isPending: boolean;
  comment: string;
  finalNote?: string;
  labels: AgentRunLabels;
  onCommentChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) => {
  if (!isPending) {
    if (!finalNote) return null;
    return (
      <p className="m-0 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-[11.5px] text-muted-foreground">
        {labels.approvalCommentLabel}：{finalNote}
      </p>
    );
  }
  return (
    <div className="space-y-2 pt-1">
      <input
        type="text"
        value={comment}
        onChange={(event) => onCommentChange(event.target.value)}
        placeholder={labels.approvalCommentPlaceholder}
        aria-label={labels.approvalCommentLabel}
        className="box-border h-8 w-full rounded-lg border-0 bg-card px-2.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]"
      />
      <div className="flex items-center justify-end gap-1.5">
        <button type="button" onClick={onReject} className={runSecondaryButtonClass}>
          <X className="size-3" aria-hidden="true" />
          <span>{labels.rejectAction}</span>
        </button>
        <button type="button" onClick={onApprove} className={runPrimaryButtonClass}>
          <Check className="size-3" aria-hidden="true" />
          <span>{labels.approveAction}</span>
        </button>
      </div>
    </div>
  );
};

const RunApprovalHeader = ({
  approval,
  effectiveStatus,
  labels,
}: {
  approval: AgentRunApproval;
  effectiveStatus: AgentRunApprovalStatus;
  labels: AgentRunLabels;
}) => (
  <div className="flex items-center justify-between gap-2">
    <span className={agentRunRiskVariants({ risk: approval.risk })}>
      {resolveRunRiskLabel(approval.risk, labels)}
    </span>
    <ApprovalDecisionBadge status={effectiveStatus} labels={labels} />
  </div>
);

interface RunApprovalCardProps {
  approval: AgentRunApproval;
  override?: RunApprovalOverride;
  labels: AgentRunLabels;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
}

const RunApprovalCard = (p: RunApprovalCardProps) => {
  const [comment, setComment] = useState(p.approval.decisionNote ?? "");
  const effectiveStatus = p.override?.status ?? p.approval.status;
  const finalNote = p.override?.comment ?? p.approval.decisionNote;
  const isPending = effectiveStatus === "pending";

  return (
    <article
      data-slot="agent-run-approval-card"
      data-status={effectiveStatus}
      className={cn(
        "space-y-2.5 rounded-xl bg-card p-3",
        isPending
          ? "shadow-[0_0_0_1px_var(--ui-warning),0_1px_3px_rgba(0,0,0,0.03)]"
          : "shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <RunApprovalHeader
        approval={p.approval}
        effectiveStatus={effectiveStatus}
        labels={p.labels}
      />
      <div className="space-y-1">
        <h4 className="m-0 text-[12.5px] font-semibold leading-snug text-foreground">
          {p.approval.title}
        </h4>
        <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.approval.description}
        </p>
      </div>
      {p.approval.targetPreview && (
        <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/50 px-2.5 py-2 font-mono text-[10.5px] leading-relaxed text-foreground">
          {p.approval.targetPreview}
        </pre>
      )}
      <RunApprovalReference href={p.approval.referenceHref} labels={p.labels} />
      <RunApprovalFooter
        isPending={isPending}
        comment={comment}
        finalNote={finalNote}
        labels={p.labels}
        onCommentChange={setComment}
        onApprove={() => p.onApprove(p.approval.id, comment.trim())}
        onReject={() => p.onReject(p.approval.id, comment.trim())}
      />
    </article>
  );
};

export interface RunApprovalSectionProps {
  approvals: readonly AgentRunApproval[];
  overrides: Readonly<Record<string, RunApprovalOverride>>;
  labels: AgentRunLabels;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
}

export const RunApprovalSection = ({
  approvals,
  overrides,
  labels,
  onApprove,
  onReject,
}: RunApprovalSectionProps) => {
  if (approvals.length === 0) return null;
  return (
    <section data-slot="agent-run-approvals" className="space-y-2">
      <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
        {labels.approvalHeading}
      </h3>
      <div className="space-y-2.5">
        {approvals.map((approval) => (
          <RunApprovalCard
            key={approval.id}
            approval={approval}
            override={Object.hasOwn(overrides, approval.id) ? overrides[approval.id] : undefined}
            labels={labels}
            onApprove={onApprove}
            onReject={onReject}
          />
        ))}
      </div>
    </section>
  );
};

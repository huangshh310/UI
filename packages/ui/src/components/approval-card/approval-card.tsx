"use client";

import { cn } from "@matt-ui/utils";
import { useId, useRef } from "react";
import {
  ApprovalPendingCard,
  ApprovalResolved,
  type ApprovalCardView,
} from "./approval-card.card.js";
import { useApprovalDecision } from "./approval-card.state.js";
import type { ApprovalCardProps, ApprovalStatus } from "./approval-card.types.js";
import { approvalCardVariants, approvalMotion } from "./approval-card.variants.js";

type Decision = ReturnType<typeof useApprovalDecision>;
function decisionText(status: ApprovalStatus, title: string) {
  if (status === "approved") return `已批准：${title}`;
  if (status === "denied") return `已拒绝：${title}`;
  return "";
}
function approvalView(input: ApprovalCardProps, state: Decision): ApprovalCardView {
  const {
    allowAlways = true,
    alwaysLabel = "始终允许此操作",
    approveLabel = "批准",
    denyLabel = "拒绝",
    editLabel = "编辑",
    shortcuts = true,
    actions = "card",
  } = input;
  return {
    ...input,
    allowAlways,
    alwaysLabel,
    approveLabel,
    denyLabel,
    editLabel,
    shortcuts,
    actions,
    always: state.always,
    busy: state.busy,
    onAlways: state.setAlways,
    onApprove: state.actions.approve,
    onDeny: state.actions.denyUser,
  };
}
export function ApprovalCard(input: ApprovalCardProps) {
  const root = useRef<HTMLFieldSetElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const state = useApprovalDecision(input, root, row);
  const heading = useId();
  const note = useId();
  const view = approvalView(input, state);
  const { title, label, expiresIn, className } = view;
  const paused = state.paused || state.busy;
  return (
    <div data-slot="approval-card" className={cn(approvalCardVariants, className)}>
      <style>{approvalMotion}</style>
      <fieldset
        ref={root}
        aria-labelledby={heading}
        aria-describedby={expiresIn === undefined ? undefined : note}
        aria-busy={state.busy || undefined}
        className="m-0 min-w-0 border-0 p-0"
      >
        {label && <div className="mb-1.5 text-[11px] leading-4 text-muted-foreground">{label}</div>}
        {state.pending ? (
          <ApprovalPendingCard
            key={`${state.status}:${expiresIn}`}
            view={view}
            heading={heading}
            paused={paused}
            onTimeout={state.timeout}
          />
        ) : (
          <ApprovalResolved
            status={state.status === "approved" ? "approved" : "denied"}
            title={title}
            rowRef={row}
          />
        )}
      </fieldset>
      {expiresIn !== undefined && (
        <span id={note} className="sr-only">
          除非批准，否则 {Math.ceil(expiresIn)} 秒后自动拒绝。悬停或聚焦卡片时暂停计时。
        </span>
      )}
      <output aria-live="polite" className="sr-only">
        {decisionText(state.status, title)}
      </output>
    </div>
  );
}

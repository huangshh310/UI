"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, type RefObject } from "react";
import {
  ApprovalPendingCard,
  ApprovalResolved,
  type ApprovalCardView,
} from "./approval-card.card.js";
import { useApprovalDecision } from "./approval-card.state.js";
import type {
  ApprovalCardLabels,
  ApprovalCardProps,
  ApprovalStatus,
} from "./approval-card.types.js";
import {
  DEFAULT_APPROVAL_CARD_LABELS,
  approvalCardVariants,
  approvalMotion,
} from "./approval-card.variants.js";

type Decision = ReturnType<typeof useApprovalDecision>;
function decisionText(status: ApprovalStatus, title: string, text: ApprovalCardLabels) {
  if (status === "approved") return text.announceApproved(title);
  if (status === "denied") return text.announceDenied(title);
  return "";
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
const nativeDivProps = ({
  title: _title,
  description: _description,
  risk: _risk,
  icon: _icon,
  details: _details,
  preview: _preview,
  children: _children,
  status: _status,
  defaultStatus: _defaultStatus,
  onStatusChange: _onStatusChange,
  onApprove: _onApprove,
  onDeny: _onDeny,
  onEdit: _onEdit,
  expiresIn: _expiresIn,
  onExpire: _onExpire,
  allowAlways: _allowAlways,
  shortcuts: _shortcuts,
  label: _label,
  actions: _actions,
  labels: _labels,
  className: _className,
  ...rest
}: ApprovalCardProps) => rest;
function approvalView(
  input: ApprovalCardProps,
  state: Decision,
  text: ApprovalCardLabels,
): ApprovalCardView {
  const { allowAlways = true, shortcuts = true, actions = "card" } = input;
  return {
    ...input,
    text,
    allowAlways,
    shortcuts,
    actions,
    always: state.always,
    busy: state.busy,
    onAlways: state.setAlways,
    onApprove: state.actions.approve,
    onDeny: state.actions.denyUser,
  };
}
function ApprovalFieldset({
  view,
  state,
  text,
  heading,
  note,
  root,
  row,
}: {
  view: ApprovalCardView;
  state: Decision;
  text: ApprovalCardLabels;
  heading: string;
  note: string;
  root: RefObject<HTMLFieldSetElement | null>;
  row: RefObject<HTMLDivElement | null>;
}) {
  const { title, label, expiresIn } = view;
  const paused = state.paused || state.busy;
  return (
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
          text={text}
          rowRef={row}
        />
      )}
    </fieldset>
  );
}

export function ApprovalCard(input: ApprovalCardProps) {
  const root = useRef<HTMLFieldSetElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const state = useApprovalDecision(input, root, row);
  const heading = useId();
  const note = useId();
  const text = useMemo(
    () => ({ ...DEFAULT_APPROVAL_CARD_LABELS, ...input.labels }),
    [input.labels],
  );
  const view = approvalView(input, state, text);
  const { title, expiresIn, className } = view;
  return (
    <div
      data-slot="approval-card"
      data-status={state.status}
      className={cn(approvalCardVariants, className)}
      {...nativeDivProps(input)}
    >
      <style>{approvalMotion}</style>
      <ApprovalFieldset
        view={view}
        state={state}
        text={text}
        heading={heading}
        note={note}
        root={root}
        row={row}
      />
      {expiresIn !== undefined && (
        <span id={note} className="sr-only">
          {text.expiryNote(Math.ceil(expiresIn))}
        </span>
      )}
      <output aria-live="polite" className="sr-only">
        {decisionText(state.status, title, text)}
      </output>
    </div>
  );
}

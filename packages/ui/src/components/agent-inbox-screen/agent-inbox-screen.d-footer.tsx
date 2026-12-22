"use client";

/**
 * AgentInboxScreen 底部备注提交区与全部答完后的清零完成态面板。
 */
import { CheckCircle2, CornerDownLeft, RotateCcw, SkipForward } from "lucide-react";
import { useId } from "react";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionSubmission,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";
import {
  inboxPrimaryButtonClass,
  inboxSecondaryButtonClass,
} from "./agent-inbox-screen.variants.js";

export interface InboxDecisionFooterProps {
  note: string;
  canSubmit: boolean;
  labels: AgentInboxScreenLabels;
  onNoteChange: (note: string) => void;
  onSkip: () => void;
  onSubmit: () => void;
}

const InboxFooterActions = ({
  canSubmit,
  labels,
  onSkip,
  onSubmit,
}: Pick<InboxDecisionFooterProps, "canSubmit" | "labels" | "onSkip" | "onSubmit">) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <span className="font-mono text-[11px] text-muted-foreground">{labels.shortcutsHint}</span>
    <div className="flex items-center gap-2">
      <button type="button" onClick={onSkip} className={inboxSecondaryButtonClass}>
        <SkipForward className="size-3.5" aria-hidden="true" />
        {labels.skipItem}
      </button>
      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        className={inboxPrimaryButtonClass}
      >
        <CornerDownLeft className="size-3.5" aria-hidden="true" />
        {labels.submitDecision}
      </button>
    </div>
  </div>
);

export const InboxDecisionFooter = (props: InboxDecisionFooterProps) => {
  const noteId = useId();
  return (
    <footer
      data-slot="agent-inbox-footer"
      className="flex shrink-0 flex-col gap-3 border-t border-border bg-background px-5 py-3.5"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={noteId} className="text-xs font-medium text-foreground">
          {props.labels.noteLabel}
        </label>
        <input
          id={noteId}
          type="text"
          value={props.note}
          placeholder={props.labels.notePlaceholder}
          onChange={(event) => props.onNoteChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && props.canSubmit) {
              event.preventDefault();
              props.onSubmit();
            }
          }}
          className="box-border h-9 w-full rounded-lg border border-border shadow-xs bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
      </div>
      <InboxFooterActions
        canSubmit={props.canSubmit}
        labels={props.labels}
        onSkip={props.onSkip}
        onSubmit={props.onSubmit}
      />
    </footer>
  );
};

export interface InboxClearedPanelProps {
  items: readonly AgentInboxDecisionItem[];
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  labels: AgentInboxScreenLabels;
  onReset: () => void;
}

const ClearedDecisionRow = ({
  item,
  decision,
  labels,
}: {
  item: AgentInboxDecisionItem;
  decision?: AgentInboxDecisionSubmission;
  labels: AgentInboxScreenLabels;
}) => (
  <li className="flex flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2">
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-xs font-medium text-foreground">{item.title}</span>
      <span className="shrink-0 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
        {decision?.selectionLabel ?? labels.submittedTag}
      </span>
    </div>
    {decision?.note && (
      <p className="m-0 text-[11px] text-muted-foreground">
        {labels.notePrefix}
        {decision.note}
      </p>
    )}
  </li>
);

export const InboxClearedPanel = ({
  items,
  submissions,
  labels,
  onReset,
}: InboxClearedPanelProps) => (
  <section
    data-slot="agent-inbox-cleared"
    className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-5 py-8 text-center"
  >
    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-success/12 text-success">
      <CheckCircle2 className="size-6" aria-hidden="true" />
    </span>
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-base font-semibold text-foreground">{labels.clearedTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.clearedDescription}</p>
    </div>
    <div className="w-full rounded-xl border border-border bg-background p-3.5 text-left">
      <div className="mb-2 text-xs font-semibold text-foreground">
        {labels.clearedSummaryHeading}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map((item) => (
          <ClearedDecisionRow
            key={item.id}
            item={item}
            decision={submissions[item.id]}
            labels={labels}
          />
        ))}
      </ul>
    </div>
    <button type="button" onClick={onReset} className={inboxSecondaryButtonClass}>
      <RotateCcw className="size-3.5" aria-hidden="true" />
      {labels.resetQueue}
    </button>
  </section>
);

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
  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2">
    <span className="font-mono text-[10.5px] text-muted-foreground">{labels.shortcutsHint}</span>
    <div className="flex items-center gap-1.5">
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
      className="shrink-0 border-t border-border/60 bg-card px-6 py-3"
    >
      <div className="mx-auto w-full max-w-[680px]">
        <div className="box-border rounded-xl bg-secondary/35 p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={noteId}
              className="px-0.5 text-[11px] font-medium text-muted-foreground"
            >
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
              className="box-border h-7 w-full border-0 bg-transparent px-0.5 text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <InboxFooterActions
            canSubmit={props.canSubmit}
            labels={props.labels}
            onSkip={props.onSkip}
            onSubmit={props.onSubmit}
          />
        </div>
      </div>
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
  <li className="flex flex-col gap-1 border-b border-border/50 px-3.5 py-2.5 last:border-b-0">
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-xs font-medium text-foreground">{item.title}</span>
      <span className="shrink-0 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-none font-medium text-success">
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
    className="mx-auto flex w-full max-w-[680px] flex-col items-center gap-4 px-6 py-10 text-center"
  >
    <span className="inline-flex size-11 items-center justify-center rounded-xl bg-success/12 text-success">
      <CheckCircle2 className="size-5" aria-hidden="true" />
    </span>
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-base font-semibold text-foreground">{labels.clearedTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.clearedDescription}</p>
    </div>
    <div className="w-full overflow-hidden rounded-xl bg-card text-left shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="border-b border-border/60 px-3.5 py-2 text-xs font-semibold text-foreground">
        {labels.clearedSummaryHeading}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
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

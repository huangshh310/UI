"use client";

/**
 * DecisionInbox 的内部子部件：选项按钮、元信息行、行内确认态、决策行与空态。
 */
import { cn } from "@matt-ui/utils";
import { Check, Undo2 } from "lucide-react";
import { useId, useState } from "react";
import { CustomEntry, type ChooseHandler } from "./decision-inbox.form.js";
import type {
  DecisionInboxAnswer,
  DecisionInboxItem,
  DecisionInboxLabels,
  DecisionInboxOption,
} from "./decision-inbox.types.js";
import {
  DECISION_INBOX_FOCUS_RING,
  DECISION_OPTION_TONE_CLASS,
} from "./decision-inbox.variants.js";

/** 行内可用的业务动作：未提供对应回调的动作不渲染入口 */
export interface RowActions {
  onChoose?: ChooseHandler;
  onCustom?: ChooseHandler;
  onUndo?: (decisionId: string) => void;
}

const OptionButton = ({
  option,
  onChoose,
}: {
  option: DecisionInboxOption;
  onChoose: () => void;
}) => (
  <button
    type="button"
    onClick={onChoose}
    className={cn(
      "inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-solid px-3 text-xs font-medium transition-colors",
      DECISION_OPTION_TONE_CLASS[option.tone ?? "neutral"],
      DECISION_INBOX_FOCUS_RING,
    )}
  >
    {option.label}
  </button>
);

const MetaLine = ({ decision }: { decision: DecisionInboxItem }) => {
  if (decision.meta) return <>{decision.meta}</>;
  const parts = [decision.agent, decision.ago, decision.context].filter(Boolean);
  return <>{parts.join(" · ")}</>;
};

const ConfirmingView = ({
  answer,
  undoLabel,
  onUndo,
}: {
  answer: DecisionInboxAnswer;
  undoLabel: string;
  onUndo?: () => void;
}) => (
  <div className="flex items-center justify-between gap-3 py-1">
    <p className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium text-success">
      <span
        aria-hidden="true"
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
      >
        <Check className="size-3" />
      </span>
      <span className="truncate">✓ {answer.label}</span>
    </p>
    {onUndo && (
      <button
        type="button"
        onClick={onUndo}
        className={cn(
          "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <Undo2 aria-hidden="true" className="size-3" />
        {undoLabel}
      </button>
    )}
  </div>
);

const OpenActions = ({
  decision,
  labelId,
  inputId,
  labels,
  actions,
  customOpen,
  onCustomOpen,
}: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  labels: DecisionInboxLabels;
  actions: RowActions;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
}) => {
  if (!actions.onChoose && !actions.onCustom) return null;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项组以决策问题作为可访问名称；fieldset 会引入错误的表单提交语义
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-center gap-2"
    >
      {actions.onChoose &&
        decision.options.map((option) => (
          <OptionButton
            key={option.id}
            option={option}
            onChoose={() => actions.onChoose?.(decision.id, option.id, option.label)}
          />
        ))}
      {actions.onCustom && (
        <CustomEntry
          decision={decision}
          inputId={inputId}
          labels={labels}
          customOpen={customOpen}
          onCustomOpen={onCustomOpen}
          onChoose={actions.onCustom}
        />
      )}
    </div>
  );
};

const OpenView = (props: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  labels: DecisionInboxLabels;
  actions: RowActions;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
}) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-col gap-1">
      <h3 id={props.labelId} className="m-0 text-[13px] font-semibold leading-snug text-foreground">
        {props.decision.question}
      </h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">
        <MetaLine decision={props.decision} />
      </p>
    </div>
    <OpenActions {...props} />
  </div>
);

const resolveRowPhase = (answer?: DecisionInboxAnswer) => {
  const phase = answer?.phase ?? "open";
  const collapsing = phase === "collapsing" || phase === "done";
  const confirming = answer !== undefined && !collapsing;
  return { phase, collapsing, confirming };
};

export const DecisionRow = ({
  decision,
  answer,
  labels,
  actions,
}: {
  decision: DecisionInboxItem;
  answer?: DecisionInboxAnswer;
  labels: DecisionInboxLabels;
  actions: RowActions;
}) => {
  const labelId = useId();
  const inputId = useId();
  const [customOpen, setCustomOpen] = useState(false);
  const { phase, collapsing, confirming } = resolveRowPhase(answer);
  const handleUndo = actions.onUndo ? () => actions.onUndo?.(decision.id) : undefined;

  return (
    <div
      data-slot="decision-inbox-item"
      data-state={phase}
      className={cn(
        "grid border-b border-solid border-border/70 transition-[grid-template-rows] duration-480 ease-in-out last:border-b-0 motion-reduce:transition-none dark:border-white/8",
        confirming && "border-transparent",
      )}
      style={{ gridTemplateRows: collapsing ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden" inert={collapsing} aria-hidden={collapsing}>
        <article
          aria-labelledby={labelId}
          data-slot="decision-inbox-question"
          className="px-4 py-3.5"
        >
          {confirming && answer ? (
            <ConfirmingView answer={answer} undoLabel={labels.undo} onUndo={handleUndo} />
          ) : (
            <OpenView
              decision={decision}
              labelId={labelId}
              inputId={inputId}
              labels={labels}
              actions={actions}
              customOpen={customOpen}
              onCustomOpen={setCustomOpen}
            />
          )}
        </article>
      </div>
    </div>
  );
};

export const InboxEmpty = ({ labels }: { labels: DecisionInboxLabels }) => (
  <div data-slot="decision-inbox-empty" className="flex flex-col items-center gap-1.5 text-center">
    <span
      aria-hidden="true"
      className="inline-flex size-8 items-center justify-center rounded-full bg-success/12 text-success"
    >
      <Check className="size-4" />
    </span>
    <p className="m-0 text-xs font-medium text-foreground">{labels.empty}</p>
    <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyHint}</p>
  </div>
);

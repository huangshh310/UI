"use client";

/**
 * DecisionInbox 的内部子部件：计数头、选项按钮、自定义回答表单、行内确认态与空态。
 */
import { cn } from "@matt-ui/utils";
import { Check, CornerDownLeft, Undo2 } from "lucide-react";
import { useId, useState } from "react";
import type { DecisionInboxItem, DecisionInboxOption } from "./decision-inbox.types.js";
import {
  DECISION_INBOX_FOCUS_RING,
  DECISION_OPTION_TONE_CLASS,
} from "./decision-inbox.variants.js";
import type { DecisionInboxAnswer } from "./use-decision-inbox.js";

export type ChooseHandler = (
  decisionId: string,
  optionId: string,
  label: string,
  customText?: string,
) => void;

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

const FormInput = ({
  inputId,
  text,
  onChange,
}: {
  inputId: string;
  text: string;
  onChange: (value: string) => void;
}) => (
  <input
    id={inputId}
    // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户显式展开输入框，焦点应直接进入
    autoFocus
    value={text}
    onChange={(event) => onChange(event.target.value)}
    placeholder="输入你的回答…"
    aria-label="自定义回答"
    className={cn(
      "h-8 w-44 rounded-lg border border-solid border-input bg-card px-2.5 text-xs text-foreground placeholder:text-muted-foreground/70 dark:border-white/12 dark:bg-white/[0.03]",
      DECISION_INBOX_FOCUS_RING,
    )}
  />
);

const CustomAnswerForm = ({
  inputId,
  onSubmit,
  onCancel,
}: {
  inputId: string;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) => {
  const [text, setText] = useState("");
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim().length > 0) onSubmit(text.trim());
      }}
    >
      <FormInput inputId={inputId} text={text} onChange={setText} />
      <button
        type="submit"
        disabled={text.trim().length === 0}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <CornerDownLeft aria-hidden="true" className="size-3" />
        确定
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        取消
      </button>
    </form>
  );
};

const MetaLine = ({ decision }: { decision: DecisionInboxItem }) => {
  if (decision.meta) return <>{decision.meta}</>;
  const parts = [decision.agent, decision.ago, decision.context].filter(Boolean);
  return <>{parts.join(" · ")}</>;
};

const ConfirmingView = ({
  answer,
  onUndo,
}: {
  answer: DecisionInboxAnswer;
  onUndo: () => void;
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
    <button
      type="button"
      onClick={onUndo}
      className={cn(
        "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        DECISION_INBOX_FOCUS_RING,
      )}
    >
      <Undo2 aria-hidden="true" className="size-3" />
      撤回
    </button>
  </div>
);

const CustomEntry = ({
  decision,
  inputId,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  inputId: string;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => {
  if (!decision.allowCustom) return null;
  if (customOpen) {
    return (
      <CustomAnswerForm
        inputId={inputId}
        onSubmit={(text) => onChoose(decision.id, "custom", `自定义：${text}`, text)}
        onCancel={() => onCustomOpen(false)}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => onCustomOpen(true)}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-xs font-medium text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition-colors hover:text-foreground",
        DECISION_INBOX_FOCUS_RING,
      )}
    >
      自定义回答…
    </button>
  );
};

const OpenView = ({
  decision,
  labelId,
  inputId,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-col gap-1">
      <h3 id={labelId} className="m-0 text-[13px] font-semibold leading-snug text-foreground">
        {decision.question}
      </h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">
        <MetaLine decision={decision} />
      </p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项组以决策问题作为可访问名称；fieldset 会引入错误的表单提交语义
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-center gap-2"
    >
      {decision.options.map((option) => (
        <OptionButton
          key={option.id}
          option={option}
          onChoose={() => onChoose(decision.id, option.id, option.label)}
        />
      ))}
      <CustomEntry
        decision={decision}
        inputId={inputId}
        customOpen={customOpen}
        onCustomOpen={onCustomOpen}
        onChoose={onChoose}
      />
    </div>
  </div>
);

export const DecisionRow = ({
  decision,
  answer,
  onChoose,
  onUndo,
}: {
  decision: DecisionInboxItem;
  answer?: DecisionInboxAnswer;
  onChoose: ChooseHandler;
  onUndo: (decisionId: string) => void;
}) => {
  const labelId = useId();
  const inputId = useId();
  const [customOpen, setCustomOpen] = useState(false);
  const collapsing = answer?.phase === "collapsing" || answer?.phase === "done";
  const confirming = answer !== undefined && !collapsing;

  return (
    <div
      data-slot="decision-inbox-item"
      data-state={answer?.phase ?? "open"}
      className={cn(
        "grid border-b border-solid border-border/70 transition-[grid-template-rows] duration-480 ease-in-out last:border-b-0 motion-reduce:transition-none dark:border-white/8",
        confirming && "border-transparent",
      )}
      style={{ gridTemplateRows: collapsing ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden" inert={collapsing} aria-hidden={collapsing}>
        <article aria-labelledby={labelId} className="px-4 py-3.5">
          {confirming ? (
            <ConfirmingView answer={answer} onUndo={() => onUndo(decision.id)} />
          ) : (
            <OpenView
              decision={decision}
              labelId={labelId}
              inputId={inputId}
              customOpen={customOpen}
              onCustomOpen={setCustomOpen}
              onChoose={onChoose}
            />
          )}
        </article>
      </div>
    </div>
  );
};

export const EmptyState = () => (
  <div className="flex flex-col items-center gap-1.5 px-4 py-8 text-center">
    <span
      aria-hidden="true"
      className="inline-flex size-8 items-center justify-center rounded-full bg-success/12 text-success"
    >
      <Check className="size-4" />
    </span>
    <p className="m-0 text-xs font-medium text-foreground">全部处理完</p>
    <p className="m-0 text-[11px] text-muted-foreground">新的决策会出现在这里。</p>
  </div>
);

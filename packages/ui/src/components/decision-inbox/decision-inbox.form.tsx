"use client";

/**
 * DecisionInbox 的自定义回答入口与表单。
 */
import { cn } from "@matt-ui/utils";
import { CornerDownLeft } from "lucide-react";
import { useState } from "react";
import type { DecisionInboxItem, DecisionInboxLabels } from "./decision-inbox.types.js";
import { DECISION_INBOX_FOCUS_RING } from "./decision-inbox.variants.js";

export type ChooseHandler = (
  decisionId: string,
  optionId: string,
  label: string,
  customText?: string,
) => void;

const FormInput = ({
  inputId,
  text,
  labels,
  onChange,
}: {
  inputId: string;
  text: string;
  labels: DecisionInboxLabels;
  onChange: (value: string) => void;
}) => (
  <input
    id={inputId}
    // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户显式展开输入框，焦点应直接进入
    autoFocus
    value={text}
    onChange={(event) => onChange(event.target.value)}
    placeholder={labels.customPlaceholder}
    aria-label={labels.customInput}
    className={cn(
      "h-8 w-44 rounded-lg border border-solid border-transparent bg-card shadow-xs px-2.5 text-xs text-foreground placeholder:text-muted-foreground/70 dark:border-white/12 dark:bg-white/[0.03]",
      DECISION_INBOX_FOCUS_RING,
    )}
  />
);

const CustomAnswerForm = ({
  inputId,
  labels,
  onSubmit,
  onCancel,
}: {
  inputId: string;
  labels: DecisionInboxLabels;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) => {
  const [text, setText] = useState("");
  return (
    <form
      data-slot="decision-inbox-custom-form"
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim().length > 0) onSubmit(text.trim());
      }}
    >
      <FormInput inputId={inputId} text={text} labels={labels} onChange={setText} />
      <button
        type="submit"
        disabled={text.trim().length === 0}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <CornerDownLeft aria-hidden="true" className="size-3" />
        {labels.customSubmit}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        {labels.customCancel}
      </button>
    </form>
  );
};

export const CustomEntry = ({
  decision,
  inputId,
  labels,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  inputId: string;
  labels: DecisionInboxLabels;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => {
  if (!decision.allowCustom) return null;
  if (customOpen) {
    return (
      <CustomAnswerForm
        inputId={inputId}
        labels={labels}
        onSubmit={(text) => onChoose(decision.id, "custom", labels.customAnswer(text), text)}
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
      {labels.customEntry}
    </button>
  );
};

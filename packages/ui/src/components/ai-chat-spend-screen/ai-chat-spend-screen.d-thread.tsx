"use client";

/**
 * AiChatSpendScreen 顶部预算状态栏、对话流与底部追问输入区。
 */
import { ArrowUpRight, SendHorizontal, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { resolveBudgetTone } from "./ai-chat-spend-screen.a-model.js";
import type { AiChatSpendScreenLabels, SpendChatMessage } from "./ai-chat-spend-screen.types.js";
import {
  spendBudgetToneVariants,
  spendChipButtonClass,
  spendInputClass,
  spendPrimaryButtonClass,
} from "./ai-chat-spend-screen.variants.js";

export interface SpendHeaderBarProps {
  title: string;
  subtitle?: string;
  billingPeriod?: string;
  monthlyBudget: number;
  projectedMonthly: number;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}

export const SpendHeaderBar = ({
  title,
  subtitle,
  billingPeriod,
  monthlyBudget,
  projectedMonthly,
  labels,
  formatValue,
}: SpendHeaderBarProps) => {
  const tone = resolveBudgetTone(projectedMonthly, monthlyBudget);
  const toneText =
    tone === "over"
      ? labels.budgetOver
      : tone === "caution"
        ? labels.budgetCaution
        : labels.budgetHealthy;

  return (
    <header
      data-slot="spend-screen-header"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 @[720px]:px-5"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-sm font-semibold text-foreground">{title}</h2>
          {billingPeriod && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {billingPeriod}
            </span>
          )}
        </div>
        {subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 text-xs tabular-nums">
        <span className="text-muted-foreground">
          {labels.budgetLabel} {formatValue(monthlyBudget)}
        </span>
        <span className={spendBudgetToneVariants({ tone })}>{toneText}</span>
      </div>
    </header>
  );
};

export const SpendMessageList = ({
  messages,
  labels,
}: {
  messages: readonly SpendChatMessage[];
  labels: AiChatSpendScreenLabels;
}) => (
  <div data-slot="spend-message-list" className="flex flex-col gap-3.5">
    {messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl bg-secondary px-3.5 py-2 text-xs leading-relaxed text-foreground">
            <div className="mb-0.5 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
              <span>{labels.userRole}</span>
              {message.timestamp && <span>{message.timestamp}</span>}
            </div>
            <p>{message.content}</p>
          </div>
        </div>
      ) : (
        <article key={message.id} className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="inline-flex size-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles aria-hidden="true" className="size-3" />
            </span>
            <span className="font-semibold text-foreground">{labels.plannerRole}</span>
            {message.timestamp && (
              <span className="text-muted-foreground">{message.timestamp}</span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-foreground">{message.content}</p>
          {message.highlights && message.highlights.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-4 text-xs text-muted-foreground">
              {message.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </article>
      ),
    )}
  </div>
);

interface SpendPromptComposerProps {
  followUps: readonly string[];
  labels: AiChatSpendScreenLabels;
  onSubmitPrompt: (prompt: string) => void;
}

export const SpendPromptComposer = ({
  followUps,
  labels,
  onSubmitPrompt,
}: SpendPromptComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSubmitPrompt(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="spend-prompt-composer" className="border-t border-border bg-card px-4 py-2.5">
      {followUps.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {followUps.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSubmitPrompt(item)}
              className={spendChipButtonClass}
            >
              <span>{item}</span>
              <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          aria-label={labels.composerLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={labels.composerPlaceholder}
          className={spendInputClass}
        />
        <button type="submit" disabled={!draft.trim()} className={spendPrimaryButtonClass}>
          <SendHorizontal aria-hidden="true" className="size-3.5" />
          <span>{labels.sendAction}</span>
        </button>
      </form>
    </div>
  );
};

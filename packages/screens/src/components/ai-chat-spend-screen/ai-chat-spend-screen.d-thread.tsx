"use client";

/**
 * AiChatSpendScreen 顶部预算状态栏、对话流与底部追问输入区。
 */
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  LayoutGrid,
  Mic,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { resolveBudgetTone } from "./ai-chat-spend-screen.a-model.js";
import type {
  AiChatSpendScreenLabels,
  SpendChatMessage,
  SpendSimulationResult,
} from "./ai-chat-spend-screen.types.js";
import {
  spendBudgetToneVariants,
  spendChipButtonClass,
  spendComposerCardClass,
  spendHairlineCardClass,
  spendInputClass,
  spendSendButtonClass,
} from "./ai-chat-spend-screen.variants.js";

export const SpendSummaryStrip = ({
  result,
  labels,
  formatValue,
}: {
  result: SpendSimulationResult;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <div data-slot="spend-summary-strip" className="grid grid-cols-2 gap-2.5 @[620px]:grid-cols-4">
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.baselineMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
        {formatValue(result.baselineMonthly)}
      </span>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.projectedMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-signal tabular-nums">
        {formatValue(result.projectedMonthly)}
      </span>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.monthlySavingsMetric}</span>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span
          data-slot="spend-monthly-savings"
          className="text-[16px] font-semibold tracking-tight text-success"
        >
          {formatValue(result.monthlySavings)}
        </span>
        <span className="rounded-full bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">
          -{result.savingsPercent.toFixed(1)}%
        </span>
      </div>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.annualSavingsMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
        {formatValue(result.annualSavings)}
      </span>
    </div>
  </div>
);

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
      className="flex h-12 shrink-0 items-center justify-between gap-3 px-5"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{title}</h2>
        {billingPeriod && (
          <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {billingPeriod}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 text-[11.5px] tabular-nums">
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
  <div data-slot="spend-message-list" className="flex flex-col gap-4">
    {messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} className="flex justify-end">
          <div className="max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
            <p className="m-0">{message.content}</p>
          </div>
        </div>
      ) : (
        <article key={message.id} className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
            <span className="font-medium text-foreground">{labels.plannerRole}</span>
            {message.timestamp && (
              <span className="text-[11px] tabular-nums">{message.timestamp}</span>
            )}
          </div>
          <p className="m-0 text-[13px] leading-[1.65] text-foreground">{message.content}</p>
          {message.highlights && message.highlights.length > 0 && (
            <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[12px] leading-relaxed text-muted-foreground">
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

const SpendComposerToolbar = ({
  canSubmit,
  sendLabel,
}: {
  canSubmit: boolean;
  sendLabel: string;
}) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label={sendLabel}
        className={spendSendButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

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
    <div data-slot="spend-prompt-composer" className="shrink-0 bg-card px-6 pt-1 pb-4">
      <div className="mx-auto flex w-full max-w-[700px] flex-col gap-2">
        {followUps.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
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
        <form onSubmit={handleSubmit} className={spendComposerCardClass}>
          <input
            type="text"
            aria-label={labels.composerLabel}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={spendInputClass}
          />
          <SpendComposerToolbar canSubmit={Boolean(draft.trim())} sendLabel={labels.sendAction} />
        </form>
      </div>
    </div>
  );
};

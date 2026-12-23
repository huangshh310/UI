"use client";

import { cn } from "@matt-ui/utils";
import { RotateCcw, Send, Sparkles } from "lucide-react";
import { useId, type FormEvent } from "react";
import { buildStylizedToneReply, resolveToneMonogram } from "./onboarding-tone-screen.a-model.js";
import type {
  OnboardingHandoffTarget,
  OnboardingToneConfig,
  OnboardingToneMessage,
  OnboardingToneReplyMatrix,
  OnboardingToneScreenLabels,
} from "./onboarding-tone-screen.types.js";
import {
  onboardingToneBubbleVariants,
  onboardingToneChatScrollClass,
  onboardingToneInputClass,
  onboardingTonePrimaryBtnClass,
  onboardingTonePromptChipClass,
  onboardingToneSecondaryBtnClass,
} from "./onboarding-tone-screen.variants.js";

interface TonePreviewTitleMetaProps {
  assistantName: string;
  toneLabel: string;
  lengthLabel: string;
  labels: OnboardingToneScreenLabels;
}

const TonePreviewTitleMeta = ({
  assistantName,
  toneLabel,
  lengthLabel,
  labels,
}: TonePreviewTitleMetaProps) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground"
    >
      {resolveToneMonogram(assistantName)}
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 className="m-0 truncate text-xs font-semibold text-foreground">
          {assistantName.trim() || labels.previewHeading}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">
          <Sparkles className="size-2.5" aria-hidden="true" />
          {labels.previewLiveBadge}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {toneLabel}
        </span>
        <span className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {lengthLabel}
        </span>
      </div>
    </div>
  </div>
);

interface TonePreviewMessageItemProps {
  message: OnboardingToneMessage;
  index: number;
  config: OnboardingToneConfig;
  handoffTarget: OnboardingHandoffTarget | undefined;
  previewReplies: OnboardingToneReplyMatrix | undefined;
  labels: OnboardingToneScreenLabels;
}

const TonePreviewMessageItem = ({
  message,
  index,
  config,
  handoffTarget,
  previewReplies,
  labels,
}: TonePreviewMessageItemProps) => {
  const isAssistant = message.role === "assistant";
  const content = isAssistant
    ? buildStylizedToneReply(
        message.prompt ?? "",
        config,
        handoffTarget,
        previewReplies,
        index <= 1,
        labels,
      )
    : message.text;

  return (
    <div
      data-slot="onboarding-tone-message"
      data-role={message.role}
      className={onboardingToneBubbleVariants({ role: message.role })}
    >
      <p className="m-0 whitespace-pre-wrap">{content}</p>
      {isAssistant && message.handoffSuggested && handoffTarget && (
        <p className="m-0 mt-2 border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground">
          {labels.handoffNoticePrefix(handoffTarget.name)}
        </p>
      )}
    </div>
  );
};

const TonePreviewSampleChips = ({
  samplePrompts,
  label,
  onSendPrompt,
}: {
  samplePrompts: readonly string[];
  label: string;
  onSendPrompt: (prompt: string) => void;
}) => {
  if (samplePrompts.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 bg-card px-4 py-2.5">
      <span className="sr-only">{label}</span>
      {samplePrompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          data-slot="onboarding-tone-sample-prompt"
          onClick={() => onSendPrompt(prompt)}
          className={onboardingTonePromptChipClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface TonePreviewComposerProps {
  samplePrompts: readonly string[];
  draftPrompt: string;
  labels: OnboardingToneScreenLabels;
  onDraftPromptChange: (value: string) => void;
  onSendPrompt: (prompt: string) => void;
}

const TonePreviewComposer = ({
  samplePrompts,
  draftPrompt,
  labels,
  onDraftPromptChange,
  onSendPrompt,
}: TonePreviewComposerProps) => {
  const inputId = useId();
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draftPrompt.trim();
    if (cleaned) onSendPrompt(cleaned);
  };

  return (
    <>
      <TonePreviewSampleChips
        samplePrompts={samplePrompts}
        label={labels.samplePromptsLabel}
        onSendPrompt={onSendPrompt}
      />
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border/60 bg-card p-3"
      >
        <label htmlFor={inputId} className="sr-only">
          {labels.testInputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={draftPrompt}
          placeholder={labels.testInputPlaceholder}
          onChange={(event) => onDraftPromptChange(event.target.value)}
          className={onboardingToneInputClass}
        />
        <button
          type="submit"
          disabled={!draftPrompt.trim()}
          data-slot="onboarding-tone-send-test"
          className={cn(onboardingTonePrimaryBtnClass, "h-9 px-3.5")}
        >
          <Send className="size-3.5" aria-hidden="true" />
          {labels.sendTestAction}
        </button>
      </form>
    </>
  );
};

export interface OnboardingTonePreviewBoxProps {
  config: OnboardingToneConfig;
  toneLabel: string;
  lengthLabel: string;
  handoffTarget: OnboardingHandoffTarget | undefined;
  messages: readonly OnboardingToneMessage[];
  previewReplies: OnboardingToneReplyMatrix | undefined;
  samplePrompts: readonly string[];
  draftPrompt: string;
  labels: OnboardingToneScreenLabels;
  onDraftPromptChange: (value: string) => void;
  onSendPrompt: (prompt: string) => void;
  onResetPreview: () => void;
}

const TonePreviewHeaderBar = ({
  assistantName,
  toneLabel,
  lengthLabel,
  labels,
  onReset,
}: TonePreviewTitleMetaProps & { onReset: () => void }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-3">
    <TonePreviewTitleMeta
      assistantName={assistantName}
      toneLabel={toneLabel}
      lengthLabel={lengthLabel}
      labels={labels}
    />
    <button
      type="button"
      data-slot="onboarding-tone-reset-preview"
      onClick={onReset}
      className={cn(onboardingToneSecondaryBtnClass, "h-8 px-2.5")}
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      {labels.resetPreviewAction}
    </button>
  </div>
);

export const OnboardingTonePreviewBox = (props: OnboardingTonePreviewBoxProps) => (
  <div
    data-slot="onboarding-tone-preview-box"
    className="box-border flex h-full min-h-[460px] w-full max-w-lg min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <TonePreviewHeaderBar
      assistantName={props.config.assistantName}
      toneLabel={props.toneLabel}
      lengthLabel={props.lengthLabel}
      labels={props.labels}
      onReset={props.onResetPreview}
    />
    <p className="m-0 border-b border-border/60 bg-secondary/30 px-4 py-2 text-[11px] text-muted-foreground">
      {props.labels.previewSubtitle}
    </p>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-live="polite"
      className={onboardingToneChatScrollClass}
    >
      {props.messages.map((message, index) => (
        <TonePreviewMessageItem
          key={message.id}
          message={message}
          index={index}
          config={props.config}
          handoffTarget={props.handoffTarget}
          previewReplies={props.previewReplies}
          labels={props.labels}
        />
      ))}
    </div>
    <TonePreviewComposer
      samplePrompts={props.samplePrompts}
      draftPrompt={props.draftPrompt}
      labels={props.labels}
      onDraftPromptChange={props.onDraftPromptChange}
      onSendPrompt={props.onSendPrompt}
    />
  </div>
);

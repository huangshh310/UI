"use client";

/**
 * AgentChatProgressScreen 左侧简洁对话区与发送器部件。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Mic,
  Plus,
  ShieldCheck,
  Square,
  Terminal,
} from "lucide-react";
import type { KeyboardEvent } from "react";
import { ProgressChatHeader } from "./agent-chat-progress-screen.e-panel.js";
import type {
  AgentChatProgressLabels,
  AgentChatProgressMessage,
  AgentChatProgressRunStatus,
} from "./agent-chat-progress-screen.types.js";
import {
  progressComposerCardClass,
  progressPrimaryButtonClass,
  progressScrollAreaClass,
  progressSecondaryButtonClass,
  progressTextareaClass,
} from "./agent-chat-progress-screen.variants.js";

const ProgressToolStepBar = ({
  stepId,
  stepLabel,
  timestamp,
  active,
  onSelect,
}: {
  stepId: string;
  stepLabel?: string;
  timestamp?: string;
  active: boolean;
  onSelect: (stepId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={() => onSelect(stepId)}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-3 py-1.5 text-left text-[12px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      active
        ? "bg-secondary/65 text-foreground shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <Terminal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate font-medium">{stepLabel ?? stepId}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
      <CheckCircle2 className="size-3.5 text-signal" aria-hidden="true" />
      {timestamp && <span className="font-mono tabular-nums">{timestamp}</span>}
      <ChevronDown className="size-3 text-muted-foreground/70" aria-hidden="true" />
    </span>
  </button>
);

const ProgressMessageRow = (p: {
  message: AgentChatProgressMessage;
  selectedStepId: string;
  onSelectStep: (stepId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-role="user" className="flex flex-col items-end">
        <div className="box-border max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
          <p className="m-0 whitespace-pre-line">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-role="assistant" className="flex flex-col items-start gap-2.5">
      {p.message.stepId && (
        <ProgressToolStepBar
          stepId={p.message.stepId}
          stepLabel={p.message.stepLabel}
          timestamp={p.message.timestamp}
          active={p.message.stepId === p.selectedStepId}
          onSelect={p.onSelectStep}
        />
      )}
      <p className="m-0 w-full text-[13px] leading-[1.65] whitespace-pre-line text-foreground">
        {p.message.content}
      </p>
    </article>
  );
};

interface ProgressComposerToolbarProps {
  canSubmit: boolean;
  isRunning: boolean;
  labels: AgentChatProgressLabels;
  onStopRun?: () => void;
}

const ProgressComposerToolbar = (p: ProgressComposerToolbarProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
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
      {p.isRunning && p.onStopRun && (
        <button type="button" onClick={p.onStopRun} className={progressSecondaryButtonClass}>
          <Square className="size-3" aria-hidden="true" />
          <span>{p.labels.stopAction}</span>
        </button>
      )}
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
        disabled={!p.canSubmit}
        aria-label={p.labels.sendAction}
        className={progressPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

interface ProgressComposerProps {
  value: string;
  isRunning: boolean;
  labels: AgentChatProgressLabels;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onStopRun?: () => void;
}

const ProgressComposer = (p: ProgressComposerProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      p.onSubmit();
    }
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        p.onSubmit();
      }}
      data-slot="agent-chat-progress-composer"
      className="shrink-0 bg-card px-6 pt-1 pb-4"
    >
      <div className={cn("mx-auto max-w-[580px]", progressComposerCardClass)}>
        <textarea
          rows={2}
          value={p.value}
          onChange={(event) => p.onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={p.labels.composerPlaceholder}
          aria-label={p.labels.composerAriaLabel}
          className={progressTextareaClass}
        />
        <ProgressComposerToolbar
          canSubmit={p.value.trim().length > 0}
          isRunning={p.isRunning}
          labels={p.labels}
          onStopRun={p.onStopRun}
        />
      </div>
    </form>
  );
};

const ProgressSuggestedPrompts = ({
  prompts,
  onPick,
}: {
  prompts: readonly string[];
  onPick: (prompt: string) => void;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPick(prompt)}
          className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-left text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

export interface ProgressChatPaneProps {
  title: string;
  subtitle?: string;
  runStatus: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  messages: readonly AgentChatProgressMessage[];
  suggestedPrompts: readonly string[];
  selectedStepId: string;
  progressOpen: boolean;
  composerValue: string;
  regionAriaLabel: string;
  labels: AgentChatProgressLabels;
  onToggleProgress: () => void;
  onSelectStep: (stepId: string) => void;
  onComposerChange: (next: string) => void;
  onSubmit: () => void;
  onStopRun?: () => void;
}

export const ProgressChatPane = (p: ProgressChatPaneProps) => (
  <section
    aria-label={p.regionAriaLabel}
    data-slot="agent-chat-progress-chat"
    className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card"
  >
    <ProgressChatHeader
      title={p.title}
      subtitle={p.subtitle}
      runStatus={p.runStatus}
      elapsedLabel={p.elapsedLabel}
      progressOpen={p.progressOpen}
      labels={p.labels}
      onToggleProgress={p.onToggleProgress}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(progressScrollAreaClass, "px-6 py-3")}
    >
      <div className="mx-auto flex max-w-[580px] flex-col gap-5">
        {p.messages.map((message) => (
          <ProgressMessageRow
            key={message.id}
            message={message}
            selectedStepId={p.selectedStepId}
            onSelectStep={p.onSelectStep}
          />
        ))}
        <ProgressSuggestedPrompts prompts={p.suggestedPrompts} onPick={p.onComposerChange} />
      </div>
    </div>
    <ProgressComposer
      value={p.composerValue}
      isRunning={p.runStatus === "running"}
      labels={p.labels}
      onChange={p.onComposerChange}
      onSubmit={p.onSubmit}
      onStopRun={p.onStopRun}
    />
  </section>
);

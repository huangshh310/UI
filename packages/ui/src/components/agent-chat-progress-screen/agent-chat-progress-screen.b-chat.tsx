"use client";

/**
 * AgentChatProgressScreen 左侧简洁对话区与发送器部件。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, ListChecks, PanelRight, Square } from "lucide-react";
import type { KeyboardEvent } from "react";
import { resolveRunStatusLabel } from "./agent-chat-progress-screen.a-model.js";
import type {
  AgentChatProgressLabels,
  AgentChatProgressMessage,
  AgentChatProgressRunStatus,
} from "./agent-chat-progress-screen.types.js";
import {
  agentChatProgressRunBadgeVariants,
  progressIconButtonClass,
  progressPrimaryButtonClass,
  progressScrollAreaClass,
  progressSecondaryButtonClass,
  progressTextareaClass,
} from "./agent-chat-progress-screen.variants.js";

interface ProgressChatHeaderProps {
  title: string;
  subtitle?: string;
  runStatus: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  progressOpen: boolean;
  labels: AgentChatProgressLabels;
  onToggleProgress: () => void;
}

const ProgressChatHeader = (p: ProgressChatHeaderProps) => (
  <header
    data-slot="agent-chat-progress-header"
    className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-4"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{p.title}</h2>
      {p.subtitle && (
        <span className="hidden truncate text-xs text-muted-foreground @[560px]:inline">
          {p.subtitle}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={agentChatProgressRunBadgeVariants({ status: p.runStatus })}>
        {resolveRunStatusLabel(p.runStatus, p.labels)}
      </span>
      {p.elapsedLabel && (
        <span className="font-mono text-[11px] text-muted-foreground">{p.elapsedLabel}</span>
      )}
      <button
        type="button"
        aria-label={p.progressOpen ? p.labels.closeProgressLabel : p.labels.openProgressLabel}
        aria-pressed={p.progressOpen}
        onClick={p.onToggleProgress}
        className={progressIconButtonClass}
      >
        <PanelRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  </header>
);

const ProgressStepRefChip = ({
  stepId,
  stepLabel,
  active,
  onSelect,
}: {
  stepId: string;
  stepLabel?: string;
  active: boolean;
  onSelect: (stepId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={() => onSelect(stepId)}
    className={cn(
      "mt-2 box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      active
        ? "border-info/30 bg-info/12 text-info"
        : "border-border bg-card text-muted-foreground hover:bg-accent/60 hover:text-foreground",
    )}
  >
    <ListChecks className="size-3" aria-hidden="true" />
    <span>{stepLabel ?? stepId}</span>
  </button>
);

const ProgressMessageRow = (p: {
  message: AgentChatProgressMessage;
  selectedStepId: string;
  labels: AgentChatProgressLabels;
  onSelectStep: (stepId: string) => void;
}) => {
  const isUser = p.message.role === "user";
  return (
    <article
      data-role={p.message.role}
      className={cn("flex flex-col gap-1", isUser ? "items-end" : "items-start")}
    >
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">
          {isUser ? p.labels.userRoleLabel : p.labels.assistantRoleLabel}
        </span>
        {p.message.timestamp && <span className="font-mono">{p.message.timestamp}</span>}
      </div>
      <div
        className={cn(
          "box-border max-w-[92%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed",
          isUser
            ? "bg-secondary text-foreground"
            : "border border-border bg-background/60 text-foreground",
        )}
      >
        <p className="m-0 whitespace-pre-line">{p.message.content}</p>
        {!isUser && p.message.stepId && (
          <ProgressStepRefChip
            stepId={p.message.stepId}
            stepLabel={p.message.stepLabel}
            active={p.message.stepId === p.selectedStepId}
            onSelect={p.onSelectStep}
          />
        )}
      </div>
    </article>
  );
};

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
      className="shrink-0 border-t border-border bg-card px-4 py-3"
    >
      <div className="mx-auto max-w-2xl rounded-xl border border-border bg-background/60 p-2 focus-within:border-ring/50">
        <textarea
          rows={2}
          value={p.value}
          onChange={(event) => p.onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={p.labels.composerPlaceholder}
          aria-label={p.labels.composerAriaLabel}
          className={progressTextareaClass}
        />
        <div className="mt-1.5 flex items-center justify-end gap-2">
          {p.isRunning && p.onStopRun && (
            <button type="button" onClick={p.onStopRun} className={progressSecondaryButtonClass}>
              <Square className="size-3" aria-hidden="true" />
              <span>{p.labels.stopAction}</span>
            </button>
          )}
          <button
            type="submit"
            disabled={p.value.trim().length === 0}
            className={progressPrimaryButtonClass}
          >
            <span>{p.labels.sendAction}</span>
            <ArrowUp className="size-3.5" aria-hidden="true" />
          </button>
        </div>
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
          className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-card px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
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
      className={cn(progressScrollAreaClass, "px-4 py-4")}
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {p.messages.map((message) => (
          <ProgressMessageRow
            key={message.id}
            message={message}
            selectedStepId={p.selectedStepId}
            labels={p.labels}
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

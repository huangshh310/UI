"use client";

/**
 * AgentThreadScreen 主体叙事对话流与底部持续追问输入框。
 */
import { Send } from "lucide-react";
import type { FormEvent } from "react";
import { ThreadDecisionCard, ThreadProgressCard } from "./agent-thread-screen.c-cards.js";
import { ThreadToolBatchBar } from "./agent-thread-screen.c-tool-batch.js";
import type {
  AgentThreadConnectionStatus,
  AgentThreadEntry,
  AgentThreadLabels,
  AgentThreadMessageEntry,
} from "./agent-thread-screen.types.js";
import {
  agentThreadBubbleVariants,
  threadComposerInputClass,
  threadPrimaryButtonClass,
  threadScrollAreaClass,
} from "./agent-thread-screen.variants.js";

const ThreadMessageBubble = ({ entry }: { entry: AgentThreadMessageEntry }) => (
  <article
    data-slot="agent-thread-message"
    data-role={entry.role}
    className={agentThreadBubbleVariants({ role: entry.role })}
  >
    <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
      <span className="font-semibold text-foreground">{entry.author}</span>
      <span className="flex items-center gap-1.5 font-mono">
        {entry.model && <span>{entry.model}</span>}
        <span>{entry.timestamp}</span>
      </span>
    </div>
    <p className="m-0 whitespace-pre-wrap text-foreground">{entry.content}</p>
  </article>
);

export interface ThreadStreamPaneProps {
  regionLabel: string;
  entries: readonly AgentThreadEntry[];
  resolvedDecisions: Readonly<Record<string, string>>;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}

const ThreadEntryRenderer = ({
  entry,
  resolvedDecisions,
  labels,
  formatValue,
  onResolveDecision,
}: {
  entry: AgentThreadEntry;
  resolvedDecisions: Readonly<Record<string, string>>;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}) => {
  if (entry.kind === "message") return <ThreadMessageBubble entry={entry} />;
  if (entry.kind === "progress") {
    return <ThreadProgressCard entry={entry} labels={labels} formatValue={formatValue} />;
  }
  if (entry.kind === "decision") {
    const resolvedOptionId = Object.hasOwn(resolvedDecisions, entry.id)
      ? resolvedDecisions[entry.id]
      : undefined;
    return (
      <ThreadDecisionCard
        entry={entry}
        resolvedOptionId={resolvedOptionId}
        labels={labels}
        onResolveDecision={onResolveDecision}
      />
    );
  }
  return <ThreadToolBatchBar entry={entry} labels={labels} formatValue={formatValue} />;
};

export const ThreadStreamPane = ({
  regionLabel,
  entries,
  resolvedDecisions,
  labels,
  formatValue,
  onResolveDecision,
}: ThreadStreamPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-thread-stream"
    className="flex min-h-0 flex-1 flex-col bg-background"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={threadScrollAreaClass}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-4">
        {entries.map((entry) => (
          <ThreadEntryRenderer
            key={entry.id}
            entry={entry}
            resolvedDecisions={resolvedDecisions}
            labels={labels}
            formatValue={formatValue}
            onResolveDecision={onResolveDecision}
          />
        ))}
      </div>
    </div>
  </section>
);

export interface ThreadComposerBarProps {
  inputId: string;
  regionLabel: string;
  draft: string;
  connectionStatus: AgentThreadConnectionStatus;
  labels: AgentThreadLabels;
  onDraftChange: (next: string) => void;
  onSubmitMessage: () => void;
}

export const ThreadComposerBar = ({
  inputId,
  regionLabel,
  draft,
  connectionStatus,
  labels,
  onDraftChange,
  onSubmitMessage,
}: ThreadComposerBarProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSubmitMessage();
  };

  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-thread-composer"
      className="shrink-0 border-t border-border bg-card px-4 py-3"
    >
      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-3xl flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            {labels.composerInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={threadComposerInputClass}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            data-slot="agent-thread-send"
            className={threadPrimaryButtonClass}
          >
            <Send className="size-3.5" aria-hidden="true" />
            {labels.sendAction}
          </button>
        </div>
        {connectionStatus !== "connected" && (
          <p className="m-0 text-[11px] text-muted-foreground">{labels.composerOfflineHint}</p>
        )}
      </form>
    </section>
  );
};

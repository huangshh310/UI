"use client";

/**
 * AgentThreadScreen 主体叙事对话流、右侧细线上下文停靠栏与底部追问输入盒。
 */
import { Activity, Send } from "lucide-react";
import type { FormEvent } from "react";
import { formatThreadNumber } from "./agent-thread-screen.a-model.js";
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
  threadComposerBoxClass,
  threadComposerInputClass,
  threadHairlineBlockClass,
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
      <span className="font-medium text-foreground">{entry.author}</span>
      <span className="flex items-center gap-1.5 font-mono tabular-nums">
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
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={threadScrollAreaClass}
    >
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-4 px-5 py-5">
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
      className="shrink-0 bg-card px-5 pt-1 pb-4"
    >
      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-[680px] flex-col gap-1.5">
        <div className={threadComposerBoxClass}>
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
            <Send className="size-3" aria-hidden="true" />
            <span>{labels.sendAction}</span>
          </button>
        </div>
        {connectionStatus !== "connected" && (
          <p className="m-0 px-1 text-[11px] text-muted-foreground">{labels.composerOfflineHint}</p>
        )}
      </form>
    </section>
  );
};

const summarizeThreadMetrics = (
  entries: readonly AgentThreadEntry[],
  resolvedDecisions: Readonly<Record<string, string>>,
) => {
  let messages = 0;
  let toolCalls = 0;
  let totalToolMs = 0;
  let pendingDecisions = 0;
  for (const entry of entries) {
    if (entry.kind === "message") messages += 1;
    if (entry.kind === "tool-batch") {
      toolCalls += entry.calls.length;
      totalToolMs += entry.totalDurationMs;
    }
    if (entry.kind === "decision") {
      const resolved =
        Object.hasOwn(resolvedDecisions, entry.id) ||
        Boolean(entry.selectedOptionId) ||
        entry.status === "resolved";
      if (!resolved) pendingDecisions += 1;
    }
  }
  return { messages, toolCalls, totalToolMs, pendingDecisions };
};

export interface ThreadContextRailProps {
  agentName: string;
  subtitle?: string;
  threadId?: string;
  entries: readonly AgentThreadEntry[];
  resolvedDecisions: Readonly<Record<string, string>>;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
}

const ThreadContextAgentCard = ({
  agentName,
  subtitle,
  threadId,
}: {
  agentName: string;
  subtitle?: string;
  threadId?: string;
}) => (
  <div className={`${threadHairlineBlockClass} p-3`}>
    <div className="flex items-center gap-2">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-info/12 text-[11px] font-semibold text-info">
        {agentName.trim().charAt(0).toUpperCase() || "A"}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold text-foreground">{agentName}</p>
        {threadId && (
          <p className="m-0 truncate font-mono text-[10.5px] text-muted-foreground">{threadId}</p>
        )}
      </div>
    </div>
    {subtitle && (
      <p className="mt-2 mb-0 text-[11.5px] leading-relaxed text-muted-foreground">{subtitle}</p>
    )}
  </div>
);

export const ThreadContextRail = (p: ThreadContextRailProps) => {
  const stats = summarizeThreadMetrics(p.entries, p.resolvedDecisions);
  const metricItems = [
    { label: "消息记录", value: formatThreadNumber(stats.messages, p.formatValue) },
    { label: "工具调用", value: formatThreadNumber(stats.toolCalls, p.formatValue) },
    {
      label: "累计耗时",
      value: p.labels.durationLabel(formatThreadNumber(stats.totalToolMs, p.formatValue)),
    },
    { label: "待确认项", value: formatThreadNumber(stats.pendingDecisions, p.formatValue) },
  ];

  return (
    <aside
      data-slot="agent-thread-context-rail"
      className="hidden min-h-0 w-[256px] shrink-0 flex-col border-l border-border/60 bg-card @[880px]:flex"
    >
      <div className="flex min-h-10 shrink-0 items-center gap-1.5 border-b border-border/60 px-4 py-1.5">
        <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="text-xs font-semibold text-foreground">线程上下文</span>
      </div>
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${threadScrollAreaClass} flex flex-col gap-3 p-3.5`}
      >
        <ThreadContextAgentCard
          agentName={p.agentName}
          subtitle={p.subtitle}
          threadId={p.threadId}
        />
        <div className="grid grid-cols-2 gap-2">
          {metricItems.map((item) => (
            <div key={item.label} className={`${threadHairlineBlockClass} px-2.5 py-2`}>
              <p className="m-0 text-[10.5px] text-muted-foreground">{item.label}</p>
              <p className="mt-0.5 mb-0 font-mono text-xs font-semibold text-foreground tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

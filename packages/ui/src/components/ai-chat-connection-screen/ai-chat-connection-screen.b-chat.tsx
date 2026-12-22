"use client";

/**
 * AiChatConnectionScreen 左侧诊断对话流、自动修复建议卡与追问输入器。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, SendHorizontal, Sparkles, Wrench } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { ConnectionDerivedState } from "./ai-chat-connection-screen.a-model.js";
import type {
  AiChatConnectionLabels,
  AiConnectionChatMessage,
  AiConnectionRepairAction,
} from "./ai-chat-connection-screen.types.js";
import {
  aiChatConnectionStatusVariants,
  connectionChipButtonClass,
  connectionCompactButtonClass,
  connectionScrollAreaClass,
} from "./ai-chat-connection-screen.variants.js";

export interface ConnectionChatPaneProps {
  regionLabel: string;
  diagnosisSummary?: string;
  lastCheckedAt?: string;
  messages: readonly AiConnectionChatMessage[];
  derived: ConnectionDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onSendMessage: (content: string) => void;
}

interface ConnectionRepairCardProps {
  repair: AiConnectionRepairAction;
  applied: boolean;
  labels: AiChatConnectionLabels;
  onApply: (repairId: string) => void;
}

const ConnectionRepairCard = ({ repair, applied, labels, onApply }: ConnectionRepairCardProps) => (
  <div
    data-slot="connection-repair-card"
    data-repair-id={repair.id}
    data-applied={applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl border border-border bg-background p-3"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-xs font-semibold text-foreground">{repair.title}</p>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{repair.description}</p>
      </div>
      {applied && (
        <span className={aiChatConnectionStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {labels.repairApplied}
        </span>
      )}
    </div>
    {repair.commandHint && (
      <pre className="m-0 overflow-x-auto rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-[11px] text-foreground">
        {repair.commandHint}
      </pre>
    )}
    <div className="flex items-center justify-end">
      <button
        type="button"
        disabled={applied}
        aria-label={`${labels.applyRepair}：${repair.title}`}
        onClick={() => onApply(repair.id)}
        className={connectionCompactButtonClass}
      >
        {applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {applied ? labels.repairApplied : labels.applyRepair}
      </button>
    </div>
  </div>
);

interface ConnectionChatBubbleProps {
  message: AiConnectionChatMessage;
  repair?: AiConnectionRepairAction;
  repairApplied: boolean;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
}

const ConnectionChatBubble = ({
  message,
  repair,
  repairApplied,
  labels,
  onApplyRepair,
}: ConnectionChatBubbleProps) => {
  const isUser = message.role === "user";
  const author = message.author ?? (isUser ? labels.userAuthor : labels.assistantAuthor);

  return (
    <article
      data-slot="connection-chat-message"
      data-role={message.role}
      className={cn("rounded-xl border border-border p-3", isUser ? "bg-secondary" : "bg-card")}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          {!isUser && <Sparkles className="size-3.5 text-info" aria-hidden="true" />}
          {author}
        </span>
        {message.timestamp && <span>{message.timestamp}</span>}
      </div>
      <p className="m-0 text-[13px] leading-relaxed text-foreground">{message.content}</p>
      {repair && (
        <ConnectionRepairCard
          repair={repair}
          applied={repairApplied}
          labels={labels}
          onApply={onApplyRepair}
        />
      )}
    </article>
  );
};

const ConnectionQuickPromptRow = ({
  prompts,
  onPick,
}: {
  prompts: readonly string[];
  onPick: (prompt: string) => void;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPick(prompt)}
          className={connectionChipButtonClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface ConnectionComposerProps {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatConnectionLabels;
  onSendMessage: (content: string) => void;
}

const ConnectionComposer = ({
  quickPrompts,
  placeholder,
  labels,
  onSendMessage,
}: ConnectionComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 border-t border-border bg-background p-3">
      <ConnectionQuickPromptRow prompts={quickPrompts} onPick={onSendMessage} />
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          aria-label={labels.composerLabel}
          className="box-border h-9 min-w-0 flex-1 rounded-lg border border-border shadow-xs bg-card px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={labels.sendAction}
          className="box-border inline-flex size-9 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary p-0 text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
};

const ConnectionDiagnosisBanner = ({
  summary,
  lastCheckedAt,
  labels,
}: {
  summary?: string;
  lastCheckedAt?: string;
  labels: AiChatConnectionLabels;
}) => {
  if (!summary && !lastCheckedAt) return null;
  return (
    <div className="border-b border-border bg-card px-4 py-2.5">
      {summary && <p className="m-0 text-xs font-medium text-foreground">{summary}</p>}
      {lastCheckedAt && (
        <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">
          {labels.lastCheckedPrefix(lastCheckedAt)}
        </p>
      )}
    </div>
  );
};

export const ConnectionChatPane = ({
  regionLabel,
  diagnosisSummary,
  lastCheckedAt,
  messages,
  derived,
  quickPrompts,
  composerPlaceholder,
  labels,
  onApplyRepair,
  onSendMessage,
}: ConnectionChatPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="connection-chat-pane"
    className="flex min-h-0 flex-col border-b border-border bg-background @[820px]:border-r @[820px]:border-b-0"
  >
    <ConnectionDiagnosisBanner
      summary={diagnosisSummary}
      lastCheckedAt={lastCheckedAt}
      labels={labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "space-y-2.5 p-3")}
    >
      {messages.map((message) => {
        const repairId = message.repairId ?? message.repair?.id;
        const repair = repairId ? (derived.repairById.get(repairId) ?? message.repair) : undefined;
        return (
          <ConnectionChatBubble
            key={message.id}
            message={message}
            repair={repair}
            repairApplied={repair ? derived.appliedRepairSet.has(repair.id) : false}
            labels={labels}
            onApplyRepair={onApplyRepair}
          />
        );
      })}
    </div>
    <ConnectionComposer
      quickPrompts={quickPrompts}
      placeholder={composerPlaceholder ?? labels.composerPlaceholder}
      labels={labels}
      onSendMessage={onSendMessage}
    />
  </section>
);

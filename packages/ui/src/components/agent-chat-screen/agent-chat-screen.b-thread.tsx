"use client";

import { ArrowUp, Bot, Paperclip } from "lucide-react";
import type { KeyboardEvent, RefObject } from "react";
import type {
  AgentChatMessage,
  AgentChatScreenLabels,
  AgentWorkerStatus,
} from "./agent-chat-screen.types.js";
import {
  agentChatMessageBubbleVariants,
  agentChatPrimaryButtonClass,
  agentChatScrollClass,
  agentChatStatusBadgeVariants,
  agentChatStatusDotVariants,
} from "./agent-chat-screen.variants.js";

const AgentMessageRow = ({ message }: { message: AgentChatMessage }) => {
  const isUser = message.role === "user";
  return (
    <article
      data-slot="agent-chat-message"
      data-role={message.role}
      className={isUser ? "flex flex-col items-end gap-1" : "flex flex-col items-start gap-1"}
    >
      <div className="flex flex-wrap items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">{message.sender}</span>
        {message.agentRole && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            {message.agentRole}
          </span>
        )}
        {message.stepTag && (
          <span className="rounded border border-border px-1.5 py-0.5 text-[10px]">
            {message.stepTag}
          </span>
        )}
        <span>{message.timestamp}</span>
      </div>
      <div className={agentChatMessageBubbleVariants({ role: message.role })}>
        <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        {message.artifacts && message.artifacts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.artifacts.map((artifact) => (
              <span
                key={artifact}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-foreground"
              >
                <Paperclip className="size-3 text-muted-foreground" aria-hidden="true" />
                <span>{artifact}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

const AgentQuickRepliesBar = ({
  replies,
  label,
  onPick,
}: {
  replies: readonly string[];
  label: string;
  onPick: (text: string) => void;
}) => {
  if (replies.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 px-4 pt-2 pb-1">
      <legend className="sr-only">{label}</legend>
      {replies.map((reply) => (
        <button
          key={reply}
          type="button"
          onClick={() => onPick(reply)}
          className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {reply}
        </button>
      ))}
    </fieldset>
  );
};

const AgentThreadHeader = ({
  sessionTitle,
  orchestratorName,
  orchestratorStatus,
  labels,
}: {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus: AgentWorkerStatus;
  labels: AgentChatScreenLabels;
}) => (
  <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Bot className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">
          {sessionTitle ?? orchestratorName ?? labels.chatPanelLabel}
        </h2>
        {orchestratorName && sessionTitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{orchestratorName}</p>
        )}
      </div>
    </div>
    <span className={agentChatStatusBadgeVariants({ status: orchestratorStatus })}>
      <span
        aria-hidden="true"
        className={agentChatStatusDotVariants({ status: orchestratorStatus })}
      />
      <span>{labels.statusLabels[orchestratorStatus]}</span>
    </span>
  </header>
);

const AgentThreadComposer = ({
  draft,
  composerRef,
  labels,
  onDraftChange,
  onSend,
}: {
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}) => {
  const canSend = draft.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSend) {
      event.preventDefault();
      onSend();
    }
  };
  return (
    <div className="border-t border-border p-3">
      <div className="flex items-end gap-2 rounded-xl border border-border bg-background px-3 py-2 focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20">
        <textarea
          ref={composerRef}
          rows={2}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={labels.composerPlaceholder}
          aria-label={labels.composerInputLabel}
          className="box-border min-w-0 flex-1 resize-none border-0 bg-transparent text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          disabled={!canSend}
          data-slot="agent-chat-send"
          onClick={onSend}
          className={agentChatPrimaryButtonClass}
        >
          <span>{labels.sendMessageAction}</span>
          <ArrowUp className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export interface AgentThreadPaneProps {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus: AgentWorkerStatus;
  messages: readonly AgentChatMessage[];
  quickReplies: readonly string[];
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}

export const AgentThreadPane = (p: AgentThreadPaneProps) => {
  const handlePickReply = (text: string) => {
    p.onDraftChange(text);
    p.composerRef.current?.focus();
  };

  return (
    <section
      data-slot="agent-chat-thread-pane"
      className="flex min-h-0 min-w-0 flex-col border-b border-border @[860px]:border-r @[860px]:border-b-0"
    >
      <AgentThreadHeader
        sessionTitle={p.sessionTitle}
        orchestratorName={p.orchestratorName}
        orchestratorStatus={p.orchestratorStatus}
        labels={p.labels}
      />
      <div
        role="log"
        aria-label={p.labels.messagesRegionLabel}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${agentChatScrollClass} flex flex-col gap-4 p-4`}
      >
        {p.messages.map((message) => (
          <AgentMessageRow key={message.id} message={message} />
        ))}
      </div>
      <AgentQuickRepliesBar
        replies={p.quickReplies}
        label={p.labels.quickRepliesLabel}
        onPick={handlePickReply}
      />
      <AgentThreadComposer
        draft={p.draft}
        composerRef={p.composerRef}
        labels={p.labels}
        onDraftChange={p.onDraftChange}
        onSend={p.onSend}
      />
    </section>
  );
};

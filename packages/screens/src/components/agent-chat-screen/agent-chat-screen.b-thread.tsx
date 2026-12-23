"use client";

import {
  ArrowUp,
  ChevronDown,
  LayoutGrid,
  Mic,
  Paperclip,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { AgentThreadHeader } from "./agent-chat-screen.c-subagents.js";
import type {
  AgentChatMessage,
  AgentChatScreenLabels,
  AgentWorkerStatus,
} from "./agent-chat-screen.types.js";
import {
  agentChatComposerApprovalVariants,
  agentChatComposerCardClass,
  agentChatComposerIconBtnClass,
  agentChatComposerSendBtnClass,
  agentChatMessageBubbleVariants,
  agentChatScrollClass,
} from "./agent-chat-screen.variants.js";

const AgentMessageArtifacts = ({ artifacts }: { artifacts?: readonly string[] }) => {
  if (!artifacts || artifacts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {artifacts.map((artifact) => (
        <span
          key={artifact}
          className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2 py-1 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <Paperclip className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>{artifact}</span>
        </span>
      ))}
    </div>
  );
};

const AgentMessageRow = ({ message }: { message: AgentChatMessage }) => {
  const isUser = message.role === "user";
  if (isUser) {
    return (
      <article
        data-slot="agent-chat-message"
        data-role="user"
        className="flex flex-col items-end gap-1"
      >
        <div className={agentChatMessageBubbleVariants({ role: "user" })}>
          <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article
      data-slot="agent-chat-message"
      data-role={message.role}
      className="flex flex-col items-start gap-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <LayoutGrid className="size-3.5 text-signal" aria-hidden="true" />
        <span className="font-medium text-foreground">{message.sender}</span>
        {message.stepTag && <span>· {message.stepTag}</span>}
        {message.agentRole && <span>· {message.agentRole}</span>}
        <span className="tabular-nums">{message.timestamp}</span>
      </div>
      <div className={agentChatMessageBubbleVariants({ role: message.role })}>
        <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        <AgentMessageArtifacts artifacts={message.artifacts} />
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
    <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 p-0 pb-2.5">
      <legend className="sr-only">{label}</legend>
      {replies.map((reply) => (
        <button
          key={reply}
          type="button"
          onClick={() => onPick(reply)}
          className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {reply}
        </button>
      ))}
    </fieldset>
  );
};

const AgentOrchestratorLine = ({ name }: { name: string }) => (
  <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11.5px]">
    <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
    <span className="font-medium text-foreground">{name}</span>
    <span className="text-muted-foreground">按需分发并路由各子智能体任务</span>
  </div>
);

interface ComposerToolbarProps {
  canSend: boolean;
  approvalMode: boolean;
  sendLabel: string;
  onToggleApproval: () => void;
  onSend: () => void;
}

const AgentComposerToolbar = (p: ComposerToolbarProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <button type="button" aria-label="添加上下文" className={agentChatComposerIconBtnClass}>
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-pressed={p.approvalMode}
        onClick={p.onToggleApproval}
        className={agentChatComposerApprovalVariants({ active: p.approvalMode })}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </button>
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
        type="button"
        disabled={!p.canSend}
        aria-label={p.sendLabel}
        data-slot="agent-chat-send"
        onClick={p.onSend}
        className={agentChatComposerSendBtnClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

interface ThreadComposerProps {
  orchestratorName?: string;
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  quickReplies: readonly string[];
  onPickReply: (text: string) => void;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}

const AgentThreadComposer = ({
  orchestratorName,
  draft,
  composerRef,
  labels,
  quickReplies,
  onPickReply,
  onDraftChange,
  onSend,
}: ThreadComposerProps) => {
  const [approvalMode, setApprovalMode] = useState(false);
  const canSend = draft.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSend) {
      event.preventDefault();
      onSend();
    }
  };
  return (
    <div className="mx-auto w-full max-w-[620px] shrink-0 px-6 pt-1 pb-4">
      <AgentQuickRepliesBar
        replies={quickReplies}
        label={labels.quickRepliesLabel}
        onPick={onPickReply}
      />
      <AgentOrchestratorLine name={orchestratorName ?? labels.chatPanelLabel} />
      <div className={agentChatComposerCardClass}>
        <textarea
          ref={composerRef}
          rows={2}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={labels.composerPlaceholder}
          aria-label={labels.composerInputLabel}
          className="box-border block w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <AgentComposerToolbar
          canSend={canSend}
          approvalMode={approvalMode}
          sendLabel={labels.sendMessageAction}
          onToggleApproval={() => setApprovalMode((prev) => !prev)}
          onSend={onSend}
        />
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
  subagentsSlot?: ReactNode;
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
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-card"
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
        className={`${agentChatScrollClass} px-6 pt-2 pb-4`}
      >
        <div className="mx-auto flex w-full max-w-[580px] flex-col gap-5">
          {p.messages.map((message) => (
            <AgentMessageRow key={message.id} message={message} />
          ))}
          {p.subagentsSlot}
        </div>
      </div>
      <AgentThreadComposer
        orchestratorName={p.orchestratorName}
        draft={p.draft}
        composerRef={p.composerRef}
        labels={p.labels}
        quickReplies={p.quickReplies}
        onPickReply={handlePickReply}
        onDraftChange={p.onDraftChange}
        onSend={p.onSend}
      />
    </section>
  );
};

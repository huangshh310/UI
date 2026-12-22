"use client";

/**
 * AiChatAgentsScreen 左侧窄对话流、阻塞提问卡片与解锁回复输入框。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, CheckCircle2, MessageSquare, SendHorizontal, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  AgentBlockerPrompt,
  AgentChatEntry,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";
import {
  agentsInputClass,
  agentsPrimaryButtonClass,
  agentsQuickOptionClass,
  agentsScrollAreaClass,
} from "./ai-chat-agents-screen.variants.js";

interface BlockerCardProps {
  blocker: AgentBlockerPrompt;
  active: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
  onQuickResolve: (reply: string) => void;
}

const BlockerCardHeader = ({
  blocker,
  resolved,
  labels,
  onSelect,
}: {
  blocker: AgentBlockerPrompt;
  resolved: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <button
      type="button"
      onClick={onSelect}
      className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 border-0 bg-transparent p-0 text-left text-xs font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {resolved ? (
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      ) : (
        <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      )}
      <span className="truncate">
        {blocker.agentName} · {blocker.nodeLabel}
      </span>
    </button>
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
        resolved ? "bg-success/12 text-success" : "bg-card text-warning",
      )}
    >
      {resolved ? labels.blockerResolvedTag : labels.blockerPendingTag}
    </span>
  </div>
);

const BlockerResolutionFooter = ({
  resolvedReply,
  options,
  onQuickResolve,
}: {
  resolvedReply?: string;
  options?: readonly string[];
  onQuickResolve: (reply: string) => void;
}) => {
  if (resolvedReply) {
    return (
      <div className="rounded-lg bg-secondary px-2.5 py-1.5 text-[11px] text-foreground">
        {resolvedReply}
      </div>
    );
  }
  if (!options || options.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onQuickResolve(opt)}
          className={agentsQuickOptionClass}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

const AgentBlockerCard = ({
  blocker,
  active,
  labels,
  onSelect,
  onQuickResolve,
}: BlockerCardProps) => {
  const resolved = Boolean(blocker.resolvedReply);
  return (
    <div
      data-slot="agent-blocker-card"
      data-blocker-id={blocker.id}
      data-active-blocker={active ? "true" : "false"}
      data-resolved={resolved ? "true" : "false"}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-3 transition-colors duration-(--ui-duration-fast)",
        resolved ? "border-border bg-background" : "border-warning bg-warning/14",
        active && "ring-2 ring-ring",
      )}
    >
      <BlockerCardHeader
        blocker={blocker}
        resolved={resolved}
        labels={labels}
        onSelect={onSelect}
      />
      <p className="text-xs leading-relaxed text-foreground">{blocker.question}</p>
      <BlockerResolutionFooter
        resolvedReply={blocker.resolvedReply}
        options={blocker.options}
        onQuickResolve={onQuickResolve}
      />
    </div>
  );
};

const AgentsMessageBubbles = ({
  messages,
  labels,
}: {
  messages: readonly AgentChatEntry[];
  labels: AiChatAgentsScreenLabels;
}) => (
  <>
    {messages.map((msg) =>
      msg.role === "user" ? (
        <div key={msg.id} className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-xs leading-relaxed text-foreground">
            <div className="mb-0.5 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
              <span>{labels.userRole}</span>
              {msg.timestamp && <span>{msg.timestamp}</span>}
            </div>
            <p>{msg.content}</p>
          </div>
        </div>
      ) : (
        <div
          key={msg.id}
          className="rounded-xl border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground"
        >
          <div className="mb-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="font-semibold text-foreground">{labels.coordinatorRole}</span>
            {msg.timestamp && <span>{msg.timestamp}</span>}
          </div>
          <p>{msg.content}</p>
        </div>
      ),
    )}
  </>
);

interface AgentsChatComposerProps {
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}

const ActiveBlockerBanner = ({
  target,
  labels,
  onCancel,
}: {
  target: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onCancel: () => void;
}) => (
  <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-warning/14 px-2.5 py-1 text-[11px] text-warning">
    <span className="truncate font-medium">
      {labels.replyingTargetPrefix}: {target.agentName} · {target.nodeLabel}
    </span>
    <button
      type="button"
      aria-label={labels.cancelTargetAction}
      onClick={onCancel}
      className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-warning outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const AgentsChatComposer = ({
  activeBlocker,
  labels,
  onCancelTarget,
  onResolveBlocker,
  onSendMessage,
}: AgentsChatComposerProps) => {
  const [draft, setDraft] = useState("");
  const pendingTarget = activeBlocker && !activeBlocker.resolvedReply ? activeBlocker : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (pendingTarget) onResolveBlocker(pendingTarget, cleaned);
    else onSendMessage(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="agents-chat-composer" className="border-t border-border bg-card p-3">
      {pendingTarget && (
        <ActiveBlockerBanner target={pendingTarget} labels={labels} onCancel={onCancelTarget} />
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          aria-label={labels.composerLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            pendingTarget ? labels.blockerComposerPlaceholder : labels.composerPlaceholder
          }
          className={agentsInputClass}
        />
        <button type="submit" disabled={!draft.trim()} className={agentsPrimaryButtonClass}>
          <SendHorizontal aria-hidden="true" className="size-3.5" />
          <span>{pendingTarget ? labels.resolveAction : labels.sendAction}</span>
        </button>
      </form>
    </div>
  );
};

export interface AgentsNarrowChatPaneProps {
  uid: string;
  messages: readonly AgentChatEntry[];
  blockers: readonly AgentBlockerPrompt[];
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onSelectBlocker: (blocker: AgentBlockerPrompt) => void;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}

export const AgentsNarrowChatPane = (p: AgentsNarrowChatPaneProps) => (
  <aside
    aria-label={`${p.labels.chatPaneRegion} (${p.uid})`}
    data-slot="agents-chat-pane"
    className="flex min-h-0 flex-col border-b border-border bg-card @[860px]:border-r @[860px]:border-b-0"
  >
    <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5 text-xs font-semibold text-foreground">
      <MessageSquare aria-hidden="true" className="size-3.5 text-info" />
      <span>{p.labels.chatPaneHeading}</span>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-3">
        <AgentsMessageBubbles messages={p.messages} labels={p.labels} />
        {p.blockers.map((blocker) => (
          <AgentBlockerCard
            key={blocker.id}
            blocker={blocker}
            active={p.activeBlocker?.id === blocker.id}
            labels={p.labels}
            onSelect={() => p.onSelectBlocker(blocker)}
            onQuickResolve={(reply) => p.onResolveBlocker(blocker, reply)}
          />
        ))}
      </div>
    </div>
    <AgentsChatComposer
      activeBlocker={p.activeBlocker}
      labels={p.labels}
      onCancelTarget={p.onCancelTarget}
      onResolveBlocker={p.onResolveBlocker}
      onSendMessage={p.onSendMessage}
    />
  </aside>
);

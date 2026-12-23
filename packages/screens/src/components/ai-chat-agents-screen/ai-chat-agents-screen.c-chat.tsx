"use client";

/**
 * AiChatAgentsScreen 左侧窄对话流、阻塞提问卡片与解锁回复输入框。
 */
import { cn } from "@matt-ui/utils";
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  LayoutGrid,
  Mic,
  Plus,
  ShieldCheck,
  SquarePen,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  AgentBlockerPrompt,
  AgentChatEntry,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";
import {
  agentsComposerCardClass,
  agentsInputClass,
  agentsPrimaryButtonClass,
  agentsQuickOptionClass,
  agentsQuickPrimaryOptionClass,
  agentsScrollAreaClass,
} from "./ai-chat-agents-screen.variants.js";

const BlockerCardHeader = (p: {
  blocker: AgentBlockerPrompt;
  resolved: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <button
      type="button"
      onClick={p.onSelect}
      className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-left text-[11.5px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {p.resolved ? (
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      ) : (
        <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      )}
      <span className="truncate">{p.blocker.agentName}</span>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
    </button>
    <span
      className={cn(
        "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
        p.resolved ? "bg-success/12 text-success" : "bg-warning/16 text-warning",
      )}
    >
      {p.resolved ? p.labels.blockerResolvedTag : p.labels.blockerPendingTag}
    </span>
  </div>
);

const BlockerResolutionFooter = (p: {
  resolvedReply?: string;
  options?: readonly string[];
  onQuickResolve: (reply: string) => void;
}) => {
  if (p.resolvedReply) {
    return (
      <div className="rounded-lg bg-secondary/75 px-2.5 py-1.5 text-[11px] text-foreground">
        {p.resolvedReply}
      </div>
    );
  }
  if (!p.options || p.options.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {p.options.map((opt, index) => (
        <button
          key={opt}
          type="button"
          onClick={() => p.onQuickResolve(opt)}
          className={index === 0 ? agentsQuickPrimaryOptionClass : agentsQuickOptionClass}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

const AgentBlockerCard = (p: {
  blocker: AgentBlockerPrompt;
  active: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
  onQuickResolve: (reply: string) => void;
}) => {
  const resolved = Boolean(p.blocker.resolvedReply);
  return (
    <div
      data-slot="agent-blocker-card"
      data-blocker-id={p.blocker.id}
      data-active-blocker={p.active ? "true" : "false"}
      data-resolved={resolved ? "true" : "false"}
      className={cn(
        "flex flex-col gap-1.5 rounded-xl p-3 transition-shadow duration-(--ui-duration-fast)",
        resolved
          ? "bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)]"
          : p.active
            ? "bg-card shadow-[0_0_0_1px_var(--ui-warning),0_2px_8px_rgba(245,158,11,0.08)]"
            : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <BlockerCardHeader
        blocker={p.blocker}
        resolved={resolved}
        labels={p.labels}
        onSelect={p.onSelect}
      />
      <p className="m-0 text-[12px] leading-snug font-semibold text-foreground">
        {p.blocker.nodeLabel}
      </p>
      <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">
        {p.blocker.question}
      </p>
      <BlockerResolutionFooter
        resolvedReply={p.blocker.resolvedReply}
        options={p.blocker.options}
        onQuickResolve={p.onQuickResolve}
      />
    </div>
  );
};

const AgentsMessageBubbles = ({ messages }: { messages: readonly AgentChatEntry[] }) => (
  <>
    {messages.map((msg) =>
      msg.role === "user" ? (
        <div key={msg.id} className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
            <p className="m-0">{msg.content}</p>
          </div>
        </div>
      ) : (
        <p key={msg.id} className="m-0 text-[12.5px] leading-[1.6] text-foreground">
          {msg.content}
        </p>
      ),
    )}
  </>
);

const ActiveBlockerBanner = (p: {
  target: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onCancel: () => void;
}) => (
  <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-warning/14 px-2.5 py-1 text-[11px] text-warning">
    <span className="truncate font-medium">
      {p.labels.replyingTargetPrefix}: {p.target.agentName} · {p.target.nodeLabel}
    </span>
    <button
      type="button"
      aria-label={p.labels.cancelTargetAction}
      onClick={p.onCancel}
      className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-warning outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const ComposerActionBar = (p: { disabled: boolean; submitLabel: string }) => (
  <div className="mt-1.5 flex items-center justify-between gap-1.5">
    <div className="flex items-center gap-1 text-muted-foreground" aria-hidden="true">
      <Plus className="mx-1 size-3.5" />
      <ShieldCheck className="mx-1 size-3.5" />
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <Mic className="mx-0.5 size-3.5 text-muted-foreground" aria-hidden="true" />
      <button
        type="submit"
        disabled={p.disabled}
        aria-label={p.submitLabel}
        className={agentsPrimaryButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

const AgentsChatComposer = (p: {
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const pendingTarget = p.activeBlocker && !p.activeBlocker.resolvedReply ? p.activeBlocker : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (pendingTarget) p.onResolveBlocker(pendingTarget, cleaned);
    else p.onSendMessage(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="agents-chat-composer" className="shrink-0 bg-card px-3 pt-1 pb-3">
      {pendingTarget && (
        <ActiveBlockerBanner target={pendingTarget} labels={p.labels} onCancel={p.onCancelTarget} />
      )}
      <form onSubmit={handleSubmit} className={agentsComposerCardClass}>
        <input
          type="text"
          aria-label={p.labels.composerLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            pendingTarget ? p.labels.blockerComposerPlaceholder : p.labels.composerPlaceholder
          }
          className={agentsInputClass}
        />
        <ComposerActionBar
          disabled={!draft.trim()}
          submitLabel={pendingTarget ? p.labels.resolveAction : p.labels.sendAction}
        />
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
    className="flex min-h-0 flex-col border-b border-border/70 bg-card @[820px]:border-r @[820px]:border-b-0"
  >
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5">
      <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
        <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
        <span>{p.labels.chatPaneHeading}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground" aria-hidden="true">
        <Clock className="size-3.5" />
        <SquarePen className="size-3.5" />
      </div>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-3">
        <AgentsMessageBubbles messages={p.messages} />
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

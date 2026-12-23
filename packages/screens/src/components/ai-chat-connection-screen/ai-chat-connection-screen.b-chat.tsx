"use client";

/**
 * AiChatConnectionScreen 左侧窄诊断对话流、自动修复确认卡与圆角输入器。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Clock,
  LayoutGrid,
  Mic,
  Plus,
  ShieldCheck,
  SquarePen,
  Wrench,
} from "lucide-react";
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
  connectionComposerCardClass,
  connectionPrimaryButtonClass,
  connectionScrollAreaClass,
} from "./ai-chat-connection-screen.variants.js";

export interface ConnectionChatPaneProps {
  regionLabel: string;
  messages: readonly AiConnectionChatMessage[];
  derived: ConnectionDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onSendMessage: (content: string) => void;
}

const ConnectionRepairCard = (p: {
  repair: AiConnectionRepairAction;
  applied: boolean;
  labels: AiChatConnectionLabels;
  onApply: (repairId: string) => void;
}) => (
  <div
    data-slot="connection-repair-card"
    data-repair-id={p.repair.id}
    data-applied={p.applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-[12px] font-semibold text-foreground">{p.repair.title}</p>
        <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.repair.description}
        </p>
      </div>
      {p.applied && (
        <span className={aiChatConnectionStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {p.labels.repairApplied}
        </span>
      )}
    </div>
    {p.repair.commandHint && (
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/70 px-2.5 py-1.5 font-mono text-[10.5px] text-foreground">
        {p.repair.commandHint}
      </pre>
    )}
    <div className="flex items-center gap-1.5 pt-0.5">
      <button
        type="button"
        disabled={p.applied}
        aria-label={`${p.labels.applyRepair}：${p.repair.title}`}
        onClick={() => p.onApply(p.repair.id)}
        className={connectionPrimaryButtonClass}
      >
        {p.applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {p.applied ? p.labels.repairApplied : p.labels.applyRepair}
      </button>
    </div>
  </div>
);

const ConnectionChatBubble = (p: {
  message: AiConnectionChatMessage;
  repair?: AiConnectionRepairAction;
  repairApplied: boolean;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-slot="connection-chat-message" data-role="user" className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
          <p className="m-0">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-slot="connection-chat-message" data-role="assistant" className="space-y-1">
      <p className="m-0 text-[12.5px] leading-[1.6] text-foreground">{p.message.content}</p>
      {p.repair && (
        <ConnectionRepairCard
          repair={p.repair}
          applied={p.repairApplied}
          labels={p.labels}
          onApply={p.onApplyRepair}
        />
      )}
    </article>
  );
};

const ComposerToolbar = (p: { disabled: boolean; submitLabel: string }) => (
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
        className={connectionPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const ConnectionComposer = (p: {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatConnectionLabels;
  onSendMessage: (content: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    p.onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 bg-card px-3 pb-3">
      {p.quickPrompts.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {p.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => p.onSendMessage(prompt)}
              className={connectionChipButtonClass}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className={connectionComposerCardClass}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.composerLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <ComposerToolbar disabled={!draft.trim()} submitLabel={p.labels.sendAction} />
      </form>
    </div>
  );
};

export const ConnectionChatPane = (p: ConnectionChatPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="connection-chat-pane"
    className="flex min-h-0 flex-col border-b border-border/70 bg-card @[820px]:border-r @[820px]:border-b-0"
  >
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5">
      <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
        <LayoutGrid className="size-3.5 text-signal" aria-hidden="true" />
        <span>{p.labels.assistantAuthor}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground" aria-hidden="true">
        <Clock className="size-3.5" />
        <SquarePen className="size-3.5" />
      </div>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "space-y-3 p-3.5")}
    >
      {p.messages.map((message) => {
        const repairId = message.repairId ?? message.repair?.id;
        const repair = repairId
          ? (p.derived.repairById.get(repairId) ?? message.repair)
          : undefined;
        return (
          <ConnectionChatBubble
            key={message.id}
            message={message}
            repair={repair}
            repairApplied={repair ? p.derived.appliedRepairSet.has(repair.id) : false}
            labels={p.labels}
            onApplyRepair={p.onApplyRepair}
          />
        );
      })}
    </div>
    <ConnectionComposer
      quickPrompts={p.quickPrompts}
      placeholder={p.composerPlaceholder ?? p.labels.composerPlaceholder}
      labels={p.labels}
      onSendMessage={p.onSendMessage}
    />
  </section>
);

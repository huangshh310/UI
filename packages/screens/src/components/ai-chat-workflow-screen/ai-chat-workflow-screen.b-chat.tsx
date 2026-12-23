"use client";

/**
 * AiChatWorkflowScreen 左侧窄对话流与需求输入器：包含对话流、建议修复卡片、生产门禁提示与圆角输入器。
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
  ShieldAlert,
  ShieldCheck,
  SquarePen,
  Wrench,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  collectUnreferencedWorkflowFixes,
  formatWorkflowNumber,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import type {
  AiChatWorkflowLabels,
  AiWorkflowChatMessage,
  AiWorkflowFixSuggestion,
} from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowStatusVariants,
  workflowChipButtonClass,
  workflowComposerCardClass,
  workflowFixButtonClass,
  workflowPrimaryButtonClass,
  workflowScrollAreaClass,
} from "./ai-chat-workflow-screen.variants.js";

export interface WorkflowChatPaneProps {
  regionLabel: string;
  messages: readonly AiWorkflowChatMessage[];
  derived: WorkflowDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onApplyFix: (fixId: string) => void;
  onSendMessage: (content: string) => void;
}

const WorkflowGateNotice = (p: {
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
}) => {
  const ready = p.derived.isProductionApproved || p.derived.canApproveProduction;
  const totalText = formatWorkflowNumber(p.derived.sampleRows.length, p.formatValue);
  const remainingText = formatWorkflowNumber(p.derived.remainingCount, p.formatValue);
  const text = p.derived.isProductionApproved
    ? p.labels.gateApprovedHint
    : ready
      ? p.labels.gateReadyHint(totalText)
      : p.derived.sampleRows.length === 0
        ? p.labels.gateNoSamplesHint
        : p.labels.gateLockedHint(remainingText);

  return (
    <div
      data-slot="workflow-gate-banner"
      data-gate-state={p.derived.isProductionApproved ? "approved" : ready ? "ready" : "locked"}
      className={cn(
        "mx-3 mb-2 flex items-start gap-1.5 rounded-xl px-2.5 py-2 text-[11px] leading-snug",
        ready ? "bg-success/10 text-success" : "bg-warning/14 text-warning",
      )}
    >
      {ready ? (
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      )}
      <p className="m-0 font-medium">{text}</p>
    </div>
  );
};

const WorkflowFixCard = (p: {
  fix: AiWorkflowFixSuggestion;
  applied: boolean;
  labels: AiChatWorkflowLabels;
  onApply: (fixId: string) => void;
}) => (
  <div
    data-slot="workflow-fix-card"
    data-fix-id={p.fix.id}
    data-applied={p.applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-[12px] font-semibold text-foreground">{p.fix.title}</p>
        <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.fix.description}
        </p>
      </div>
      {p.applied && (
        <span className={aiChatWorkflowStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {p.labels.fixApplied}
        </span>
      )}
    </div>
    {p.fix.patchPreview && (
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/70 px-2.5 py-1.5 font-mono text-[10.5px] text-foreground">
        {p.fix.patchPreview}
      </pre>
    )}
    <div className="flex items-center gap-1.5 pt-0.5">
      <button
        type="button"
        disabled={p.applied}
        onClick={() => p.onApply(p.fix.id)}
        className={workflowFixButtonClass}
      >
        {p.applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {p.applied ? p.labels.fixApplied : p.labels.applyFix}
      </button>
    </div>
  </div>
);

const WorkflowChatBubble = (p: {
  message: AiWorkflowChatMessage;
  fix?: AiWorkflowFixSuggestion;
  fixApplied: boolean;
  labels: AiChatWorkflowLabels;
  onApplyFix: (fixId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-slot="workflow-chat-message" data-role="user" className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
          <p className="m-0">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-slot="workflow-chat-message" data-role="assistant" className="space-y-1">
      <p className="m-0 text-[12.5px] leading-[1.6] text-foreground">{p.message.content}</p>
      {p.fix && (
        <WorkflowFixCard
          fix={p.fix}
          applied={p.fixApplied}
          labels={p.labels}
          onApply={p.onApplyFix}
        />
      )}
    </article>
  );
};

const ComposerActionRow = (p: { disabled: boolean; submitLabel: string }) => (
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
        className={workflowPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const WorkflowComposer = (p: {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatWorkflowLabels;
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
              className={workflowChipButtonClass}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className={workflowComposerCardClass}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.composerLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <ComposerActionRow disabled={!draft.trim()} submitLabel={p.labels.sendAction} />
      </form>
    </div>
  );
};

const WorkflowChatThread = (
  p: Pick<WorkflowChatPaneProps, "messages" | "derived" | "labels" | "onApplyFix">,
) => {
  const unreferencedFixes = collectUnreferencedWorkflowFixes(p.messages, p.derived.fixes);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(workflowScrollAreaClass, "space-y-3 p-3.5")}
    >
      {p.messages.map((message) => {
        const fixId = message.fixId ?? message.fix?.id;
        const fix = fixId ? (p.derived.fixById.get(fixId) ?? message.fix) : undefined;
        return (
          <WorkflowChatBubble
            key={message.id}
            message={message}
            fix={fix}
            fixApplied={fix ? p.derived.appliedFixSet.has(fix.id) : false}
            labels={p.labels}
            onApplyFix={p.onApplyFix}
          />
        );
      })}
      {unreferencedFixes.map((fix) => (
        <WorkflowFixCard
          key={fix.id}
          fix={fix}
          applied={p.derived.appliedFixSet.has(fix.id)}
          labels={p.labels}
          onApply={p.onApplyFix}
        />
      ))}
    </div>
  );
};

export const WorkflowChatPane = (p: WorkflowChatPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="workflow-chat-pane"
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
    <WorkflowChatThread
      messages={p.messages}
      derived={p.derived}
      labels={p.labels}
      onApplyFix={p.onApplyFix}
    />
    <WorkflowGateNotice derived={p.derived} labels={p.labels} formatValue={p.formatValue} />
    <WorkflowComposer
      quickPrompts={p.quickPrompts}
      placeholder={p.composerPlaceholder ?? p.labels.composerPlaceholder}
      labels={p.labels}
      onSendMessage={p.onSendMessage}
    />
  </section>
);

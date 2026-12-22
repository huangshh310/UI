"use client";

/**
 * AiChatWorkflowScreen 左侧对话流与需求输入器：包含生产门禁提示、建议修复卡片与对话输入。
 */
import { cn } from "@matt-ui/utils";
import {
  CheckCircle2,
  SendHorizontal,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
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
  workflowFixButtonClass,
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

interface WorkflowGateBannerProps {
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
}

const WorkflowGateBanner = ({ derived, labels, formatValue }: WorkflowGateBannerProps) => {
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);
  const remainingText = formatWorkflowNumber(derived.remainingCount, formatValue);

  if (derived.isProductionApproved || derived.canApproveProduction) {
    const text = derived.isProductionApproved
      ? labels.gateApprovedHint
      : labels.gateReadyHint(totalText);
    return (
      <div
        data-slot="workflow-gate-banner"
        data-gate-state={derived.isProductionApproved ? "approved" : "ready"}
        className="flex items-start gap-2 border-b border-border bg-success/12 px-4 py-2.5 text-xs text-success"
      >
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p className="m-0 font-medium">{text}</p>
      </div>
    );
  }

  const hint =
    derived.sampleRows.length === 0
      ? labels.gateNoSamplesHint
      : labels.gateLockedHint(remainingText);

  return (
    <div
      data-slot="workflow-gate-banner"
      data-gate-state="locked"
      className="flex items-start gap-2 border-b border-border bg-warning/14 px-4 py-2.5 text-xs text-warning"
    >
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="m-0 font-medium">{hint}</p>
    </div>
  );
};

interface WorkflowFixCardProps {
  fix: AiWorkflowFixSuggestion;
  applied: boolean;
  labels: AiChatWorkflowLabels;
  onApply: (fixId: string) => void;
}

const WorkflowFixCard = ({ fix, applied, labels, onApply }: WorkflowFixCardProps) => (
  <div
    data-slot="workflow-fix-card"
    data-fix-id={fix.id}
    data-applied={applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl border border-border bg-background p-3"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-xs font-semibold text-foreground">{fix.title}</p>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{fix.description}</p>
      </div>
      {applied && (
        <span className={aiChatWorkflowStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {labels.fixApplied}
        </span>
      )}
    </div>
    {fix.patchPreview && (
      <pre className="m-0 overflow-x-auto rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-[11px] text-foreground">
        {fix.patchPreview}
      </pre>
    )}
    <div className="flex items-center justify-end">
      <button
        type="button"
        disabled={applied}
        onClick={() => onApply(fix.id)}
        className={workflowFixButtonClass}
      >
        {applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {applied ? labels.fixApplied : labels.applyFix}
      </button>
    </div>
  </div>
);

interface WorkflowChatBubbleProps {
  message: AiWorkflowChatMessage;
  fix?: AiWorkflowFixSuggestion;
  fixApplied: boolean;
  labels: AiChatWorkflowLabels;
  onApplyFix: (fixId: string) => void;
}

const WorkflowChatBubble = ({
  message,
  fix,
  fixApplied,
  labels,
  onApplyFix,
}: WorkflowChatBubbleProps) => {
  const isUser = message.role === "user";
  const author = message.author ?? (isUser ? labels.userAuthor : labels.assistantAuthor);

  return (
    <article
      data-slot="workflow-chat-message"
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
      {fix && (
        <WorkflowFixCard fix={fix} applied={fixApplied} labels={labels} onApply={onApplyFix} />
      )}
    </article>
  );
};

const WorkflowQuickPromptRow = ({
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
          className={workflowChipButtonClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface WorkflowComposerProps {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatWorkflowLabels;
  onSendMessage: (content: string) => void;
}

const WorkflowComposer = ({
  quickPrompts,
  placeholder,
  labels,
  onSendMessage,
}: WorkflowComposerProps) => {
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
      <WorkflowQuickPromptRow prompts={quickPrompts} onPick={onSendMessage} />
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

const WorkflowMessageList = ({
  messages,
  derived,
  labels,
  onApplyFix,
}: Pick<WorkflowChatPaneProps, "messages" | "derived" | "labels" | "onApplyFix">) => {
  const unreferencedFixes = collectUnreferencedWorkflowFixes(messages, derived.fixes);

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(workflowScrollAreaClass, "space-y-2.5 p-3")}
    >
      {messages.map((message) => {
        const fixId = message.fixId ?? message.fix?.id;
        const fix = fixId ? (derived.fixById.get(fixId) ?? message.fix) : undefined;
        return (
          <WorkflowChatBubble
            key={message.id}
            message={message}
            fix={fix}
            fixApplied={fix ? derived.appliedFixSet.has(fix.id) : false}
            labels={labels}
            onApplyFix={onApplyFix}
          />
        );
      })}
      {unreferencedFixes.map((fix) => (
        <WorkflowFixCard
          key={fix.id}
          fix={fix}
          applied={derived.appliedFixSet.has(fix.id)}
          labels={labels}
          onApply={onApplyFix}
        />
      ))}
    </div>
  );
};

export const WorkflowChatPane = ({
  regionLabel,
  messages,
  derived,
  quickPrompts,
  composerPlaceholder,
  labels,
  formatValue,
  onApplyFix,
  onSendMessage,
}: WorkflowChatPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="workflow-chat-pane"
    className="flex min-h-0 flex-col border-b border-border bg-background @[820px]:border-r @[820px]:border-b-0"
  >
    <WorkflowGateBanner derived={derived} labels={labels} formatValue={formatValue} />
    <WorkflowMessageList
      messages={messages}
      derived={derived}
      labels={labels}
      onApplyFix={onApplyFix}
    />
    <WorkflowComposer
      quickPrompts={quickPrompts}
      placeholder={composerPlaceholder ?? labels.composerPlaceholder}
      labels={labels}
      onSendMessage={onSendMessage}
    />
  </section>
);

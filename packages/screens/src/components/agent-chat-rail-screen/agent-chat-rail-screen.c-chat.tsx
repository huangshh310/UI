"use client";

/**
 * AgentChatRailScreen 中央对话流与输入区部件：顶部上下文栏、带联网引用徽章的消息流及底部输入框。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  Mic,
  PanelRight,
  Plus,
  Sparkles,
} from "lucide-react";
import type { KeyboardEvent } from "react";
import { formatRailNumber } from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailCitation,
  AgentChatRailLabels,
  AgentChatRailMessage,
} from "./agent-chat-rail-screen.types.js";
import {
  railCitationPillClass,
  railCompactButtonClass,
  railComposerCardClass,
  railComposerTextareaClass,
  railScrollContainerClass,
  railSendButtonClass,
  railWebSearchToggleVariants,
} from "./agent-chat-rail-screen.variants.js";

export interface RailChatHeaderProps {
  title: string;
  projectName?: string;
  sourceCount: number;
  findingsOpen: boolean;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onToggleFindings: () => void;
}

export const RailChatHeader = ({
  title,
  projectName,
  sourceCount,
  findingsOpen,
  labels,
  formatValue,
  onToggleFindings,
}: RailChatHeaderProps) => (
  <header
    data-slot="agent-chat-rail-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 px-4"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
      {projectName && <span className="shrink-0 text-muted-foreground">{projectName}</span>}
      {projectName && (
        <span className="shrink-0 text-muted-foreground/60" aria-hidden="true">
          /
        </span>
      )}
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{title}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {sourceCount > 0 && (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {labels.citationsCountLabel(formatRailNumber(sourceCount, formatValue))}
        </span>
      )}
      <button
        type="button"
        aria-label={findingsOpen ? labels.closeFindingsLabel : labels.openFindingsLabel}
        aria-pressed={findingsOpen}
        onClick={onToggleFindings}
        className={railCompactButtonClass}
      >
        <PanelRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  </header>
);

const RailCitationBar = ({
  citations,
  selectedSourceId,
  onSelectSource,
}: {
  citations: readonly AgentChatRailCitation[];
  selectedSourceId: string;
  onSelectSource: (sourceId: string) => void;
}) => (
  <div className="mt-2.5 flex flex-wrap gap-1.5">
    {citations.map((citation) => {
      const selected = citation.sourceId === selectedSourceId;
      return (
        <button
          key={`${citation.sourceId}-${citation.index}`}
          type="button"
          aria-pressed={selected}
          onClick={() => onSelectSource(citation.sourceId)}
          className={cn(
            railCitationPillClass,
            selected && "bg-signal/10 text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]",
          )}
        >
          <FileText className="size-3 shrink-0 text-signal" aria-hidden="true" />
          <span className="font-mono text-[10px]">[{citation.index}]</span>
          <span className="max-w-44 truncate">{citation.label}</span>
        </button>
      );
    })}
  </div>
);

const RailMessageItem = ({
  message,
  selectedSourceId,
  labels,
  onSelectSource,
}: {
  message: AgentChatRailMessage;
  selectedSourceId: string;
  labels: AgentChatRailLabels;
  onSelectSource: (sourceId: string) => void;
}) => {
  if (message.role === "user") {
    return (
      <article data-role="user" className="flex flex-col items-end">
        <div className="box-border max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
          <p className="m-0 whitespace-pre-line">{message.content}</p>
        </div>
      </article>
    );
  }
  const hasCitations = Boolean(message.citations && message.citations.length > 0);
  return (
    <article data-role="assistant" className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="font-medium text-foreground">{labels.assistantRoleLabel}</span>
        {message.timestamp && <span className="text-[11px] tabular-nums">{message.timestamp}</span>}
      </div>
      {hasCitations && (
        <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
          <span>已完成联网检索 · 引用 {message.citations?.length ?? 0} 份来源</span>
        </div>
      )}
      <div className="w-full text-[13px] leading-[1.65] text-foreground">
        <p className="m-0 whitespace-pre-line">{message.content}</p>
        {hasCitations && message.citations && (
          <RailCitationBar
            citations={message.citations}
            selectedSourceId={selectedSourceId}
            onSelectSource={onSelectSource}
          />
        )}
      </div>
    </article>
  );
};

export interface RailMessageListProps {
  messages: readonly AgentChatRailMessage[];
  selectedSourceId: string;
  suggestedPrompts: readonly string[];
  labels: AgentChatRailLabels;
  onSelectSource: (sourceId: string) => void;
  onPickPrompt: (prompt: string) => void;
}

export const RailMessageList = ({
  messages,
  selectedSourceId,
  suggestedPrompts,
  labels,
  onSelectSource,
  onPickPrompt,
}: RailMessageListProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    data-slot="agent-chat-rail-messages"
    className={cn(railScrollContainerClass, "px-6 py-3")}
  >
    <div className="mx-auto flex max-w-[580px] flex-col gap-5">
      {messages.map((message) => (
        <RailMessageItem
          key={message.id}
          message={message}
          selectedSourceId={selectedSourceId}
          labels={labels}
          onSelectSource={onSelectSource}
        />
      ))}
      {suggestedPrompts.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPickPrompt(prompt)}
              className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-left text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
    </div>
  </div>
);

export interface RailComposerProps {
  value: string;
  webSearch: boolean;
  labels: AgentChatRailLabels;
  onChange: (value: string) => void;
  onToggleWebSearch: () => void;
  onSubmit: () => void;
}

interface RailComposerFooterProps {
  webSearch: boolean;
  canSubmit: boolean;
  labels: AgentChatRailLabels;
  onToggleWebSearch: () => void;
}

const RailComposerFooter = (p: RailComposerFooterProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <button
        type="button"
        aria-pressed={p.webSearch}
        onClick={p.onToggleWebSearch}
        className={railWebSearchToggleVariants({ active: p.webSearch })}
      >
        <Globe className="size-3.5" aria-hidden="true" />
        <span>{p.labels.webSearchToggle}</span>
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
        type="submit"
        disabled={!p.canSubmit}
        aria-label={p.labels.sendAction}
        className={railSendButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

export const RailComposer = (p: RailComposerProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      p.onSubmit();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        p.onSubmit();
      }}
      data-slot="agent-chat-rail-composer"
      className="shrink-0 bg-card px-6 pt-1 pb-4"
    >
      <div className={cn("mx-auto max-w-[580px]", railComposerCardClass)}>
        <textarea
          rows={2}
          value={p.value}
          onChange={(event) => p.onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={p.labels.composerPlaceholder}
          aria-label={p.labels.composerAriaLabel}
          className={railComposerTextareaClass}
        />
        <RailComposerFooter
          webSearch={p.webSearch}
          canSubmit={p.value.trim().length > 0}
          labels={p.labels}
          onToggleWebSearch={p.onToggleWebSearch}
        />
      </div>
    </form>
  );
};

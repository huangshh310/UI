"use client";

/**
 * AgentChatRailScreen 中央对话流与输入区部件：顶部上下文栏、带联网引用徽章的消息流及底部输入框。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, BookOpen, Globe, PanelRight } from "lucide-react";
import type { KeyboardEvent } from "react";
import { formatRailNumber } from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailCitation,
  AgentChatRailLabels,
  AgentChatRailMessage,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailBadgeVariants,
  railCitationPillClass,
  railCompactButtonClass,
  railComposerTextareaClass,
  railScrollContainerClass,
  railSendButtonClass,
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
    className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-4"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{title}</h2>
      {projectName && (
        <span className={agentChatRailBadgeVariants({ tone: "neutral" })}>{projectName}</span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {sourceCount > 0 && (
        <span className={agentChatRailBadgeVariants({ tone: "primary" })}>
          <BookOpen className="size-3" aria-hidden="true" />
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
          className={cn(railCitationPillClass, selected && "border-info/30 bg-info/12 text-info")}
        >
          <span className="font-mono text-[10px]">[{citation.index}]</span>
          <span className="max-w-44 truncate">{citation.label}</span>
          {citation.domain && <span className="text-muted-foreground">· {citation.domain}</span>}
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
  const isUser = message.role === "user";
  return (
    <article
      data-role={message.role}
      className={cn("flex flex-col gap-1", isUser ? "items-end" : "items-start")}
    >
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">
          {isUser ? labels.userRoleLabel : labels.assistantRoleLabel}
        </span>
        {message.timestamp && <span className="font-mono">{message.timestamp}</span>}
      </div>
      <div
        className={cn(
          "box-border max-w-[92%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed",
          isUser
            ? "bg-secondary text-foreground"
            : "border border-border bg-background/60 text-foreground",
        )}
      >
        <p className="m-0 whitespace-pre-line">{message.content}</p>
        {!isUser && message.citations && message.citations.length > 0 && (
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
    className={cn(railScrollContainerClass, "px-4 py-4")}
  >
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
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
              className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-card px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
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

const RailComposerFooter = ({
  webSearch,
  canSubmit,
  labels,
  onToggleWebSearch,
}: {
  webSearch: boolean;
  canSubmit: boolean;
  labels: AgentChatRailLabels;
  onToggleWebSearch: () => void;
}) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <button
      type="button"
      aria-pressed={webSearch}
      onClick={onToggleWebSearch}
      className={cn(
        "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        webSearch
          ? "border-info/30 bg-info/12 text-info"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      <Globe className="size-3.5" aria-hidden="true" />
      <span>{labels.webSearchToggle}</span>
    </button>
    <button type="submit" disabled={!canSubmit} className={railSendButtonClass}>
      <span>{labels.sendAction}</span>
      <ArrowUp className="size-3.5" aria-hidden="true" />
    </button>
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
      className="shrink-0 border-t border-border bg-card px-4 py-3"
    >
      <div className="mx-auto max-w-2xl rounded-xl border border-border bg-background/60 p-2 focus-within:border-ring/50">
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

"use client";

import { Check, MessageSquareText, Sparkles, X } from "lucide-react";
import {
  formatAgentMemoryCount,
  getAgentMemoryKindLabel,
  getAgentMemoryScopeLabel,
} from "./agent-memory-screen.a-model.js";
import type {
  AgentMemoryScreenLabels,
  AgentPendingMemoryItem,
} from "./agent-memory-screen.types.js";
import {
  agentMemoryKindBadgeVariants,
  agentMemoryPendingSectionClass,
  agentMemoryPrimaryBtnClass,
  agentMemoryScopeBadgeVariants,
  agentMemorySecondaryBtnClass,
} from "./agent-memory-screen.variants.js";

const AgentPendingMemoryMeta = ({
  item,
  labels,
  formatValue,
}: {
  item: AgentPendingMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentMemoryScopeBadgeVariants({ scope: item.scope })}>
        {getAgentMemoryScopeLabel(item.scope, labels)}
      </span>
      {item.kind && (
        <span className={agentMemoryKindBadgeVariants({ kind: item.kind })}>
          {getAgentMemoryKindLabel(item.kind, labels)}
        </span>
      )}
      {item.confidencePercent !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.confidenceLabel(formatAgentMemoryCount(item.confidencePercent, formatValue))}
        </span>
      )}
    </div>
    <p className="m-0 text-sm font-medium leading-snug text-foreground">{item.content}</p>
    {item.rationale && <p className="m-0 text-xs text-muted-foreground">{item.rationale}</p>}
    <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <MessageSquareText className="size-3 shrink-0" aria-hidden="true" />
        <span>
          {labels.sourceConversationPrefix}
          {item.sourceConversation}
        </span>
      </span>
      <span className="font-mono tabular-nums">{item.extractedAt}</span>
    </div>
  </div>
);

const AgentPendingMemoryCard = ({
  item,
  labels,
  formatValue,
  onApprove,
  onDismiss,
}: {
  item: AgentPendingMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onApprove: (memory: AgentPendingMemoryItem) => void;
  onDismiss: (memory: AgentPendingMemoryItem) => void;
}) => (
  <article
    data-slot="agent-memory-pending-item"
    data-memory-id={item.id}
    className="box-border flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 @[700px]:flex-row @[700px]:items-center"
  >
    <AgentPendingMemoryMeta item={item} labels={labels} formatValue={formatValue} />
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        aria-label={labels.dismissMemoryAriaLabel(item.content)}
        onClick={() => onDismiss(item)}
        className={agentMemorySecondaryBtnClass}
      >
        <X className="size-3.5" aria-hidden="true" />
        <span>{labels.dismissMemory}</span>
      </button>
      <button
        type="button"
        aria-label={labels.approveMemoryAriaLabel(item.content)}
        onClick={() => onApprove(item)}
        className={agentMemoryPrimaryBtnClass}
      >
        <Check className="size-3.5" aria-hidden="true" />
        <span>{labels.approveMemory}</span>
      </button>
    </div>
  </article>
);

export interface AgentMemoryPendingSectionProps {
  pendingMemories: readonly AgentPendingMemoryItem[];
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onApproveMemory: (memory: AgentPendingMemoryItem) => void;
  onDismissMemory: (memory: AgentPendingMemoryItem) => void;
}

export const AgentMemoryPendingSection = (props: AgentMemoryPendingSectionProps) => {
  if (props.pendingMemories.length === 0) return null;

  return (
    <section data-slot="agent-memory-pending-section" className={agentMemoryPendingSectionClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {props.labels.pendingHeading}
            </h2>
            <p className="m-0 text-xs text-muted-foreground">{props.labels.pendingSubtitle}</p>
          </div>
        </div>
        <span className="rounded-full bg-card px-2.5 py-0.5 font-mono text-[11px] font-semibold text-warning tabular-nums">
          {props.labels.pendingCountBadge(
            formatAgentMemoryCount(props.pendingMemories.length, props.formatValue),
          )}
        </span>
      </div>
      <div className="flex flex-col gap-2.5">
        {props.pendingMemories.map((item) => (
          <AgentPendingMemoryCard
            key={item.id}
            item={item}
            labels={props.labels}
            formatValue={props.formatValue}
            onApprove={props.onApproveMemory}
            onDismiss={props.onDismissMemory}
          />
        ))}
      </div>
    </section>
  );
};

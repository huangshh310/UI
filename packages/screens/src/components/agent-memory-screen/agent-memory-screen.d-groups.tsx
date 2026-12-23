"use client";

import { Clock, FileText, Trash2 } from "lucide-react";
import {
  formatAgentMemoryCount,
  getAgentMemoryKindLabel,
  getAgentMemoryScopeLabel,
  type AgentMemoryScopeGroup,
} from "./agent-memory-screen.a-model.js";
import type {
  AgentActiveMemoryItem,
  AgentMemoryScreenLabels,
} from "./agent-memory-screen.types.js";
import {
  agentMemoryDangerBtnClass,
  agentMemoryGroupCardClass,
  agentMemoryKindBadgeVariants,
  agentMemoryScopeBadgeVariants,
} from "./agent-memory-screen.variants.js";

const AgentActiveMemoryMeta = ({
  item,
  labels,
  formatValue,
}: {
  item: AgentActiveMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-card px-1.5 py-0.5 text-[10.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
      <FileText className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.sourceLabel}
        {item.source}
      </span>
    </span>
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.lastUsedLabel}
        {item.lastUsedAt}
      </span>
    </span>
    {item.usageCount !== undefined && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground tabular-nums">
        {labels.usageCountLabel(formatAgentMemoryCount(item.usageCount, formatValue))}
      </span>
    )}
  </div>
);

const AgentActiveMemoryRow = ({
  item,
  labels,
  formatValue,
  onDelete,
}: {
  item: AgentActiveMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onDelete: (memory: AgentActiveMemoryItem) => void;
}) => (
  <li
    data-slot="agent-memory-item"
    data-memory-id={item.id}
    className="box-border flex flex-col justify-between gap-2.5 border-b border-border/50 bg-card px-4 py-3 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/30 motion-reduce:transition-none @[640px]:flex-row @[640px]:items-start"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {item.kind && (
          <span className={agentMemoryKindBadgeVariants({ kind: item.kind })}>
            {getAgentMemoryKindLabel(item.kind, labels)}
          </span>
        )}
        <p className="m-0 text-[13px] font-medium leading-snug text-foreground">{item.content}</p>
      </div>
      <AgentActiveMemoryMeta item={item} labels={labels} formatValue={formatValue} />
    </div>
    <button
      type="button"
      aria-label={labels.deleteMemoryAriaLabel(item.content)}
      onClick={() => onDelete(item)}
      className={agentMemoryDangerBtnClass}
    >
      <Trash2 className="size-3" aria-hidden="true" />
      <span>{labels.deleteMemoryAction}</span>
    </button>
  </li>
);

export interface AgentMemoryGroupsProps {
  groups: readonly AgentMemoryScopeGroup[];
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onDeleteMemory: (memory: AgentActiveMemoryItem) => void;
}

export const AgentMemoryGroups = ({
  groups,
  labels,
  formatValue,
  onDeleteMemory,
}: AgentMemoryGroupsProps) => {
  if (groups.length === 0) {
    return (
      <p className="m-0 px-4 py-12 text-center text-xs text-muted-foreground">
        {labels.noMatchingMemories}
      </p>
    );
  }

  return (
    <div data-slot="agent-memory-groups" className="flex flex-col bg-card">
      {groups.map((group) => (
        <section
          key={group.scope}
          data-slot="agent-memory-scope-group"
          data-scope={group.scope}
          className={agentMemoryGroupCardClass}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-secondary/25 px-4 py-1.5">
            <h2 className="m-0 text-[11.5px] font-semibold text-foreground">
              {getAgentMemoryScopeLabel(group.scope, labels)}
            </h2>
            <span
              className={`${agentMemoryScopeBadgeVariants({ scope: group.scope })} font-mono tabular-nums`}
            >
              {labels.groupCountLabel(formatAgentMemoryCount(group.items.length, formatValue))}
            </span>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {group.items.map((item) => (
              <AgentActiveMemoryRow
                key={item.id}
                item={item}
                labels={labels}
                formatValue={formatValue}
                onDelete={onDeleteMemory}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

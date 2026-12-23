"use client";

/**
 * AgentInboxScreen 左侧待办列表栏：紧凑分段切换 + 细线扁平待办行（语义彩色小图标 + 未读信号蓝点）。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, GitFork, Layers, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { formatInboxCount } from "./agent-inbox-screen.a-model.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionSubmission,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";
import { inboxScrollAreaClass, inboxSegmentTabVariants } from "./agent-inbox-screen.variants.js";

type InboxSidebarFilter = "all" | "pending" | "done";

export interface InboxTodoSidebarProps {
  items: readonly AgentInboxDecisionItem[];
  activeIndex: number;
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  skippedIds: readonly string[];
  cleared: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelectIndex: (index: number) => void;
}

const InboxKindIcon = ({ item }: { item: AgentInboxDecisionItem }) => {
  if (item.kind === "variants") {
    return (
      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-palette-purple/12 text-palette-purple">
        <Layers className="size-3" aria-hidden="true" />
      </span>
    );
  }
  if (item.kind === "approval") {
    const toneClass =
      item.urgency === "critical"
        ? "bg-destructive/12 text-destructive"
        : "bg-warning/15 text-warning";
    return (
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px]",
          toneClass,
        )}
      >
        <ShieldAlert className="size-3" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-info/12 text-info">
      <GitFork className="size-3" aria-hidden="true" />
    </span>
  );
};

const InboxSidebarSegments = ({
  filter,
  totalCount,
  pendingCount,
  doneCount,
  formatValue,
  onFilterChange,
}: {
  filter: InboxSidebarFilter;
  totalCount: number;
  pendingCount: number;
  doneCount: number;
  formatValue?: (value: number) => string;
  onFilterChange: (next: InboxSidebarFilter) => void;
}) => {
  const tabs: readonly { id: InboxSidebarFilter; label: string; count: number }[] = [
    { id: "all", label: "全部", count: totalCount },
    { id: "pending", label: "待处理", count: pendingCount },
    { id: "done", label: "已处理", count: doneCount },
  ];
  return (
    <div className="shrink-0 border-b border-border/60 px-3 py-2">
      <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-secondary/60 p-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={inboxSegmentTabVariants({ active: filter === tab.id })}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {formatInboxCount(tab.count, formatValue)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

interface InboxTodoRowProps {
  item: AgentInboxDecisionItem;
  index: number;
  active: boolean;
  submitted: boolean;
  skipped: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}

const InboxTodoRow = ({
  item,
  index,
  active,
  submitted,
  skipped,
  labels,
  formatValue,
  onSelect,
}: InboxTodoRowProps) => (
  <button
    type="button"
    data-slot="agent-inbox-row"
    data-active={active ? "true" : "false"}
    onClick={onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 border-b border-border/50 px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      active ? "bg-secondary/65" : "bg-card hover:bg-secondary/35",
    )}
  >
    <InboxKindIcon item={item} />
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-xs font-medium text-foreground">
        {`${formatInboxCount(index + 1, formatValue)}. ${item.title}`}
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="truncate">{item.agentName}</span>
        {item.createdAt && (
          <span className="shrink-0 font-mono text-[10px] tabular-nums">{item.createdAt}</span>
        )}
        {!submitted && skipped && (
          <span className="shrink-0 rounded-[5px] bg-warning/15 px-1 py-0.5 text-[10px] leading-none font-medium text-warning">
            {labels.skippedTag}
          </span>
        )}
      </span>
    </span>
    {submitted ? (
      <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-success" aria-hidden="true" />
    ) : (
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
    )}
  </button>
);

export const InboxTodoSidebar = (props: InboxTodoSidebarProps) => {
  const [filter, setFilter] = useState<InboxSidebarFilter>("all");
  const doneCount = props.items.filter((item) => Object.hasOwn(props.submissions, item.id)).length;
  const pendingCount = props.items.length - doneCount;

  const entries = props.items
    .map((item, index) => ({ item, index, submitted: Object.hasOwn(props.submissions, item.id) }))
    .filter((entry) => {
      if (filter === "pending") return !entry.submitted;
      if (filter === "done") return entry.submitted;
      return true;
    });

  return (
    <aside
      data-slot="agent-inbox-sidebar"
      className="hidden w-[276px] shrink-0 flex-col border-r border-border/60 bg-card @[720px]:flex"
    >
      <InboxSidebarSegments
        filter={filter}
        totalCount={props.items.length}
        pendingCount={pendingCount}
        doneCount={doneCount}
        formatValue={props.formatValue}
        onFilterChange={setFilter}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={inboxScrollAreaClass}
      >
        {entries.length === 0 ? (
          <p className="m-0 px-3 py-6 text-center text-xs text-muted-foreground">暂无匹配事项</p>
        ) : (
          entries.map(({ item, index, submitted }) => (
            <InboxTodoRow
              key={item.id}
              item={item}
              index={index}
              active={!props.cleared && index === props.activeIndex}
              submitted={submitted}
              skipped={props.skippedIds.includes(item.id)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectIndex(index)}
            />
          ))
        )}
      </div>
    </aside>
  );
};

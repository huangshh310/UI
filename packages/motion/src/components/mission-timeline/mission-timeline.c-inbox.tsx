import { cn } from "@matt-ui/utils";
import { CheckCircle2, ChevronDown, Clock, Inbox, RotateCcw } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import type { LaneTask } from "../agent-lanes/index.js";
import { formatWaitClock, type TimelineInboxItem } from "./mission-timeline.a-model.js";
import type { MissionTimelineLabels, MissionTimelineSurface } from "./mission-timeline.types.js";
import { mtActionBtnClass, mtCardClass, mtInboxCardClass } from "./mission-timeline.variants.js";

interface InboxHandlers {
  onHoverAgent: (agentId: string | null) => void;
  onApprove: (task: LaneTask) => void;
  onReject: (task: LaneTask) => void;
  onRetry: (task: LaneTask) => void;
}

interface InboxItemTriggerProps {
  item: TimelineInboxItem;
  expanded: boolean;
  panelId: string;
  waitText: string;
  onToggle: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function InboxItemTrigger(p: InboxItemTriggerProps) {
  return (
    <button
      type="button"
      aria-expanded={p.expanded}
      aria-controls={p.panelId}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      className="m-0 flex w-full cursor-pointer appearance-none items-start gap-2 rounded-lg border-0 bg-transparent px-3 py-2.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          p.item.kind === "failed" ? "bg-destructive" : "bg-warning",
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-1.5">
          <span className="truncate text-xs font-medium text-foreground">{p.item.agent.name}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
            <Clock size={11} aria-hidden="true" />
            {p.waitText}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{p.item.title}</span>
      </span>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className={cn(
          "mt-0.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          p.expanded && "rotate-180",
        )}
      />
    </button>
  );
}

interface InboxActionsProps {
  item: TimelineInboxItem;
  inbox: TimelineNeedsInboxProps;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function InboxItemActions({ item, inbox, onKeyDown }: InboxActionsProps) {
  return (
    <div className="mt-2.5 flex justify-end gap-2">
      {item.kind === "failed" ? (
        <button
          type="button"
          className={mtActionBtnClass("primary")}
          onClick={() => inbox.onRetry(item.task)}
          onKeyDown={onKeyDown}
        >
          <RotateCcw size={12} aria-hidden="true" />
          {inbox.labels.retryTask}
        </button>
      ) : (
        <>
          <button
            type="button"
            className={mtActionBtnClass("secondary")}
            onClick={() => inbox.onReject(item.task)}
            onKeyDown={onKeyDown}
          >
            {inbox.labels.reject}
          </button>
          <button
            type="button"
            className={mtActionBtnClass("primary")}
            onClick={() => inbox.onApprove(item.task)}
            onKeyDown={onKeyDown}
          >
            {inbox.labels.approve}
          </button>
        </>
      )}
    </div>
  );
}

interface InboxItemPanelProps extends InboxActionsProps {
  panelId: string;
  waitText: string;
}

function InboxItemPanel({ item, inbox, panelId, waitText, onKeyDown }: InboxItemPanelProps) {
  const isFailed = item.kind === "failed";
  return (
    <div
      id={panelId}
      data-slot="mission-timeline-inbox-panel"
      className="border-0 border-t border-solid border-border/70 px-3 pt-2 pb-3"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
        <span
          className={cn(
            "rounded-sm px-1.5 py-0.5 font-medium",
            isFailed ? "bg-destructive-soft text-destructive" : "bg-warning-soft text-warning",
          )}
        >
          {isFailed ? inbox.labels.failedTag : inbox.labels.waitingTag}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {inbox.labels.waitingFor(waitText)}
        </span>
      </div>
      <p className="m-0 text-xs leading-5 text-muted-foreground">{item.description}</p>
      <InboxItemActions item={item} inbox={inbox} onKeyDown={onKeyDown} />
    </div>
  );
}

interface InboxItemCardProps {
  item: TimelineInboxItem;
  expanded: boolean;
  inbox: TimelineNeedsInboxProps;
  onToggle: () => void;
  onCollapse: () => void;
}

function InboxItemCard({ item, expanded, inbox, onToggle, onCollapse }: InboxItemCardProps) {
  const panelId = useId();
  const waitText = formatWaitClock(Math.max(0, inbox.clockNow - item.waitingSince));
  const highlighted = inbox.hoveredAgentId !== null && inbox.hoveredAgentId === item.agent.id;
  const dimmed = inbox.hoveredAgentId !== null && inbox.hoveredAgentId !== item.agent.id;
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Escape" || !expanded) return;
    event.preventDefault();
    onCollapse();
  };

  return (
    <div
      data-slot="mission-timeline-inbox-item"
      data-agent-id={item.agent.id}
      data-kind={item.kind}
      data-expanded={expanded ? "true" : "false"}
      data-highlighted={highlighted ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      className={mtInboxCardClass(item.kind, expanded, highlighted, dimmed)}
      onMouseEnter={() => inbox.onHoverAgent(item.agent.id)}
      onMouseLeave={() => inbox.onHoverAgent(null)}
    >
      <InboxItemTrigger
        item={item}
        expanded={expanded}
        panelId={panelId}
        waitText={waitText}
        onToggle={onToggle}
        onKeyDown={onKeyDown}
      />
      {expanded ? (
        <InboxItemPanel
          item={item}
          inbox={inbox}
          panelId={panelId}
          waitText={waitText}
          onKeyDown={onKeyDown}
        />
      ) : null}
    </div>
  );
}

interface InboxListProps {
  expandedId: string | null;
  inbox: TimelineNeedsInboxProps;
  onSelect: (id: string | null) => void;
}

function InboxList({ expandedId, inbox, onSelect }: InboxListProps) {
  if (inbox.items.length === 0) {
    return (
      <div
        data-slot="mission-timeline-inbox-empty"
        className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-xs text-muted-foreground"
      >
        <CheckCircle2 size={18} aria-hidden="true" className="text-success" />
        <span>{inbox.labels.inboxEmpty}</span>
      </div>
    );
  }
  return (
    <>
      {inbox.items.map((item) => {
        const isExpanded = expandedId === item.id;
        return (
          <InboxItemCard
            key={item.id}
            item={item}
            expanded={isExpanded}
            inbox={inbox}
            onToggle={() => onSelect(isExpanded ? null : item.id)}
            onCollapse={() => onSelect(null)}
          />
        );
      })}
    </>
  );
}

export interface TimelineNeedsInboxProps extends InboxHandlers {
  surface: MissionTimelineSurface;
  items: readonly TimelineInboxItem[];
  clockNow: number;
  hoveredAgentId: string | null;
  labels: MissionTimelineLabels;
}

export function TimelineNeedsInbox(props: TimelineNeedsInboxProps) {
  const [selectedId, setSelectedId] = useState<string | null | undefined>(undefined);
  const expandedId =
    selectedId === null
      ? null
      : selectedId !== undefined && props.items.some((item) => item.id === selectedId)
        ? selectedId
        : (props.items[0]?.id ?? null);
  const count = props.items.length;

  return (
    <aside
      aria-label={props.labels.inboxTitle}
      data-slot="mission-timeline-inbox"
      className={mtCardClass(props.surface, "flex min-h-[324px] flex-col overflow-hidden")}
    >
      <div className="flex min-h-12 items-center justify-between gap-2 border-0 border-b border-solid border-border px-3.5 py-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          <Inbox size={14} aria-hidden="true" className="text-warning" />
          {props.labels.inboxTitle}
        </span>
        <span
          data-slot="mission-timeline-inbox-count"
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-medium tabular-nums",
            count > 0 ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground",
          )}
        >
          {count}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <InboxList expandedId={expandedId} inbox={props} onSelect={setSelectedId} />
      </div>
    </aside>
  );
}

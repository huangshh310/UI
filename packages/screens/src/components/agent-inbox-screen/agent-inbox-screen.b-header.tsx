"use client";

/**
 * AgentInboxScreen 顶部队列进度指示与上一题/下一题切换栏。
 */
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { formatInboxCount, resolveQueueDotState } from "./agent-inbox-screen.a-model.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionSubmission,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";
import {
  agentInboxQueueDotVariants,
  inboxSecondaryButtonClass,
} from "./agent-inbox-screen.variants.js";

export interface InboxHeaderBarProps {
  navLabel: string;
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  items: readonly AgentInboxDecisionItem[];
  activeIndex: number;
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  skippedIds: readonly string[];
  cleared: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelectIndex: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
}

const InboxTitleSection = ({
  title,
  subtitle,
  orchestratorName,
  remaining,
  total,
  labels,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  remaining: number;
  total: number;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-info/12 text-info">
      <Inbox className="size-3.5" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{title}</h2>
      {orchestratorName && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {orchestratorName}
        </span>
      )}
      <p className="m-0 truncate font-mono text-[11px] text-muted-foreground tabular-nums">
        {subtitle ? `${subtitle} · ` : ""}
        {labels.remainingSummary(
          formatInboxCount(remaining, formatValue),
          formatInboxCount(total, formatValue),
        )}
      </p>
    </div>
  </div>
);

const InboxProgressDots = ({
  items,
  activeIndex,
  submissions,
  skippedIds,
  cleared,
  labels,
  formatValue,
  onSelectIndex,
}: Pick<
  InboxHeaderBarProps,
  | "items"
  | "activeIndex"
  | "submissions"
  | "skippedIds"
  | "cleared"
  | "labels"
  | "formatValue"
  | "onSelectIndex"
>) => (
  <div className="ml-1 flex items-center gap-1">
    {items.map((item, idx) => (
      <button
        key={item.id}
        type="button"
        aria-label={labels.queueItemAriaLabel(formatInboxCount(idx + 1, formatValue), item.title)}
        aria-current={!cleared && idx === activeIndex ? "step" : undefined}
        onClick={() => onSelectIndex(idx)}
        className={agentInboxQueueDotVariants({
          state: cleared
            ? "submitted"
            : resolveQueueDotState(idx, activeIndex, item.id, submissions, skippedIds),
        })}
      />
    ))}
  </div>
);

const InboxQueueControls = (
  props: Omit<InboxHeaderBarProps, "title" | "subtitle" | "orchestratorName">,
) => {
  const total = props.items.length;
  const currentNum = props.cleared ? total : Math.min(total, props.activeIndex + 1);
  return (
    <nav aria-label={props.navLabel} className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1.5 rounded-md bg-secondary/60 px-2 py-1">
        <span
          data-slot="agent-inbox-progress"
          className="font-mono text-[11px] font-semibold text-foreground tabular-nums"
        >
          {props.labels.progressSummary(
            formatInboxCount(currentNum, props.formatValue),
            formatInboxCount(total, props.formatValue),
          )}
        </span>
        <InboxProgressDots
          items={props.items}
          activeIndex={props.activeIndex}
          submissions={props.submissions}
          skippedIds={props.skippedIds}
          cleared={props.cleared}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectIndex={props.onSelectIndex}
        />
      </div>
      <button
        type="button"
        disabled={props.cleared || props.activeIndex <= 0}
        onClick={props.onPrevious}
        className={inboxSecondaryButtonClass}
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        {props.labels.previousItem}
      </button>
      <button
        type="button"
        disabled={props.cleared || props.activeIndex >= total - 1}
        onClick={props.onNext}
        className={inboxSecondaryButtonClass}
      >
        {props.labels.nextItem}
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </nav>
  );
};

export const InboxHeaderBar = (props: InboxHeaderBarProps) => {
  const remaining = Math.max(0, props.items.length - Object.keys(props.submissions).length);
  return (
    <header
      data-slot="agent-inbox-header"
      className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <InboxTitleSection
        title={props.title}
        subtitle={props.subtitle}
        orchestratorName={props.orchestratorName}
        remaining={remaining}
        total={props.items.length}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <InboxQueueControls
        navLabel={props.navLabel}
        items={props.items}
        activeIndex={props.activeIndex}
        submissions={props.submissions}
        skippedIds={props.skippedIds}
        cleared={props.cleared}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectIndex={props.onSelectIndex}
        onPrevious={props.onPrevious}
        onNext={props.onNext}
      />
    </header>
  );
};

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
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Inbox className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{title}</h2>
        {orchestratorName && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {orchestratorName}
          </span>
        )}
      </div>
      <p className="m-0 truncate text-xs text-muted-foreground">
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
    <nav aria-label={props.navLabel} className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5">
        <span
          data-slot="agent-inbox-progress"
          className="font-mono text-xs font-semibold text-foreground tabular-nums"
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
      className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3"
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

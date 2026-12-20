"use client";

import { cn } from "@matt-ui/utils";
import { useId, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { DEFAULT_AGENT_ACTIVITY_LOG_LABELS } from "./agent-activity-log.labels.js";
import { ActivityRail, activityLanes } from "./agent-activity-log.rail.js";
import { ActivityRow } from "./agent-activity-log.row.js";
import type {
  AgentActivityLogBaseProps,
  AgentActivityLogData,
  AgentActivityLogLabels,
  AgentActivityLogProps,
} from "./agent-activity-log.types.js";
import { ACTIVITY_STYLES, agentActivityLogVariants } from "./agent-activity-log.variants.js";

const defaultClock = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const defaultFormatDate = (at: Date) => defaultClock.format(at);

function nativeDivProps<TSource>(props: AgentActivityLogProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    task: _task,
    onAnswer: _onAnswer,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const useFollowLog = () => {
  const viewport = useRef<HTMLElement>(null);
  const following = useRef(true);
  useLayoutEffect(() => {
    const el = viewport.current;
    const content = el?.firstElementChild;
    if (!el || !content) return;
    const refresh = () => {
      const distance = el.scrollHeight - el.clientHeight - el.scrollTop;
      el.toggleAttribute("data-above", el.scrollTop > 1);
      el.toggleAttribute("data-below", distance > 1);
      following.current = distance <= 12;
    };
    const follow = () => {
      if (following.current) el.scrollTop = el.scrollHeight;
      refresh();
    };
    follow();
    el.addEventListener("scroll", refresh, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(follow);
    observer?.observe(content);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", refresh);
    };
  }, []);
  return viewport;
};

interface ActivityListProps {
  data: AgentActivityLogData;
  onAnswer: AgentActivityLogBaseProps["onAnswer"];
  formatDate: (at: Date) => string;
  labels: AgentActivityLogLabels;
}

const ActivityList = ({ data, onAnswer, formatDate, labels }: ActivityListProps) => {
  const listRef = useRef<HTMLOListElement>(null);
  const { entries, agents } = data;
  const layout = useMemo(() => activityLanes(entries), [entries]);
  const byId = useMemo(() => new Map(agents?.map((agent) => [agent.id, agent])), [agents]);
  const slots = layout.width + 1;
  return (
    <div
      data-slot="activity-list"
      className="relative"
      style={{ "--activity-step": `min(14px, ${24 / slots}cqi)` } as CSSProperties}
    >
      <ol
        ref={listRef}
        className="relative z-10 m-0 list-none p-0"
        style={{ paddingLeft: `calc(${slots} * var(--activity-step))` }}
      >
        {entries.map((entry, index) => (
          <ActivityRow
            key={entry.id}
            entry={entry}
            agent={entry.agent ? byId.get(entry.agent) : undefined}
            group={entries[index - 1]?.group === entry.group ? undefined : entry.group}
            indent={slots - (layout.lanes[index] ?? 0)}
            formatDate={formatDate}
            onAnswer={onAnswer}
            labels={labels}
          />
        ))}
      </ol>
      <ActivityRail listRef={listRef} layout={layout} />
    </div>
  );
};

interface ActivityHeaderProps {
  title: ReactNode;
  task: ReactNode;
  status: DataStatus;
  entries: AgentActivityLogData["entries"];
  labels: AgentActivityLogLabels;
}

const ActivityHeader = ({ title, task, status, entries, labels }: ActivityHeaderProps) => {
  const working =
    status === "success" &&
    entries.some((entry) => entry.status === "running" && entry.kind !== "error");
  return (
    <div
      data-slot="activity-header"
      className="flex min-w-0 items-center gap-2 border-b border-solid border-border px-4 py-3.5 text-[13px]"
    >
      <span className="truncate font-semibold text-foreground">{title}</span>
      {task && (
        <span className="hidden min-w-0 truncate text-muted-foreground @sm:block">{task}</span>
      )}
      {status === "success" && (
        <output
          aria-live="polite"
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
        >
          {working ? (
            <>
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-info motion-safe:animate-pulse"
              />
              {labels.running}
            </>
          ) : (
            labels.recordCount(entries.length)
          )}
        </output>
      )}
    </div>
  );
};

const mergeLabels = (custom?: Partial<AgentActivityLogLabels>): AgentActivityLogLabels => ({
  ...DEFAULT_AGENT_ACTIVITY_LOG_LABELS,
  ...custom,
  kinds: { ...DEFAULT_AGENT_ACTIVITY_LOG_LABELS.kinds, ...custom?.kinds },
});

const regionName = (title: ReactNode, task: ReactNode, fallback: string, instance: string) => {
  const titleText = typeof title === "string" ? title : fallback;
  const taskText = typeof task === "string" ? task : "";
  return `${taskText ? `${titleText} · ${taskText}` : titleText} ${instance}`;
};

interface ViewportProps {
  viewport: ReturnType<typeof useFollowLog>;
  ariaLabel: string;
  props: AgentActivityLogBaseProps;
  status: DataStatus;
  data: AgentActivityLogData | undefined;
  labels: AgentActivityLogLabels;
}

const ActivityViewport = ({ viewport, ariaLabel, props, status, data, labels }: ViewportProps) => (
  <section
    ref={viewport}
    aria-label={ariaLabel}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    data-slot="activity-viewport"
    className="max-h-[27.5rem] overflow-x-hidden overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin]"
  >
    <div className="pt-0.5 pr-4 pb-4 pl-5">
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && (
          <ActivityList
            data={data}
            formatDate={props.formatDate ?? defaultFormatDate}
            onAnswer={props.onAnswer}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  </section>
);

export function AgentActivityLog<TSource = AgentActivityLogData>(
  props: AgentActivityLogProps<TSource>,
) {
  const data = useAdaptedData(props);
  const entries = data?.entries ?? [];
  const status = resolveDataStatus(props.status, !data || entries.length === 0);
  const labels = useMemo(() => mergeLabels(props.labels), [props.labels]);
  const title = props.title ?? labels.defaultTitle;
  const viewport = useFollowLog();
  const instance = useId();
  const ariaLabel = regionName(title, props.task, labels.defaultTitle, instance);

  return (
    <div
      data-slot="agent-activity-log"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentActivityLogVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <ActivityHeader
        title={title}
        task={props.task}
        status={status}
        entries={entries}
        labels={labels}
      />
      <ActivityViewport
        viewport={viewport}
        ariaLabel={ariaLabel}
        props={props}
        status={status}
        data={data}
        labels={labels}
      />
      <style>{ACTIVITY_STYLES}</style>
    </div>
  );
}

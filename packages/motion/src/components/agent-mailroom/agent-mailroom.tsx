"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { MailroomBoard } from "./agent-mailroom.board.js";
import { MailroomDialog } from "./agent-mailroom.dialog.js";
import { MailroomLines } from "./agent-mailroom.lines.js";
import {
  DEFAULT_AGENT_MAILROOM_LABELS,
  dispatcherAnnouncement,
  partitionMail,
  resolveDispatcher,
} from "./agent-mailroom.model.js";
import { DispatcherCard, InboxCard, YouCard } from "./agent-mailroom.top.js";
import type {
  AgentMailroomBaseProps,
  AgentMailroomData,
  AgentMailroomLabels,
  AgentMailroomProps,
  MailroomDispatcher,
  MailroomMail,
  MailroomTeam,
} from "./agent-mailroom.types.js";
import { mailroomStates } from "./agent-mailroom.variants.js";

function nativeSectionProps<TSource>(props: AgentMailroomProps<TSource>) {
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
    limit: _limit,
    selectedMailId: _selectedMailId,
    defaultSelectedMailId: _defaultSelectedMailId,
    onSelectedMailIdChange: _onSelectedMailIdChange,
    onMailSelect: _onMailSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useNarrow(root: RefObject<HTMLElement | null>): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const sync = () => {
      const width = host.getBoundingClientRect().width;
      if (width > 0) setNarrow(width < 640);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, [root]);
  return narrow;
}

function useMailSelection(
  mail: MailroomMail[],
  props: Pick<
    AgentMailroomBaseProps,
    "selectedMailId" | "defaultSelectedMailId" | "onSelectedMailIdChange" | "onMailSelect"
  >,
) {
  const controlled = props.selectedMailId !== undefined;
  const [innerId, setInnerId] = useState<string | null>(props.defaultSelectedMailId ?? null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const activeId = controlled ? props.selectedMailId : innerId;
  const selectedItem = useMemo(
    () => (activeId ? mail.find((item) => item.id === activeId) : undefined),
    [mail, activeId],
  );
  const open = useCallback(
    (item: MailroomMail, trigger: HTMLElement) => {
      triggerRef.current = trigger;
      if (!controlled) setInnerId(item.id);
      props.onSelectedMailIdChange?.(item.id);
      props.onMailSelect?.(item);
    },
    [controlled, props],
  );
  const close = useCallback(() => {
    triggerRef.current?.focus();
    triggerRef.current = null;
    if (!controlled) setInnerId(null);
    props.onSelectedMailIdChange?.(null);
    props.onMailSelect?.(null);
  }, [controlled, props]);
  return { selectedItem, open, close };
}

interface TopRowProps {
  narrow: boolean;
  limit: number;
  dispatcher: MailroomDispatcher;
  teams: MailroomTeam[];
  buckets: ReturnType<typeof partitionMail>;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: (item: MailroomMail, trigger: HTMLElement) => void;
}

function MailroomTopRow({
  narrow,
  limit,
  dispatcher,
  teams,
  buckets,
  labels,
  formatValue,
  onOpen,
}: TopRowProps) {
  return (
    <div
      data-slot="agent-mailroom-top"
      className={cn(
        "relative z-2 grid gap-4",
        narrow
          ? "grid-cols-1"
          : "grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.95fr)] items-start gap-6",
      )}
    >
      <div className={cn("min-w-0", narrow ? "order-2" : "order-1")}>
        <InboxCard
          items={buckets.inbox}
          limit={limit}
          labels={labels}
          formatValue={formatValue}
          onOpen={onOpen}
        />
      </div>
      <div className={cn("min-w-0", narrow ? "order-1" : "order-2")}>
        <DispatcherCard
          dispatcher={dispatcher}
          active={buckets.active}
          recent={buckets.recent}
          teams={teams}
          labels={labels}
          onOpen={onOpen}
        />
      </div>
      <div className={cn("min-w-0", narrow ? "order-3" : "order-3")}>
        <YouCard items={buckets.you} labels={labels} formatValue={formatValue} onOpen={onOpen} />
      </div>
    </div>
  );
}

function MailroomContent(props: {
  root: RefObject<HTMLElement | null>;
  data: AgentMailroomData;
  baseProps: AgentMailroomBaseProps;
  labels: AgentMailroomLabels;
}) {
  const { root, data, baseProps, labels } = props;
  const narrow = useNarrow(root);
  const dispatcher = resolveDispatcher(data.dispatcher, labels);
  const buckets = useMemo(() => partitionMail(data.mail, data.teams), [data.mail, data.teams]);
  const { selectedItem, open, close } = useMailSelection(data.mail, baseProps);

  return (
    <>
      <MailroomLines root={root} teams={data.teams} active={buckets.active} narrow={narrow} />
      <MailroomTopRow
        narrow={narrow}
        limit={baseProps.limit ?? 3}
        dispatcher={dispatcher}
        teams={data.teams}
        buckets={buckets}
        labels={labels}
        formatValue={baseProps.formatValue}
        onOpen={open}
      />
      <div className="relative z-2">
        <MailroomBoard
          teams={data.teams}
          byTeam={buckets.byTeam}
          narrow={narrow}
          labels={labels}
          formatValue={baseProps.formatValue}
          onOpen={open}
        />
      </div>
      {selectedItem ? (
        <MailroomDialog
          item={selectedItem}
          teams={data.teams}
          dispatcher={dispatcher}
          labels={labels}
          onClose={close}
        />
      ) : null}
      <span aria-live="polite" className="sr-only">
        {dispatcherAnnouncement(buckets.active, data.teams, labels)}
      </span>
    </>
  );
}

export function AgentMailroom<TSource = AgentMailroomData>(props: AgentMailroomProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.mail.length === 0 && data.teams.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_MAILROOM_LABELS, ...props.labels }),
    [props.labels],
  );
  const root = useRef<HTMLElement>(null);
  const titleId = useId();
  const heading = props.title ?? labels.defaultTitle;

  return (
    <article
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-mailroom"
      data-status={status}
      className={cn(mailroomStates.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <header data-slot="agent-mailroom-header" className="relative z-2 flex items-center gap-2">
        <h2 id={titleId} className="m-0 text-sm font-semibold tracking-[-0.01em] text-foreground">
          {heading}
        </h2>
      </header>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {data ? (
          <MailroomContent root={root} data={data} baseProps={props} labels={labels} />
        ) : null}
      </DataState>
    </article>
  );
}

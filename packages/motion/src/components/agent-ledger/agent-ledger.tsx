"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useState } from "react";
import { LedgerHeader, LedgerList } from "./agent-ledger.list.js";
import {
  DEFAULT_AGENT_LEDGER_LABELS,
  ledgerDependents,
  ledgerRedoClosure,
  ledgerRelativeTime,
  ledgerUndoClosure,
  sortLedgerEntries,
} from "./agent-ledger.model.js";
import type { LedgerRowView } from "./agent-ledger.row.js";
import type {
  AgentLedgerBaseProps,
  AgentLedgerData,
  AgentLedgerLabels,
  AgentLedgerProps,
  LedgerEntry,
} from "./agent-ledger.types.js";
import { ledgerStates } from "./agent-ledger.variants.js";

const EMPTY_ENTRIES: readonly LedgerEntry[] = [];

function nativeArticleProps<TSource>(props: AgentLedgerProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    agent: _agent,
    now: _now,
    undone: _undone,
    defaultUndone: _defaultUndone,
    onUndoneChange: _onUndoneChange,
    onUndo: _onUndo,
    onRedo: _onRedo,
    pointAt: _pointAt,
    defaultPointAt: _defaultPointAt,
    onPointAtChange: _onPointAtChange,
    formatDate: _formatDate,
    title: _title,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useLedgerUndone(
  entries: readonly LedgerEntry[],
  props: Pick<
    AgentLedgerBaseProps,
    "undone" | "defaultUndone" | "onUndoneChange" | "onUndo" | "onRedo"
  >,
) {
  const controlled = props.undone !== undefined;
  const [innerUndone, setInnerUndone] = useState<readonly string[]>(props.defaultUndone ?? []);
  const undoneIds = controlled ? props.undone! : innerUndone;
  const undoneSet = useMemo(() => new Set(undoneIds), [undoneIds]);

  const handleUndo = (id: string) => {
    const closure = ledgerUndoClosure(entries, id);
    if (closure.length === 0) return;
    const ids = closure.map((item) => item.id);
    const nextUndone = [...new Set([...undoneIds, ...ids])];
    if (!controlled) setInnerUndone(nextUndone);
    props.onUndoneChange?.(nextUndone);
    props.onUndo?.(ids);
  };
  const handleRedo = (id: string) => {
    const closure = ledgerRedoClosure(entries, id, undoneSet);
    if (closure.length === 0) return;
    const ids = closure.map((item) => item.id);
    const drop = new Set(ids);
    const nextUndone = undoneIds.filter((item) => !drop.has(item));
    if (!controlled) setInnerUndone(nextUndone);
    props.onUndoneChange?.(nextUndone);
    props.onRedo?.(ids);
  };
  return { undoneSet, handleUndo, handleRedo };
}

function useLedgerCascade(
  entries: readonly LedgerEntry[],
  undoneSet: ReadonlySet<string>,
  pointed: string | null | undefined,
): ReadonlySet<string> | null {
  return useMemo(() => {
    if (!pointed) return null;
    const isUndone = entries.some((item) => item.id === pointed && undoneSet.has(item.id));
    if (isUndone) {
      const closure = ledgerRedoClosure(entries, pointed, undoneSet);
      return closure.length > 0 ? new Set(closure.map((item) => item.id)) : null;
    }
    const entry = entries.find((item) => item.id === pointed);
    if (!entry) return null;
    return new Set([pointed, ...ledgerDependents(entries, pointed).map((item) => item.id)]);
  }, [entries, pointed, undoneSet]);
}

function useLedgerTime(now: number | undefined, active: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !active) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, active]);
  return now ?? time;
}

function useLedgerPoint(
  pointAt: string | null | undefined,
  defaultPointAt: string | null | undefined,
  onPointAtChange: ((id: string | null) => void) | undefined,
) {
  const [innerPoint, setInnerPoint] = useState<string | null>(defaultPointAt ?? null);
  const controlled = pointAt !== undefined;
  const pointed = controlled ? pointAt : innerPoint;
  const setPointed = (id: string | null) => {
    if (!controlled) setInnerPoint(id);
    onPointAtChange?.(id);
  };
  return { pointed, setPointed };
}

function buildLedgerView(props: AgentLedgerBaseProps, labels: AgentLedgerLabels): LedgerRowView {
  const formatDate =
    props.formatDate ?? ((at: number, now: number) => ledgerRelativeTime(at, now, labels));
  return {
    labels,
    formatDate,
    canUndo: Boolean(props.onUndo || props.onUndoneChange),
    canRedo: Boolean(props.onRedo || props.onUndoneChange),
  };
}

function useLedgerState<TSource>(props: AgentLedgerProps<TSource>) {
  const adapted = useAdaptedData(props);
  const entries = adapted ?? EMPTY_ENTRIES;
  const status: DataStatus = resolveDataStatus(props.status, entries.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_LEDGER_LABELS, ...props.labels }),
    [props.labels],
  );
  const sorted = useMemo(() => sortLedgerEntries(entries), [entries]);
  const clock = useLedgerTime(props.now, status === "success");
  const { undoneSet, handleUndo, handleRedo } = useLedgerUndone(entries, props);
  const { pointed, setPointed } = useLedgerPoint(
    props.pointAt,
    props.defaultPointAt,
    props.onPointAtChange,
  );
  const cascade = useLedgerCascade(entries, undoneSet, pointed);
  const undoneCount = entries.filter((entry) => undoneSet.has(entry.id)).length;
  const resolvedTitle = props.title ?? labels.title;
  const listLabel = typeof resolvedTitle === "string" ? resolvedTitle : labels.listLabel;
  return {
    resolvedTitle,
    total: entries.length,
    status,
    labels,
    undoneCount,
    listProps: {
      listLabel,
      sorted,
      entries,
      now: clock,
      undoneSet,
      cascade,
      pointedId: pointed ?? null,
      view: buildLedgerView(props, labels),
      onUndo: (id: string) => {
        setPointed(null);
        handleUndo(id);
      },
      onRedo: (id: string) => {
        setPointed(null);
        handleRedo(id);
      },
      onPoint: setPointed,
    },
  };
}

export function AgentLedger<TSource = AgentLedgerData>(props: AgentLedgerProps<TSource>) {
  const state = useLedgerState(props);
  const titleId = useId();
  return (
    <article
      {...nativeArticleProps(props)}
      aria-labelledby={titleId}
      aria-busy={state.status === "loading" || undefined}
      data-slot="agent-ledger"
      data-status={state.status}
      className={cn(ledgerStates.shell, props.className)}
    >
      <LedgerHeader
        titleId={titleId}
        title={state.resolvedTitle}
        agent={props.agent}
        total={state.total}
        undone={state.undoneCount}
        labels={state.labels}
        showCounts={state.status === "success"}
      />
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={4}
        className="p-4"
      >
        <LedgerList {...state.listProps} />
      </DataState>
    </article>
  );
}

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { RotateCcw, RotateCw, ScrollText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

export function ledgerInitial(entry: LedgerEntry): string {
  return entry.system.slice(0, 1).toUpperCase();
}

export const ledgerStates = {
  shell:
    "@container w-full max-w-[680px] overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
  header: "flex items-center gap-2.5 px-4 py-2.5",
  headerIcon:
    "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4",
  list: "m-0 flex list-none flex-col gap-0.5 p-1.5 pt-0",
  row: "group/row relative grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/40 focus-within:bg-muted/40 @max-[420px]:grid-cols-[22px_minmax(0,1fr)_auto] @max-[420px]:gap-x-2 @max-[420px]:px-1.5",
  icon: "flex size-7 items-center justify-center [&_svg]:size-4 @max-[420px]:size-[22px] @max-[420px]:[&_svg]:size-3.5",
  action: "text-[13px] font-medium text-foreground",
  target: "ml-1.5 text-[13px] text-muted-foreground",
  change: "mt-1 flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-xs text-muted-foreground",
  badge: "inline-flex h-6 shrink-0 items-center rounded-md px-1.5 text-xs font-medium",
  infoBadge: "bg-info/10 text-info",
  warningBadge: "bg-warning/10 text-warning",
  mutedBadge: "bg-muted text-muted-foreground",
  dimmed: "opacity-50",
};
export interface LedgerEntry {
  id: string;
  action: string;
  target?: string;
  system: string;
  icon?: ReactNode;
  at: number;
  change?: readonly [before: string, after: string];
  detail?: string;
  reversible?: boolean;
  dependsOn?: readonly string[];
}

export type AgentLedgerItem = LedgerEntry;

export type AgentLedgerData = readonly LedgerEntry[];

export interface AgentLedgerLabels extends DataStateLabels {
  title: string;
  listLabel: string;
  totalCount: (count: number) => string;
  undoneCount: (count: number) => string;
  changedTo: string;
  undo: string;
  redo: string;
  undoLabel: (name: string, dependentCount: number) => string;
  redoLabel: (name: string) => string;
  badgeUndone: string;
  badgeIrreversible: string;
  badgeCascadeUndo: string;
  justNow: string;
  secondsAgo: (seconds: number) => string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface AgentLedgerBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  agent?: ReactNode;
  now?: number;
  undone?: readonly string[];
  defaultUndone?: readonly string[];
  onUndoneChange?: (ids: string[]) => void;
  onUndo?: (ids: string[]) => void;
  onRedo?: (ids: string[]) => void;
  pointAt?: string | null;
  defaultPointAt?: string | null;
  onPointAtChange?: (id: string | null) => void;
  formatDate?: (at: number, now: number) => string;
  title?: ReactNode;
  labels?: Partial<AgentLedgerLabels>;
}

export type AgentLedgerProps<TSource = AgentLedgerData> = AgentLedgerBaseProps &
  DataSourceProps<AgentLedgerData, TSource>;
function LedgerHeader(props: {
  titleId: string;
  title: ReactNode;
  agent?: ReactNode;
  total: number;
  undone: number;
  labels: AgentLedgerLabels;
  showCounts: boolean;
}) {
  return (
    <header data-slot="agent-ledger-header" className={ledgerStates.header}>
      <span className={ledgerStates.headerIcon}>
        <ScrollText aria-hidden="true" />
      </span>
      <h2
        id={props.titleId}
        className="shrink-0 text-sm font-semibold whitespace-nowrap text-foreground"
      >
        {props.title}
      </h2>
      {props.agent ? (
        <span className="min-w-0 truncate text-[13px] text-muted-foreground @max-[420px]:hidden">
          {props.agent}
        </span>
      ) : null}
      {props.showCounts && (
        <span className="ml-auto flex shrink-0 items-center gap-2 text-xs tabular-nums text-muted-foreground">
          <span>{props.labels.totalCount(props.total)}</span>
          {props.undone > 0 ? <span>{props.labels.undoneCount(props.undone)}</span> : null}
        </span>
      )}
    </header>
  );
}

interface LedgerListProps {
  listLabel: string;
  sorted: readonly LedgerEntry[];
  entries: readonly LedgerEntry[];
  now: number;
  undoneSet: ReadonlySet<string>;
  cascade: ReadonlySet<string> | null;
  pointedId: string | null;
  view: LedgerRowView;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onPoint: (id: string | null) => void;
}

function LedgerList(props: LedgerListProps) {
  return (
    <ol data-slot="agent-ledger-list" aria-label={props.listLabel} className={ledgerStates.list}>
      {props.sorted.map((entry) => {
        const dependents = ledgerDependents(props.entries, entry.id).filter(
          (item) => item.reversible !== false,
        );
        const inCascade = props.cascade !== null && props.cascade.has(entry.id);
        const blockedPreview =
          inCascade && entry.reversible === false && props.pointedId !== entry.id;
        return (
          <LedgerRow
            key={entry.id}
            entry={entry}
            now={props.now}
            view={props.view}
            state={{
              undone: props.undoneSet.has(entry.id),
              blocked:
                ledgerDependencyUndone(props.entries, entry, props.undoneSet) || blockedPreview,
              pointed: inCascade,
              origin: props.pointedId === entry.id,
              dependentCount: dependents.length,
            }}
            onUndo={props.onUndo}
            onRedo={props.onRedo}
            onPoint={props.onPoint}
          />
        );
      })}
    </ol>
  );
}
export const DEFAULT_AGENT_LEDGER_LABELS: AgentLedgerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无变更记录",
  title: "变更账簿",
  listLabel: "变更账簿",
  totalCount: (count) => `${count} 项变更`,
  undoneCount: (count) => `· ${count} 项已撤销`,
  changedTo: "改为",
  undo: "撤销",
  redo: "重做",
  undoLabel: (name, dependentCount) =>
    dependentCount > 0 ? `撤销：${name}，还影响 ${dependentCount} 项` : `撤销：${name}`,
  redoLabel: (name) => `重做：${name}`,
  badgeUndone: "已撤销",
  badgeIrreversible: "不可撤销",
  badgeCascadeUndo: "也会撤销",
  justNow: "刚刚",
  secondsAgo: (seconds) => `${seconds} 秒前`,
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
};

function sortLedgerEntries(entries: readonly LedgerEntry[]): LedgerEntry[] {
  // oxlint-disable-next-line unicorn/no-array-sort
  return [...entries].sort((a, b) => b.at - a.at);
}

function ledgerDependents(entries: readonly LedgerEntry[], id: string): LedgerEntry[] {
  const result: LedgerEntry[] = [];
  const seen = new Set<string>([id]);
  let wave = new Set<string>([id]);
  while (wave.size > 0) {
    const next = new Set<string>();
    for (const entry of entries) {
      if (seen.has(entry.id) || !entry.dependsOn) continue;
      if (entry.dependsOn.some((dep) => wave.has(dep))) {
        seen.add(entry.id);
        next.add(entry.id);
        result.push(entry);
      }
    }
    wave = next;
  }
  return result;
}

function ledgerUndoClosure(entries: readonly LedgerEntry[], id: string): LedgerEntry[] {
  const entry = entries.find((item) => item.id === id);
  if (!entry || entry.reversible === false) return [];
  const dependents = ledgerDependents(entries, id).filter((item) => item.reversible !== false);
  return [entry, ...dependents];
}

function ledgerRedoClosure(
  entries: readonly LedgerEntry[],
  id: string,
  undone: ReadonlySet<string>,
): LedgerEntry[] {
  return ledgerUndoClosure(entries, id).filter((item) => undone.has(item.id));
}

function ledgerDependencyUndone(
  entries: readonly LedgerEntry[],
  entry: LedgerEntry,
  undone: ReadonlySet<string>,
): boolean {
  if (!entry.dependsOn) return false;
  const stack = [...entry.dependsOn];
  const seen = new Set<string>();
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    if (undone.has(id)) return true;
    const parent = entries.find((item) => item.id === id);
    if (parent?.dependsOn) stack.push(...parent.dependsOn);
  }
  return false;
}

export function ledgerRelativeTime(
  at: number,
  now: number,
  labels: Pick<
    AgentLedgerLabels,
    "justNow" | "secondsAgo" | "minutesAgo" | "hoursAgo" | "daysAgo"
  > = DEFAULT_AGENT_LEDGER_LABELS,
): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 5) return labels.justNow;
  if (seconds < 60) return labels.secondsAgo(seconds);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return labels.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hoursAgo(hours);
  return labels.daysAgo(Math.floor(hours / 24));
}
interface LedgerRowState {
  undone: boolean;
  blocked: boolean;
  pointed: boolean;
  origin: boolean;
  dependentCount: number;
}

interface LedgerRowView {
  labels: AgentLedgerLabels;
  formatDate: (at: number, now: number) => string;
  canUndo: boolean;
  canRedo: boolean;
}

interface LedgerRowProps {
  entry: LedgerEntry;
  state: LedgerRowState;
  now: number;
  view: LedgerRowView;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onPoint: (id: string | null) => void;
}

function LedgerIcon({ entry }: { entry: LedgerEntry }) {
  if (entry.icon) return <>{entry.icon}</>;
  return (
    <span
      aria-hidden="true"
      className="text-[11px] leading-none font-semibold text-muted-foreground"
    >
      {ledgerInitial(entry)}
    </span>
  );
}

function LedgerChange({ entry, labels }: { entry: LedgerEntry; labels: AgentLedgerLabels }) {
  if (entry.change) {
    const [before, after] = entry.change;
    return (
      <span className={ledgerStates.change} dir="auto">
        <span className="line-through">{before}</span>
        <span aria-hidden="true" className="text-muted-foreground/70">
          →
        </span>
        <span className="sr-only">{labels.changedTo}</span>
        <span className="text-foreground/70">{after}</span>
      </span>
    );
  }
  if (entry.detail) {
    return (
      <span className={cn(ledgerStates.change, "wrap-anywhere")} dir="auto">
        {entry.detail}
      </span>
    );
  }
  return null;
}

function UndoButton(props: {
  ariaLabel: string;
  text: string;
  kind: "undo" | "redo";
  id: string;
  className?: string;
  onClick: () => void;
  onPoint: (id: string | null) => void;
}) {
  const Icon = props.kind === "undo" ? RotateCcw : RotateCw;
  return (
    <button
      type="button"
      aria-label={props.ariaLabel}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:w-7 max-sm:justify-center max-sm:px-0",
        props.className,
      )}
      onClick={props.onClick}
      onPointerEnter={() => props.onPoint(props.id)}
      onPointerLeave={() => props.onPoint(null)}
      onFocus={() => props.onPoint(props.id)}
      onBlur={() => props.onPoint(null)}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="max-sm:sr-only">{props.text}</span>
    </button>
  );
}

function LedgerRowTitle({ entry, struck }: { entry: LedgerEntry; struck: boolean }) {
  const line = struck ? "line-through decoration-muted-foreground/70" : undefined;
  return (
    <span
      className="flex min-w-0 flex-wrap items-baseline gap-x-1.5"
      title={[entry.action, entry.target].filter(Boolean).join(" ")}
    >
      <span className={cn(ledgerStates.action, "wrap-anywhere", line)} dir="auto">
        {entry.action}
      </span>
      {entry.target ? (
        <span className={cn(ledgerStates.target, "wrap-anywhere", line)} dir="auto">
          {entry.target}
        </span>
      ) : null}
    </span>
  );
}

function LedgerBadge({ tone, children }: { tone: "info" | "warning" | "muted"; children: string }) {
  const tones = {
    info: ledgerStates.infoBadge,
    warning: ledgerStates.warningBadge,
    muted: ledgerStates.mutedBadge,
  };
  return <span className={cn(ledgerStates.badge, tones[tone])}>{children}</span>;
}

function LedgerRowMeta({
  entry,
  state,
  now,
  view,
}: {
  entry: LedgerEntry;
  state: LedgerRowState;
  now: number;
  view: LedgerRowView;
}) {
  const { labels } = view;
  if (state.undone) return <LedgerBadge tone="muted">{labels.badgeUndone}</LedgerBadge>;
  if (state.origin) return null;
  if (state.pointed) {
    return state.blocked ? (
      <LedgerBadge tone="warning">{labels.badgeIrreversible}</LedgerBadge>
    ) : (
      <LedgerBadge tone="info">{labels.badgeCascadeUndo}</LedgerBadge>
    );
  }
  if (state.blocked) return <LedgerBadge tone="warning">{labels.badgeIrreversible}</LedgerBadge>;
  const hideOnHover =
    entry.reversible !== false && view.canUndo
      ? "[@media(hover:none)]:hidden group-hover/row:hidden group-focus-within/row:hidden"
      : undefined;
  return (
    <span
      className={cn("whitespace-nowrap text-xs tabular-nums text-muted-foreground", hideOnHover)}
    >
      {view.formatDate(entry.at, now)}
      <span className="hidden sm:inline"> · {entry.system}</span>
    </span>
  );
}

function LedgerRowActions(props: LedgerRowProps & { reversible: boolean; name: string }) {
  const { entry, state, reversible, name, view } = props;
  if (state.undone) {
    if (!view.canRedo) return null;
    return (
      <UndoButton
        kind="redo"
        id={entry.id}
        ariaLabel={view.labels.redoLabel(name)}
        text={view.labels.redo}
        onClick={() => props.onRedo(entry.id)}
        onPoint={props.onPoint}
      />
    );
  }
  if (!reversible || !view.canUndo) return null;
  return (
    <UndoButton
      kind="undo"
      id={entry.id}
      ariaLabel={view.labels.undoLabel(name, state.dependentCount)}
      text={view.labels.undo}
      className={cn(
        "hidden group-hover/row:inline-flex group-focus-within/row:inline-flex [@media(hover:none)]:inline-flex",
        state.origin && "inline-flex",
      )}
      onClick={() => props.onUndo(entry.id)}
      onPoint={props.onPoint}
    />
  );
}

function LedgerRow(props: LedgerRowProps) {
  const { entry, state, now, view } = props;
  const reduced = useReducedMotion();
  const reversible = entry.reversible !== false;
  const name = [entry.action, entry.target].filter(Boolean).join(" ");
  const struck = state.undone;
  const motionProps = reduced
    ? {}
    : {
        layout: "position" as const,
        initial: { opacity: 0, y: -6 },
        animate: { opacity: 1, y: 0 },
        transition: { type: "spring" as const, stiffness: 420, damping: 34 },
      };
  return (
    <motion.li
      {...motionProps}
      data-slot="agent-ledger-row"
      data-pointed={state.pointed ? "" : undefined}
      data-undone={state.undone ? "" : undefined}
      className={cn(ledgerStates.row, state.origin && "bg-muted/50", struck && ledgerStates.dimmed)}
    >
      <span className={ledgerStates.icon} aria-hidden="true">
        <LedgerIcon entry={entry} />
      </span>
      <span className="min-w-0">
        <LedgerRowTitle entry={entry} struck={struck} />
        <LedgerChange entry={entry} labels={view.labels} />
      </span>
      <span className="flex items-center gap-1.5 justify-self-end">
        <LedgerRowMeta entry={entry} state={state} now={now} view={view} />
        <LedgerRowActions {...props} reversible={reversible} name={name} />
      </span>
    </motion.li>
  );
}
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

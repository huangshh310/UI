// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { RotateCcw, RotateCw, ScrollText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useMemo, useState } from "react";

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

export interface AgentLedgerProps {
  entries: readonly LedgerEntry[];
  agent?: string;
  now?: number;
  undone?: readonly string[];
  defaultUndone?: readonly string[];
  onUndo?: (ids: string[]) => void;
  onRedo?: (ids: string[]) => void;
  pointAt?: string | null;
  title?: string;
  className?: string;
}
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

function ledgerRelativeTime(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 5) return "刚刚";
  if (seconds < 60) return seconds + " 秒前";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + " 分钟前";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " 小时前";
  return Math.floor(hours / 24) + " 天前";
}
interface LedgerRowState {
  undone: boolean;
  blocked: boolean;
  pointed: boolean;
  origin: boolean;
  dependentCount: number;
}

interface LedgerRowProps {
  entry: LedgerEntry;
  state: LedgerRowState;
  now: number;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onPoint: (id: string | null) => void;
}

function LedgerIcon({ entry }: { entry: LedgerEntry }) {
  if (entry.icon) return <>{entry.icon}</>;
  return (
    <span
      aria-hidden="true"
      className="text-[11px] font-semibold leading-none text-muted-foreground"
    >
      {ledgerInitial(entry)}
    </span>
  );
}

function LedgerChange({ entry }: { entry: LedgerEntry }) {
  if (entry.change) {
    const [before, after] = entry.change;
    return (
      <span className={ledgerStates.change} dir="auto">
        <span className="line-through">{before}</span>
        <span aria-hidden="true" className="text-muted-foreground/70">
          →
        </span>
        <span className="sr-only">改为</span>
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
  label: string;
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
      aria-label={props.label}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:w-7 max-sm:justify-center max-sm:px-0",
        props.className,
      )}
      onClick={props.onClick}
      onPointerEnter={() => props.onPoint(props.id)}
      onPointerLeave={() => props.onPoint(null)}
      onFocus={() => props.onPoint(props.id)}
      onBlur={() => props.onPoint(null)}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="max-sm:sr-only">{props.kind === "undo" ? "撤销" : "重做"}</span>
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
}: {
  entry: LedgerEntry;
  state: LedgerRowState;
  now: number;
}) {
  if (state.undone) return <LedgerBadge tone="muted">已撤销</LedgerBadge>;
  if (state.origin) return null;
  if (state.pointed) {
    return state.blocked ? (
      <LedgerBadge tone="warning">不可撤销</LedgerBadge>
    ) : (
      <LedgerBadge tone="info">也会撤销</LedgerBadge>
    );
  }
  if (state.blocked) return <LedgerBadge tone="warning">不可撤销</LedgerBadge>;
  return (
    <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground [@media(hover:none)]:hidden group-hover/row:hidden group-focus-within/row:hidden">
      {ledgerRelativeTime(entry.at, now)}
      <span className="hidden sm:inline"> · {entry.system}</span>
    </span>
  );
}

function LedgerRowActions(
  props: LedgerRowProps & { reversible: boolean; name: string; extra: string },
) {
  const { entry, state, reversible, name, extra } = props;
  if (state.undone) {
    return (
      <UndoButton
        kind="redo"
        id={entry.id}
        label={"重做：" + name}
        onClick={() => props.onRedo(entry.id)}
        onPoint={props.onPoint}
      />
    );
  }
  if (!reversible) return null;
  return (
    <UndoButton
      kind="undo"
      id={entry.id}
      label={"撤销：" + name + extra}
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
  const { entry, state, now } = props;
  const reduced = useReducedMotion();
  const reversible = entry.reversible !== false;
  const name = [entry.action, entry.target].filter(Boolean).join(" ");
  const extra = state.dependentCount > 0 ? "，还影响 " + state.dependentCount + " 项" : "";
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
      data-pointed={state.pointed ? "" : undefined}
      data-undone={state.undone ? "" : undefined}
      className={cn(ledgerStates.row, state.origin && "bg-muted/50", struck && ledgerStates.dimmed)}
    >
      <span className={ledgerStates.icon} aria-hidden="true">
        <LedgerIcon entry={entry} />
      </span>
      <span className="min-w-0">
        <LedgerRowTitle entry={entry} struck={struck} />
        <LedgerChange entry={entry} />
      </span>
      <span className="flex items-center gap-1.5 justify-self-end">
        <LedgerRowMeta entry={entry} state={state} now={now} />
        <LedgerRowActions {...props} reversible={reversible} name={name} extra={extra} />
      </span>
    </motion.li>
  );
}
function useLedgerUndone(
  props: Pick<AgentLedgerProps, "entries" | "undone" | "defaultUndone" | "onUndo" | "onRedo">,
) {
  const controlled = props.undone !== undefined;
  const [innerUndone, setInnerUndone] = useState<readonly string[]>(props.defaultUndone ?? []);
  const undoneIds = controlled ? props.undone : innerUndone;
  const undoneSet = useMemo(() => new Set(undoneIds), [undoneIds]);

  const handleUndo = (id: string) => {
    const closure = ledgerUndoClosure(props.entries, id);
    if (closure.length === 0) return;
    const ids = closure.map((item) => item.id);
    if (!controlled) setInnerUndone((prev) => [...new Set([...prev, ...ids])]);
    props.onUndo?.(ids);
  };
  const handleRedo = (id: string) => {
    const closure = ledgerRedoClosure(props.entries, id, undoneSet);
    if (closure.length === 0) return;
    const ids = closure.map((item) => item.id);
    if (!controlled) {
      const drop = new Set(ids);
      setInnerUndone((prev) => prev.filter((item) => !drop.has(item)));
    }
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

interface LedgerRowsProps {
  sorted: readonly LedgerEntry[];
  entries: readonly LedgerEntry[];
  now: number;
  undoneSet: ReadonlySet<string>;
  cascade: ReadonlySet<string> | null;
  pointedId: string | null;
  lockedPoint: boolean;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onPoint: (id: string | null) => void;
}

function LedgerRows(props: LedgerRowsProps) {
  return (
    <>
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
            onPoint={props.lockedPoint ? noopPoint : props.onPoint}
          />
        );
      })}
    </>
  );
}

function noopPoint() {}

function useLedgerTime(now: number | undefined) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? time;
}

function LedgerHeader(props: { title: string; agent?: string; total: number; undone: number }) {
  return (
    <header className={ledgerStates.header}>
      <span className={ledgerStates.headerIcon}>
        <ScrollText aria-hidden="true" />
      </span>
      <h2 className="shrink-0 whitespace-nowrap text-sm font-semibold text-foreground">
        {props.title}
      </h2>
      {props.agent ? (
        <span className="min-w-0 truncate text-[13px] text-muted-foreground @max-[420px]:hidden">
          {props.agent}
        </span>
      ) : null}
      <span className="ml-auto flex shrink-0 items-center gap-2 text-xs tabular-nums text-muted-foreground">
        <span>{props.total} 项变更</span>
        {props.undone > 0 ? <span>· {props.undone} 项已撤销</span> : null}
      </span>
    </header>
  );
}

export function AgentLedger({
  entries,
  agent,
  now,
  pointAt,
  title = "变更账簿",
  className,
  ...undoProps
}: AgentLedgerProps) {
  const sorted = useMemo(() => sortLedgerEntries(entries), [entries]);
  const clock = useLedgerTime(now);
  const { undoneSet, handleUndo, handleRedo } = useLedgerUndone({ entries, ...undoProps });
  const [hovered, setHovered] = useState<string | null>(null);
  const pointed = pointAt !== undefined ? pointAt : hovered;
  const cascade = useLedgerCascade(entries, undoneSet, pointed);
  const undoneCount = entries.filter((entry) => undoneSet.has(entry.id)).length;
  const runUndo = (id: string) => {
    if (pointAt === undefined) setHovered(null);
    handleUndo(id);
  };
  const runRedo = (id: string) => {
    if (pointAt === undefined) setHovered(null);
    handleRedo(id);
  };

  return (
    <section data-slot="agent-ledger" className={cn(ledgerStates.shell, className)}>
      <LedgerHeader title={title} agent={agent} total={entries.length} undone={undoneCount} />
      <ol aria-label={title} className={ledgerStates.list}>
        <LedgerRows
          sorted={sorted}
          entries={entries}
          now={clock}
          undoneSet={undoneSet}
          cascade={cascade}
          pointedId={pointed ?? null}
          lockedPoint={pointAt !== undefined}
          onUndo={runUndo}
          onRedo={runRedo}
          onPoint={setHovered}
        />
      </ol>
    </section>
  );
}

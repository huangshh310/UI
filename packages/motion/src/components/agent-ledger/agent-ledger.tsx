"use client";

import { useEffect, useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { LedgerRow } from "./agent-ledger.row.js";
import { ledgerStates } from "./agent-ledger.variants.js";
import {
  ledgerDependents,
  ledgerDependencyUndone,
  ledgerRedoClosure,
  ledgerUndoClosure,
  sortLedgerEntries,
} from "./agent-ledger.model.js";
import type { AgentLedgerProps, LedgerEntry } from "./agent-ledger.types.js";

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

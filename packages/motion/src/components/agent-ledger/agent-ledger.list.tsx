import { ScrollText } from "lucide-react";
import type { ReactNode } from "react";
import { ledgerDependencyUndone, ledgerDependents } from "./agent-ledger.model.js";
import { LedgerRow, type LedgerRowView } from "./agent-ledger.row.js";
import type { AgentLedgerLabels, LedgerEntry } from "./agent-ledger.types.js";
import { ledgerStates } from "./agent-ledger.variants.js";

export function LedgerHeader(props: {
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

export interface LedgerListProps {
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

export function LedgerList(props: LedgerListProps) {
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

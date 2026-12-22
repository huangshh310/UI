import { cn } from "@matt-ui/utils";
import { RotateCcw, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { AgentLedgerLabels, LedgerEntry } from "./agent-ledger.types.js";
import { ledgerInitial, ledgerStates } from "./agent-ledger.variants.js";

export interface LedgerRowState {
  undone: boolean;
  blocked: boolean;
  pointed: boolean;
  origin: boolean;
  dependentCount: number;
}

export interface LedgerRowView {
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

export function LedgerIcon({ entry }: { entry: LedgerEntry }) {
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

export function LedgerRow(props: LedgerRowProps) {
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

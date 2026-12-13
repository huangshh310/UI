import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, RotateCw } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { ledgerRelativeTime } from "./agent-ledger.model.js";
import { ledgerInitial, ledgerStates } from "./agent-ledger.variants.js";
import type { LedgerEntry } from "./agent-ledger.types.js";

export interface LedgerRowState {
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

export function LedgerIcon({ entry }: { entry: LedgerEntry }) {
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

export function LedgerRow(props: LedgerRowProps) {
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

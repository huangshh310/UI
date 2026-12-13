import type { LedgerEntry } from "./agent-ledger.types.js";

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

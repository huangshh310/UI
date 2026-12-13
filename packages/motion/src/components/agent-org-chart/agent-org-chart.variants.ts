export const orgStates = {
  root: "relative @container flex w-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 text-card-foreground shadow-sm",
  header: "flex flex-wrap items-center justify-between gap-2",
  cardShell:
    "group relative flex w-full flex-col rounded-[14px] p-[2px] text-left outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
  cardNormal: "bg-muted/55 ring-1 ring-border/75 hover:ring-border",
  cardEscalated: "bg-warning/15 ring-1 ring-warning/40 hover:ring-warning/65",
  cardBody:
    "flex items-center gap-2.5 rounded-[12px] bg-card px-2.5 py-2 shadow-xs ring-1 ring-border/60",
  cardFooter: "flex h-7 items-center justify-between gap-2 px-2.5 text-[11px]",
  toolTile:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-card shadow-2xs ring-1 ring-border/70 [&_svg]:size-3",
  waitPill:
    "inline-flex items-center rounded-md bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning",
  dialog:
    "m-0 w-[280px] max-w-[calc(100vw-24px)] rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none",
  iconBtn:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
} as const;

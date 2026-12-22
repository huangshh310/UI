export const planStyles = {
  shell:
    "@container relative box-border w-full max-w-[460px] rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [--plan-blue:var(--ui-palette-blue)] @max-[340px]:p-3.5 [&_*]:box-border",
  meta: "flex items-center justify-between gap-2 text-xs text-muted-foreground",
  title: "m-0 mt-1.5 text-[15px] leading-snug font-semibold tracking-tight text-foreground",
  list: "m-0 mt-4 flex list-none flex-col p-0",
  row: "group relative grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3 rounded-xl px-1.5 py-2 transition-colors outline-none @max-[340px]:gap-x-2",
  rowDraft:
    "hover:bg-muted/45 focus-visible:bg-muted/55 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  rowDragging: "z-20 bg-card shadow-lg ring-1 ring-border",
  badgeBase:
    "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors",
  badgePending: "bg-muted text-muted-foreground",
  badgeDone: "bg-(--plan-blue) text-white",
  badgeFailed: "bg-destructive text-white",
  tool: "inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground",
  iconBtn:
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-opacity outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  addInput:
    "h-7 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-0",
  footer: "mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3",
  cancelBtn:
    "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-3 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  runBtn:
    "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-foreground px-3.5 text-xs font-medium text-background transition-opacity outline-none hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45",
  retryBtn:
    "mt-1.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-destructive/12 px-2.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
} as const;

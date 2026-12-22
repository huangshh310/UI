export const loopStates = {
  shell:
    "@container [--loop-blue:var(--ui-info)] relative box-border flex w-full min-w-0 flex-col gap-5 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  header: "flex flex-wrap items-center gap-x-2 gap-y-1.5",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  subtitle: "min-w-0 truncate text-xs text-muted-foreground",
  stats:
    "ml-auto flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs tabular-nums text-muted-foreground @max-[560px]:ml-0 @max-[560px]:w-full @max-[560px]:justify-start",
  badge:
    "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
  card: "group/step relative m-0 flex h-[92px] min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-between overflow-hidden rounded-[10px] border-0 px-3 pt-2.5 pb-2 text-left font-sans outline-none transition-[box-shadow,background-color,transform] duration-(--ui-duration-normal) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  cardQueued:
    "bg-muted/55 text-muted-foreground ring-1 ring-border/70 hover:bg-muted/80 dark:bg-muted/40",
  cardDone:
    "bg-card text-card-foreground shadow-xs ring-1 ring-border/80 hover:shadow-sm hover:ring-border dark:bg-secondary/60",
  cardRunning:
    "bg-card text-card-foreground shadow-md ring-1 ring-(--loop-blue)/35 dark:bg-secondary/80",
  cardFailed:
    "bg-card text-card-foreground shadow-xs ring-1 ring-destructive/55 dark:bg-secondary/70",
  summary: "truncate text-xs leading-4 text-muted-foreground",
  meta: "flex min-w-0 items-center justify-between gap-1.5 text-[11px] leading-4 tabular-nums text-muted-foreground",
  progress: "h-[3px] w-full overflow-hidden rounded-full bg-(--loop-blue)/15",
  progressBar:
    "block h-full rounded-full bg-(--loop-blue) transition-[width] duration-(--ui-duration-slow)",
  modelTile:
    "inline-flex size-4 shrink-0 items-center justify-center rounded bg-card/90 text-foreground shadow-2xs ring-1 ring-border/50 [&_svg]:size-3",
  toolTile:
    "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-card text-foreground shadow-2xs ring-1 ring-border/60 [&_svg]:size-2.5",
  loopButton:
    "absolute z-1 m-0 inline-flex h-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-card px-2 font-sans text-[11px] leading-none whitespace-nowrap shadow-xs ring-1 ring-border/80 outline-none transition-[box-shadow,color] hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  artifact:
    "group/artifact m-0 flex min-w-0 cursor-pointer appearance-none flex-col gap-2 rounded-[10px] border-0 bg-transparent p-1 pb-2 text-left font-sans outline-none transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  thumb:
    "relative flex aspect-[16/11] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/50 ring-1 ring-border/60",
  panel:
    "absolute z-20 m-0 flex w-[min(288px,calc(100%-16px))] flex-col gap-2.5 rounded-xl border-0 bg-popover p-3.5 text-xs leading-4 text-popover-foreground shadow-xl ring-1 ring-border outline-none",
  panelTitle: "text-sm font-semibold text-foreground",
  panelMuted: "text-[11px] text-muted-foreground",
  reason: "rounded-lg bg-muted/60 px-2.5 py-1.5 text-[11px] leading-4 text-foreground",
};

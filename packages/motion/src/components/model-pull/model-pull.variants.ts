export const mplRoot = [
  "group/mpl @container/mpl box-border grid grid-cols-1 min-w-0 w-full max-w-[33.75rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-[18px] data-[surface=classic]:p-[18px]",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const mplIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/mpl:size-[34px] group-data-[surface=classic]/mpl:rounded-[10px]",
].join(" ");

export const mplBadge = [
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/mpl:h-[26px] group-data-[surface=classic]/mpl:rounded-full group-data-[surface=classic]/mpl:px-3 group-data-[surface=classic]/mpl:font-semibold",
].join(" ");

export const mplLayerRow = [
  "grid min-w-0 items-center gap-x-2.5 min-h-8",
  "grid-cols-[1rem_minmax(0,1fr)_auto_0.875rem] @min-[26rem]/mpl:grid-cols-[1rem_8.75rem_minmax(0,1fr)_6.25rem_0.875rem]",
].join(" ");

export const mplFooter = [
  "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-3 py-2 text-xs",
  "group-data-[surface=classic]/mpl:rounded-xl group-data-[surface=classic]/mpl:px-3.5 group-data-[surface=classic]/mpl:py-2.5",
].join(" ");

export const mplPrimaryBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/mpl:rounded-full",
].join(" ");

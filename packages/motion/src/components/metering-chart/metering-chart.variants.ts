export const mcRoot = [
  "group/mc @container/mc box-border grid grid-cols-1 min-w-0 w-full max-w-[520px] font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.07)]",
].join(" ");

export const mcInner = [
  "grid grid-cols-1 min-w-0 gap-3.5",
  "group-data-[surface=classic]/mc:rounded-2xl group-data-[surface=classic]/mc:border group-data-[surface=classic]/mc:border-border/75 group-data-[surface=classic]/mc:bg-card group-data-[surface=classic]/mc:p-5 group-data-[surface=classic]/mc:shadow-2xs",
].join(" ");

export const mcHeader = "flex flex-wrap items-center justify-between gap-2";

export const mcTitleGroup = "flex min-w-0 items-center gap-2";

export const mcTitle =
  "m-0 truncate text-[15px] leading-snug font-semibold tracking-[-0.01em] text-card-foreground";

export const mcLiveBadge =
  "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#e0338f]/10 px-2 py-0.5 text-[11px] leading-4 font-medium text-[#e0338f] dark:bg-[#e0338f]/18";

export const mcPeriod = "shrink-0 text-xs text-muted-foreground tabular-nums";

export const mcTotalsRow = "flex flex-wrap items-baseline gap-x-5 gap-y-1.5";

export const mcTotalItem = "inline-flex items-baseline gap-1.5";

export const mcTotalLabel = "text-xs text-muted-foreground";

export const mcTotalValue = "text-[13px] font-semibold text-card-foreground tabular-nums";

export const mcPlotFigure = [
  "relative m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg pt-1 outline-none",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const mcGridLine =
  "pointer-events-none absolute inset-x-0 border-t border-dashed border-border";

export const mcBarSlot = "relative flex h-full flex-1 cursor-pointer items-end justify-center";

export const mcBar = [
  "relative w-[min(11px,64%)] origin-bottom overflow-hidden rounded-[3.5px]",
  "transition-[height,opacity] duration-(--ui-duration-fast) ease-out",
].join(" ");

export const mcTooltipCard = [
  "pointer-events-none absolute top-0 z-(--ui-z-popover) w-[212px] rounded-xl p-3 text-xs shadow-lg",
  "bg-foreground text-background dark:bg-popover dark:text-popover-foreground dark:ring-1 dark:ring-border",
].join(" ");

export const mcTooltipPill = [
  "pointer-events-none absolute top-0 z-(--ui-z-popover) inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs shadow-lg",
  "bg-foreground text-background dark:bg-popover dark:text-popover-foreground dark:ring-1 dark:ring-border",
].join(" ");

export const mcTooltipDivider = "my-2 border-t border-background/15 dark:border-border";

export const mcBreakdownTrack =
  "h-1 w-9 shrink-0 overflow-hidden rounded-full bg-background/20 dark:bg-muted";

export const mcBreakdownFill = "block h-full rounded-full bg-background/85 dark:bg-foreground/85";

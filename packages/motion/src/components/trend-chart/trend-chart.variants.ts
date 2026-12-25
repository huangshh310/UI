export const tcRoot = [
  "group/tc relative box-border w-full min-w-0 font-sans text-xs text-card-foreground antialiased tabular-nums select-none",
].join(" ");

export const tcPlotFrame = [
  "relative m-0 w-full min-w-0 cursor-crosshair rounded-md outline-none touch-pan-y",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tcGridLine = [
  "w-full border-t border-border/80",
  "group-data-[surface=classic]/tc:border-dashed group-data-[surface=classic]/tc:border-border-strong/80",
].join(" ");

export const tcYAxisCol = [
  "flex shrink-0 flex-col justify-between pr-2.5 text-right text-[11px] leading-none text-muted-foreground tabular-nums",
].join(" ");

export const tcXAxisRow = [
  "mt-2 flex items-center justify-between gap-2 text-[11px] leading-none text-muted-foreground tabular-nums",
].join(" ");

export const tcGuideLine = [
  "pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-border-strong",
].join(" ");

export const tcTooltipCard = [
  "pointer-events-none absolute top-1.5 z-20 min-w-[152px] rounded-xl bg-popover px-3 py-2 text-xs text-popover-foreground tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_8px_24px_rgba(0,0,0,0.09)] dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_8px_24px_rgba(0,0,0,0.45)]",
  "group-data-[surface=classic]/tc:rounded-lg",
].join(" ");

export const tcMiniPill = [
  "pointer-events-none absolute -top-7 z-20 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[11px] leading-4 text-background tabular-nums shadow-sm",
].join(" ");

export const tcBarItem = [
  "block h-full flex-1 rounded-t-[3px] transition-opacity duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/tc:rounded-t-[1px]",
  "data-[dim=true]:opacity-35",
].join(" ");

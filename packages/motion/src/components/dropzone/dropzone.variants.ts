/**
 * Dropzone 静态样式变体：Clean（单层卡片）与 Classic（双层嵌套托盘）。
 */

export const dzRoot = [
  "group/dz @container/dz box-border w-full min-w-0 max-w-[32.5rem] font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-xs dark:shadow-sm",
  "data-[surface=classic]:rounded-[18px] data-[surface=classic]:bg-muted/75 data-[surface=classic]:p-1.5",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.05)] dark:data-[surface=classic]:bg-muted/35 dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_4px_14px_rgba(0,0,0,0.45)]",
].join(" ");

export const dzInnerCard = [
  "overflow-hidden rounded-[14px]",
  "group-data-[surface=classic]/dz:rounded-[13px] group-data-[surface=classic]/dz:bg-card group-data-[surface=classic]/dz:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_var(--ui-border)] dark:group-data-[surface=classic]/dz:shadow-[0_1px_4px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.08)]",
].join(" ");

export const dzDropPadding = "p-2.5";

export const dzDropArea = [
  "group/zone relative flex min-h-[136px] w-full cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed border-border bg-transparent px-4 py-5 text-center transition-colors duration-(--ui-duration-fast)",
  "hover:border-foreground/25 hover:bg-muted/25",
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
  "data-[dragging=true]:border-trail data-[dragging=true]:bg-trail/[0.06]",
  "group-data-[surface=classic]/dz:data-[dragging=true]:border-solid group-data-[surface=classic]/dz:data-[dragging=true]:border-trail group-data-[surface=classic]/dz:data-[dragging=true]:bg-transparent",
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-border disabled:hover:bg-transparent",
  "dark:border-white/14 dark:hover:border-white/25",
].join(" ");

export const dzList =
  "m-0 list-none divide-y divide-border/80 border-t border-border/80 p-0 dark:divide-white/8 dark:border-white/8";

export const dzRow = [
  "flex min-w-0 items-center gap-3 px-3.5 py-2.5",
  "group-data-[surface=classic]/dz:gap-3.5 group-data-[surface=classic]/dz:py-3",
].join(" ");

export const dzActionBtn = [
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const dzProgressTrack =
  "mt-1.5 h-[2.5px] w-full overflow-hidden rounded-full bg-muted dark:bg-white/10";

export const dzProgressFill = [
  "h-full origin-left rounded-full transition-transform duration-(--ui-duration-fast)",
  "bg-trail group-data-[surface=classic]/dz:bg-foreground",
  "data-[error=true]:bg-destructive group-data-[surface=classic]/dz:data-[error=true]:bg-destructive",
].join(" ");

export const dzFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/80 px-3.5 py-2.5 text-xs dark:border-white/8",
  "group-data-[surface=classic]/dz:border-t-0 group-data-[surface=classic]/dz:px-3 group-data-[surface=classic]/dz:pt-2.5 group-data-[surface=classic]/dz:pb-1.5",
].join(" ");

export const dzClearBtn = [
  "inline-flex h-7 cursor-pointer items-center justify-center rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/dz:h-6 group-data-[surface=classic]/dz:border-transparent group-data-[surface=classic]/dz:bg-transparent group-data-[surface=classic]/dz:px-1.5 group-data-[surface=classic]/dz:shadow-none group-data-[surface=classic]/dz:text-muted-foreground group-data-[surface=classic]/dz:hover:bg-transparent group-data-[surface=classic]/dz:hover:text-foreground",
  "dark:border-white/12",
].join(" ");

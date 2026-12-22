export const pcRoot = [
  "group/pc @container/pc box-border grid grid-cols-1 min-w-0 w-full max-w-[21rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const pcInner = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/pc:rounded-2xl group-data-[surface=classic]/pc:border group-data-[surface=classic]/pc:border-border/75 group-data-[surface=classic]/pc:shadow-2xs",
].join(" ");

export const pcFooter = [
  "flex items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/pc:border-t-0 group-data-[surface=classic]/pc:px-3 group-data-[surface=classic]/pc:py-2",
].join(" ");

export const pcActionBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border/80 bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/pc:rounded-full group-data-[surface=classic]/pc:border-transparent group-data-[surface=classic]/pc:bg-foreground group-data-[surface=classic]/pc:px-3 group-data-[surface=classic]/pc:text-background group-data-[surface=classic]/pc:hover:opacity-90",
].join(" ");

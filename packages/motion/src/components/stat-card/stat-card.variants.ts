export const scRoot = [
  "group/sc @container/sc relative box-border grid grid-cols-1 min-w-0 w-full gap-2 overflow-hidden rounded-xl bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums transition-opacity",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.4)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_3px_10px_rgba(0,0,0,0.07)]",
  "data-[selected=false]:opacity-55",
].join(" ");

export const scChangePill = [
  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/sc:bg-transparent group-data-[surface=classic]/sc:px-0",
].join(" ");

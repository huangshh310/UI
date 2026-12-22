export const muRoot = [
  "group/mu @container/mu box-border grid grid-cols-1 min-w-0 w-full max-w-[35rem] gap-4 overflow-hidden rounded-xl bg-card px-5 py-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_3px_10px_rgba(0,0,0,0.07)]",
].join(" ");

export const muDeltaBadge = [
  "inline-flex h-5 items-center rounded-md px-1.5 text-[11.5px] font-medium tabular-nums",
  "group-data-[surface=classic]/mu:rounded-full group-data-[surface=classic]/mu:px-2",
].join(" ");

export const muSwitchWrap = [
  "inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/mu:rounded-full group-data-[surface=classic]/mu:p-1",
].join(" ");

export const muSwitchBtn = [
  "relative inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/mu:rounded-full",
].join(" ");

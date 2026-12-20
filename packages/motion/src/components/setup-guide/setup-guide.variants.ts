export const sgRoot = [
  "group/sg @container/sg box-border grid grid-cols-1 min-w-0 w-full max-w-[20rem] gap-3 overflow-hidden rounded-[12px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_4px_14px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[16px] data-[surface=classic]:p-[18px] data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_8px_24px_-8px_rgba(0,0,0,0.12)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_12px_30px_-8px_rgba(0,0,0,0.65)]",
].join(" ");

export const sgEditBtn = [
  "cursor-pointer border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "group-data-[surface=classic]/sg:text-foreground group-data-[surface=classic]/sg:hover:opacity-75",
].join(" ");

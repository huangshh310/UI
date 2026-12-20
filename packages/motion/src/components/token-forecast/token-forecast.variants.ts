export const tkfRoot = [
  "group/tkf @container/tkf box-border grid grid-cols-1 min-w-0 w-full max-w-[36rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-xl bg-card p-5 gap-4 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-2.5 data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.07)]",
].join(" ");

export const tkfInnerCard = [
  "grid grid-cols-1 min-w-0 gap-4",
  "group-data-[surface=classic]/tkf:rounded-2xl group-data-[surface=classic]/tkf:border group-data-[surface=classic]/tkf:border-border/75 group-data-[surface=classic]/tkf:bg-card group-data-[surface=classic]/tkf:p-4 group-data-[surface=classic]/tkf:shadow-2xs",
].join(" ");

export const tkfSwitchBtn = [
  "cursor-pointer rounded-md border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "data-[active=true]:bg-muted data-[active=true]:text-foreground",
  "group-data-[surface=classic]/tkf:rounded-full group-data-[surface=classic]/tkf:data-[active=true]:bg-card group-data-[surface=classic]/tkf:data-[active=true]:shadow-2xs",
].join(" ");

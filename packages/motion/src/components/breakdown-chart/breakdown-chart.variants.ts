export const bcRoot =
  "@container/bc group/bc relative w-full max-w-[35rem] font-sans text-card-foreground";

export const bcFrame = [
  "relative overflow-visible rounded-2xl bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/bc:rounded-[20px] group-data-[surface=classic]/bc:bg-muted/55 group-data-[surface=classic]/bc:p-2 group-data-[surface=classic]/bc:shadow-none",
].join(" ");

export const bcInner = [
  "flex flex-col",
  "group-data-[surface=classic]/bc:rounded-[14px] group-data-[surface=classic]/bc:bg-card group-data-[surface=classic]/bc:ring-1 group-data-[surface=classic]/bc:ring-border/75",
].join(" ");

export const bcPickerBtn = [
  "m-0 flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border/85 bg-card px-2.5 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/bc:rounded-full group-data-[surface=classic]/bc:px-3",
].join(" ");

export const bcMenuPanel =
  "absolute start-0 top-full z-30 mt-1.5 min-w-full rounded-xl border border-border/85 bg-popover p-1 text-popover-foreground shadow-[var(--ui-shadow-md)] focus:outline-none";

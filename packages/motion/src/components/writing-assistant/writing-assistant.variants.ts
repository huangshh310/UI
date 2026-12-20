export const waRoot = "group/wa w-full max-w-[23.75rem] font-sans text-card-foreground";

export const waFrame = [
  "relative overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-sm",
  "group-data-[surface=classic]/wa:rounded-[22px] group-data-[surface=classic]/wa:bg-muted/75 group-data-[surface=classic]/wa:p-2",
].join(" ");

export const waInner = [
  "relative flex min-h-[21rem] flex-col overflow-hidden",
  "group-data-[surface=classic]/wa:rounded-2xl group-data-[surface=classic]/wa:bg-card group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border/80",
].join(" ");

export const waChip = [
  "m-0 cursor-pointer appearance-none rounded-lg border-0 bg-card/90 px-2.5 py-1.5 font-sans text-xs font-medium text-card-foreground",
  "ring-1 ring-border shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/wa:rounded-full",
].join(" ");

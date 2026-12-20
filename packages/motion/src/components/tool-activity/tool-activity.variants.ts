export const taRoot = "group/ta @container/ta w-full font-sans text-card-foreground";

export const taFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/ta:rounded-[18px] group-data-[surface=classic]/ta:bg-muted/80 group-data-[surface=classic]/ta:p-1.5",
].join(" ");

export const taHeader = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/ta:border-b-0 group-data-[surface=classic]/ta:px-2.5 group-data-[surface=classic]/ta:pt-1.5 group-data-[surface=classic]/ta:pb-2.5",
].join(" ");

export const taBody = [
  "grid grid-cols-1 gap-4 px-4 py-3.5 @min-[26rem]/ta:grid-cols-[9.5rem_minmax(0,1fr)] @min-[26rem]/ta:items-center",
  "group-data-[surface=classic]/ta:rounded-xl group-data-[surface=classic]/ta:bg-card group-data-[surface=classic]/ta:ring-1 group-data-[surface=classic]/ta:ring-border/80",
].join(" ");

export const taActionBtn = [
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1",
  "text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/ta:rounded-full",
].join(" ");

export const tbRoot = "group/tb @container/tb w-full font-sans text-card-foreground";

export const tbFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/tb:rounded-[18px] group-data-[surface=classic]/tb:bg-muted/75 group-data-[surface=classic]/tb:p-1.5",
].join(" ");

export const tbHeader = [
  "flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/tb:border-b-0 group-data-[surface=classic]/tb:px-2.5 group-data-[surface=classic]/tb:pt-1.5 group-data-[surface=classic]/tb:pb-2.5",
].join(" ");

export const tbBody = [
  "flex flex-col gap-3 px-4 py-3.5",
  "group-data-[surface=classic]/tb:rounded-xl group-data-[surface=classic]/tb:bg-card group-data-[surface=classic]/tb:ring-1 group-data-[surface=classic]/tb:ring-border/80",
].join(" ");

export const tbIconBadge = [
  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-kept/15 text-success",
].join(" ");

export const tbActionBtn = [
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1",
  "text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tb:rounded-full",
].join(" ");

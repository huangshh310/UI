export const tbRoot =
  "group/tb @container/tb mx-auto w-full max-w-[31.25rem] font-sans text-card-foreground";

export const tbFrame = [
  "overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/75 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/tb:bg-muted group-data-[surface=classic]/tb:shadow-[var(--ui-shadow-md)] dark:bg-card/85",
].join(" ");

export const tbHeader = ["flex items-center justify-between gap-3 px-2.5 py-2.5"].join(" ");

export const tbBody = [
  "flex flex-col gap-3 rounded-[14px] bg-card px-4 py-3.5 shadow-2xs ring-1 ring-border/75 dark:bg-card/95",
].join(" ");

export const tbIconBadge = [
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card text-success ring-1 ring-border/80 shadow-2xs",
].join(" ");

export const tbActionBtn = [
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5",
  "text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tb:rounded-full",
].join(" ");

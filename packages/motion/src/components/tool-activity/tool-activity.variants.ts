export const taRoot =
  "group/ta @container/ta mx-auto w-full max-w-[31.25rem] font-sans text-card-foreground";

export const taFrame = [
  "overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/75 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/ta:bg-muted group-data-[surface=classic]/ta:shadow-[var(--ui-shadow-md)] dark:bg-card/85",
].join(" ");

export const taHeader = ["flex items-center justify-between gap-2 px-2.5 py-2.5"].join(" ");

export const taBody = [
  "grid grid-cols-1 gap-4 rounded-[14px] bg-card px-4 py-3.5 shadow-2xs ring-1 ring-border/75 @min-[26rem]/ta:grid-cols-[9rem_minmax(0,1fr)] @min-[26rem]/ta:items-center dark:bg-card/95",
].join(" ");

export const taActionBtn = [
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5",
  "text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/ta:rounded-full",
].join(" ");

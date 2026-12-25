export const tsRoot = "group/ts w-full font-sans text-card-foreground";

export const tsMinimalRoot =
  "inline-flex max-w-full items-center gap-1.5 font-sans text-[13px] leading-[18px] font-medium select-none";

export const THINKING_SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--ui-muted-foreground) 0%, var(--ui-muted-foreground) 30%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 47%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 53%, var(--ui-muted-foreground) 70%, var(--ui-muted-foreground) 100%)";

export const THINKING_SHIMMER_STRONG_GRADIENT =
  "linear-gradient(90deg, var(--ui-card-foreground) 0%, var(--ui-card-foreground) 30%, color-mix(in oklab, var(--ui-card-foreground) 42%, transparent) 47%, color-mix(in oklab, var(--ui-card-foreground) 42%, transparent) 53%, var(--ui-card-foreground) 70%, var(--ui-card-foreground) 100%)";

export const tsHeaderBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1 py-1",
  "text-[13.5px] leading-5 font-medium text-card-foreground transition-colors hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tsSourceChip = [
  "inline-flex max-w-full items-center gap-1.5 rounded-lg bg-card px-2 py-1 text-xs leading-4 text-card-foreground",
  "no-underline ring-1 ring-border shadow-2xs transition-colors hover:bg-muted/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:rounded-full group-data-[surface=classic]/ts:bg-muted group-data-[surface=classic]/ts:px-2.5 group-data-[surface=classic]/ts:shadow-none group-data-[surface=classic]/ts:ring-0",
].join(" ");

export const tsMoreBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-xs leading-4 font-medium text-muted-foreground",
  "ring-1 ring-border shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:bg-transparent group-data-[surface=classic]/ts:px-1.5 group-data-[surface=classic]/ts:ring-0 group-data-[surface=classic]/ts:shadow-none",
].join(" ");

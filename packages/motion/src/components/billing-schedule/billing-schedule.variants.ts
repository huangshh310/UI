export const bsRoot =
  "@container/bs group/bs relative w-full max-w-[38rem] font-sans text-card-foreground";

export const bsFrame = [
  "relative overflow-visible rounded-2xl bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/bs:rounded-[20px] group-data-[surface=classic]/bs:bg-muted/55 group-data-[surface=classic]/bs:p-2 group-data-[surface=classic]/bs:shadow-none",
].join(" ");

export const bsInner = [
  "flex flex-col",
  "group-data-[surface=classic]/bs:rounded-[14px] group-data-[surface=classic]/bs:bg-card group-data-[surface=classic]/bs:ring-1 group-data-[surface=classic]/bs:ring-border/75",
].join(" ");

export const bsFieldBtn = [
  "m-0 flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border/85 bg-card px-3 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const bsMenuPanel = [
  "absolute z-30 mt-1.5 min-w-[11rem] rounded-xl border border-border/85 bg-popover p-1 text-popover-foreground shadow-[var(--ui-shadow-md)]",
].join(" ");

export const bsActionBtn = [
  "m-0 inline-flex h-8 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border/85 bg-card px-2.5 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-card",
].join(" ");

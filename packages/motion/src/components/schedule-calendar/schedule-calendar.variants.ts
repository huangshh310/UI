export const scRoot =
  "group/sc @container/sc w-full font-sans text-card-foreground antialiased select-none";

export const scFrame = [
  "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/sc:rounded-[20px] group-data-[surface=classic]/sc:border-border/85 group-data-[surface=classic]/sc:bg-muted/55 group-data-[surface=classic]/sc:p-2 group-data-[surface=classic]/sc:shadow-none",
].join(" ");

export const scInner = [
  "overflow-hidden bg-card",
  "group-data-[surface=classic]/sc:rounded-[14px] group-data-[surface=classic]/sc:border group-data-[surface=classic]/sc:border-border/75 group-data-[surface=classic]/sc:shadow-[var(--ui-shadow-xs)]",
].join(" ");

export const scBar = [
  "flex flex-wrap items-center justify-between gap-2.5 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/sc:border-b-0 group-data-[surface=classic]/sc:px-2 group-data-[surface=classic]/sc:pt-1 group-data-[surface=classic]/sc:pb-2.5",
].join(" ");

export const scSegGroup = [
  "inline-flex items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:bg-muted",
].join(" ");

export const scSegBtn = [
  "m-0 cursor-pointer appearance-none rounded-[6px] border border-transparent bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-border/60 data-[active=true]:bg-card data-[active=true]:text-card-foreground data-[active=true]:shadow-2xs",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:data-[active=true]:shadow-xs",
].join(" ");

export const scNavGroup = [
  "inline-flex items-center overflow-hidden rounded-lg border border-border/80 bg-card",
  "group-data-[surface=classic]/sc:gap-1 group-data-[surface=classic]/sc:overflow-visible group-data-[surface=classic]/sc:border-0 group-data-[surface=classic]/sc:bg-transparent",
].join(" ");

export const scNavBtn = [
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent px-2 text-xs font-medium text-card-foreground transition-colors",
  "hover:bg-muted/70 disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:border group-data-[surface=classic]/sc:border-border/75 group-data-[surface=classic]/sc:bg-card group-data-[surface=classic]/sc:shadow-2xs group-data-[surface=classic]/sc:hover:bg-muted/40",
].join(" ");

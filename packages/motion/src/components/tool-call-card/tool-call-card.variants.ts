export const tccRoot = [
  "group/tcc overflow-hidden rounded-xl bg-card font-sans text-card-foreground ring-1 ring-border shadow-2xs",
  "data-[surface=classic]:rounded-lg data-[surface=classic]:shadow-none",
].join(" ");

export const tccHeaderBtn = [
  "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2.5 border-0 bg-transparent px-3 py-2.5 text-start font-sans text-xs",
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tccCodeBox = [
  "m-0 overflow-hidden whitespace-pre-wrap break-words rounded-lg bg-muted/55 p-2.5 font-mono text-[11.5px] leading-5 text-card-foreground",
  "group-data-[surface=classic]/tcc:ring-1 group-data-[surface=classic]/tcc:ring-border",
].join(" ");

export const tccGroupBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1 py-1 font-sans text-xs text-muted-foreground",
  "transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

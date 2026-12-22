export const rnRoot = "group/rn relative inline-flex font-sans";

export const rnTrigger = [
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0",
  "bg-card px-2.5 text-xs leading-none text-card-foreground ring-1 ring-border shadow-xs",
  "transition-colors hover:bg-muted/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:h-[30px] group-data-[surface=classic]/rn:bg-muted/85 group-data-[surface=classic]/rn:px-3 group-data-[surface=classic]/rn:hover:bg-muted",
].join(" ");

export const rnPopover = [
  "m-0 inset-auto border-0 p-0 absolute top-[calc(100%+0.375rem)] z-30 w-[min(21.25rem,calc(100vw-3.5rem))] overflow-hidden rounded-2xl",
  "bg-card text-card-foreground ring-1 ring-border shadow-lg",
  "group-data-[surface=classic]/rn:w-[min(21.75rem,calc(100vw-3.5rem))] group-data-[surface=classic]/rn:rounded-[18px] group-data-[surface=classic]/rn:bg-muted/85 group-data-[surface=classic]/rn:p-1.5",
].join(" ");

export const rnHeader = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5",
  "group-data-[surface=classic]/rn:border-b-0 group-data-[surface=classic]/rn:px-2.5 group-data-[surface=classic]/rn:pt-1.5 group-data-[surface=classic]/rn:pb-2",
].join(" ");

export const rnHeading = [
  "m-0 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
  "group-data-[surface=classic]/rn:text-[13px] group-data-[surface=classic]/rn:tracking-normal group-data-[surface=classic]/rn:normal-case group-data-[surface=classic]/rn:text-card-foreground",
].join(" ");

export const rnListFrame = [
  "m-0 list-none p-1 max-h-[19rem] overflow-y-auto flex flex-col gap-0.5",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:rounded-xl group-data-[surface=classic]/rn:bg-card group-data-[surface=classic]/rn:ring-1 group-data-[surface=classic]/rn:ring-border/80",
].join(" ");

export const rnRow = [
  "flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/50",
].join(" ");

export const rnRowMain = [
  "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2.5 rounded-md border-0 bg-transparent p-0 text-start font-sans",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const rnIconAction = [
  "m-0 inline-flex h-6 w-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground",
  "transition-colors hover:bg-muted hover:text-card-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const rnOpenBtn = [
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted/65 px-2",
  "text-[11.5px] font-medium text-card-foreground ring-1 ring-border/70 transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const rnNeedsBadge = [
  "inline-flex shrink-0 items-center rounded-md bg-conflict/12 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-warning",
].join(" ");

export const rnFooterBtn = [
  "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 border-t border-border/70 bg-transparent px-3.5 py-2.5",
  "text-xs font-medium text-card-foreground transition-colors hover:bg-muted/50",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:mt-1 group-data-[surface=classic]/rn:rounded-lg group-data-[surface=classic]/rn:border-t-0 group-data-[surface=classic]/rn:px-2.5 group-data-[surface=classic]/rn:py-2",
].join(" ");

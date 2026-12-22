export const cbRoot =
  "group/cb @container/cb w-full max-w-[22.5rem] font-sans text-card-foreground antialiased";

export const cbFrame = [
  "overflow-hidden rounded-xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/cb:rounded-[20px] group-data-[surface=classic]/cb:border-border/85 group-data-[surface=classic]/cb:bg-muted/85 group-data-[surface=classic]/cb:p-1 group-data-[surface=classic]/cb:shadow-none",
].join(" ");

export const cbInner = [
  "bg-card px-4 pt-4 pb-2.5",
  "group-data-[surface=classic]/cb:rounded-2xl group-data-[surface=classic]/cb:border group-data-[surface=classic]/cb:border-border/75 group-data-[surface=classic]/cb:px-3.5 group-data-[surface=classic]/cb:pt-3 group-data-[surface=classic]/cb:pb-2 group-data-[surface=classic]/cb:shadow-2xs",
].join(" ");

export const cbFoot = [
  "flex items-center justify-between gap-2 border-t border-border/65 px-4 py-2.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/cb:border-t-0 group-data-[surface=classic]/cb:px-3 group-data-[surface=classic]/cb:py-2",
].join(" ");

export const cbSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-1 border-0 p-0",
  "group-data-[surface=classic]/cb:gap-0.5 group-data-[surface=classic]/cb:rounded-[10px] group-data-[surface=classic]/cb:bg-muted group-data-[surface=classic]/cb:p-0.5",
].join(" ");

export const cbSwitchBtn = [
  "relative m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/65 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-transparent data-[active=true]:text-card-foreground",
  "group-data-[surface=classic]/cb:h-6 group-data-[surface=classic]/cb:rounded-lg group-data-[surface=classic]/cb:border-0 group-data-[surface=classic]/cb:px-2",
].join(" ");

export const cbDeltaBadge = [
  "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/cb:rounded-full",
].join(" ");

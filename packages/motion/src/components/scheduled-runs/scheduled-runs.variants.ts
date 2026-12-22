export const srRoot = "group/sr @container/sr w-full font-sans text-card-foreground";

export const srFrame = [
  "overflow-hidden rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/sr:rounded-[20px] group-data-[surface=classic]/sr:bg-muted/80 group-data-[surface=classic]/sr:p-2",
].join(" ");

export const srInner = [
  "flex flex-col gap-3",
  "group-data-[surface=classic]/sr:rounded-2xl group-data-[surface=classic]/sr:bg-card group-data-[surface=classic]/sr:p-3.5 group-data-[surface=classic]/sr:ring-1 group-data-[surface=classic]/sr:ring-border/80",
].join(" ");

export const srTaskCard = [
  "m-0 flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-lg border-0 bg-card p-2 text-start font-sans text-xs",
  "ring-1 ring-border shadow-2xs transition-[opacity,box-shadow] hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

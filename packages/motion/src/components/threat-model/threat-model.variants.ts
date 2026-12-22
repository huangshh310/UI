export const tmRoot = "group/tm w-full font-sans text-card-foreground";

export const tmCanvasWrap = [
  "overflow-x-auto rounded-2xl bg-card/40 p-3 ring-1 ring-border/70",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tmBoundary = [
  "pointer-events-none absolute rounded-2xl bg-muted/55 ring-1 ring-border/75",
  "group-data-[surface=classic]/tm:bg-transparent group-data-[surface=classic]/tm:ring-0 group-data-[surface=classic]/tm:border group-data-[surface=classic]/tm:border-dashed group-data-[surface=classic]/tm:border-border",
].join(" ");

export const tmNodeBtn = [
  "m-0 absolute flex flex-col gap-2 rounded-xl border-0 bg-card p-2.5 text-start font-sans text-card-foreground",
  "ring-1 ring-border shadow-xs transition-[box-shadow,background-color] cursor-pointer appearance-none hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tm:rounded-2xl group-data-[surface=classic]/tm:bg-muted/80 group-data-[surface=classic]/tm:p-1.5",
].join(" ");

export const tmDetailCard = [
  "mt-3 rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/tm:rounded-[18px] group-data-[surface=classic]/tm:bg-muted/75 group-data-[surface=classic]/tm:p-2",
].join(" ");

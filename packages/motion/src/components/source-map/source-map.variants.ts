export const smRoot = "group/sm @container/sm w-full font-sans text-card-foreground";

export const smGrid = [
  "relative grid grid-cols-1 gap-4 @min-[42rem]/sm:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @min-[42rem]/sm:items-start @min-[42rem]/sm:gap-12",
].join(" ");

export const smCard = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/sm:rounded-[18px] group-data-[surface=classic]/sm:bg-muted/80 group-data-[surface=classic]/sm:p-1.5",
].join(" ");

export const smCardHead = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5",
  "group-data-[surface=classic]/sm:border-b-0 group-data-[surface=classic]/sm:px-2.5 group-data-[surface=classic]/sm:pt-1.5 group-data-[surface=classic]/sm:pb-2",
].join(" ");

export const smInnerBox = [
  "p-3",
  "group-data-[surface=classic]/sm:rounded-xl group-data-[surface=classic]/sm:bg-card group-data-[surface=classic]/sm:ring-1 group-data-[surface=classic]/sm:ring-border/80",
].join(" ");

export const SM_TONE_CLASSES = [
  {
    chip: "bg-card text-trail-strong ring-1 ring-trail-strong/35",
    mark: "bg-trail-strong/15 text-card-foreground ring-trail-strong/45",
  },
  {
    chip: "bg-card text-card-foreground ring-1 ring-context-file/55",
    mark: "bg-context-file/18 text-card-foreground ring-context-file/50",
  },
  {
    chip: "bg-card text-card-foreground ring-1 ring-context-tool/55",
    mark: "bg-context-tool/18 text-card-foreground ring-context-tool/50",
  },
  {
    chip: "bg-card text-warning ring-1 ring-warning/45",
    mark: "bg-conflict/18 text-card-foreground ring-conflict/50",
  },
  {
    chip: "bg-card text-commit-release ring-1 ring-commit-release/40",
    mark: "bg-commit-release/18 text-card-foreground ring-commit-release/50",
  },
  {
    chip: "bg-card text-success ring-1 ring-success/45",
    mark: "bg-kept/18 text-card-foreground ring-kept/50",
  },
] as const;

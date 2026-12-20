export const srlRoot = "group/srl @container/srl w-full font-sans text-card-foreground";

export const srlFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/srl:rounded-[18px] group-data-[surface=classic]/srl:bg-muted/80 group-data-[surface=classic]/srl:p-1.5",
].join(" ");

export const srlHeader = [
  "flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/srl:border-b-0 group-data-[surface=classic]/srl:px-2.5 group-data-[surface=classic]/srl:pt-1.5 group-data-[surface=classic]/srl:pb-2.5",
].join(" ");

export const srlBody = [
  "flex flex-col items-center gap-4 p-4 @min-[30rem]/srl:flex-row @min-[30rem]/srl:items-stretch",
  "group-data-[surface=classic]/srl:rounded-xl group-data-[surface=classic]/srl:bg-card group-data-[surface=classic]/srl:ring-1 group-data-[surface=classic]/srl:ring-border/80",
].join(" ");

export const srlRow = [
  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs leading-4",
  "group-data-[surface=classic]/srl:rounded-full",
].join(" ");

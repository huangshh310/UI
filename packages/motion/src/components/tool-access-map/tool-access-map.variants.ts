export const tamRoot = "group/tam @container/tam w-full font-sans text-card-foreground";

export const tamFrame = [
  "p-1",
  "group-data-[surface=classic]/tam:rounded-[18px] group-data-[surface=classic]/tam:bg-muted/80 group-data-[surface=classic]/tam:p-2 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border",
].join(" ");

export const tamToolBtn = [
  "relative z-[1] m-0 flex w-full flex-col gap-0.5 rounded-xl border-0 bg-card px-3 py-2 text-start font-sans text-xs ring-1 ring-border/85 shadow-2xs transition-[opacity,box-shadow]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

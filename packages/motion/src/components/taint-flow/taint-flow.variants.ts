export const tfRoot = "group/tf w-full font-sans text-card-foreground";

export const tfWrap = [
  "overflow-x-auto rounded-2xl bg-card p-4 ring-1 ring-border shadow-xs",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tf:rounded-[18px] group-data-[surface=classic]/tf:bg-muted/75 group-data-[surface=classic]/tf:p-2",
].join(" ");

export const tfChip = [
  "inline-flex h-7 items-center gap-1.5 rounded-lg bg-card px-2.5 text-xs font-medium ring-1 ring-border shadow-2xs",
  "group-data-[surface=classic]/tf:h-[30px] group-data-[surface=classic]/tf:rounded-full group-data-[surface=classic]/tf:font-semibold",
].join(" ");

export const tfMsgBtn = [
  "m-0 inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 py-0.5 font-sans text-[11.5px] leading-4 font-medium transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/tf:rounded-full",
].join(" ");

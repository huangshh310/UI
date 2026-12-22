export const metroStates = {
  shell:
    "@container [--metro-blue:var(--ui-palette-blue)] relative box-border flex w-full min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  legend: "flex flex-wrap items-center gap-2",
  chip: "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/80 outline-none transition-[opacity,box-shadow] hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  panel:
    "absolute z-20 m-0 flex w-[min(276px,calc(100%-16px))] flex-col gap-2.5 rounded-xl border-0 bg-popover p-3.5 text-xs leading-4 text-popover-foreground shadow-xl ring-1 ring-border outline-none",
  badge: "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium",
  action:
    "m-0 inline-flex h-7 flex-1 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 px-3 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
};

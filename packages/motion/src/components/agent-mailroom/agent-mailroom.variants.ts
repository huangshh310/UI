export const mailroomStates = {
  shell:
    "@container [--mr-blue:var(--ui-info)] [--mr-rose:oklch(from_var(--ui-info,var(--info))_l_c_352)] relative box-border flex w-full min-w-0 flex-col gap-6 font-sans text-xs leading-4 text-foreground [&_*]:box-border",
  topCard:
    "relative flex min-w-0 flex-col gap-3 rounded-2xl bg-card p-3.5 text-card-foreground shadow-sm ring-1 ring-border/80",
  cardTitle: "m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground",
  cardSub: "truncate text-[11px] text-muted-foreground",
  countBadge:
    "ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground",
  rowButton:
    "m-0 flex h-7 w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 text-left font-sans text-xs text-foreground outline-none transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  activeSlot:
    "m-0 flex h-9 w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-muted/65 px-2.5 text-left font-sans text-xs text-foreground outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  column:
    "relative flex min-w-0 flex-col gap-2.5 rounded-2xl bg-muted/45 p-2.5 ring-1 ring-border/65 dark:bg-muted/35",
  mailCard:
    "m-0 flex min-h-[88px] w-full min-w-0 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border-0 bg-card p-3 text-left font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border/75 outline-none transition-[box-shadow,transform] duration-(--ui-duration-normal) hover:shadow-sm hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  backdrop:
    "absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-foreground/20 p-4 backdrop-blur-[1px] dark:bg-black/45",
  dialog:
    "relative m-0 flex max-h-[calc(100%-16px)] w-full max-w-[520px] flex-col gap-4 overflow-y-auto rounded-2xl border-0 bg-popover p-5 text-xs leading-5 text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
};

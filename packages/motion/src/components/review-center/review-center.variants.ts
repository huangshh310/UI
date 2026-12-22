export const rvcRoot =
  "@container/review group/review mx-auto box-border flex w-full max-w-[47.25rem] min-w-0 flex-col overflow-hidden rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border data-[surface=classic]:rounded-2xl data-[surface=classic]:bg-muted dark:data-[surface=classic]:bg-background/80 [&_*]:box-border";

export const rvcHeader =
  "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-0 border-b border-solid border-border bg-card px-3.5 py-2.5 group-data-[surface=classic]/review:bg-muted/80 dark:group-data-[surface=classic]/review:bg-card";

export const rvcLayout =
  "grid min-h-0 flex-1 grid-cols-1 @min-[40rem]/review:h-[34rem] @min-[40rem]/review:grid-cols-[16.75rem_minmax(0,1fr)]";

export const rvcQueuePane =
  "flex min-h-0 flex-col border-0 border-b border-solid border-border bg-card group-data-[surface=classic]/review:bg-muted/50 @min-[40rem]/review:border-e @min-[40rem]/review:border-b-0 dark:group-data-[surface=classic]/review:bg-card/60";

export const rvcFilterBtn =
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none";

export const rvcFilterActive =
  "bg-muted font-medium text-card-foreground group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border";

export const rvcQueueList =
  "m-0 flex max-h-[12.25rem] list-none flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain p-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring @min-[40rem]/review:max-h-none @min-[40rem]/review:flex-1 [scrollbar-width:thin]";

export const rvcQueueRow =
  "m-0 flex h-14 w-full min-w-0 cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start font-sans text-xs leading-4 text-inherit transition-colors duration-(--ui-duration-fast) hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring motion-reduce:transition-none";

export const rvcQueueRowActive =
  "bg-muted/90 ring-1 ring-border/80 hover:bg-muted/90 group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border";

export const rvcIconBox =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-card-foreground group-data-[surface=classic]/review:rounded-lg group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border [&_svg]:size-3.5";

export const rvcDetailPane =
  "flex min-h-0 flex-1 flex-col bg-card dark:group-data-[surface=classic]/review:bg-card";

export const rvcDetailScroll =
  "flex min-h-0 flex-1 flex-col gap-3.5 overflow-x-hidden overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring [scrollbar-width:thin]";

export const rvcFooter =
  "flex flex-wrap items-center gap-1.5 border-0 border-t border-solid border-border bg-card px-4 py-2.5 group-data-[surface=classic]/review:bg-muted/50 dark:group-data-[surface=classic]/review:bg-background/40";

export const rvcBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 font-medium text-card-foreground shadow-xs ring-1 ring-border transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent disabled:cursor-default disabled:opacity-45 group-data-[surface=classic]/review:rounded-lg motion-reduce:transition-none";

export const rvcBtnPrimary =
  "bg-foreground text-background ring-0 hover:bg-foreground/90 active:bg-foreground/85";

export const rvcKeycap =
  "hidden items-center rounded-sm bg-muted px-1 py-px font-mono text-xs leading-4 text-muted-foreground @min-[40rem]/review:inline-flex";

export const rvcKeycapPrimary =
  "hidden items-center rounded-sm bg-background/20 px-1 py-px font-mono text-xs leading-4 text-background @min-[40rem]/review:inline-flex";

export const rvcFlag =
  "m-0 inline cursor-pointer appearance-none rounded-sm border-0 border-b border-dashed border-warning bg-warning/15 px-0.5 py-0 text-start font-inherit text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-warning/20";

export const rvcFlagActive = "ring-1 ring-warning";

export const rvcProposalBox =
  "overflow-hidden rounded-lg bg-muted/45 ring-1 ring-border group-data-[surface=classic]/review:rounded-xl dark:bg-background/50";

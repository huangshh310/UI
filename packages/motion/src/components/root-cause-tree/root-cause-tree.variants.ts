export const rctRoot =
  "@container/rct group/rct mx-auto box-border flex w-full max-w-[44rem] min-w-0 flex-col gap-3 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rctHeader = "flex min-h-8 flex-wrap items-center justify-between gap-2 px-0.5";

export const rctCardBase =
  "m-0 flex w-full min-w-0 cursor-pointer appearance-none flex-col justify-between overflow-hidden rounded-xl border-0 bg-card px-3 py-2.5 text-start font-sans shadow-2xs ring-1 ring-border transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-ring/55 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg group-data-[surface=classic]/rct:bg-muted/45 group-data-[surface=classic]/rct:shadow-none dark:group-data-[surface=classic]/rct:bg-card/85 motion-reduce:transition-none";

export const rctCardRuledOut =
  "bg-muted/45 text-muted-foreground shadow-none group-data-[surface=classic]/rct:bg-muted/65 dark:bg-muted/35";

export const rctCardSelected =
  "ring-2 ring-trail/80 shadow-xs group-data-[surface=classic]/rct:bg-card dark:group-data-[surface=classic]/rct:bg-card";

export const rctFileChip =
  "inline-flex max-w-full min-w-0 items-center gap-1 rounded-[5px] bg-muted/85 px-1.5 py-0.5 text-[11px] leading-4 text-muted-foreground dark:bg-muted";

export const rctGateBase =
  "inline-flex h-5 items-center justify-center rounded-full bg-card px-2 text-[10px] leading-none font-semibold tracking-wider uppercase ring-1 ring-border group-data-[surface=classic]/rct:rounded-[5px]";

export const rctGateLit = "text-trail-strong ring-trail/55 bg-card";

export const rctGateIdle = "text-muted-foreground";

export const rctEvidenceFrame =
  "min-w-0 rounded-xl bg-card p-3.5 shadow-2xs ring-1 ring-border group-data-[surface=classic]/rct:rounded-2xl group-data-[surface=classic]/rct:bg-muted group-data-[surface=classic]/rct:p-1.5 dark:group-data-[surface=classic]/rct:bg-card/85";

export const rctEvidenceInner =
  "flex min-w-0 flex-col gap-2.5 group-data-[surface=classic]/rct:rounded-xl group-data-[surface=classic]/rct:bg-card group-data-[surface=classic]/rct:p-3.5 group-data-[surface=classic]/rct:ring-1 group-data-[surface=classic]/rct:ring-border dark:group-data-[surface=classic]/rct:bg-muted/75";

export const rctCodeBox =
  "m-0 max-h-48 w-full max-w-full min-w-0 overflow-auto rounded-lg bg-muted/65 p-3 font-mono text-[11.5px] leading-5 text-card-foreground ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-background/75";

export const rctFilterBtn =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-muted/70 px-2 font-sans text-[11px] leading-4 font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-full motion-reduce:transition-none";

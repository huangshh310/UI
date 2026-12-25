export const drpRoot =
  "group/drp relative inline-block max-w-full font-sans text-foreground antialiased";

export const drpTrigger = [
  "inline-flex h-8 max-w-full cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium text-foreground shadow-xs transition-colors",
  "hover:border-border-strong hover:bg-muted/40",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:border-border-strong/70 group-data-[surface=classic]/drp:px-3 group-data-[surface=classic]/drp:shadow-sm",
].join(" ");

export const drpDialog =
  "absolute top-[calc(100%+6px)] left-0 right-auto z-(--ui-z-popover) m-0 w-[min(652px,calc(100vw-32px))] border-0 bg-transparent p-0 text-popover-foreground";

export const drpPanel = [
  "overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg",
  "group-data-[surface=classic]/drp:rounded-2xl group-data-[surface=classic]/drp:border-border-strong/70 group-data-[surface=classic]/drp:bg-muted/85 group-data-[surface=classic]/drp:p-1.5 group-data-[surface=classic]/drp:shadow-xl",
].join(" ");

export const drpPanelInner = [
  "overflow-hidden bg-popover",
  "group-data-[surface=classic]/drp:rounded-xl group-data-[surface=classic]/drp:border group-data-[surface=classic]/drp:border-border/80 group-data-[surface=classic]/drp:shadow-xs",
].join(" ");

export const drpPresetBtn = [
  "flex h-7 w-full cursor-pointer items-center rounded-md border-0 bg-transparent px-2.5 text-left text-[12.5px] font-normal text-muted-foreground transition-colors",
  "hover:bg-muted/70 hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[active=true]:bg-muted data-[active=true]:font-medium data-[active=true]:text-foreground",
  "group-data-[surface=classic]/drp:rounded-lg",
].join(" ");

export const drpNavBtn = [
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:border group-data-[surface=classic]/drp:border-border/75 group-data-[surface=classic]/drp:bg-card",
].join(" ");

export const drpDayBtn = [
  "relative z-10 mx-auto flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-[12.5px] tabular-nums transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-35",
].join(" ");

export const drpSegTrack = [
  "inline-flex items-center gap-0.5 rounded-lg bg-muted/65 p-0.5",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:bg-muted",
].join(" ");

export const drpSegBtn = [
  "inline-flex h-6 cursor-pointer items-center rounded-md border border-transparent bg-transparent px-2 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-border/60 data-[active=true]:bg-card data-[active=true]:text-foreground data-[active=true]:shadow-xs",
  "group-data-[surface=classic]/drp:rounded-full",
].join(" ");

export const drpCancelBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors",
  "hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full",
].join(" ");

export const drpApplyBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity",
  "hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:shadow-xs",
].join(" ");

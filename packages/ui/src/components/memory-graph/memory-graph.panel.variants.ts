import { cn } from "@matt-ui/utils";

const panelButton =
  "m-0 flex min-w-0 cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 font-normal text-popover-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring active:bg-muted motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11";

export const graphPanelStyle = {
  body: "relative flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]",
  title:
    "m-0 flex min-h-5 min-w-0 items-center gap-1.5 pe-6 text-[13px] leading-5 font-medium pointer-coarse:min-h-8 pointer-coarse:pe-9",
  close: cn(
    panelButton,
    "absolute -end-1 -top-1 size-7 justify-center text-muted-foreground hover:text-foreground pointer-coarse:-end-2 pointer-coarse:-top-2 pointer-coarse:w-11",
  ),
  badge: "max-w-full rounded-sm bg-muted px-1.5 py-px text-[11px] leading-4 text-muted-foreground",
  mark: "inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card shadow-xs ring-1 ring-border [&_img]:size-full [&_svg]:size-3.5",
  artifact:
    "flex min-h-11 min-w-0 items-center gap-2 rounded-md bg-muted px-2 py-1.5 text-popover-foreground no-underline [&:any-link]:hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  link: cn(panelButton, "min-h-7 w-full gap-1.5 px-1 py-1"),
  toggle:
    "flex min-h-7 w-full flex-row-reverse items-center justify-between pointer-coarse:min-h-11 [&_span]:text-xs [&_span]:font-normal [&_[data-slot=switch][data-checked]]:bg-trail motion-reduce:[&_*]:transition-none",
  footer:
    "flex items-center gap-2 border-0 border-t border-solid border-border pt-2 text-muted-foreground tabular-nums",
  forget: cn(
    panelButton,
    "ms-auto min-h-6 shrink-0 gap-1 px-2 ring-1 ring-border hover:text-destructive",
  ),
  drop: cn(
    panelButton,
    "min-h-9 w-full flex-wrap gap-1 border border-dashed border-input/65 px-2.5 py-2 hover:border-trail data-[dragging=true]:border-trail data-[dragging=true]:bg-trail/10 [&>*]:pointer-events-none",
  ),
  connect: cn(panelButton, "min-h-11 w-full gap-2 px-1.5 py-1.5"),
};

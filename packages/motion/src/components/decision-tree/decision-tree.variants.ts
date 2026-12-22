export const decisionTreeVariants =
  "@container/tree mx-auto box-border w-full max-w-[756px] min-w-0 font-sans text-[13px] leading-[18px] text-card-foreground [&_*]:box-border";
export const branchAction =
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent p-1 text-left font-sans text-[13px] leading-[18px] text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default";
export const branchBox = "relative min-w-0 rounded-lg bg-card shadow-xs ring-1 ring-border/60";
export const branchLine =
  "relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-2 @min-[640px]/tree:grid-cols-[minmax(0,184px)_minmax(0,1fr)] @min-[640px]/tree:gap-6";
export const branchKey =
  "inline-grid size-4 shrink-0 place-items-center rounded-sm bg-foreground/6 font-sans text-[10.5px] leading-4 font-medium text-muted-foreground";
export const branchIcon =
  "grid size-[18px] shrink-0 place-items-center overflow-hidden rounded-sm bg-card shadow-xs ring-1 ring-border [&_svg]:size-3";
export const branchPick = "text-[11.5px] leading-[14px] font-normal text-trail-strong";

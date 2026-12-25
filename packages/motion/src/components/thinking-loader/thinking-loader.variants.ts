export const tlRoot = [
  "group/tl inline-flex max-w-full items-center overflow-hidden font-sans select-none",
  "transition-[width,background-color,box-shadow] duration-(--ui-duration-slow) motion-reduce:transition-none",
].join(" ");

export const TL_SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--ui-muted-foreground) 0%, var(--ui-muted-foreground) 30%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 47%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 53%, var(--ui-muted-foreground) 70%, var(--ui-muted-foreground) 100%)";

export const tlSurfaceMap = {
  "clean-pill-md":
    "h-8 gap-1.5 rounded-lg bg-card pr-2.5 pl-2 text-[13px] leading-5 font-medium ring-1 ring-border shadow-xs",
  "clean-pill-sm":
    "h-[26px] gap-1.5 rounded-md bg-card pr-2 pl-1.5 text-xs leading-4 font-medium ring-1 ring-border shadow-xs",
  "classic-pill-md":
    "h-[34px] gap-2 rounded-full bg-card pr-3 pl-2.5 text-[13.5px] leading-5 font-medium ring-1 ring-border shadow-xs",
  "classic-pill-sm":
    "h-7 gap-1.5 rounded-full bg-card pr-2.5 pl-2 text-xs leading-4 font-medium ring-1 ring-border shadow-xs",
  "clean-plain-md": "h-7 gap-1.5 px-0.5 text-[13px] leading-5 font-medium",
  "clean-plain-sm": "h-6 gap-1.5 px-0.5 text-xs leading-4 font-medium",
  "classic-plain-md": "h-7 gap-2 px-0.5 text-[13.5px] leading-5 font-medium",
  "classic-plain-sm": "h-6 gap-1.5 px-0.5 text-xs leading-4 font-medium",
  "clean-minimal-md": "gap-1.5 text-[13px] leading-[18px] font-medium",
  "clean-minimal-sm": "gap-1 text-xs leading-4 font-medium",
  "classic-minimal-md": "gap-1.5 text-[13px] leading-[18px] font-medium",
  "classic-minimal-sm": "gap-1 text-xs leading-4 font-medium",
} as const;

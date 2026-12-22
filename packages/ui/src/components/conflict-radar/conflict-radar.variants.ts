/**
 * ConflictRadar 的卡片、行、编辑条与方案卡样式。
 */
import { cva } from "class-variance-authority";

export const conflictRadarVariants = cva(
  "@container w-full max-w-[560px] min-w-0 rounded-[10px] bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border/60",
);

export const RADAR_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const radarRowVariants = cva("border-t border-border/60 text-left", {
  variants: {
    state: {
      head: "h-8 border-t-0",
      clean: "h-9",
      conflict: "h-9 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
      settled: "h-9 bg-secondary/50",
    },
    alt: { true: "bg-secondary/25", false: "" },
    focused: { true: "bg-conflict/8", false: "" },
  },
  defaultVariants: { state: "clean", alt: false, focused: false },
});

export const radarBarVariants = cva("relative block shrink-0 overflow-hidden", {
  variants: {
    role: {
      edit: "h-2 w-8 rounded-[4px] bg-trail/15 shadow-[inset_0_0_0_0.5px] shadow-trail/40",
      conflict:
        "h-2 w-8 rounded-[4px] bg-conflict/20 shadow-[inset_0_0_0_0.5px] shadow-conflict/60",
      kept: "h-2 w-8 rounded-[4px] bg-kept/15 shadow-[inset_0_0_0_0.5px] shadow-kept/45",
      out: "h-1.5 w-3 rounded-[3px] bg-foreground/8",
      none: "size-1 rounded-full bg-foreground/8",
    },
  },
  defaultVariants: { role: "none" },
});

export const radarDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    state: {
      clean: "bg-foreground/8",
      conflict: "bg-warning",
      settled: "bg-kept",
    },
  },
  defaultVariants: { state: "clean" },
});

export const radarWayVariants = cva(
  "flex min-w-0 cursor-pointer flex-col gap-2 rounded-lg bg-card p-3 text-left shadow-xs ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      dim: { true: "opacity-50 hover:opacity-80", false: "opacity-100" },
    },
    defaultVariants: { dim: false },
  },
);

export const radarTipStateVariants = cva("font-medium text-[11px] leading-[18px]", {
  variants: {
    role: {
      edit: "text-trail",
      conflict: "text-warning",
      kept: "text-success",
      out: "text-muted-foreground",
    },
  },
  defaultVariants: { role: "edit" },
});

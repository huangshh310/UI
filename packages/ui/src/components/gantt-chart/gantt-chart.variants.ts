import { cva } from "class-variance-authority";
import type { GanttTone } from "./gantt-chart.types.js";

export const ganttShellVariants = cva(
  [
    "relative flex flex-col overflow-hidden rounded-2xl border border-border/80",
    "bg-card text-card-foreground shadow-[0_14px_34px_-22px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.65)]",
    "dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]",
  ].join(" "),
  {
    variants: {
      size: {
        default: "text-sm",
        compact: "text-xs",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const ganttBarSurfaceMap: Record<GanttTone, string> = {
  signal: "border-signal/40 bg-signal/12 dark:bg-signal/22",
  info: "border-info/40 bg-info/12 dark:bg-info/22",
  success: "border-success/40 bg-success/12 dark:bg-success/20",
  warning: "border-warning/45 bg-warning/14 dark:bg-warning/20",
  destructive: "border-destructive/40 bg-destructive/12 dark:bg-destructive/22",
};

export const ganttBarProgressMap: Record<GanttTone, string> = {
  signal: "bg-signal/26 dark:bg-signal/38",
  info: "bg-info/26 dark:bg-info/38",
  success: "bg-success/26 dark:bg-success/36",
  warning: "bg-warning/28 dark:bg-warning/36",
  destructive: "bg-destructive/26 dark:bg-destructive/38",
};

export const ganttDotToneMap: Record<GanttTone, string> = {
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

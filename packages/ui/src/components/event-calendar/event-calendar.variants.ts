import { cva } from "class-variance-authority";
import type { EventCalendarTone } from "./event-calendar.types.js";

export const eventCalendarShellVariants = cva(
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

export const eventPillToneMap: Record<EventCalendarTone, string> = {
  signal:
    "border-signal/25 bg-signal/10 hover:bg-signal/16 text-foreground dark:border-signal/35 dark:bg-signal/20 dark:hover:bg-signal/28",
  info: "border-info/25 bg-info/10 hover:bg-info/16 text-foreground dark:border-info/35 dark:bg-info/20 dark:hover:bg-info/28",
  success:
    "border-success/25 bg-success/10 hover:bg-success/16 text-foreground dark:border-success/35 dark:bg-success/20 dark:hover:bg-success/28",
  warning:
    "border-warning/30 bg-warning/12 hover:bg-warning/18 text-foreground dark:border-warning/35 dark:bg-warning/20 dark:hover:bg-warning/28",
  destructive:
    "border-destructive/25 bg-destructive/10 hover:bg-destructive/16 text-foreground dark:border-destructive/35 dark:bg-destructive/20 dark:hover:bg-destructive/28",
};

export const eventDotToneMap: Record<EventCalendarTone, string> = {
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

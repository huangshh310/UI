import { cn } from "@matt-ui/utils";
import type { Transition } from "motion/react";

export const autonomyCardClass = () =>
  cn(
    "@container w-full max-w-[400px] overflow-hidden rounded-[10px]",
    "bg-card text-card-foreground border border-border shadow-sm",
  );

export const autonomyLevelButtonClass = (active: boolean) =>
  cn(
    "relative min-w-0 flex-1 cursor-pointer rounded-md border px-1.5 py-[3px] text-center text-xs font-medium leading-[18px] whitespace-nowrap",
    "transition-[color,background-color,box-shadow,border-color] duration-(--ui-duration-fast) @min-[340px]:px-2",
    "has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-card",
    active
      ? "border-border bg-card text-foreground shadow-xs"
      : "border-transparent bg-muted text-muted-foreground hover:bg-accent hover:text-foreground",
  );

export const autonomyRiskStyles = {
  risky: {
    label: "风险",
    badge: "bg-warning/15 text-warning",
  },
  destructive: {
    label: "破坏性",
    badge: "bg-destructive/10 text-destructive",
  },
} as const;

export const autonomyPinClass = (pinned: boolean) =>
  cn(
    "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md",
    "transition-[opacity,color,background-color] duration-(--ui-duration-fast)",
    "focus-visible:opacity-100 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    pinned
      ? "opacity-100 text-muted-foreground hover:bg-accent/70 hover:text-foreground"
      : "opacity-0 text-muted-foreground/75 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 hover:bg-accent/70 hover:text-foreground",
  );

export const AUTONOMY_ROW_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export const AUTONOMY_ROLL_TRANSITION: Transition = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
};

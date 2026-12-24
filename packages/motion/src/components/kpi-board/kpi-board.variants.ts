import { cn } from "@matt-ui/utils";
import type { KpiBoardSurface } from "./kpi-board.types.js";

export const kpiBoardRootClass = (className?: string): string =>
  cn(
    "@container/kb relative box-border flex w-full max-w-[960px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    className,
  );

export const kpiBoardGridClass = (surface: KpiBoardSurface): string =>
  cn("grid grid-cols-1 @[600px]/kb:grid-cols-6", surface === "classic" ? "gap-2" : "gap-3");

export const kpiBoardTitleClass = (surface: KpiBoardSurface): string =>
  cn(
    "m-0 text-foreground",
    surface === "classic"
      ? "text-[17px] leading-6 font-semibold tracking-[-0.015em]"
      : "text-[15px] leading-6 font-medium tracking-[-0.01em]",
  );

export const kpiBoardCardClass = (surface: KpiBoardSurface, extra?: string): string =>
  cn(
    "relative box-border flex min-w-0 flex-col bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[20px] border border-border p-5 shadow-xs"
      : "rounded-[10px] px-4 pt-3.5 pb-4 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    extra,
  );

export const kpiBoardValueClass = (surface: KpiBoardSurface, small = false): string => {
  if (small) {
    return cn(
      "m-0 truncate font-medium tracking-[-0.015em] text-foreground tabular-nums",
      surface === "classic" ? "text-[22px] leading-7 font-semibold" : "text-xl leading-7",
    );
  }
  return cn(
    "m-0 truncate tracking-[-0.015em] text-foreground tabular-nums",
    surface === "classic"
      ? "text-[28px] leading-[34px] font-semibold"
      : "text-2xl leading-8 font-medium",
  );
};

export const kpiBoardDeltaClass = (surface: KpiBoardSurface, good: boolean): string => {
  if (surface === "classic") {
    return cn(
      "inline-flex items-center gap-1 text-[13px] leading-5 font-semibold tabular-nums",
      good ? "text-success" : "text-destructive",
    );
  }
  return cn(
    "inline-flex h-5 items-center gap-1 rounded-[5px] px-1.5 text-xs leading-4 font-medium tabular-nums",
    good ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
  );
};

export const kpiBoardPickerBtnClass = (surface: KpiBoardSurface): string =>
  cn(
    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150",
    "hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "rounded-lg border border-border shadow-xs"
      : "rounded-md shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]",
  );

export const kpiBoardActionBtnClass = (surface: KpiBoardSurface, full = false): string =>
  cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 bg-card font-medium text-foreground transition-colors duration-150",
    "hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    full ? "h-8 w-full rounded-lg text-xs" : "h-7 shrink-0 rounded-md px-2.5 text-xs",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]",
  );

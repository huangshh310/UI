import { cn } from "@matt-ui/utils";
import type { TaskBoardStyleVariant } from "./task-board.types.js";

export const taskBoardRootClass = (variant: TaskBoardStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-[20px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
      : "rounded-[12px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );

export const taskBoardToolBtnClass = (variant: TaskBoardStyleVariant, active: boolean) =>
  cn(
    "box-border inline-flex h-[30px] shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-9",
    variant === "classic"
      ? active
        ? "bg-info-soft text-info shadow-[inset_0_0_0_1px_var(--ui-signal)]"
        : "bg-secondary/65 text-muted-foreground hover:bg-secondary hover:text-foreground"
      : active
        ? "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
        : "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
  );

export const taskBoardColumnClass = (variant: TaskBoardStyleVariant, isOver: boolean) =>
  cn(
    "group/col box-border flex min-h-[300px] min-w-[216px] flex-1 basis-[216px] flex-col p-2 transition-colors duration-(--ui-duration-fast) @[1180px]:max-w-[340px] motion-reduce:transition-none",
    variant === "classic" ? "rounded-2xl" : "rounded-[14px]",
    isOver
      ? "bg-secondary/90 shadow-[inset_0_0_0_1px_var(--ui-signal)]"
      : variant === "classic"
        ? "bg-secondary/60"
        : "bg-secondary/35",
  );

export const taskBoardCardClass = (
  variant: TaskBoardStyleVariant,
  dragging: boolean,
  compact: boolean,
) =>
  cn(
    "group/card relative box-border flex w-full cursor-grab flex-col rounded-[10px] border-0 bg-card text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing motion-reduce:transition-none",
    compact ? "px-3 py-2.5" : "px-3.5 pt-3 pb-2.5",
    variant === "classic"
      ? "border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-border-strong"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_-1px_rgba(0,0,0,0.08)]",
    dragging && "opacity-40",
  );

export const dueBadgeClass = (tone: "normal" | "soon" | "late") =>
  cn(
    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] leading-3.5 font-medium tabular-nums",
    tone === "late" && "bg-destructive-soft text-destructive",
    tone === "soon" && "bg-warning-soft text-warning",
    tone === "normal" && "text-muted-foreground",
  );

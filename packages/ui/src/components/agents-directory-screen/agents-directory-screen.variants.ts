/**
 * AgentsDirectoryScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentsDirectoryRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[800px] min-h-[660px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[660px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentsDirectoryStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        active: "bg-success/12 text-success",
        idle: "bg-secondary text-muted-foreground",
        paused: "bg-warning/14 text-warning",
        degraded: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "active" },
  },
);

export const agentsDirectoryRunStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentsDirectoryCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col justify-between gap-4 rounded-2xl border p-5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-1 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentsDirectoryFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentsDirectoryPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentsDirectorySecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentsDirectoryIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentsDirectoryInputClass =
  "box-border h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentsDirectoryScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/**
 * AiChatAgentsScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const agentsScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-[600px] bg-card",
        false: "h-[680px] min-h-[560px] rounded-2xl border border-border bg-card shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentStatusBadgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        done: "bg-success/12 text-success",
        running: "bg-secondary text-info",
        blocked: "bg-warning/14 text-warning",
        pending: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentDotNodeVariants = cva(
  "box-border relative inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border p-0 transition-transform duration-(--ui-duration-fast) outline-none hover:scale-110 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      status: {
        done: "border-success bg-success",
        running: "border-ring/50 bg-primary motion-safe:animate-pulse",
        blocked: "border-warning bg-warning",
        pending: "border-border bg-muted",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-2 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { status: "pending", selected: false },
  },
);

export const agentsScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentsFilterButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-2xs";

export const agentsQuickOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsInputClass =
  "box-border h-9 min-w-0 flex-1 rounded-xl border border-border shadow-xs bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsPrimaryButtonClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-xl border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

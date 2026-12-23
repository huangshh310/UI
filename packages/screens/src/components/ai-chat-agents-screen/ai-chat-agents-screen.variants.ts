/**
 * AiChatAgentsScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const agentsScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        done: "bg-success/12 text-success",
        running: "bg-signal/12 text-signal",
        blocked: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentDotNodeVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-1.5 py-1 text-left text-[11px] leading-snug transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      status: {
        done: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
        running: "bg-signal/8 font-medium text-foreground hover:bg-signal/14",
        blocked: "bg-warning/10 font-medium text-foreground hover:bg-warning/16",
        pending: "bg-transparent text-muted-foreground hover:bg-secondary/50",
      },
      selected: {
        true: "ring-1 ring-signal",
        false: "",
      },
    },
    defaultVariants: { status: "pending", selected: false },
  },
);

export const agentsCanvasDotBgClass =
  "bg-[radial-gradient(color-mix(in_oklab,var(--ui-border)_85%,transparent)_1px,transparent_1px)] [background-size:16px_16px]";

export const agentsComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const agentsScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentsFilterButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentsQuickOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsQuickPrimaryOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-2.5 py-1 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsInputClass =
  "box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none";

export const agentsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsCanvasControlButtonClass =
  "box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentsBlockerFocusButtonClass =
  "mt-2 box-border inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border-0 bg-primary px-2 text-[10.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

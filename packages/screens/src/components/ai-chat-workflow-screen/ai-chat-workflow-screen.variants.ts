/**
 * AiChatWorkflowScreen 视觉变体与静态类名常量。
 * 全部使用 --ui-* 语义表面、状态色、9 色调色板与动效时长 Token。
 */
import { cva } from "class-variance-authority";

export const aiChatWorkflowRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatWorkflowStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        idle: "bg-secondary text-muted-foreground",
        pending: "bg-secondary text-muted-foreground",
        passed: "bg-success/12 text-success",
        warning: "bg-warning/16 text-warning",
        failed: "bg-destructive/12 text-destructive",
        draft: "bg-secondary text-foreground",
        sandbox: "bg-warning/16 text-warning",
        production: "bg-success/12 text-success",
      },
    },
    defaultVariants: { tone: "idle" },
  },
);

export const workflowNodeGroupTagVariants = cva(
  "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        transform: "bg-palette-purple/14 text-palette-purple",
        condition: "bg-palette-amber/16 text-palette-amber",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowNodeIconTileVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        transform: "bg-palette-purple/14 text-palette-purple",
        condition: "bg-palette-amber/16 text-palette-amber",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowCanvasDotBgClass =
  "bg-[radial-gradient(color-mix(in_oklab,var(--ui-border)_85%,transparent)_1px,transparent_1px)] [background-size:16px_16px]";

export const workflowPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const workflowCanvasRunPillClass =
  "pointer-events-auto box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border-0 bg-card px-3 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowFixButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const workflowChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const workflowComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const workflowCanvasControlButtonClass =
  "box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const workflowNodeCardClass =
  "box-border flex w-[204px] shrink-0 cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border-0 bg-card p-2.5 text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowSampleRowClass =
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(112px,1.15fr)_minmax(120px,1.4fr)_auto] items-center gap-2 border-0 border-b border-border/50 bg-transparent px-3 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none last:border-b-0 hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-secondary/75";

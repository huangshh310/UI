/**
 * WorkflowBuilderScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const workflowBuilderRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[720px] min-h-[580px] rounded-2xl border border-border/60 shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const workflowBuilderRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
        completed: "bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const workflowBuilderKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        condition: "bg-palette-amber/16 text-palette-amber",
        transform: "bg-palette-teal/14 text-palette-teal",
        ai: "bg-palette-purple/14 text-palette-purple",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowBuilderKindIconVariants = cva(
  "box-border inline-flex size-6 shrink-0 items-center justify-center rounded-md",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        condition: "bg-palette-amber/16 text-palette-amber",
        transform: "bg-palette-teal/14 text-palette-teal",
        ai: "bg-palette-purple/14 text-palette-purple",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowBuilderCanvasNodeVariants = cva(
  "box-border flex h-[88px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.05)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "",
        true: "ring-1 ring-signal",
      },
      stepStatus: {
        idle: "",
        pending: "",
        running: "ring-1 ring-signal/70",
        completed: "ring-1 ring-success/70",
      },
    },
    compoundVariants: [
      {
        selected: true,
        stepStatus: "completed",
        class: "ring-1 ring-signal",
      },
    ],
    defaultVariants: { selected: false, stepStatus: "idle" },
  },
);

export const workflowBuilderTraceChipVariants = cva(
  "box-border inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2 py-0.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        pending:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        running:
          "bg-signal/12 text-signal shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-signal)_35%,transparent)]",
        completed:
          "bg-success/12 text-success shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-success)_35%,transparent)]",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const builderPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const builderSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const builderPaletteButtonClass =
  "box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-card px-2.5 py-2 text-left shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const builderInputClass =
  "box-border h-7 w-full rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderTextareaClass =
  "box-border min-h-[60px] w-full resize-y rounded-md border-0 bg-secondary/45 px-2.5 py-1.5 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

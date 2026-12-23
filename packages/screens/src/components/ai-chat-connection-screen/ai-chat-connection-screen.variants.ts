/**
 * AiChatConnectionScreen 视觉变体与静态类名常量。
 * 全部使用 --ui-* 语义表面、状态色与动效时长 Token。
 */
import { cva } from "class-variance-authority";

export const aiChatConnectionRootVariants = cva(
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

export const aiChatConnectionStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-warning/16 text-warning",
        warning: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionStepIndexVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-md",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-warning/16 text-warning",
        warning: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionCompactButtonClass =
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const connectionComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const connectionScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

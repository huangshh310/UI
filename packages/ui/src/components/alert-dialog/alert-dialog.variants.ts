/**
 * AlertDialog 的表面与动作按钮样式。
 */
import { cva } from "class-variance-authority";
import type { AlertDialogLabels } from "./alert-dialog.types.js";

export const alertDialogPopupVariants = cva(
  "fixed top-1/2 left-1/2 z-(--ui-z-modal) flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_20px_54px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-normal) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_26px_68px_-14px_rgba(0,0,0,0.75)]",
  {
    variants: {
      tone: {
        default: "",
        destructive: "border-destructive/30 dark:border-destructive/40",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const alertDialogActionVariants = cva(
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-solid px-3 text-sm font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      tone: {
        cancel: "border-input bg-card text-foreground hover:bg-accent",
        confirm: "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
    },
  },
);

export const DEFAULT_ALERT_DIALOG_LABELS: AlertDialogLabels = {
  cancel: "取消",
  confirm: "确认",
};

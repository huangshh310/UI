import { cva } from "class-variance-authority";
import type { AlertDialogLabels } from "./alert-dialog.types.js";

export const alertDialogPopupVariants = cva(
  "fixed top-1/2 left-1/2 z-(--ui-z-modal) flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border-0 bg-popover text-popover-foreground shadow-xl outline-none transition-[opacity,transform] duration-(--ui-duration-normal) ease-(--ui-ease-out) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "",
        destructive: "ring-1 ring-destructive/30",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const alertDialogActionVariants = cva(
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 px-3 text-[13px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      tone: {
        cancel: "bg-card text-foreground shadow-xs hover:bg-accent/60 hover:shadow-sm",
        confirm: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive-soft text-destructive hover:bg-destructive/18 dark:hover:bg-destructive/25",
      },
    },
  },
);

export const DEFAULT_ALERT_DIALOG_LABELS: AlertDialogLabels = {
  cancel: "取消",
  confirm: "确认",
};

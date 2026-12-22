import { cva } from "class-variance-authority";
import type { DialogLabels } from "./dialog.types.js";

export const DEFAULT_DIALOG_LABELS: DialogLabels = {
  close: "关闭弹窗",
};

export const dialogBackdropVariants = cva(
  "fixed inset-0 z-(--ui-z-overlay) transition-opacity duration-(--ui-duration-normal) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      backdrop: {
        blur: "bg-black/18 backdrop-blur-[4px] dark:bg-black/55",
        dim: "bg-black/28 dark:bg-black/65",
        transparent: "bg-transparent",
      },
    },
    defaultVariants: {
      backdrop: "blur",
    },
  },
);

export const dialogPopupVariants = cva(
  [
    "fixed left-1/2 z-(--ui-z-modal) flex w-[calc(100vw-2rem)] -translate-x-1/2 flex-col overflow-hidden",
    "rounded-2xl border-0 bg-popover text-popover-foreground shadow-xl outline-none",
    "transition-[opacity,transform] duration-(--ui-duration-normal) motion-reduce:transition-none",
    "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
    "data-ending-style:scale-[0.98] data-ending-style:opacity-0",
  ],
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-xl",
        xl: "max-w-2xl",
      },
      align: {
        center:
          "top-1/2 -translate-y-1/2 data-starting-style:translate-y-[calc(-50%+10px)] data-ending-style:translate-y-[calc(-50%+6px)]",
        top: "top-[12vh] data-starting-style:translate-y-3 data-ending-style:translate-y-2",
      },
      tone: {
        default: "",
        signal: "ring-1 ring-signal/25",
        destructive: "ring-1 ring-destructive/30",
      },
      motion: {
        standard: "ease-(--ui-ease-out)",
        settle: "ease-(--ui-ease-out)",
      },
    },
    defaultVariants: {
      size: "md",
      align: "center",
      tone: "default",
      motion: "standard",
    },
  },
);

export const dialogIconVariants = cva(
  "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border-0",
  {
    variants: {
      tone: {
        default: "bg-secondary text-foreground",
        signal: "bg-info/12 text-info dark:bg-info/18",
        destructive: "bg-destructive/12 text-destructive dark:bg-destructive/18",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

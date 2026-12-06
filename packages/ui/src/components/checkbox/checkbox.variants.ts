/**
 * Checkbox 的样式定义：几何形状、尺寸与语义色。
 */
import { cva } from "class-variance-authority";

export const checkboxControlVariants = cva(
  "group/cb relative inline-flex shrink-0 cursor-pointer items-center justify-center border border-solid border-foreground/22 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[transform,background-color,border-color,box-shadow] duration-(--ui-duration-fast) ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:border-foreground/38 active:scale-[0.88] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 dark:bg-card",
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-[18px]",
        lg: "size-[22px]",
      },
      shape: {
        rounded: "rounded-[6px]",
        circle: "rounded-full",
        square: "rounded-[3px]",
      },
      tone: {
        primary:
          "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
        signal:
          "data-checked:border-signal data-checked:bg-signal data-checked:text-signal-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] data-indeterminate:border-signal data-indeterminate:bg-signal data-indeterminate:text-signal-foreground",
        destructive:
          "data-checked:border-destructive data-checked:bg-destructive data-checked:text-destructive-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] data-indeterminate:border-destructive data-indeterminate:bg-destructive data-indeterminate:text-destructive-foreground",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "rounded",
      tone: "primary",
    },
  },
);

export const checkboxGlyphVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "size-3",
      md: "size-3.5",
      lg: "size-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

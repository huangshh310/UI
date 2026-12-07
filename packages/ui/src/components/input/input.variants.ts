/**
 * Input 的样式定义：极简发丝边框、清晰焦点环与三种表面质感。
 */
import { cva } from "class-variance-authority";

export const inputControlVariants = cva(
  "w-full min-w-0 appearance-none border border-solid font-sans text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset data-invalid:border-destructive data-invalid:hover:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive aria-invalid:border-destructive aria-invalid:hover:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive dark:data-invalid:border-destructive dark:data-invalid:hover:border-destructive dark:aria-invalid:border-destructive dark:aria-invalid:hover:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-visible:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-accent/55 focus-visible:bg-card",
      },
      size: {
        sm: "h-8.5 px-3 text-xs",
        md: "h-9.5 px-3.5 text-sm",
        lg: "h-11 px-4 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
    },
  },
);

/**
 * TagsInput 的外壳与标签样式。
 */
import { cva } from "class-variance-authority";

export const tagsInputShellVariants = cva(
  "flex w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 border border-solid font-sans text-foreground transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-card shadow-xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-accent/55 focus-within:bg-card",
      },
      size: {
        sm: "min-h-8.5 px-2 py-1 text-xs",
        md: "min-h-9.5 px-2.5 py-1.5 text-sm",
        lg: "min-h-11 px-3 py-2 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "md", radius: "md" },
  },
);

export const tagsInputTagVariants = cva(
  "inline-flex max-w-44 items-center gap-1 rounded-md border border-solid border-border/80 bg-secondary/75 px-1.5 py-0.5 text-xs leading-4 font-medium text-foreground dark:border-white/10 dark:bg-white/8",
);

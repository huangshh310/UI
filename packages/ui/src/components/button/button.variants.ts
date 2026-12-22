/**
 * Button 的样式定义：Clean 单卡极简规范，紧凑桌面高度（28/32/36px）与 0.5px 微环投影。
 */
import { cva } from "class-variance-authority";

const BASE_CLASSES = [
  "m-0 box-border inline-flex shrink-0 items-center justify-center gap-1.5",
  "appearance-none rounded-lg border border-solid border-transparent",
  "font-sans font-medium tracking-[-0.01em] whitespace-nowrap no-underline select-none",
  "cursor-pointer transition-[background-color,border-color,color,transform,box-shadow] duration-(--ui-duration-fast) ease-(--ui-ease-out) active:scale-[0.98] motion-reduce:active:scale-100",
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "focus-visible:outline-solid",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
  "data-loading:pointer-events-none",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

export const buttonVariants = cva(BASE_CLASSES, {
  variants: {
    variant: {
      primary: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
      secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
      outline:
        "border-transparent bg-card text-foreground shadow-xs hover:bg-accent/60 hover:shadow-sm",
      ghost: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      destructive:
        "bg-destructive-soft text-destructive hover:bg-destructive/18 dark:hover:bg-destructive/25",
      link: "bg-transparent text-foreground underline decoration-border decoration-1 underline-offset-4 hover:decoration-foreground",
      signal: "bg-signal text-signal-foreground shadow-xs hover:bg-signal/92",
    },
    size: {
      sm: "h-7 px-2.5 text-xs",
      md: "h-8 px-3 text-[13px] leading-5",
      lg: "h-9 px-4 text-sm",
      icon: "size-8 p-0",
    },
    radius: {
      default: "rounded-lg",
      pill: "rounded-full",
    },
  },
  compoundVariants: [{ variant: "link", class: "h-auto rounded-none px-0 active:scale-100" }],
  defaultVariants: {
    variant: "primary",
    size: "md",
    radius: "default",
  },
});

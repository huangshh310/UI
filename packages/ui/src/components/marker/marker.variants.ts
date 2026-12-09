import { cva } from "class-variance-authority";

/**
 * Marker：面向代理运行轨迹、工具调用日志、阶段分隔与文件变更摘要的轻量单行基元。
 */
export const markerVariants = cva(
  [
    "flex w-full items-center gap-2 rounded-sm text-sm leading-5 text-muted-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:transition-colors [&:is(a,button)]:hover:text-foreground",
    "[&:is(a)]:underline [&:is(a)]:decoration-muted-foreground/45 [&:is(a)]:underline-offset-4 [&:is(a)]:hover:decoration-foreground",
    "[&:is(button)]:border-0 [&:is(button)]:bg-transparent [&:is(button)]:p-0 [&:is(button)]:text-left",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        separator:
          "justify-center gap-3 text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border [&>[data-slot=marker-content]]:flex-none",
        border: "border-b border-border/80 pb-2",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

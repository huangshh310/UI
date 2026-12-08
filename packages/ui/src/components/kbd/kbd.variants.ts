/**
 * Kbd 的样式定义。
 *
 * 键帽质感由三层叠加出来：底部一条实心深色边线做"键帽厚度"，
 * inset 高光描边保持边缘清晰，投影极浅避免抢占内容。
 * 配色只消费语义 token，深浅双主题随 token 自动切换。
 */
import { cva } from "class-variance-authority";

export const kbdVariants = cva(
  [
    "inline-flex h-5 w-fit min-w-5 select-none items-center justify-center gap-1",
    "rounded-sm border border-solid border-border bg-muted px-1",
    "font-sans text-xs font-medium text-muted-foreground",
    "shadow-[inset_0_-2px_0_0_rgb(0_0_0/0.06),inset_0_1px_0_0_rgb(255_255_255/0.35)]",
    "dark:shadow-[inset_0_-2px_0_0_rgb(0_0_0/0.3),inset_0_1px_0_0_rgb(255_255_255/0.08)]",
    "[&_svg:not([class*=size-])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {},
    defaultVariants: {},
  },
);

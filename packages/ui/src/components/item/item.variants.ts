/**
 * Item 的样式定义。
 *
 * 布局契约沿用 shadcn Item：行容器 flex-wrap，
 * ItemHeader/ItemFooter 用 basis-full 折到独立一行；
 * 媒体区在有描述文本时对齐首行标题而不是垂直居中，
 * 通过 group-has 在 Item 作用域内判断，不引入额外 props。
 */
import { cva } from "class-variance-authority";

export const itemVariants = cva(
  [
    "group/item flex flex-wrap items-center rounded-md border border-transparent",
    "text-sm outline-none transition-colors duration-(--ui-duration-fast)",
    "focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
    "[&_a]:transition-colors",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-border",
        muted: "bg-muted/50",
      },
      size: {
        default: "gap-4 p-4",
        sm: "gap-2.5 px-4 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export const itemMediaVariants = cva(
  [
    "flex shrink-0 items-center justify-center gap-2",
    "group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start",
    "[&_svg]:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 rounded-sm border border-border bg-muted [&_svg:not([class*=size-])]:size-4",
        image: "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

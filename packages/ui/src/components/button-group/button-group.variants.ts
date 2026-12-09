/**
 * ButtonGroup 的样式定义。
 *
 * 接缝合并规则：除第一个子件外剥掉起始侧圆角与边框，
 * 除最后一个子件外剥掉结束侧圆角，相邻边框只画一条。
 * focus-visible 的子件抬升 z-index，避免焦点环被相邻边框裁掉。
 */
import { cva } from "class-variance-authority";

export const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch",
    "[&>*]:focus-visible:relative [&>*]:focus-visible:z-10",
    "[&>input]:flex-1",
  ],
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          // 分隔线前后的按钮同时剥边,接缝处只留分隔线自身,不出现边框+分隔线的双条带
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none [&>*:has(+[data-slot=button-group-separator])]:border-b-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

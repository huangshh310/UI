/**
 * Cascader 的样式定义：与 Combobox 一致的极简发丝边框质感。
 * 颜色、圆角、时长与层级全部取自 --ui-* Token。
 */
import { cva } from "class-variance-authority";

/** 触发器外框：单选按钮与多选芯片盒共用 */
export const cascaderControlVariants = cva(
  "group relative flex w-full items-center gap-1.5 border border-solid font-sans transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) data-disabled:pointer-events-none data-disabled:opacity-50 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-card shadow-xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-sm hover:border-foreground/20 dark:border-white/12",
      },
      size: {
        sm: "min-h-7 px-2.5 py-0.5 text-xs",
        md: "min-h-8 px-3 py-1 text-[13px]",
        lg: "min-h-9 px-3.5 py-1.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: { variant: "default", size: "md", radius: "md", invalid: false },
  },
);

/** 弹出层：磨砂弹性面板。不钳制宽度到锚点——级联面板经常比触发器宽，多列模式更宽 */
export const cascaderPopupVariants = cva(
  "min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden border border-solid border-border/80 bg-popover/96 text-popover-foreground backdrop-blur-xl shadow-lg outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 dark:border-white/10 dark:bg-popover/95",
  {
    variants: {
      radius: { md: "rounded-xl", lg: "rounded-2xl", pill: "rounded-2xl" },
    },
    defaultVariants: { radius: "md" },
  },
);

/** 嵌入面板（inline）：无浮动层时的静态容器 */
export const cascaderInlineVariants = cva(
  "overflow-hidden border border-solid border-border/80 bg-popover text-popover-foreground shadow-xs dark:border-white/10",
  {
    variants: {
      radius: { md: "rounded-xl", lg: "rounded-2xl", pill: "rounded-2xl" },
    },
    defaultVariants: { radius: "md" },
  },
);

/** 选项行：drill 与 columns 活动列用 role=option，tree 行覆写 role=treeitem */
export const cascaderRowVariants = cva(
  "group/row flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 font-sans text-sm text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 多列模式回放列里的行：普通 button，不在 listbox 内 */
export const cascaderTrailRowVariants = cva(
  "group/trail flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-left font-sans text-sm text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 面包屑分段按钮 */
export const cascaderCrumbVariants = cva(
  "inline-flex max-w-32 cursor-pointer items-center rounded border-0 bg-transparent p-0 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
);

/** 页脚命令行 */
export const cascaderActionVariants = cva(
  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-foreground outline-none transition-colors duration-(--ui-duration-instant) hover:bg-accent focus-visible:bg-accent data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 状态圆点：全部走 --ui-* 语义 token，Registry 消费方主题可接管 */
export const cascaderDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: {
      signal: "bg-signal",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground/55",
    },
  },
});

/** 多选芯片 */
export const cascaderChipVariants = cva(
  "inline-flex max-w-44 items-center gap-1 rounded-md border border-solid border-border/80 bg-secondary/75 py-0.5 pr-1 pl-1.5 text-xs leading-4 font-medium text-foreground dark:border-white/10 dark:bg-white/8",
);

/** 列表容器的高度上限：inline 没有定位器变量，回退到 24rem */
export const CASCADER_LIST_HEIGHT_CLASS = "max-h-[min(100vh,var(--cascader-max-height,15rem))]";

/** 触发器内的操作小按钮（清除、展开） */
export const CASCADER_ACTION_BTN_CLASS =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

/**
 * InputGroup 的样式定义。
 *
 * 外壳是唯一画边框与焦点环的节点：焦点/错误状态靠 :has() 从
 * 内部控件冒到外壳上，因此控制件自身必须剥掉边框与焦点环，
 * 否则会出现双层描边。Addon 的对齐同时决定外壳的 flex 方向，
 * block 布局时输入控件需要反向内边距保持视觉居中。
 */
import { cva } from "class-variance-authority";

export const inputGroupVariants = cva([
  "group/input-group relative flex min-w-0 items-center rounded-lg border border-transparent bg-card shadow-xs",
  "transition-[border-color,box-shadow] duration-(--ui-duration-fast) outline-none dark:bg-input/30",
  // 单行输入跟随控件高度；textarea 出现时放开高度约束
  "has-[>textarea]:h-auto",
  // block 对齐时外壳改为纵向堆叠，输入控件留出另一端内边距
  "has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
  "has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
  // 焦点环画在外壳：控件聚焦时描边与光环同步出现
  "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-1 has-[[data-slot=input-group-control]:focus-visible]:ring-ring",
  // 错误态：控件携带 aria-invalid 时外壳整体转红
  "has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/30",
  // 禁用态：控件禁用时外壳转为不可用光标与弱化底色
  "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:bg-muted/40",
]);

export const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text items-center justify-center gap-2 py-1.5",
    "text-sm font-medium text-muted-foreground select-none",
    // 控件禁用时附加区同步弱化：状态由内部控件的 :disabled 冒到外壳
    "group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-50",
    "[&>svg:not([class*=size-])]:size-4",
  ],
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end": "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

export const inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[calc(var(--radius-md)-4px)] px-2 has-[>svg]:px-2 [&>svg:not([class*=size-])]:size-3.5",
      sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
      "icon-xs": "size-6 rounded-[calc(var(--radius-md)-4px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

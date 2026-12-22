/**
 * Filters 的样式定义：三段式雕塑风筛选胶囊、毛玻璃编辑弹层与快捷操作按钮。
 */
import { cva } from "class-variance-authority";
import type { FiltersLabels } from "./filters.types.js";

export const DEFAULT_FILTERS_LABELS: FiltersLabels = {
  add: "添加筛选",
  clear: "清空筛选",
  operatorIs: "是",
  operatorIsNot: "不是",
  operatorContains: "包含",
  operatorGt: "大于",
  operatorLt: "小于",
  operatorTrigger: (field, operator) => `${field} 运算符：${operator}`,
  editValue: (field) => `编辑 ${field} 筛选值`,
  valuePlaceholder: "输入筛选值…",
  selectValue: "选择值",
  inputValue: "输入值",
  remove: (field) => `移除 ${field} 筛选`,
};

export const filterPillVariants = cva(
  "inline-flex items-stretch overflow-hidden rounded-full border border-solid border-border/90 bg-card font-sans text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_1px_3px_color-mix(in_oklab,var(--ui-shadow-color)_6%,transparent)]",
  {
    variants: {
      size: {
        default: "h-8 text-xs",
        sm: "h-7 text-[11px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const FILTER_POPUP_CLASS =
  "min-w-44 rounded-xl border border-solid border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_14px_34px_-12px_rgba(0,0,0,0.2)] backdrop-blur-xl outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 motion-reduce:transition-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.72)]";

export const FILTER_OPTION_BTN_CLASS =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs text-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

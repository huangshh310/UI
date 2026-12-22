/**
 * SelectionActions 的样式定义：精密发丝悬浮微编辑条、格式切换钮与子菜单浮层。
 */
import { cva } from "class-variance-authority";
import type { SelectionActionsLabels } from "./selection-actions.types.js";

/** SelectionActions 默认文案，可经 labels 覆盖 */
export const DEFAULT_SELECTION_ACTIONS_LABELS: SelectionActionsLabels = {
  toolbar: "选中文本智能操作",
  more: "更多操作",
  submit: "提交修改指令",
  copy: "复制选中文本",
  copied: "已复制选中文本",
};

/** 行内指令输入框的默认占位提示 */
export const SELECTION_ACTIONS_DEFAULT_PLACEHOLDER = "描述修改意图…";

export const SELECTION_ACTIONS_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const selectionActionsBarVariants = cva(
  "inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-2xl border border-solid p-1 text-xs backdrop-blur-xl transition-[border-color,box-shadow] duration-(--ui-duration-fast) sm:flex-nowrap sm:rounded-full sm:py-1 sm:pr-1.5 sm:pl-2.5",
  {
    variants: {
      surface: {
        card: "border-border/90 bg-card/95 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_32px_-12px_rgba(15,23,42,0.2)] focus-within:border-foreground/25 dark:border-white/12 dark:bg-card/95 dark:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)] dark:focus-within:border-white/24",
        obsidian:
          "border-white/12 bg-zinc-950/95 text-zinc-100 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.08)] focus-within:border-white/25",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsButtonVariants = cva(
  "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-solid border-transparent font-sans text-xs font-medium transition-[background-color,color,transform] duration-(--ui-duration-fast) active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      surface: {
        card: "text-foreground/85 hover:bg-secondary hover:text-foreground dark:hover:bg-white/[0.08]",
        obsidian: "text-zinc-200 hover:bg-white/10 hover:text-white",
      },
      iconOnly: {
        true: "w-7 px-0",
        false: "px-2.5",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        surface: "card",
        active: true,
        className: "bg-foreground text-background hover:bg-foreground/90 hover:text-background",
      },
      {
        surface: "obsidian",
        active: true,
        className: "bg-white text-zinc-950 hover:bg-zinc-200 hover:text-zinc-950",
      },
    ],
    defaultVariants: {
      surface: "card",
      iconOnly: false,
      active: false,
    },
  },
);

export const selectionActionsSubmitVariants = cva(
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent transition-[background-color,color,transform,opacity] duration-(--ui-duration-fast) active:scale-[0.94] disabled:cursor-not-allowed",
  {
    variants: {
      surface: {
        card: "bg-foreground text-background hover:bg-foreground/90 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-65",
        obsidian:
          "bg-white text-zinc-950 hover:bg-zinc-200 disabled:bg-white/10 disabled:text-zinc-500 disabled:opacity-80",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsMenuPopupVariants = cva(
  "min-w-44 overflow-hidden rounded-xl border border-solid p-1 font-sans text-xs backdrop-blur-xl outline-none",
  {
    variants: {
      surface: {
        card: "border-border/90 bg-popover/98 text-popover-foreground shadow-[0_12px_32px_-12px_rgba(15,23,42,0.24)] dark:border-white/12 dark:shadow-[0_16px_38px_-10px_rgba(0,0,0,0.78)]",
        obsidian:
          "border-white/12 bg-zinc-950/96 text-zinc-100 shadow-[0_16px_38px_-10px_rgba(0,0,0,0.82)]",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsMenuItemVariants = cva(
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
  {
    variants: {
      surface: {
        card: "text-foreground data-[highlighted]:bg-secondary data-[highlighted]:text-foreground",
        obsidian: "text-zinc-200 data-[highlighted]:bg-white/10 data-[highlighted]:text-white",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

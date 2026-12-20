/**
 * Tree 的样式定义与默认文案：极简发丝边框、参考线（支持子树选中加深）与平滑展开过渡。
 */
import { cva } from "class-variance-authority";
import type { TreeLabels } from "./tree.types.js";

export const DEFAULT_TREE_LABELS: TreeLabels = {
  tree: "树形视图",
  empty: "空目录",
  loadFailed: "加载失败，点击重试",
};

export const treeRootVariants = cva("flex w-full flex-col gap-0.5 outline-none", {
  variants: {
    variant: {
      card: "rounded-2xl border border-solid border-border/80 bg-card p-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/12",
      ghost: "rounded-xl bg-transparent p-1",
    },
    surface: {
      default: "",
      clean: "rounded-xl p-1.5 shadow-none",
      classic:
        "rounded-2xl p-2 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.5)]",
    },
  },
  defaultVariants: {
    variant: "card",
    surface: "default",
  },
});

export const treeRowVariants = cva(
  "group flex cursor-pointer items-center gap-1.5 rounded-lg px-2 font-sans text-foreground transition-colors duration-(--ui-duration-fast) outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      density: {
        compact: "h-7 text-xs",
        comfortable: "h-8 text-[13px]",
      },
      surface: {
        default:
          "hover:bg-accent/70 data-[selected]:bg-signal/10 data-[selected]:font-medium data-[selected]:text-foreground data-[selected]:ring-1 data-[selected]:ring-signal/25 dark:data-[selected]:bg-signal/18 dark:data-[selected]:ring-signal/35",
        clean:
          "h-7 rounded-md hover:bg-muted/60 data-[selected]:bg-muted data-[selected]:font-medium data-[selected]:text-foreground",
        classic:
          "h-8 rounded-lg hover:bg-muted/70 data-[selected]:bg-muted data-[selected]:font-medium data-[selected]:text-foreground",
      },
    },
    defaultVariants: {
      density: "comfortable",
      surface: "default",
    },
  },
);

export const treeGroupVariants = cva(
  "ml-3.5 overflow-hidden pl-2 transition-[height,border-color] duration-200 ease-[cubic-bezier(0.25,0.9,0.3,1)] motion-reduce:transition-none",
  {
    variants: {
      showGuides: {
        true: "border-l border-solid border-border/75 has-[>[data-slot=tree-item][aria-selected=true]]:border-foreground/35 dark:border-white/12 dark:has-[>[data-slot=tree-item][aria-selected=true]]:border-white/35",
        false: "",
      },
      surface: {
        default: "",
        clean: "ml-3.5 pl-2",
        classic: "ml-4 pl-2.5",
      },
    },
    defaultVariants: {
      showGuides: true,
      surface: "default",
    },
  },
);

/** 复选框容器：默认发丝边框，选中/半选时切换为信号色填充 */
export const treeCheckboxClass =
  "group/box inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-solid border-input bg-background text-transparent transition-colors duration-(--ui-duration-fast) data-[checked]:border-signal data-[checked]:bg-signal data-[checked]:text-signal-foreground data-[indeterminate]:border-signal data-[indeterminate]:bg-signal data-[indeterminate]:text-signal-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 motion-reduce:transition-none dark:border-white/25 dark:bg-white/[0.04]";

/** 加载失败时的行内重试提示（点击整行或在行上按展开键重试） */
export const treeRetryHintClass =
  "ml-1 inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md bg-destructive/10 px-1.5 py-0.5 font-sans text-[10px] leading-none text-destructive transition-colors duration-(--ui-duration-fast) hover:bg-destructive/18 motion-reduce:transition-none dark:bg-destructive/20 dark:hover:bg-destructive/30";

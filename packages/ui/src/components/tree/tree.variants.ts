/**
 * Tree 的样式定义：极简发丝边框、参考线与紧凑/舒适两档密度。
 */
import { cva } from "class-variance-authority";

export const treeRootVariants = cva("flex w-full flex-col gap-0.5 outline-none", {
  variants: {
    variant: {
      card: "rounded-2xl border border-solid border-border/80 bg-card p-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/12",
      ghost: "rounded-xl bg-transparent p-1",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const treeRowVariants = cva(
  "group flex cursor-pointer items-center gap-1.5 rounded-lg px-2 font-sans text-foreground transition-colors duration-(--ui-duration-fast) outline-none select-none hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-signal/10 data-[selected]:font-medium data-[selected]:text-foreground data-[selected]:ring-1 data-[selected]:ring-signal/25 data-[disabled]:pointer-events-none data-[disabled]:opacity-45 dark:data-[selected]:bg-signal/18 dark:data-[selected]:ring-signal/35",
  {
    variants: {
      density: {
        compact: "h-7 text-xs",
        comfortable: "h-8 text-[13px]",
      },
    },
    defaultVariants: {
      density: "comfortable",
    },
  },
);

export const treeGroupVariants = cva("ml-3.5 pl-2", {
  variants: {
    showGuides: {
      true: "border-l border-solid border-border/75 dark:border-white/12",
      false: "",
    },
  },
  defaultVariants: {
    showGuides: true,
  },
});

/** 复选框容器：默认发丝边框，选中/半选时切换为信号色填充 */
export const treeCheckboxClass =
  "group/box inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-solid border-input bg-background text-transparent transition-colors duration-(--ui-duration-fast) data-[checked]:border-signal data-[checked]:bg-signal data-[checked]:text-signal-foreground data-[indeterminate]:border-signal data-[indeterminate]:bg-signal data-[indeterminate]:text-signal-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 motion-reduce:transition-none dark:border-white/25 dark:bg-white/[0.04]";

/** 加载失败时的行内重试提示 */
export const treeRetryHintClass =
  "appearance-none ml-1 inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-destructive/10 px-1.5 py-0.5 font-sans text-[10px] leading-none text-destructive transition-colors duration-(--ui-duration-fast) hover:bg-destructive/18 motion-reduce:transition-none dark:bg-destructive/20 dark:hover:bg-destructive/30";

/**
 * TokenInput 样式变体定义：内联上下文胶囊与可编辑富提示词外壳。
 */
import { cva } from "class-variance-authority";
import type { ContextTokenTone, TokenInputLabels } from "./token-input.types.js";

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_TOKEN_INPUT_LABELS: TokenInputLabels = {
  placeholder: "输入提示词，或键入 @ 插入上下文标签…",
  editor: "结构化上下文输入框",
  triggerEmpty: "没有匹配项",
  removeToken: (label) => `移除 ${label}`,
};

export const tokenShellVariants = cva(
  "flex w-full flex-col rounded-[22px] border border-solid transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-foreground/20 focus-within:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
  {
    variants: {
      variant: {
        default: "border-border/90 bg-card shadow-sm",
        subtle: "border-border/75 bg-muted/35",
      },
      invalid: {
        true: "border-destructive focus-within:border-destructive focus-within:ring-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      invalid: false,
    },
  },
);

export const TOKEN_EDITOR_CLASS =
  "min-h-12 w-full px-4 py-3 font-sans text-[14px] leading-7 text-foreground outline-none whitespace-pre-wrap break-words before:pointer-events-none before:text-muted-foreground/70 data-[empty]:before:content-[attr(aria-placeholder)]";

export const TOKEN_CHIP_BASE_CLASS =
  "mx-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 align-baseline font-mono text-[11.5px] leading-none font-medium transition-colors select-none data-[selected]:ring-2 data-[selected]:ring-ring data-[pending]:opacity-65";

export const TOKEN_TONE_CLASS: Record<ContextTokenTone, string> = {
  default: "border border-solid border-border/80 bg-secondary/85 text-foreground",
  signal: "border border-solid border-info/25 bg-info/10 text-info dark:bg-info/16",
  success: "border border-solid border-success/25 bg-success/10 text-success dark:bg-success/16",
  warning: "border border-solid border-warning/25 bg-warning/12 text-warning dark:bg-warning/16",
};

export const TOKEN_POPUP_CLASS =
  "z-(--ui-z-popover) min-w-56 max-w-xs overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-1.5 text-popover-foreground shadow-xl backdrop-blur-xl outline-none";

export const TOKEN_POPUP_ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 font-sans text-xs text-popover-foreground outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45";

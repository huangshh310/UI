/**
 * TokenInput 样式变体定义：内联上下文胶囊与可编辑富提示词外壳。
 */
import { cva } from "class-variance-authority";
import type { ContextTokenTone } from "./token-input.types.js";

export const tokenShellVariants = cva(
  "flex w-full flex-col rounded-[22px] border border-solid transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-foreground/20 focus-within:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
  {
    variants: {
      variant: {
        default:
          "border-input/90 bg-card shadow-[0_10px_28px_-16px_rgba(15,23,42,0.14)] dark:border-white/12",
        subtle: "border-border/75 bg-muted/35 dark:border-white/10",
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
  default:
    "border border-solid border-border/80 bg-secondary/85 text-foreground dark:border-white/12 dark:bg-white/[0.08]",
  signal:
    "border border-solid border-sky-500/25 bg-sky-500/10 text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/16 dark:text-sky-200",
  success:
    "border border-solid border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/16 dark:text-emerald-200",
  warning:
    "border border-solid border-amber-500/25 bg-amber-500/12 text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/16 dark:text-amber-200",
};

export const TOKEN_POPUP_CLASS =
  "z-(--ui-z-popover) min-w-56 max-w-xs overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-1.5 text-popover-foreground shadow-[0_18px_46px_-14px_rgba(15,23,42,0.2)] backdrop-blur-xl outline-none dark:border-white/12";

export const TOKEN_POPUP_ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 font-sans text-xs text-popover-foreground outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45";

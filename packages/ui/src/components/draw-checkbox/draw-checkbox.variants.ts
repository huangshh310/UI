/**
 * DrawCheckbox 的样式定义：复选框外观（形状/尺寸/语义色）与 C 端容器变体（行内/卡片/胶囊/列表行）。
 */
import { cva } from "class-variance-authority";
import { checkboxControlVariants } from "../checkbox/index.js";

/** 兼容既有公开导出；视觉定义的唯一来源是 CheckboxControl。 */
export const drawCheckboxBoxVariants = checkboxControlVariants;

export const drawCheckboxGlyphVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "size-2.5",
      md: "size-3",
      lg: "size-3.5",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const ITEM_BASE = [
  "group/item cursor-pointer font-sans select-none",
  "data-disabled:cursor-not-allowed data-disabled:opacity-55",
].join(" ");

export const drawCheckboxItemVariants = cva(ITEM_BASE, {
  variants: {
    variant: {
      default: "inline-flex gap-3",
      card: [
        "flex w-full gap-3.5 rounded-2xl border border-solid border-border bg-card p-4",
        "shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,background-color,box-shadow,transform] duration-(--ui-duration-fast)",
        "hover:border-foreground/22 hover:shadow-xs active:scale-[0.99] motion-reduce:active:scale-100",
        "data-invalid:border-destructive",
      ].join(" "),
      pill: [
        "inline-flex items-center gap-2 rounded-full border border-solid border-border bg-card px-3.5 py-2",
        "shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-[border-color,background-color,transform] duration-(--ui-duration-fast)",
        "hover:border-foreground/22 hover:bg-secondary/50 active:scale-[0.97] motion-reduce:active:scale-100",
        "data-invalid:border-destructive",
      ].join(" "),
      tile: [
        "flex w-full gap-3 rounded-xl px-3 py-2.5",
        "transition-colors duration-(--ui-duration-fast) hover:bg-secondary/65 has-[[data-checked]]:bg-secondary/45",
      ].join(" "),
    },
    tone: {
      primary: "",
      signal: "",
      destructive: "",
    },
    align: {
      start: "items-start",
      center: "items-center",
    },
  },
  compoundVariants: [
    {
      variant: "card",
      tone: "primary",
      class:
        "has-[[data-checked]]:border-primary has-[[data-checked]]:bg-secondary/35 has-[[data-checked]]:ring-1 has-[[data-checked]]:ring-primary has-[[data-checked]]:ring-inset",
    },
    {
      variant: "card",
      tone: "signal",
      class:
        "has-[[data-checked]]:border-signal has-[[data-checked]]:bg-signal/[0.04] has-[[data-checked]]:ring-1 has-[[data-checked]]:ring-signal has-[[data-checked]]:ring-inset",
    },
    {
      variant: "card",
      tone: "destructive",
      class:
        "has-[[data-checked]]:border-destructive has-[[data-checked]]:bg-destructive/[0.04] has-[[data-checked]]:ring-1 has-[[data-checked]]:ring-destructive has-[[data-checked]]:ring-inset",
    },
    {
      variant: "pill",
      tone: "primary",
      class: "has-[[data-checked]]:border-primary has-[[data-checked]]:bg-secondary/75",
    },
    {
      variant: "pill",
      tone: "signal",
      class: "has-[[data-checked]]:border-signal has-[[data-checked]]:bg-signal/[0.08]",
    },
    {
      variant: "pill",
      tone: "destructive",
      class: "has-[[data-checked]]:border-destructive has-[[data-checked]]:bg-destructive/[0.08]",
    },
  ],
  defaultVariants: {
    variant: "default",
    tone: "primary",
    align: "center",
  },
});

export const drawCheckboxTitleVariants = cva(
  [
    "font-medium text-foreground transition-colors duration-(--ui-duration-fast)",
    "group-data-strikethrough/item:group-has-[[data-checked]]/item:text-muted-foreground",
    "group-data-strikethrough/item:group-has-[[data-checked]]/item:line-through",
    "group-data-strikethrough/item:group-has-[[data-checked]]/item:decoration-muted-foreground/60",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "text-xs leading-snug",
        md: "text-[13px] leading-snug",
        lg: "text-sm leading-snug",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

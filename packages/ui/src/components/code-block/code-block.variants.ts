/**
 * CodeBlock 的样式定义：工作室器物感代码容器、行高亮与双主题 WCAG AA 语义着色彩带。
 */
import { cva } from "class-variance-authority";
import type { CodeTokenKind } from "./code-block-tokenize.js";

export const codeBlockShellVariants = cva(
  "relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-solid font-sans text-foreground",
  {
    variants: {
      variant: {
        default:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_10px_-3px_color-mix(in_oklab,var(--ui-shadow-color)_6%,transparent)]",
        elevated:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_12px_32px_-12px_color-mix(in_oklab,var(--ui-shadow-color)_16%,transparent)]",
        minimal: "border-border/75 bg-muted/40 shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const CODE_TOKEN_CLASS: Record<CodeTokenKind, string> = {
  plain: "text-foreground",
  keyword: "font-medium text-info",
  string: "text-success",
  comment: "italic text-muted-foreground",
  number: "text-warning",
};

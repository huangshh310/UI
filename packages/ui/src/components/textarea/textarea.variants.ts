/**
 * Textarea 的样式定义：覆盖单行输入框的固定高度，并提供三档最小高度。
 */
import { cva } from "class-variance-authority";

export const textareaSizeVariants = cva("h-auto resize-y leading-relaxed", {
  variants: {
    size: {
      sm: "min-h-14 px-3 py-1.5 text-xs",
      md: "min-h-18 px-3.5 py-2 text-sm",
      lg: "min-h-24 px-4 py-2.5 text-sm",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

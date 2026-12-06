/**
 * CheckboxGroup 的布局样式。
 */
import { cva } from "class-variance-authority";

export const checkboxGroupVariants = cva("w-full", {
  variants: {
    orientation: {
      vertical: "flex flex-col gap-2.5",
      horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2.5",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

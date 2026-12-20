/**
 * Field 的布局样式与默认文案。
 */
import { cva } from "class-variance-authority";
import type { FieldLabels } from "./field.types.js";

export const DEFAULT_FIELD_LABELS: FieldLabels = {
  optional: "选填",
};

export const fieldVariants = cva("w-full", {
  variants: {
    layout: {
      vertical: "flex flex-col gap-1.5",
      horizontal:
        "grid grid-cols-1 gap-1.5 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-start sm:gap-x-4 sm:gap-y-1.5 [&>[data-slot=field-label]]:sm:pt-2 [&>[data-slot=field-description]]:sm:col-start-2 [&>[data-slot=field-error]]:sm:col-start-2",
    },
  },
  defaultVariants: { layout: "vertical" },
});

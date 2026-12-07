/** Separator 的样式定义。 */
import type { SeparatorVariant } from "./separator.types.js";

export const SEPARATOR_HORIZONTAL_LINE: Record<SeparatorVariant, string> = {
  solid: "h-px bg-border",
  dashed: "h-0 border-t border-dashed border-border bg-transparent",
  gradient: "h-px bg-gradient-to-r from-transparent via-border to-transparent",
};

export const SEPARATOR_VERTICAL_LINE: Record<SeparatorVariant, string> = {
  solid: "w-px bg-border",
  dashed: "w-0 border-l border-dashed border-border bg-transparent",
  gradient: "w-px bg-gradient-to-b from-transparent via-border to-transparent",
};

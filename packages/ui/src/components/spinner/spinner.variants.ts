/** Spinner 的样式定义。 */
import type { SpinnerSize } from "./spinner.types.js";

export const SPINNER_RING_SIZE: Record<SpinnerSize, string> = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-7",
};

export const SPINNER_DOT_SIZE: Record<SpinnerSize, string> = {
  xs: "size-1",
  sm: "size-1.5",
  md: "size-1.5",
  lg: "size-2",
};

export const SPINNER_BARS_WRAP_SIZE: Record<SpinnerSize, string> = {
  xs: "h-3 gap-[2px]",
  sm: "h-3.5 gap-[2.5px]",
  md: "h-4.5 gap-[3px]",
  lg: "h-6 gap-[3.5px]",
};

export const SPINNER_BAR_WIDTH: Record<SpinnerSize, string> = {
  xs: "w-[2px]",
  sm: "w-[2.5px]",
  md: "w-[3px]",
  lg: "w-[3.5px]",
};

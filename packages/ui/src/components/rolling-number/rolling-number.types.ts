import type { ComponentProps } from "react";

/**
 * RollingNumber 的公开属性：逐位垂直滚动的非负整数。
 */
export interface RollingNumberProps extends Omit<ComponentProps<"span">, "children"> {
  /** 展示的非负整数；小数取整、负值归零 */
  value: number;
}

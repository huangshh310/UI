import type { ComponentProps } from "react";

export type CardVariant = "default" | "elevated" | "interactive" | "glass" | "subtle";

export interface CardProps extends ComponentProps<"div"> {
  /** 视觉层级变体 */
  variant?: CardVariant;
}

export interface CardFooterProps extends ComponentProps<"div"> {
  /** 是否使用浅灰底托盘样式并带顶部发丝分隔线 */
  muted?: boolean;
}

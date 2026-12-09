import type { ComponentProps } from "react";

export type CardVariant = "default" | "elevated" | "interactive" | "glass" | "subtle";
export type CardSize = "default" | "sm";
export type CardMediaAspect = "auto" | "video" | "wide" | "square";

export interface CardProps extends ComponentProps<"div"> {
  /** 视觉层级变体 */
  variant?: CardVariant;
  /** 内边距密度规格 */
  size?: CardSize;
}

export interface CardMediaProps extends ComponentProps<"div"> {
  /** 封面媒体纵横比预设 */
  aspect?: CardMediaAspect;
}

export interface CardFooterProps extends ComponentProps<"div"> {
  /** 是否使用浅灰底托盘样式并带顶部发丝分隔线 */
  muted?: boolean;
}

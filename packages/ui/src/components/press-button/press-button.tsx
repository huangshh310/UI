/**
 * PressButton：按下时轻微压缩、松开后带一点回弹的按钮，给出实体按键的触感。
 *
 * 在 Button 之上增加弹性缩放与立体按压层级；变体、尺寸、圆角、加载状态等全部沿用 Button。
 * 用户要求减少动态效果时不做缩放。
 */
import { cn } from "@matt-ui/utils";
import type { CSSProperties } from "react";
import { Button } from "../button/index.js";
import type { PressButtonProps } from "./press-button.types.js";
import { pressButtonVariants } from "./press-button.variants.js";

/** 把按压强度限制在可用范围内，过大的形变会显得失真 */
const clampStrength = (strength: number) =>
  Number.isFinite(strength) ? Math.min(0.06, Math.max(0.01, strength)) : 0.04;

export const PressButton = ({
  pressStrength = 0.04,
  fullWidth = false,
  elevation = "raised",
  className,
  style,
  ...props
}: PressButtonProps) => (
  <Button
    data-slot="press-button"
    data-elevation={elevation}
    style={{ "--press-scale": 1 - clampStrength(pressStrength), ...style } as CSSProperties}
    className={cn(pressButtonVariants({ elevation, fullWidth }), className)}
    {...props}
  />
);

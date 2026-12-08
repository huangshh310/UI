/**
 * IconStack 的类型定义。
 */
import type { ComponentProps } from "react";

export type IconStackSize = "sm" | "md" | "lg";
export type IconStackTone = "neutral" | "primary" | "success" | "warning";

export interface IconStackProps extends ComponentProps<"div"> {
  /** 尺寸规格；保持 72×81 的等距投影比例 */
  size?: IconStackSize;
  /** 描边与投影的语义色调；内容图标默认保持 muted-foreground，需着色时给子元素自己的类名 */
  tone?: IconStackTone;
}

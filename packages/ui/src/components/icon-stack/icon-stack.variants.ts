/**
 * IconStack 的样式定义。
 *
 * 尺寸保持 72×81 viewBox 的比例（内容图标按画框百分比定位）；
 * 色调只作用于层片描边与地面投影（currentColor），
 * 层片填充固定为 background 以营造纸张叠放的前后遮挡。
 * 基类的 text-foreground 与语义色冲突时由 tailwind-merge 以后者为准。
 */
import { cva } from "class-variance-authority";

export const iconStackVariants = cva(
  "relative text-foreground **:data-[slot=icon-stack-layer]:fill-background",
  {
    variants: {
      size: {
        sm: "h-16 w-14",
        md: "h-20 w-18",
        lg: "h-28 w-24",
      },
      tone: {
        neutral: "text-foreground",
        primary: "text-primary",
        success: "text-success",
        warning: "text-warning",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "neutral",
    },
  },
);

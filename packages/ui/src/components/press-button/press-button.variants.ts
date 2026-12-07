/**
 * PressButton 的样式变体定义：回弹曲线与实体抬升层级。
 */
import { cva } from "class-variance-authority";

export const pressButtonVariants = cva(
  // 回弹曲线的第二个控制点大于 1，松开时会略微冲过原始大小再回落
  "transition-[scale,background-color,border-color,box-shadow] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] active:translate-y-0 active:scale-(--press-scale) motion-reduce:active:scale-100",
  {
    variants: {
      elevation: {
        flat: "",
        raised:
          "shadow-[0_2px_6px_-1px_rgba(0,0,0,0.12),inset_0_-1.5px_0_rgba(0,0,0,0.14)] hover:shadow-[0_4px_10px_-2px_rgba(0,0,0,0.16),inset_0_-1.5px_0_rgba(0,0,0,0.14)] active:shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_-2px_rgba(0,0,0,0.5),inset_0_-1.5px_0_rgba(0,0,0,0.26)]",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      elevation: "raised",
      fullWidth: false,
    },
  },
);

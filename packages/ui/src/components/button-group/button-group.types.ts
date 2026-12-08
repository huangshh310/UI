/**
 * ButtonGroup 的类型定义。
 */
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { buttonGroupVariants } from "./button-group.variants.js";

export type ButtonGroupOrientation = VariantProps<typeof buttonGroupVariants>["orientation"];

export interface ButtonGroupProps extends useRender.ComponentProps<"div"> {
  /** 拼接方向：horizontal 横向接缝 / vertical 纵向接缝 */
  orientation?: ButtonGroupOrientation;
}

export interface ButtonGroupTextProps extends useRender.ComponentProps<"div"> {}
export interface ButtonGroupSeparatorProps extends useRender.ComponentProps<"div"> {
  /** 分隔线方向；在横向组内默认垂直竖线 */
  orientation?: "horizontal" | "vertical";
}

/**
 * InputGroup 的类型定义。
 */
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { inputGroupAddonVariants, inputGroupButtonVariants } from "./input-group.variants.js";

export type InputGroupAddonAlign = VariantProps<typeof inputGroupAddonVariants>["align"];
export type InputGroupButtonSize = VariantProps<typeof inputGroupButtonVariants>["size"];

export interface InputGroupProps extends useRender.ComponentProps<"div"> {}

export interface InputGroupAddonProps extends useRender.ComponentProps<"div"> {
  /** 附加区位置：inline-start/end 行内两端，block-start/end 输入框上下整行 */
  align?: InputGroupAddonAlign;
}

export interface InputGroupButtonProps extends useRender.ComponentProps<"button"> {
  /** 按钮变体，沿用 Button 的表面语义 */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  /** 组内小尺寸规格：xs/sm 文本键与 icon-xs/icon-sm 方形图标键 */
  size?: InputGroupButtonSize;
}

export interface InputGroupTextProps extends useRender.ComponentProps<"span"> {}

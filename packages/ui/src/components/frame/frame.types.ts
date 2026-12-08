/**
 * Frame 的类型定义。
 */
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { frameVariants } from "./frame.variants.js";

export type FrameVariant = VariantProps<typeof frameVariants>["variant"];
export type FrameSpacing = VariantProps<typeof frameVariants>["spacing"];

export interface FrameProps extends ComponentProps<"div">, VariantProps<typeof frameVariants> {}

export type FramePanelProps = ComponentProps<"div"> & {
  /** 按内容尺寸收缩；默认拉伸铺满 frame 可用空间 */
  fit?: boolean;
};

export type FrameHeaderProps = ComponentProps<"header">;
export type FrameTitleProps = ComponentProps<"div">;
export type FrameDescriptionProps = ComponentProps<"div">;
export type FrameFooterProps = ComponentProps<"footer">;

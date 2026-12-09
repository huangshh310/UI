/**
 * Marker 的类型定义。
 */
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { markerVariants } from "./marker.variants.js";

export type MarkerVariant = NonNullable<VariantProps<typeof markerVariants>["variant"]>;

export interface MarkerProps extends useRender.ComponentProps<"div"> {
  /** 视觉形态：default 默认轨迹行 / separator 带左右细线的阶段分隔 / border 底边框列表行 */
  variant?: MarkerVariant;
}

export interface MarkerIconProps extends ComponentProps<"span"> {}

export interface MarkerContentProps extends ComponentProps<"span"> {}

/**
 * Item 的类型定义。
 */
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { itemMediaVariants, itemVariants } from "./item.variants.js";

export type ItemVariant = VariantProps<typeof itemVariants>["variant"];
export type ItemSize = VariantProps<typeof itemVariants>["size"];
export type ItemMediaVariant = VariantProps<typeof itemMediaVariants>["variant"];

export interface ItemProps extends useRender.ComponentProps<"div"> {
  /** 表面形态：default 透明 / outline 描边 / muted 哑色底 */
  variant?: ItemVariant;
  /** 内边距与间距规格 */
  size?: ItemSize;
}

export interface ItemMediaProps extends useRender.ComponentProps<"div"> {
  /** 媒体区形态：default 无约束 / icon 描边小图标盒 / image 方形图片裁切 */
  variant?: ItemMediaVariant;
}

export interface ItemGroupProps extends useRender.ComponentProps<"div"> {}
export interface ItemSeparatorProps extends useRender.ComponentProps<"div"> {}
export interface ItemContentProps extends useRender.ComponentProps<"div"> {}
export interface ItemTitleProps extends useRender.ComponentProps<"div"> {}
export interface ItemDescriptionProps extends useRender.ComponentProps<"p"> {}
export interface ItemActionsProps extends useRender.ComponentProps<"div"> {}
export interface ItemHeaderProps extends useRender.ComponentProps<"div"> {}
export interface ItemFooterProps extends useRender.ComponentProps<"div"> {}

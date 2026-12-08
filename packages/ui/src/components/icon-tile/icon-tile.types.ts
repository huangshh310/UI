/**
 * IconTile 的类型定义。
 */
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { iconTileVariants } from "./icon-tile.variants.js";

export type IconTileVariant = VariantProps<typeof iconTileVariants>["variant"];
export type IconTileSize = VariantProps<typeof iconTileVariants>["size"];
export type IconTileRadius = VariantProps<typeof iconTileVariants>["radius"];

export interface IconTileProps extends useRender.ComponentProps<"span"> {
  /** 表面形态：outline 描边 / elevated 凸起 / soft 柔色双层 / solid 实心 / frame 画框双层 */
  variant?: IconTileVariant;
  /** 尺寸规格；盒体、图标与内缩边距按同一比例联动 */
  size?: IconTileSize;
  /** 圆角形态：default 跟随主题圆角（随尺寸钳制比例），full 为圆形 */
  radius?: IconTileRadius;
}

/**
 * IconTile：给图标一个统一方形表面的容器。
 *
 * 把任意图标、首字母或计数约束在一致的尺寸与圆角里，
 * 用于列表行媒体位、功能卡、空态与仪表盘贴片。
 * 通过 base-ui 的 useRender 支持 render 组合，
 * 交互形态（链接/按钮）由使用方包装并自行提供可访问名称。
 */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@matt-ui/utils";
import type { IconTileProps } from "./icon-tile.types.js";
import { iconTileVariants } from "./icon-tile.variants.js";

export const IconTile = ({
  className,
  variant = "outline",
  size = "default",
  radius = "default",
  render,
  ...props
}: IconTileProps) => {
  const defaultProps = {
    "data-slot": "icon-tile",
    "data-variant": variant,
    "data-size": size,
    className: cn(iconTileVariants({ variant, size, radius }), className),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
};

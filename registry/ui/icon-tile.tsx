// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * IconTile：给图标一个统一方形表面的容器。
 *
 * 把任意图标、首字母或计数约束在一致的尺寸与圆角里，
 * 用于列表行媒体位、功能卡、空态与仪表盘贴片。
 * 通过 base-ui 的 useRender 支持 render 组合，
 * 交互形态（链接/按钮）由使用方包装并自行提供可访问名称。
 */

import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

export const iconTileVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center align-middle",
    "size-(--icon-tile-size) rounded-[var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-(--icon-tile-icon-size)",
  ],
  {
    variants: {
      variant: {
        /** 朴素描边表面：列表行与工具栏的安静默认形态 */
        outline: "border border-solid border-border bg-background dark:bg-input/32",
        /** 哑色凸起填充加页面色描边环，读起来像一枚实体芯片 */
        elevated:
          "border-2 border-solid border-background bg-muted text-accent-foreground shadow-[0_1px_3px_0_rgb(0_0_0/0.14)] dark:border",
        /**
         * 着色双层容器：无描边的半透明外环包着描边内卡，全部派生自 currentColor。
         * 是 frame 的安静彩色兄弟，用一个文字色类换色。
         */
        soft: [
          "isolate p-(--icon-tile-inset) bg-current/10 text-primary",
          "after:absolute after:inset-(--icon-tile-inset) after:-z-10",
          "after:rounded-[calc(var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))-var(--icon-tile-inset))]",
          "after:border after:border-solid after:border-current/20 after:bg-current/5",
        ],
        /** 实心色调配反白图标；用 bg-* 与文字色类换色 */
        solid: "bg-primary text-primary-foreground",
        /** 双层画框：哑色外环包内嵌卡片，与 Frame 原语呼应 */
        frame: [
          "isolate border border-solid border-border bg-muted/50 p-(--icon-tile-inset)",
          "after:absolute after:inset-(--icon-tile-inset) after:-z-10",
          "after:rounded-[calc(var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))-var(--icon-tile-inset))]",
          "after:border after:border-solid after:border-border after:bg-card after:shadow-xs",
        ],
      },
      size: {
        xs: "[--icon-tile-size:--spacing(6)] [--icon-tile-icon-size:--spacing(3.5)] [--icon-tile-inset:--spacing(0.5)]",
        sm: "[--icon-tile-size:--spacing(8)] [--icon-tile-icon-size:--spacing(4)] [--icon-tile-inset:--spacing(0.5)]",
        default:
          "[--icon-tile-size:--spacing(10)] [--icon-tile-icon-size:--spacing(4.5)] [--icon-tile-inset:--spacing(0.75)]",
        lg: "[--icon-tile-size:--spacing(12)] [--icon-tile-icon-size:--spacing(5.5)] [--icon-tile-inset:--spacing(0.75)]",
        xl: "[--icon-tile-size:--spacing(14)] [--icon-tile-icon-size:--spacing(7)] [--icon-tile-inset:--spacing(1)]",
      },
      /**
       * default：跟随主题圆角，钳制为盒体三分之一以内，
       * 避免小尺寸因圆角达到半径一半而变成圆形、吞掉 full 变体的意义。
       */
      radius: {
        default: "[--icon-tile-radius:min(var(--radius-md),calc(var(--icon-tile-size)/3))]",
        full: "[--icon-tile-radius:calc(infinity*1px)]",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "default",
      radius: "default",
    },
  },
);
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

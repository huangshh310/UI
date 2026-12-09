// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * Marker：轻量单行状态/轨迹与阶段分隔基元，支持 render 多态渲染为 div、a 或 button。
 * 搭配 MarkerIcon 与 MarkerContent 使用，保持图标固定对齐与长路径自动换行。
 */

import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { type ComponentProps } from "react";

/**
 * Marker：面向代理运行轨迹、工具调用日志、阶段分隔与文件变更摘要的轻量单行基元。
 */
export const markerVariants = cva(
  [
    "flex w-full items-center gap-2 rounded-sm text-sm leading-5 text-muted-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:transition-colors [&:is(a,button)]:hover:text-foreground",
    "[&:is(a)]:underline [&:is(a)]:decoration-muted-foreground/45 [&:is(a)]:underline-offset-4 [&:is(a)]:hover:decoration-foreground",
    "[&:is(button)]:border-0 [&:is(button)]:bg-transparent [&:is(button)]:p-0 [&:is(button)]:text-left",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        separator:
          "justify-center gap-3 text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border [&>[data-slot=marker-content]]:flex-none",
        border: "border-b border-border/80 pb-2",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
export type MarkerVariant = NonNullable<VariantProps<typeof markerVariants>["variant"]>;

export interface MarkerProps extends useRender.ComponentProps<"div"> {
  /** 视觉形态：default 默认轨迹行 / separator 带左右细线的阶段分隔 / border 底边框列表行 */
  variant?: MarkerVariant;
}

export interface MarkerIconProps extends ComponentProps<"span"> {}

export interface MarkerContentProps extends ComponentProps<"span"> {}
export function Marker({ className, variant = "default", render, ...props }: MarkerProps) {
  const defaultProps = {
    "data-slot": "marker",
    "data-variant": variant,
    className: cn(markerVariants({ variant }), className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export function MarkerIcon({
  className,
  "aria-hidden": ariaHidden = true,
  ...props
}: MarkerIconProps) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden={ariaHidden}
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function MarkerContent({ className, ...props }: MarkerContentProps) {
  return (
    <span
      data-slot="marker-content"
      className={cn("min-w-0 flex-1 break-words", className)}
      {...props}
    />
  );
}

/**
 * Marker：轻量单行状态/轨迹与阶段分隔基元，支持 render 多态渲染为 div、a 或 button。
 * 搭配 MarkerIcon 与 MarkerContent 使用，保持图标固定对齐与长路径自动换行。
 */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@matt-ui/utils";
import type { MarkerContentProps, MarkerIconProps, MarkerProps } from "./marker.types.js";
import { markerVariants } from "./marker.variants.js";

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

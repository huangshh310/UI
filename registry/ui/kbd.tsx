// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * Kbd：键盘按键提示的键帽芯片。
 *
 * 复刻自 shadcn/ui 的 Kbd 基元。渲染语义 <kbd> 元素，
 * 修饰键图标按平台惯例由使用方提供（⌘ / ⌃ 字符或 svg）；
 * KbdGroup 只负责把组合快捷键的多个键帽排成一组。
 * 两者都是纯展示件，交互语义由所在控件（按钮、输入框提示）承载。
 */

import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";

export const kbdVariants = cva(
  [
    "inline-flex h-5 w-fit min-w-5 select-none items-center justify-center gap-1",
    "rounded-sm border border-solid border-border bg-muted px-1",
    "font-sans text-xs font-medium text-muted-foreground",
    "shadow-[inset_0_-2px_0_0_rgb(0_0_0/0.06),inset_0_1px_0_0_rgb(255_255_255/0.35)]",
    "dark:shadow-[inset_0_-2px_0_0_rgb(0_0_0/0.3),inset_0_1px_0_0_rgb(255_255_255/0.08)]",
    "[&_svg:not([class*=size-])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {},
    defaultVariants: {},
  },
);
export interface KbdProps extends useRender.ComponentProps<"kbd"> {}

export interface KbdGroupProps extends useRender.ComponentProps<"span"> {}
export const Kbd = ({ className, render, ...props }: KbdProps) => {
  const defaultProps = {
    "data-slot": "kbd",
    className: cn(kbdVariants(), className),
  };

  return useRender({
    defaultTagName: "kbd",
    render,
    props: mergeProps<"kbd">(defaultProps, props),
  });
};

export const KbdGroup = ({ className, render, ...props }: KbdGroupProps) => {
  const defaultProps = {
    "data-slot": "kbd-group",
    className: cn("inline-flex items-center gap-1", className),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
};

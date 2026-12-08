/**
 * Kbd：键盘按键提示的键帽芯片。
 *
 * 复刻自 shadcn/ui 的 Kbd 基元。渲染语义 <kbd> 元素，
 * 修饰键图标按平台惯例由使用方提供（⌘ / ⌃ 字符或 svg）；
 * KbdGroup 只负责把组合快捷键的多个键帽排成一组。
 * 两者都是纯展示件，交互语义由所在控件（按钮、输入框提示）承载。
 */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@matt-ui/utils";
import type { KbdGroupProps, KbdProps } from "./kbd.types.js";
import { kbdVariants } from "./kbd.variants.js";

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

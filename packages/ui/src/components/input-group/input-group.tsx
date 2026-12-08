"use client";

/**
 * InputGroup：把输入控件与前/后缀附加件装进同一个边框的组合壳。
 *
 * 复刻自 shadcn/ui 的 Input Group。外壳承担唯一的边框、焦点环与错误态；
 * InputGroupInput/InputGroupTextarea 是剥掉自身描边的无边框控制件；
 * InputGroupAddon 承载图标、文本、Kbd 或操作按钮，
 * 点击附加区空白处会把焦点交还给输入控件（按钮区域除外）。
 */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@matt-ui/utils";
import type { MouseEvent } from "react";
import type {
  InputGroupAddonProps,
  InputGroupButtonProps,
  InputGroupProps,
  InputGroupTextProps,
} from "./input-group.types.js";
import {
  inputGroupAddonVariants,
  inputGroupButtonVariants,
  inputGroupVariants,
} from "./input-group.variants.js";
import { Button } from "../button/index.js";
import { Input } from "../input/index.js";
import { Textarea } from "../textarea/index.js";

export const InputGroup = ({ className, render, ...props }: InputGroupProps) => {
  const defaultProps = {
    role: "group",
    "data-slot": "input-group",
    className: cn(inputGroupVariants(), className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const InputGroupAddon = ({
  className,
  align = "inline-start",
  render,
  onClick,
  ...props
}: InputGroupAddonProps) => {
  /** 点击附加区空白（非按钮）时把焦点交还输入控件，扩大输入的命中区域 */
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target as HTMLElement).closest("button")) {
      event.currentTarget.parentElement
        ?.querySelector<HTMLElement>('[data-slot="input-group-control"], input, textarea')
        ?.focus();
    }
    onClick?.(event);
  };

  const defaultProps = {
    role: "group",
    "data-slot": "input-group-addon",
    "data-align": align,
    className: cn(inputGroupAddonVariants({ align }), className),
    onClick: handleClick,
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const InputGroupButton = ({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: InputGroupButtonProps) => (
  <Button
    type={type}
    data-size={size}
    variant={variant}
    className={cn(inputGroupButtonVariants({ size }), className)}
    {...props}
  />
);

export const InputGroupText = ({ className, render, ...props }: InputGroupTextProps) => {
  const defaultProps = {
    "data-slot": "input-group-text",
    className: cn(
      "flex items-center gap-2 text-sm text-muted-foreground",
      "[&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4",
      className,
    ),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
};

export const InputGroupInput = ({ className, ...props }: React.ComponentProps<typeof Input>) => (
  <Input
    data-slot="input-group-control"
    className={cn(
      "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
      className,
    )}
    {...props}
  />
);

export const InputGroupTextarea = ({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) => (
  <Textarea
    data-slot="input-group-control"
    className={cn(
      "flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 dark:bg-transparent",
      className,
    )}
    {...props}
  />
);

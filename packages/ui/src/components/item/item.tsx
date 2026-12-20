/**
 * Item：列表行的组合基元。
 *
 * 复刻自 shadcn/ui 的 Item。媒体、标题/描述内容与操作区三段式行，
 * 通过 flex-wrap + basis-full 支持头部/尾部整行扩展；
 * ItemGroup 为语义中性的行集合容器（作为列表时由使用方声明 role=list/listitem），ItemSeparator 复用 Separator 画行分隔线。
 * 行本身保持无交互：可点击行用 render 组合渲染为 a/button，
 * 可访问名称与焦点行为由该元素承担。
 */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@matt-ui/utils";
import type {
  ItemActionsProps,
  ItemContentProps,
  ItemDescriptionProps,
  ItemFooterProps,
  ItemGroupProps,
  ItemHeaderProps,
  ItemMediaProps,
  ItemProps,
  ItemSeparatorProps,
  ItemTitleProps,
} from "./item.types.js";
import { itemMediaVariants, itemVariants } from "./item.variants.js";
import { Separator } from "../separator/index.js";

export const Item = ({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: ItemProps) => {
  const defaultProps = {
    "data-slot": "item",
    "data-variant": variant,
    "data-size": size,
    className: cn(itemVariants({ variant, size }), className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemGroup = ({ className, render, ...props }: ItemGroupProps) => {
  const defaultProps = {
    "data-slot": "item-group",
    className: cn("flex flex-col", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemSeparator = ({ className, ...props }: ItemSeparatorProps) => (
  <Separator
    data-slot="item-separator"
    orientation="horizontal"
    className={cn("my-0", className)}
    {...props}
  />
);

export const ItemMedia = ({ className, variant = "default", render, ...props }: ItemMediaProps) => {
  const defaultProps = {
    "data-slot": "item-media",
    "data-variant": variant,
    className: cn(itemMediaVariants({ variant }), className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemContent = ({ className, render, ...props }: ItemContentProps) => {
  const defaultProps = {
    "data-slot": "item-content",
    // 相邻第二个内容块不抢占宽度：标题行 + 元信息行并存时保持各自内容宽度
    className: cn("flex flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemTitle = ({ className, render, ...props }: ItemTitleProps) => {
  const defaultProps = {
    "data-slot": "item-title",
    className: cn("flex w-fit items-center gap-2 text-sm leading-snug font-medium", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemDescription = ({ className, render, ...props }: ItemDescriptionProps) => {
  const defaultProps = {
    "data-slot": "item-description",
    className: cn(
      "line-clamp-2 text-sm leading-normal text-balance text-muted-foreground",
      "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
      className,
    ),
  };

  return useRender({
    defaultTagName: "p",
    render,
    props: mergeProps<"p">(defaultProps, props),
  });
};

export const ItemActions = ({ className, render, ...props }: ItemActionsProps) => {
  const defaultProps = {
    "data-slot": "item-actions",
    className: cn("flex items-center gap-2", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemHeader = ({ className, render, ...props }: ItemHeaderProps) => {
  const defaultProps = {
    "data-slot": "item-header",
    className: cn("flex basis-full items-center justify-between gap-2", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ItemFooter = ({ className, render, ...props }: ItemFooterProps) => {
  const defaultProps = {
    "data-slot": "item-footer",
    className: cn("flex basis-full items-center justify-between gap-2", className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * Item：列表行的组合基元。
 *
 * 复刻自 shadcn/ui 的 Item。媒体、标题/描述内容与操作区三段式行，
 * 通过 flex-wrap + basis-full 支持头部/尾部整行扩展；
 * ItemGroup 为语义中性的行集合容器（作为列表时由使用方声明 role=list/listitem），ItemSeparator 复用 Separator 画行分隔线。
 * 行本身保持无交互：可点击行用 render 组合渲染为 a/button，
 * 可访问名称与焦点行为由该元素承担。
 */

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

export const itemVariants = cva(
  [
    "group/item flex flex-wrap items-center rounded-md border border-transparent",
    "text-sm outline-none transition-colors duration-(--ui-duration-fast)",
    "focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
    "[&_a]:transition-colors",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-border",
        muted: "bg-muted/50",
      },
      size: {
        default: "gap-4 p-4",
        sm: "gap-2.5 px-4 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export const itemMediaVariants = cva(
  [
    "flex shrink-0 items-center justify-center gap-2",
    "group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start",
    "[&_svg]:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 rounded-sm border border-border bg-muted [&_svg:not([class*=size-])]:size-4",
        image: "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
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

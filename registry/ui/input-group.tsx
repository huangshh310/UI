// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * InputGroup：把输入控件与前/后缀附加件装进同一个边框的组合壳。
 *
 * 复刻自 shadcn/ui 的 Input Group。外壳承担唯一的边框、焦点环与错误态；
 * InputGroupInput/InputGroupTextarea 是剥掉自身描边的无边框控制件；
 * InputGroupAddon 承载图标、文本、Kbd 或操作按钮，
 * 点击附加区空白处会把焦点交还给输入控件（按钮区域除外）。
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { type MouseEvent } from "react";

export const inputGroupVariants = cva([
  "group/input-group relative flex min-w-0 items-center rounded-lg border border-transparent bg-card shadow-xs",
  "transition-[border-color,box-shadow] duration-(--ui-duration-fast) outline-none dark:bg-input/30",
  // 单行输入跟随控件高度；textarea 出现时放开高度约束
  "has-[>textarea]:h-auto",
  // block 对齐时外壳改为纵向堆叠，输入控件留出另一端内边距
  "has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
  "has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
  // 焦点环画在外壳：控件聚焦时描边与光环同步出现
  "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-1 has-[[data-slot=input-group-control]:focus-visible]:ring-ring",
  // 错误态：控件携带 aria-invalid 时外壳整体转红
  "has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/30",
  // 禁用态：控件禁用时外壳转为不可用光标与弱化底色
  "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:bg-muted/40",
]);

export const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text items-center justify-center gap-2 py-1.5",
    "text-sm font-medium text-muted-foreground select-none",
    // 控件禁用时附加区同步弱化：状态由内部控件的 :disabled 冒到外壳
    "group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-50",
    "[&>svg:not([class*=size-])]:size-4",
  ],
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end": "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

export const inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[calc(var(--radius-md)-4px)] px-2 has-[>svg]:px-2 [&>svg:not([class*=size-])]:size-3.5",
      sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
      "icon-xs": "size-6 rounded-[calc(var(--radius-md)-4px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});
export type InputGroupAddonAlign = VariantProps<typeof inputGroupAddonVariants>["align"];
export type InputGroupButtonSize = VariantProps<typeof inputGroupButtonVariants>["size"];

export interface InputGroupProps extends useRender.ComponentProps<"div"> {}

export interface InputGroupAddonProps extends useRender.ComponentProps<"div"> {
  /** 附加区位置：inline-start/end 行内两端，block-start/end 输入框上下整行 */
  align?: InputGroupAddonAlign;
}

export interface InputGroupButtonProps extends useRender.ComponentProps<"button"> {
  /** 按钮变体，沿用 Button 的表面语义 */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  /** 组内小尺寸规格：xs/sm 文本键与 icon-xs/icon-sm 方形图标键 */
  size?: InputGroupButtonSize;
}

export interface InputGroupTextProps extends useRender.ComponentProps<"span"> {}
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

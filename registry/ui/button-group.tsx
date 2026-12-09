// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * ButtonGroup：把多个按钮或输入件拼接成共享接缝的一组控件。
 *
 * 复刻自 shadcn/ui 的 ButtonGroup。相邻子件合并边框、剥掉内侧圆角，
 * 视觉上是同一块连续控件；ButtonGroupText 提供哑色前缀/后缀文本格，
 * ButtonGroupSeparator 复用 Separator 在格与格之间画细分隔线。
 * 组内控件仍各自独立交互，本组件只承担布局与 role=group。
 */

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

export const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch",
    "[&>*]:focus-visible:relative [&>*]:focus-visible:z-10",
    "[&>input]:flex-1",
  ],
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          // 分隔线前后的按钮同时剥边,接缝处只留分隔线自身,不出现边框+分隔线的双条带
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none [&>*:has(+[data-slot=button-group-separator])]:border-b-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);
export type ButtonGroupOrientation = VariantProps<typeof buttonGroupVariants>["orientation"];

export interface ButtonGroupProps extends useRender.ComponentProps<"div"> {
  /** 拼接方向：horizontal 横向接缝 / vertical 纵向接缝 */
  orientation?: ButtonGroupOrientation;
}

export interface ButtonGroupTextProps extends useRender.ComponentProps<"div"> {}
export interface ButtonGroupSeparatorProps extends useRender.ComponentProps<"div"> {
  /** 分隔线方向；在横向组内默认垂直竖线 */
  orientation?: "horizontal" | "vertical";
}
export const ButtonGroup = ({
  className,
  orientation = "horizontal",
  render,
  ...props
}: ButtonGroupProps) => {
  const defaultProps = {
    role: "group",
    "data-slot": "button-group",
    "data-orientation": orientation,
    className: cn(buttonGroupVariants({ orientation }), className),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ButtonGroupText = ({ className, render, ...props }: ButtonGroupTextProps) => {
  const defaultProps = {
    "data-slot": "button-group-text",
    className: cn(
      // 圆角必须与按钮的 rounded-lg 一致,接缝处圆角收缩才会露出缺口
      "flex items-center gap-2 rounded-lg border border-border bg-muted px-4 text-sm font-medium shadow-2xs",
      "[&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4",
      className,
    ),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
};

export const ButtonGroupSeparator = ({
  className,
  orientation = "vertical",
  ...props
}: ButtonGroupSeparatorProps) => (
  <Separator
    data-slot="button-group-separator"
    orientation={orientation}
    className={cn(
      "relative m-0! self-stretch bg-input data-[orientation=vertical]:h-auto",
      className,
    )}
    {...props}
  />
);

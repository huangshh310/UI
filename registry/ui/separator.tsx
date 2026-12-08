// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { type ComponentProps } from "react";

export const SEPARATOR_HORIZONTAL_LINE: Record<SeparatorVariant, string> = {
  solid: "h-px bg-border",
  dashed: "h-0 border-t border-dashed border-border bg-transparent",
  gradient: "h-px bg-gradient-to-r from-transparent via-border to-transparent",
};

export const SEPARATOR_VERTICAL_LINE: Record<SeparatorVariant, string> = {
  solid: "w-px bg-border",
  dashed: "w-0 border-l border-dashed border-border bg-transparent",
  gradient: "w-px bg-gradient-to-b from-transparent via-border to-transparent",
};
export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorLabelAlign = "center" | "left" | "right";
export type SeparatorVariant = "solid" | "dashed" | "gradient";

export interface SeparatorProps extends Omit<ComponentProps<"div">, "children"> {
  /** 分隔方向 */
  orientation?: SeparatorOrientation;
  /** 仅水平模式下生效：嵌入的辅助标签文案 */
  label?: string;
  /** 标签水平对齐方式（仅传入 label 时生效） */
  labelAlign?: SeparatorLabelAlign;
  /** 线条视觉样式：实线 / 虚线 / 渐变消隐 */
  variant?: SeparatorVariant;
}
/** 水平方向带标签的分隔线：两侧线段随 labelAlign 决定使用真分隔线或纯装饰 span */
const LabeledHorizontalSeparator = ({
  label,
  labelAlign = "center",
  variant = "solid",
  className,
  orientation: _orientation,
  ...rest
}: SeparatorProps) => {
  const lineClass = cn("flex-1", SEPARATOR_HORIZONTAL_LINE[variant]);
  return (
    <div
      data-slot="separator"
      data-orientation="horizontal"
      data-align={labelAlign}
      data-variant={variant}
      {...rest}
      className={cn("flex w-full items-center gap-3", className)}
    >
      {labelAlign !== "left" && <BaseSeparator orientation="horizontal" className={lineClass} />}
      <span
        data-slot="separator-label"
        className="shrink-0 font-sans text-xs font-medium tracking-[0.01em] text-muted-foreground"
      >
        {label}
      </span>
      {labelAlign !== "right" &&
        (labelAlign === "left" ? (
          <BaseSeparator orientation="horizontal" className={lineClass} />
        ) : (
          <span aria-hidden="true" className={lineClass} />
        ))}
    </div>
  );
};

export const Separator = ({
  orientation = "horizontal",
  label,
  labelAlign,
  variant = "solid",
  className,
  ...rest
}: SeparatorProps) => {
  if (orientation === "horizontal" && label) {
    return (
      <LabeledHorizontalSeparator
        orientation={orientation}
        label={label}
        labelAlign={labelAlign}
        variant={variant}
        className={className}
        {...rest}
      />
    );
  }
  return (
    <BaseSeparator
      data-slot="separator"
      data-variant={variant}
      {...rest}
      orientation={orientation}
      className={cn(
        "shrink-0",
        orientation === "horizontal"
          ? cn("w-full", SEPARATOR_HORIZONTAL_LINE[variant])
          : cn("h-full min-h-4", SEPARATOR_VERTICAL_LINE[variant]),
        className,
      )}
    />
  );
};

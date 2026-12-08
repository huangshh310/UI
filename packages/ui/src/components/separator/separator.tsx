"use client";

import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@matt-ui/utils";
import type { SeparatorProps } from "./separator.types.js";
import { SEPARATOR_HORIZONTAL_LINE, SEPARATOR_VERTICAL_LINE } from "./separator.variants.js";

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

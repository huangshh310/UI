"use client";

import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@matt-ui/utils";
import type { SeparatorProps } from "./separator.types.js";
import { SEPARATOR_HORIZONTAL_LINE, SEPARATOR_VERTICAL_LINE } from "./separator.variants.js";

export const Separator = ({
  orientation = "horizontal",
  label,
  labelAlign = "center",
  variant = "solid",
  className,
}: SeparatorProps) => {
  if (orientation === "horizontal" && label) {
    const lineClass = cn("flex-1", SEPARATOR_HORIZONTAL_LINE[variant]);
    return (
      <div
        data-slot="separator"
        data-orientation="horizontal"
        data-align={labelAlign}
        data-variant={variant}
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
  }

  return (
    <BaseSeparator
      data-slot="separator"
      data-variant={variant}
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

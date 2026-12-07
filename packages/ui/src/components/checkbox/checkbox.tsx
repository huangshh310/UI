"use client";

/**
 * Checkbox：带可选标签、说明与错误提示的标准复选框。
 * 单个交互行为只来自 底层复选原语。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { CheckboxControl } from "./checkbox-control.js";
import { CheckboxError, CheckboxLabelBody } from "./checkbox-parts.js";
import type { CheckboxProps } from "./checkbox.types.js";

export { CheckboxControl };

const joinDescribedBy = (custom: string | undefined, errorId: string, hasError: boolean) =>
  [custom, hasError ? errorId : undefined].filter(Boolean).join(" ") || undefined;

export const Checkbox = ({
  label,
  description,
  error,
  size = "md",
  shape = "rounded",
  tone = "primary",
  className,
  id,
  ...props
}: CheckboxProps) => {
  const autoId = useId();
  const controlId = id ?? autoId;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(error);
  const control = (
    <CheckboxControl
      {...props}
      id={controlId}
      size={size}
      shape={shape}
      tone={tone}
      slot="checkbox"
      aria-invalid={hasError || undefined}
      aria-describedby={joinDescribedBy(props["aria-describedby"], errorId, hasError)}
      className={cn(!label && className)}
    />
  );

  if (!label) return control;
  const body = (
    <CheckboxLabelBody
      controlId={controlId}
      disabled={props.disabled}
      className={className}
      control={control}
      label={label}
      description={description}
    />
  );
  if (!error) return body;
  return (
    <div className="flex flex-col gap-1.5">
      {body}
      <CheckboxError id={errorId} error={error} />
    </div>
  );
};

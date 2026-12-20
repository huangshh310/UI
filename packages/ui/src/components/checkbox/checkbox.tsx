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

  const body = label ? (
    <CheckboxLabelBody
      controlId={controlId}
      disabled={props.disabled}
      className={className}
      control={control}
      label={label}
      description={description}
    />
  ) : (
    control
  );
  if (!error) return body;
  // 无标签时也渲染错误提示，保证 aria-describedby 指向的节点存在
  return (
    <div data-slot="checkbox-field" className="flex flex-col gap-1.5">
      {body}
      <CheckboxError id={errorId} error={error} />
    </div>
  );
};

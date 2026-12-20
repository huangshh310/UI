/**
 * Checkbox 的内部视觉部件：标签正文与错误提示。
 * 行为仍集中在 CheckboxControl，本文件只做布局。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";

export const CheckboxLabelBody = ({
  controlId,
  disabled,
  className,
  control,
  label,
  description,
}: {
  controlId: string;
  disabled?: boolean;
  className?: string;
  control: ReactNode;
  label: ReactNode;
  description?: string;
}) => (
  <label
    htmlFor={controlId}
    data-slot="checkbox-item"
    data-disabled={disabled ? "" : undefined}
    className={cn(
      "inline-flex cursor-pointer items-start gap-2.5 font-sans select-none data-disabled:cursor-not-allowed data-disabled:opacity-55",
      className,
    )}
  >
    <span className={description ? "mt-0.5 inline-flex" : "inline-flex"}>{control}</span>
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] leading-snug font-medium text-foreground">{label}</span>
      {description && (
        <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
      )}
    </span>
  </label>
);

export const CheckboxError = ({ id, error }: { id: string; error: string }) => (
  <p id={id} role="alert" data-slot="checkbox-error" className="m-0 text-xs text-destructive">
    {error}
  </p>
);

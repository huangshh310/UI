"use client";

/**
 * PasswordInput：带显隐切换的密码输入框。
 *
 * 输入行为仍由 Input/底层实现 提供；这里只集中管理 password/text 类型切换、
 * 可访问按钮名称、标签与错误提示。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { Input, InputFeedback } from "../input/index.js";
import { PasswordVisibilityButton } from "./password-input-parts.js";
import type { PasswordInputProps } from "./password-input.types.js";
import {
  PASSWORD_INPUT_LABEL_CLASS,
  PASSWORD_INPUT_ROOT_CLASS,
} from "./password-input.variants.js";
import { usePasswordReveal } from "./use-password-reveal.js";

const joinDescribedBy = (
  custom: string | undefined,
  messageId: string,
  error?: string,
  desc?: string,
) => [custom, error || desc ? messageId : undefined].filter(Boolean).join(" ") || undefined;

export const PasswordInput = ({
  label,
  description,
  error,
  revealable = true,
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  className,
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  ...props
}: PasswordInputProps) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const describedBy = joinDescribedBy(ariaDescribedBy, messageId, error, description);
  const { shown, toggle } = usePasswordReveal({ revealed, defaultRevealed, onRevealedChange });
  const showToggle = revealable && !disabled;

  return (
    <div data-slot="password-input" className={cn(PASSWORD_INPUT_ROOT_CLASS, className)}>
      {label && (
        <label htmlFor={inputId} className={PASSWORD_INPUT_LABEL_CLASS}>
          {label}
        </label>
      )}
      <div className="relative">
        <Input
          id={inputId}
          type={shown ? "text" : "password"}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={revealable ? "pr-9" : undefined}
          {...props}
        />
        {showToggle && <PasswordVisibilityButton shown={shown} onToggle={toggle} />}
      </div>
      <InputFeedback id={messageId} description={description} error={error} />
    </div>
  );
};

"use client";

/**
 * PasswordInput：带显隐切换的密码输入框。
 *
 * 输入行为仍由 Input/底层实现 提供；这里只集中管理 password/text 类型切换、
 * 可访问按钮名称、标签与错误提示。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { Input } from "../input/index.js";
import { InputFeedback } from "../input/index.js";
import { PasswordVisibilityButton } from "./password-input-parts.js";
import type { PasswordInputProps } from "./password-input.types.js";
import { usePasswordReveal } from "./use-password-reveal.js";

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
  ...props
}: PasswordInputProps) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const { shown, toggle } = usePasswordReveal({ revealed, defaultRevealed, onRevealedChange });

  return (
    <div
      data-slot="password-input"
      className={cn("flex w-full flex-col gap-1.5 font-sans", className)}
    >
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium tracking-tight text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        <Input
          id={inputId}
          type={shown ? "text" : "password"}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          className={revealable ? "pr-9" : undefined}
          {...props}
        />
        {revealable && !disabled && <PasswordVisibilityButton shown={shown} onToggle={toggle} />}
      </div>
      <InputFeedback description={description} error={error} />
    </div>
  );
};

"use client";

/**
 * PasswordInput：带显隐切换的密码输入框。
 *
 * 输入行为仍由 Input/底层实现 提供；这里只集中管理 password/text 类型切换、
 * 可访问按钮名称、标签与错误提示。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { Input, InputFeedback } from "../input/index.js";
import { PasswordVisibilityButton } from "./password-input-parts.js";
import type { PasswordInputProps } from "./password-input.types.js";
import {
  DEFAULT_PASSWORD_INPUT_LABELS,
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

interface PasswordControlProps {
  inputId: string;
  shown: boolean;
  showToggle: boolean;
  disabled?: boolean;
  invalid: boolean;
  describedBy?: string;
  labels: typeof DEFAULT_PASSWORD_INPUT_LABELS;
  onToggle: () => void;
  inputProps: Omit<
    PasswordInputProps,
    | "label"
    | "description"
    | "error"
    | "revealable"
    | "revealed"
    | "defaultRevealed"
    | "onRevealedChange"
    | "labels"
    | "className"
    | "style"
    | "id"
    | "disabled"
    | "aria-describedby"
  >;
}

const PasswordControl = ({
  inputId,
  shown,
  showToggle,
  disabled,
  invalid,
  describedBy,
  labels,
  onToggle,
  inputProps,
}: PasswordControlProps) => (
  <div className="relative">
    <Input
      id={inputId}
      type={shown ? "text" : "password"}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={showToggle ? "pr-9" : undefined}
      {...inputProps}
    />
    {showToggle && (
      <PasswordVisibilityButton
        shown={shown}
        controls={inputId}
        labels={labels}
        onToggle={onToggle}
      />
    )}
  </div>
);

export const PasswordInput = ({
  label,
  description,
  error,
  revealable = true,
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  labels,
  className,
  style,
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
  const text = useMemo(() => ({ ...DEFAULT_PASSWORD_INPUT_LABELS, ...labels }), [labels]);

  return (
    <div
      data-slot="password-input"
      className={cn(PASSWORD_INPUT_ROOT_CLASS, className)}
      style={style}
    >
      {label && (
        <label htmlFor={inputId} className={PASSWORD_INPUT_LABEL_CLASS}>
          {label}
        </label>
      )}
      <PasswordControl
        inputId={inputId}
        shown={shown}
        showToggle={revealable && !disabled}
        disabled={disabled}
        invalid={Boolean(error)}
        describedBy={describedBy}
        labels={text}
        onToggle={toggle}
        inputProps={props}
      />
      <InputFeedback id={messageId} description={description} error={error} />
    </div>
  );
};

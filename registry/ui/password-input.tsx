// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PasswordInput：带显隐切换的密码输入框。
 *
 * 输入行为仍由 Input/底层实现 提供；这里只集中管理 password/text 类型切换、
 * 可访问按钮名称、标签与错误提示。
 */

import { Input, InputFeedback, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export const PASSWORD_INPUT_ROOT_CLASS = "flex w-full flex-col gap-1.5 font-sans";
export const PASSWORD_INPUT_LABEL_CLASS = "text-[13px] font-medium tracking-tight text-foreground";
/** 带显隐切换的密码输入框 Props。 */
export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 受控明文可见状态 */
  revealed?: boolean;
  /** 非受控初始明文可见状态 */
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** 是否显示显隐按钮，默认 true */
  revealable?: boolean;
}
const buttonClass =
  "absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";

const PasswordVisibilityButton = ({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-label={shown ? "隐藏密码" : "显示密码"}
    onClick={onToggle}
    className={buttonClass}
  >
    {shown ? (
      <EyeOff aria-hidden="true" className="size-3.5" />
    ) : (
      <Eye aria-hidden="true" className="size-3.5" />
    )}
  </button>
);
const usePasswordReveal = ({
  revealed,
  defaultRevealed = false,
  onRevealedChange,
}: {
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
}) => {
  const controlled = revealed !== undefined;
  const [internal, setInternal] = useState(defaultRevealed);
  const shown = controlled ? revealed : internal;
  const toggle = () => {
    if (!controlled) setInternal(!shown);
    onRevealedChange?.(!shown);
  };
  return { shown, toggle };
};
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

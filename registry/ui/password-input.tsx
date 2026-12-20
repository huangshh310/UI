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
import { useId, useMemo, useState } from "react";

export const PASSWORD_INPUT_ROOT_CLASS = "flex w-full flex-col gap-1.5 font-sans";
export const PASSWORD_INPUT_LABEL_CLASS = "text-[13px] font-medium tracking-tight text-foreground";

/** 显隐按钮的默认无障碍文案 */
export const DEFAULT_PASSWORD_INPUT_LABELS: PasswordInputLabels = {
  show: "显示密码",
  hide: "隐藏密码",
};
/** 组件内部生成的无障碍文案 */
export interface PasswordInputLabels {
  /** 密码隐藏时显隐按钮的无障碍名称 */
  show: string;
  /** 密码可见时显隐按钮的无障碍名称 */
  hide: string;
}

/** 带显隐切换的密码输入框 Props；className 与 style 作用于根节点，其余原生属性透传到 input。 */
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
  /** 覆盖组件内部的无障碍文案 */
  labels?: Partial<PasswordInputLabels>;
}
const buttonClass =
  "absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";

const PasswordVisibilityButton = ({
  shown,
  controls,
  labels,
  onToggle,
}: {
  shown: boolean;
  controls: string;
  labels: PasswordInputLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    data-slot="password-input-toggle"
    aria-label={shown ? labels.hide : labels.show}
    aria-controls={controls}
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

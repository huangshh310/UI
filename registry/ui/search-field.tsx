// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * SearchField：带搜索图标和清空按钮的搜索输入框。
 *
 * 输入语义来自原生 searchbox；清空按钮只负责把值重置为空字符串并通知调用者，
 * 不实现浏览器私有或平台相关的搜索行为。
 */

import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { type ChangeEvent, type ReactNode, useId, useState } from "react";

/** 带搜索图标与清空按钮的搜索输入框 Props。 */
export interface SearchFieldProps extends Omit<InputProps, "type" | "value" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 是否在有内容时显示清空按钮，默认 true */
  clearable?: boolean;
  onClear?: () => void;
}
const SearchClearButton = ({ onClear }: { onClear: () => void }) => (
  <button
    type="button"
    aria-label="清空搜索"
    onClick={onClear}
    className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);

const iconClass =
  "pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/80";

interface SearchControlRowProps extends Omit<SearchFieldProps, "label" | "description" | "error"> {
  inputId: string;
  current: string;
  invalid: boolean;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  clearButton?: ReactNode;
}

const SearchControlRow = ({
  inputId,
  current,
  invalid,
  onInputChange,
  clearButton,
  disabled,
  ...props
}: SearchControlRowProps) => (
  <div className="relative">
    <Search aria-hidden="true" className={iconClass} />
    <Input
      id={inputId}
      type="search"
      value={current}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      className="pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
      {...props}
      onChange={onInputChange}
    />
    {clearButton}
  </div>
);

const SearchFieldFeedback = ({ description, error }: { description?: string; error?: string }) => {
  if (error) {
    return (
      <p role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (description) return <p className="m-0 text-xs text-muted-foreground">{description}</p>;
  return null;
};

interface SearchFieldViewProps extends Omit<SearchControlRowProps, "clearButton" | "invalid"> {
  label?: string;
  description?: string;
  error?: string;
  className?: string;
  clearButton?: ReactNode;
}

const SearchFieldView = ({
  label,
  description,
  error,
  className,
  inputId,
  ...controlProps
}: SearchFieldViewProps) => (
  <div data-slot="search-field" className={cn("flex w-full flex-col gap-1.5 font-sans", className)}>
    {label && (
      <label htmlFor={inputId} className="text-[13px] font-medium tracking-tight text-foreground">
        {label}
      </label>
    )}
    <SearchControlRow {...controlProps} inputId={inputId} invalid={Boolean(error)} />
    <SearchFieldFeedback description={description} error={error} />
  </div>
);
const useSearchFieldController = (props: SearchFieldProps) => {
  const autoId = useId();
  const inputId = props.id ?? autoId;
  const { current, update } = useSearchValue({
    value: props.value,
    defaultValue: props.defaultValue,
    onValueChange: props.onValueChange,
  });
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    update(event.currentTarget.value);
    props.onChange?.(event);
  };
  const clear = () => {
    update("");
    props.onClear?.();
  };
  return { inputId, current, handleChange, clear };
};
const useSearchValue = ({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) => {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const current = String(controlled ? value : internal);
  const update = (next: string) => {
    if (!controlled) setInternal(next);
    onValueChange?.(next);
  };
  return { current, update };
};
export const SearchField = (props: SearchFieldProps) => {
  const controller = useSearchFieldController(props);
  const showClear = (props.clearable ?? true) && !props.disabled && controller.current.length > 0;
  return (
    <SearchFieldView
      {...props}
      label={props.label}
      description={props.description}
      error={props.error}
      className={props.className}
      inputId={controller.inputId}
      current={controller.current}
      disabled={props.disabled}
      onInputChange={controller.handleChange}
      clearButton={showClear ? <SearchClearButton onClear={controller.clear} /> : undefined}
    />
  );
};

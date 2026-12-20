/**
 * SearchField 的内部视觉部件：清空按钮、输入框组合与反馈信息。
 */
import { cn } from "@matt-ui/utils";
import { Search, X } from "lucide-react";
import type { ChangeEvent, ReactNode, RefCallback } from "react";
import { Input, InputFeedback } from "../input/index.js";
import type { SearchFieldProps } from "./search-field.types.js";
import {
  SEARCH_FIELD_CLEAR_BTN_CLASS,
  SEARCH_FIELD_ICON_CLASS,
  SEARCH_FIELD_INPUT_CLASS,
  SEARCH_FIELD_LABEL_CLASS,
  SEARCH_FIELD_ROOT_CLASS,
} from "./search-field.variants.js";

export const SearchClearButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    data-slot="search-field-clear"
    aria-label={label}
    onClick={onClear}
    className={SEARCH_FIELD_CLEAR_BTN_CLASS}
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);

interface SearchControlRowProps extends Omit<
  SearchFieldProps,
  "label" | "description" | "error" | "clearable" | "onClear" | "onValueChange" | "ref"
> {
  inputId: string;
  inputRef: RefCallback<HTMLInputElement>;
  describedBy?: string;
  controlled: boolean;
  current: string;
  invalid: boolean;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  clearButton?: ReactNode;
}

export const SearchControlRow = ({
  inputId,
  inputRef,
  describedBy,
  controlled,
  current,
  invalid,
  onInputChange,
  clearButton,
  disabled,
  value: _value,
  defaultValue,
  className: _className,
  onChange: _onChange,
  ...restProps
}: SearchControlRowProps) => (
  <div className="relative">
    <Search aria-hidden="true" className={SEARCH_FIELD_ICON_CLASS} />
    <Input
      {...restProps}
      ref={inputRef}
      id={inputId}
      type="search"
      value={controlled ? current : undefined}
      defaultValue={controlled ? undefined : defaultValue}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={SEARCH_FIELD_INPUT_CLASS}
      onChange={onInputChange}
    />
    {clearButton}
  </div>
);

interface SearchFieldViewProps extends Omit<SearchControlRowProps, "clearButton" | "invalid"> {
  label?: string;
  description?: string;
  error?: string;
  messageId: string;
  className?: string;
  clearButton?: ReactNode;
}

export const SearchFieldView = ({
  label,
  description,
  error,
  messageId,
  className,
  inputId,
  "aria-describedby": ariaDescribedBy,
  ...controlProps
}: SearchFieldViewProps) => {
  const describedBy =
    [ariaDescribedBy, error || description ? messageId : undefined].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div data-slot="search-field" className={cn(SEARCH_FIELD_ROOT_CLASS, className)}>
      {label && (
        <label htmlFor={inputId} className={SEARCH_FIELD_LABEL_CLASS}>
          {label}
        </label>
      )}
      <SearchControlRow
        {...controlProps}
        inputId={inputId}
        describedBy={describedBy}
        invalid={Boolean(error)}
      />
      <InputFeedback id={messageId} description={description} error={error} />
    </div>
  );
};

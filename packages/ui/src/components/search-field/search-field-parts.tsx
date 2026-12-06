/**
 * SearchField 的内部视觉部件：清空按钮。
 */
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";

export const SearchClearButton = ({ onClear }: { onClear: () => void }) => (
  <button
    type="button"
    aria-label="清空搜索"
    onClick={onClear}
    className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);

import { Search } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";
import { Input } from "../input/index.js";
import type { SearchFieldProps } from "./search-field.types.js";

const iconClass =
  "pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/80";

interface SearchControlRowProps extends Omit<SearchFieldProps, "label" | "description" | "error"> {
  inputId: string;
  current: string;
  invalid: boolean;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  clearButton?: ReactNode;
}

export const SearchControlRow = ({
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

export const SearchFieldFeedback = ({
  description,
  error,
}: {
  description?: string;
  error?: string;
}) => {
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

export const SearchFieldView = ({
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

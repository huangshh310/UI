/**
 * TagsInput 的视图层：标签、文本输入与反馈文案的组合。
 */
import { Field } from "@base-ui/react/field";
import { cn } from "@matt-ui/utils";
import type { ClipboardEvent, KeyboardEvent, ReactNode } from "react";
import { InputFeedback } from "../input/index.js";
import { ClearTagsButton, TagChip } from "./tags-input-parts.js";
import { tagsInputShellVariants } from "./tags-input.variants.js";
import type { useTagsInput } from "./use-tags-input.js";

const inputClass =
  "min-w-20 flex-1 border-0 bg-transparent p-0 px-1 font-sans text-inherit outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed";

type State = ReturnType<typeof useTagsInput>;

interface TagsControlProps {
  state: State;
  inputId: string;
  placeholder: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid: boolean;
  ariaLabel?: string;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

const TagsTextControl = (props: TagsControlProps) => (
  <Field.Control
    id={props.inputId}
    value={props.state.inputValue}
    disabled={props.disabled}
    readOnly={props.readOnly}
    required={props.required && props.state.tags.length === 0}
    aria-label={props.ariaLabel}
    aria-invalid={props.invalid || undefined}
    placeholder={props.state.tags.length === 0 ? props.placeholder : undefined}
    onChange={(event) => props.state.setInputValue(event.currentTarget.value)}
    onKeyDown={props.onKeyDown}
    onPaste={props.onPaste}
    className={inputClass}
  />
);

interface TagsShellProps extends TagsControlProps {
  name?: string;
  clearable: boolean;
  tagTrailing?: (tag: string) => ReactNode;
  variant: "default" | "filled" | "ghost";
  size: "sm" | "md" | "lg";
  radius: "md" | "lg" | "pill";
}

export const TagsShell = (props: TagsShellProps) => (
  <div
    data-disabled={props.disabled ? "" : undefined}
    data-invalid={props.invalid ? "" : undefined}
    className={tagsInputShellVariants({
      variant: props.variant,
      size: props.size,
      radius: props.radius,
    })}
  >
    {props.state.tags.map((tag) => (
      <TagChip
        key={tag}
        tag={tag}
        trailing={props.tagTrailing?.(tag)}
        removable={props.state.editable}
        onRemove={() => props.state.removeTag(tag)}
      />
    ))}
    <TagsTextControl {...props} />
    {props.name && <input type="hidden" name={props.name} value={props.state.tags.join(",")} />}
    {props.clearable && props.state.editable && props.state.tags.length > 0 && (
      <ClearTagsButton onClear={props.state.clear} />
    )}
  </div>
);

export interface TagsInputViewProps extends Omit<
  TagsShellProps,
  "state" | "onPaste" | "onKeyDown"
> {
  label?: string;
  description?: string;
  error?: string;
  className?: string;
  state: State;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export const TagsInputView = ({
  label,
  description,
  error,
  className,
  inputId,
  ...shellProps
}: TagsInputViewProps) => (
  <div data-slot="tags-input" className={cn("flex w-full flex-col gap-1.5 font-sans", className)}>
    {label && (
      <label htmlFor={inputId} className="text-[13px] font-medium tracking-tight text-foreground">
        {label}
      </label>
    )}
    <TagsShell {...shellProps} inputId={inputId} />
    <TagsInputFeedback description={description} error={error} />
  </div>
);

export const TagsInputFeedback = InputFeedback;

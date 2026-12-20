/**
 * TagsInput 的视图层：标签、文本输入与反馈文案的组合。
 */
import { Field } from "@base-ui/react/field";
import { cn } from "@matt-ui/utils";
import type {
  ClipboardEvent,
  ComponentProps,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  RefCallback,
} from "react";
import { InputFeedback } from "../input/index.js";
import { ClearTagsButton, TagChip } from "./tags-input-parts.js";
import type { TagsInputLabels } from "./tags-input.types.js";
import { tagsInputShellVariants } from "./tags-input.variants.js";
import type { useTagsInput } from "./use-tags-input.js";

const inputClass =
  "min-w-20 flex-1 border-0 bg-transparent p-0 px-1 font-sans text-inherit outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed";

type State = ReturnType<typeof useTagsInput>;

interface TagsControlProps {
  state: State;
  inputId: string;
  bindInput: RefCallback<HTMLInputElement>;
  describedBy?: string;
  placeholder: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid: boolean;
  ariaLabel?: string;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

const TagsTextControl = ({ bindInput, ...props }: TagsControlProps) => (
  <Field.Control
    ref={bindInput}
    id={props.inputId}
    value={props.state.inputValue}
    disabled={props.disabled}
    readOnly={props.readOnly}
    required={props.required && props.state.tags.length === 0}
    aria-label={props.ariaLabel}
    aria-invalid={props.invalid || undefined}
    aria-describedby={props.describedBy}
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
  labels: TagsInputLabels;
  tagTrailing?: (tag: string) => ReactNode;
  variant: "default" | "filled" | "ghost";
  size: "sm" | "md" | "lg";
  radius: "md" | "lg" | "pill";
  onFocusInput: () => void;
}

export const TagsShell = (props: TagsShellProps) => {
  const handleShellMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest("button,input")) return;
    event.preventDefault();
    props.onFocusInput();
  };

  return (
    <div
      role="presentation"
      data-slot="tags-input-control"
      data-disabled={props.disabled ? "" : undefined}
      data-invalid={props.invalid ? "" : undefined}
      onMouseDown={props.disabled ? undefined : handleShellMouseDown}
      className={tagsInputShellVariants({
        variant: props.variant,
        size: props.size,
        radius: props.radius,
      })}
    >
      {props.state.tags.map((tag, index) => (
        <TagChip
          key={`${tag}-${index}`}
          tag={tag}
          trailing={props.tagTrailing?.(tag)}
          removeLabel={props.labels.removeTag(tag)}
          removable={props.state.editable}
          onRemove={() => {
            props.state.removeTagAt(index);
            props.onFocusInput();
          }}
        />
      ))}
      <TagsTextControl {...props} />
      {props.name && <input type="hidden" name={props.name} value={props.state.tags.join(",")} />}
      {props.clearable && props.state.editable && props.state.tags.length > 0 && (
        <ClearTagsButton
          label={props.labels.clearAll}
          onClear={() => {
            props.state.clear();
            props.onFocusInput();
          }}
        />
      )}
    </div>
  );
};

export interface TagsInputViewProps extends Omit<
  TagsShellProps,
  "state" | "onPaste" | "onKeyDown" | "describedBy"
> {
  divProps?: ComponentProps<"div">;
  label?: string;
  description?: string;
  error?: string;
  messageId: string;
  ariaDescribedBy?: string;
  className?: string;
  state: State;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export const TagsInputView = ({
  divProps,
  label,
  description,
  error,
  messageId,
  ariaDescribedBy,
  className,
  inputId,
  ...shellProps
}: TagsInputViewProps) => {
  const describedBy =
    [ariaDescribedBy, error || description ? messageId : undefined].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div
      {...divProps}
      data-slot="tags-input"
      className={cn("flex w-full flex-col gap-1.5 font-sans", className)}
    >
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium tracking-tight text-foreground">
          {label}
        </label>
      )}
      <TagsShell {...shellProps} inputId={inputId} describedBy={describedBy} />
      <TagsInputFeedback id={messageId} description={description} error={error} />
    </div>
  );
};

export const TagsInputFeedback = InputFeedback;

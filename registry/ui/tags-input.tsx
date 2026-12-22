// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TagsInput：普通字符串标签输入框。
 *
 * 它面向“topics/skills”这类字符串数组；结构化上下文胶囊仍由 TokenInput 负责。
 * 输入交互来自原生 input，标签数组、去重、数量上限、粘贴拆分与键盘删除集中在控制器中。
 */

import {
  InputFeedback,
  type InputRadius,
  type InputSize,
  type InputVariant,
} from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Field } from "@base-ui/react/field";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import {
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefCallback,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const tagsInputShellVariants = cva(
  "flex w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 border border-solid font-sans text-foreground transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-card shadow-xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-accent/55 focus-within:bg-card",
      },
      size: {
        sm: "min-h-8.5 px-2 py-1 text-xs",
        md: "min-h-9.5 px-2.5 py-1.5 text-sm",
        lg: "min-h-11 px-3 py-2 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "md", radius: "md" },
  },
);

export const tagsInputTagVariants = cva(
  "inline-flex max-w-44 items-center gap-1 rounded-md border border-solid border-border/80 bg-secondary/75 px-1.5 py-0.5 text-xs leading-4 font-medium text-foreground dark:border-white/10 dark:bg-white/8",
);
export type TagsInputRejectReason = "duplicate" | "invalid" | "max";

export interface TagsInputRejection {
  text: string;
  reason: TagsInputRejectReason;
  message?: string;
}

/** 组件内部生成的界面文案 */
export interface TagsInputLabels {
  /** 默认占位文字 */
  placeholder: string;
  /** 标签移除按钮的无障碍名称 */
  removeTag: (tag: string) => string;
  /** 清空按钮的无障碍名称 */
  clearAll: string;
  /** 超出数量上限的反馈 */
  maxReached: (max: number) => string;
  /** 重复标签的反馈 */
  duplicate: string;
  /** validateTag 拒绝且未返回消息时的反馈 */
  invalid: string;
}

/** 普通字符串标签输入框的 Props。 */
export interface TagsInputProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** 受控标签数组 */
  value?: string[];
  /** 非受控初始标签数组 */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 输入框上方的可见标签，同时作为输入框可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 占位文字，默认 labels.placeholder */
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 最多允许的标签数量 */
  max?: number;
  /** 返回 true 表示接受；返回字符串表示拒绝原因 */
  validateTag?: (text: string) => true | string;
  onTagReject?: (rejections: TagsInputRejection[]) => void;
  /** 是否允许重复标签，默认 false */
  allowDuplicates?: boolean;
  /** 显示一键清空按钮 */
  clearable?: boolean;
  /** 标签右侧的自定义内容 */
  tagTrailing?: (tag: string) => ReactNode;
  variant?: InputVariant;
  size?: InputSize;
  radius?: InputRadius;
  /** 覆盖组件内部文案 */
  labels?: Partial<TagsInputLabels>;
}

/** useTagsInput 需要的行为配置子集。 */
export type TagsInputStateProps = Pick<
  TagsInputProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "max"
  | "validateTag"
  | "allowDuplicates"
  | "onTagReject"
  | "disabled"
  | "readOnly"
>;
const iconButtonClass =
  "inline-flex size-4 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";

const TagChip = ({
  tag,
  trailing,
  removeLabel,
  removable,
  onRemove,
}: {
  tag: string;
  trailing?: ReactNode;
  removeLabel: string;
  removable: boolean;
  onRemove: () => void;
}) => (
  <span data-slot="tags-input-tag" className={tagsInputTagVariants()}>
    <span className="truncate">{tag}</span>
    {trailing}
    {removable && (
      <button type="button" aria-label={removeLabel} onClick={onRemove} className={iconButtonClass}>
        <X aria-hidden="true" className="size-2.5" />
      </button>
    )}
  </span>
);

const ClearTagsButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    aria-label={label}
    data-slot="tags-input-clear"
    onClick={onClear}
    className="ml-auto inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);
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

const TagsShell = (props: TagsShellProps) => {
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

interface TagsInputViewProps extends Omit<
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

const TagsInputView = ({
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

const TagsInputFeedback = InputFeedback;
export const DEFAULT_TAGS_INPUT_LABELS: TagsInputLabels = {
  placeholder: "输入后按 Enter 添加",
  removeTag: (tag) => `移除标签 ${tag}`,
  clearAll: "清空全部标签",
  maxReached: (max) => `最多添加 ${max} 个标签`,
  duplicate: "标签已存在",
  invalid: "标签不符合要求",
};
const normalizeTag = (text: string) => text.trim();

interface TagRules {
  max?: number;
  allowDuplicates: boolean;
  validateTag?: (text: string) => true | string;
}

const inspectTag = (
  text: string,
  tags: string[],
  { max, allowDuplicates, validateTag }: TagRules,
): TagsInputRejection | null => {
  if (max !== undefined && tags.length >= max) return { text, reason: "max" };
  if (!allowDuplicates && tags.includes(text)) return { text, reason: "duplicate" };
  const verdict = validateTag?.(text);
  if (verdict === true || verdict === undefined) return null;
  return { text, reason: "invalid", message: typeof verdict === "string" ? verdict : undefined };
};

const calculateAddedTags = (tags: string[], texts: string[], rules: TagRules) => {
  const next = [...tags];
  const accepted: string[] = [];
  const rejected: TagsInputRejection[] = [];
  for (const raw of texts) {
    const text = normalizeTag(raw);
    if (!text) continue;
    const problem = inspectTag(text, next, rules);
    if (problem) rejected.push(problem);
    else {
      next.push(text);
      accepted.push(text);
    }
  }
  return { next, accepted, rejected };
};

/** 拒绝标签时的默认用户可见反馈；自定义校验失败优先使用 validateTag 返回的消息。 */
const rejectionMessage = (
  rejection: TagsInputRejection,
  labels: TagsInputLabels,
  max?: number,
): string => {
  if (rejection.message) return rejection.message;
  if (rejection.reason === "max") return labels.maxReached(max ?? 0);
  if (rejection.reason === "duplicate") return labels.duplicate;
  return labels.invalid;
};
type AdditionProps = Omit<
  Pick<TagsInputStateProps, "max" | "validateTag" | "allowDuplicates" | "onTagReject">,
  "allowDuplicates"
> & {
  allowDuplicates: boolean;
  tags: string[];
  editable: boolean;
  inputValue: string;
  commit: (next: string[]) => void;
  clearFeedback: () => void;
  reject: (rejection: TagsInputRejection) => void;
  setInputValue: (next: string) => void;
};

const useTagAddition = (props: AdditionProps) => {
  const addTexts = (texts: string[]) => {
    if (!props.editable) return false;
    const result = calculateAddedTags(props.tags, texts, props);
    if (result.rejected.length > 0) {
      props.onTagReject?.(result.rejected);
      props.reject(result.rejected[0]!);
    } else {
      props.clearFeedback();
    }
    if (result.accepted.length > 0) props.commit(result.next);
    return result.accepted.length > 0;
  };

  const addFromInput = (text = props.inputValue) => {
    const added = addTexts([text]);
    if (added) props.setInputValue("");
    return added;
  };

  return { addTexts, addFromInput };
};
const useTagEditing = ({
  tags,
  editable,
  commit,
  clearFeedback,
}: {
  tags: string[];
  editable: boolean;
  commit: (next: string[]) => void;
  clearFeedback: () => void;
}) => {
  const [inputValue, setInputValue] = useState("");
  const updateInputValue = (next: string) => {
    clearFeedback();
    setInputValue(next);
  };
  const commitRemoval = (next: string[]) => {
    clearFeedback();
    commit(next);
  };
  const removal = useTagRemoval({ tags, editable, commit: commitRemoval });
  return { inputValue, setInputValue, updateInputValue, ...removal };
};
const useTagRemoval = ({
  tags,
  editable,
  commit,
}: {
  tags: string[];
  editable: boolean;
  commit: (next: string[]) => void;
}) => {
  const removeTag = (tag: string) => {
    if (editable) commit(tags.filter((item) => item !== tag));
  };
  const removeTagAt = (index: number) => {
    if (editable && index >= 0 && index < tags.length) {
      commit(tags.filter((_, i) => i !== index));
    }
  };
  const removeLast = () => {
    if (editable && tags.length > 0) commit(tags.slice(0, -1));
  };
  const clear = () => {
    if (editable && tags.length > 0) commit([]);
  };
  return { removeTag, removeTagAt, removeLast, clear };
};
const useTagsInputController = (props: TagsInputProps) => {
  const autoId = useId();
  const inputId = props.id ?? autoId;
  const messageId = `${inputId}-message`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const labels = useMemo(() => ({ ...DEFAULT_TAGS_INPUT_LABELS, ...props.labels }), [props.labels]);
  const state = useTagsInput(props, labels);
  const invalid = Boolean(props.error);

  const bindInput = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
  }, []);
  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!state.editable || event.nativeEvent.isComposing) return;
    if (event.key === "Enter" || event.key === "," || event.key === "，") {
      event.preventDefault();
      state.addFromInput();
    }
    if (event.key === "Backspace" && state.inputValue.length === 0) state.removeLast();
  };
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!/[,，\n]/.test(text)) return;
    event.preventDefault();
    state.addTexts(text.split(/[,，\n]/));
  };
  return {
    inputId,
    messageId,
    bindInput,
    focusInput,
    state,
    labels,
    invalid,
    handleKeyDown,
    handlePaste,
  };
};
const useTagsInputFeedback = (labels: TagsInputLabels, max?: number) => {
  const [feedback, setFeedback] = useState<string>();
  const reject = (rejection: TagsInputRejection) =>
    setFeedback(rejectionMessage(rejection, labels, max));
  const clear = () => setFeedback(undefined);
  return { feedback, reject, clear };
};
const useTagsInputValue = ({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}) => {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? []);
  const tags = controlled ? value : internal;
  const commit = (next: string[]) => {
    if (!controlled) setInternal(next);
    onValueChange?.(next);
  };
  return { tags, commit };
};
const useTagsInput = (
  {
    max,
    validateTag,
    allowDuplicates = false,
    onTagReject,
    disabled,
    readOnly,
    ...valueProps
  }: TagsInputStateProps,
  labels: TagsInputLabels,
) => {
  const { tags, commit } = useTagsInputValue(valueProps);
  const feedbackState = useTagsInputFeedback(labels, max);
  const editable = !disabled && !readOnly;
  const editing = useTagEditing({
    tags,
    editable,
    commit,
    clearFeedback: feedbackState.clear,
  });
  const addition = useTagAddition({
    max,
    validateTag,
    allowDuplicates,
    onTagReject,
    tags,
    editable,
    inputValue: editing.inputValue,
    commit,
    clearFeedback: feedbackState.clear,
    reject: feedbackState.reject,
    setInputValue: editing.setInputValue,
  });

  return {
    tags,
    ...editing,
    ...addition,
    feedback: feedbackState.feedback,
    setInputValue: editing.updateInputValue,
    editable,
  };
};
const stripCustomProps = (props: TagsInputProps) => {
  const {
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    label: _l,
    description: _d,
    error: _e,
    placeholder: _p,
    name: _n,
    disabled: _dis,
    readOnly: _ro,
    required: _req,
    max: _max,
    validateTag: _vt,
    onTagReject: _otr,
    allowDuplicates: _ad,
    clearable: _cl,
    tagTrailing: _tt,
    variant: _var,
    size: _sz,
    radius: _rad,
    labels: _labels,
    className: _cn,
    id: _id,
    "aria-label": _al,
    "aria-describedby": _adb,
    ...divProps
  } = props;
  return divProps;
};

export const TagsInput = (props: TagsInputProps) => {
  const controller = useTagsInputController(props);
  return (
    <TagsInputView
      divProps={stripCustomProps(props)}
      label={props.label}
      description={props.description}
      error={props.error ?? controller.state.feedback}
      className={props.className}
      inputId={controller.inputId}
      messageId={controller.messageId}
      bindInput={controller.bindInput}
      onFocusInput={controller.focusInput}
      ariaDescribedBy={props["aria-describedby"]}
      state={controller.state}
      placeholder={props.placeholder ?? controller.labels.placeholder}
      labels={controller.labels}
      disabled={props.disabled}
      readOnly={props.readOnly}
      required={props.required}
      invalid={controller.invalid || Boolean(controller.state.feedback)}
      ariaLabel={props.label ? undefined : props["aria-label"]}
      onPaste={controller.handlePaste}
      onKeyDown={controller.handleKeyDown}
      name={props.name}
      clearable={props.clearable ?? false}
      tagTrailing={props.tagTrailing}
      variant={props.variant ?? "default"}
      size={props.size ?? "md"}
      radius={props.radius ?? "md"}
    />
  );
};

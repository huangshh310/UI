// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SearchField：带搜索图标和清空按钮的搜索输入框。
 *
 * 输入语义来自原生 searchbox；清空按钮只负责把值重置为空字符串并通知调用者，
 * 不实现浏览器私有或平台相关的搜索行为。
 */

import { Input, InputFeedback, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import {
  type ChangeEvent,
  type ReactNode,
  type Ref,
  type RefCallback,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** SearchField 默认文案，可经 labels 覆盖 */
export const DEFAULT_SEARCH_FIELD_LABELS: SearchFieldLabels = {
  clear: "清空搜索",
};

export const SEARCH_FIELD_ROOT_CLASS = "flex w-full flex-col gap-1.5 font-sans";
export const SEARCH_FIELD_LABEL_CLASS = "text-[13px] font-medium tracking-tight text-foreground";
export const SEARCH_FIELD_ICON_CLASS =
  "pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/80";
export const SEARCH_FIELD_INPUT_CLASS =
  "pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none";
export const SEARCH_FIELD_CLEAR_BTN_CLASS =
  "absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";
/** SearchField 内部生成的文案 */
export interface SearchFieldLabels {
  /** 清空按钮的无障碍名称 */
  clear: string;
}

/** 带搜索图标与清空按钮的搜索输入框 Props。 */
export interface SearchFieldProps extends Omit<InputProps, "type" | "value" | "defaultValue"> {
  /** 受控搜索词 */
  value?: string;
  /** 非受控初始搜索词 */
  defaultValue?: string;
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  /** 输入框下方的说明文字 */
  description?: string;
  /** 错误提示，存在时输入框标记 aria-invalid */
  error?: string;
  /** 是否在有内容时显示清空按钮，默认 true */
  clearable?: boolean;
  /** 点击清空按钮后的回调（值已重置为空字符串） */
  onClear?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SearchFieldLabels>;
}
const SearchClearButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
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

const SearchControlRow = ({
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

const SearchFieldView = ({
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
const assignInputRef = (target: Ref<HTMLInputElement> | undefined, el: HTMLInputElement | null) => {
  if (typeof target === "function") target(el);
  else if (target && typeof target === "object") target.current = el;
};

const useSearchFieldController = (props: SearchFieldProps) => {
  const autoId = useId();
  const inputId = props.id ?? autoId;
  const messageId = `${inputId}-message`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const controlled = props.value !== undefined;
  const { current, update } = useSearchValue({
    value: props.value,
    defaultValue: props.defaultValue,
    onValueChange: props.onValueChange,
  });

  const bindRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignInputRef(props.ref, node);
    },
    [props.ref],
  );

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || controlled) return;
    const onReset = () => update(String(props.defaultValue ?? ""));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [controlled, props.defaultValue, update]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    update(event.currentTarget.value);
    props.onChange?.(event);
  };
  const clear = () => {
    update("");
    if (!controlled && inputRef.current) inputRef.current.value = "";
    props.onClear?.();
    inputRef.current?.focus();
  };
  return { inputId, messageId, controlled, current, bindRef, handleChange, clear };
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
  const {
    clearable = true,
    onClear: _onClear,
    onValueChange: _onValueChange,
    ref: _ref,
    labels: labelsProp,
    ...rest
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_SEARCH_FIELD_LABELS, ...labelsProp }), [labelsProp]);
  const showClear =
    clearable && !props.disabled && !props.readOnly && controller.current.length > 0;
  return (
    <SearchFieldView
      {...rest}
      inputId={controller.inputId}
      messageId={controller.messageId}
      inputRef={controller.bindRef}
      controlled={controller.controlled}
      current={controller.current}
      onInputChange={controller.handleChange}
      clearButton={
        showClear ? (
          <SearchClearButton label={labels.clear} onClear={controller.clear} />
        ) : undefined
      }
    />
  );
};

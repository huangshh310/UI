/**
 * SearchField 的控制器：组合输入 id、搜索词状态、输入更新与清空操作。
 */
import { useCallback, useEffect, useId, useRef, type ChangeEvent, type Ref } from "react";
import type { SearchFieldProps } from "./search-field.types.js";
import { useSearchValue } from "./use-search-value.js";

const assignInputRef = (target: Ref<HTMLInputElement> | undefined, el: HTMLInputElement | null) => {
  if (typeof target === "function") target(el);
  else if (target && typeof target === "object") target.current = el;
};

export const useSearchFieldController = (props: SearchFieldProps) => {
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

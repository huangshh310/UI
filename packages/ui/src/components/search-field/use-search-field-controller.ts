/**
 * SearchField 的控制器：组合输入 id、搜索词状态、输入更新与清空操作。
 */
import { useId, type ChangeEvent } from "react";
import type { SearchFieldProps } from "./search-field.types.js";
import { useSearchValue } from "./use-search-value.js";

export const useSearchFieldController = (props: SearchFieldProps) => {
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

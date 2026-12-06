"use client";

/**
 * SearchField：带搜索图标和清空按钮的搜索输入框。
 *
 * 输入语义来自原生 searchbox；清空按钮只负责把值重置为空字符串并通知调用者，
 * 不实现浏览器私有或平台相关的搜索行为。
 */
import type { SearchFieldProps } from "./search-field.types.js";
import { SearchClearButton, SearchFieldView } from "./search-field-parts.js";
import { useSearchFieldController } from "./use-search-field-controller.js";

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

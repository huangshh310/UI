"use client";

/**
 * SearchField：带搜索图标和清空按钮的搜索输入框。
 *
 * 输入语义来自原生 searchbox；清空按钮只负责把值重置为空字符串并通知调用者，
 * 不实现浏览器私有或平台相关的搜索行为。
 */
import { useMemo } from "react";
import type { SearchFieldProps } from "./search-field.types.js";
import { DEFAULT_SEARCH_FIELD_LABELS } from "./search-field.variants.js";
import { SearchClearButton, SearchFieldView } from "./search-field-parts.js";
import { useSearchFieldController } from "./use-search-field-controller.js";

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

"use client";

/**
 * TagsInput：普通字符串标签输入框。
 *
 * 它面向“topics/skills”这类字符串数组；结构化上下文胶囊仍由 TokenInput 负责。
 * 输入交互来自原生 input，标签数组、去重、数量上限、粘贴拆分与键盘删除集中在控制器中。
 */
import type { TagsInputProps } from "./tags-input.types.js";
import { TagsInputView } from "./tags-input-view.js";
import { useTagsInputController } from "./use-tags-input-controller.js";

export const TagsInput = (props: TagsInputProps) => {
  const controller = useTagsInputController(props);
  return (
    <TagsInputView
      label={props.label}
      description={props.description}
      error={props.error ?? controller.state.feedback}
      className={props.className}
      inputId={controller.inputId}
      state={controller.state}
      placeholder={props.placeholder ?? "输入后按 Enter 添加"}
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

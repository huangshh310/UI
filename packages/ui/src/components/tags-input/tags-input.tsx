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

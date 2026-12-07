"use client";

/**
 * TextareaAutosize：随内容增长的 textarea。
 *
 * 高度算法只依赖浏览器真实 scrollHeight；输入、受控值变化和挂载后都会重新计算。
 * 与 Textarea 共用 InputControl，因此 Field 的标签、校验与禁用状态保持一致。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, type ChangeEvent, type Ref } from "react";
import { InputControl } from "../input/index.js";
import { textareaSizeVariants } from "../textarea/index.js";
import type { TextareaAutosizeProps } from "./textarea-autosize.types.js";
import { TEXTAREA_AUTOSIZE_CLASS } from "./textarea-autosize.variants.js";
import { useAutosizeHeight } from "./use-autosize-height.js";

const assignRef = (ref: Ref<HTMLTextAreaElement> | undefined, node: HTMLTextAreaElement | null) => {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
};

export const TextareaAutosize = ({
  variant = "default",
  size = "md",
  radius = "md",
  minRows = 1,
  maxRows,
  className,
  onHeightChange,
  onValueChange,
  onChange,
  actionsRef,
  ref,
  ...props
}: TextareaAutosizeProps) => {
  const { innerRef, updateHeight } = useAutosizeHeight({
    minRows,
    maxRows,
    value: props.value,
    defaultValue: props.defaultValue,
    onHeightChange,
    actionsRef,
  });
  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      assignRef(ref, node);
    },
    [innerRef, ref],
  );
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(event);
    updateHeight();
  };

  return (
    <InputControl
      data-slot="textarea-autosize"
      variant={variant}
      size={size}
      radius={radius}
      className={cn(textareaSizeVariants({ size }), TEXTAREA_AUTOSIZE_CLASS, className)}
      onValueChange={onValueChange}
      render={<textarea rows={minRows} {...props} ref={setRefs} onChange={handleChange} />}
    />
  );
};

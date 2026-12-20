/**
 * TagsInput 的控制器：组合值状态、键盘提交、退格删除与粘贴拆分。
 */
import {
  useCallback,
  useId,
  useMemo,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { DEFAULT_TAGS_INPUT_LABELS } from "./tags-input.model.js";
import type { TagsInputProps } from "./tags-input.types.js";
import { useTagsInput } from "./use-tags-input.js";

export const useTagsInputController = (props: TagsInputProps) => {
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

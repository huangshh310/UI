"use client";

import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { handleSlashKey, matchSlashCommands } from "./prompt-parts.js";
import type {
  PromptInputProps,
  PromptInputSize,
  PromptSlashCommand,
} from "./prompt-input.types.js";

const isExternalMenuHandlingKey = (event: KeyboardEvent<HTMLTextAreaElement>): boolean =>
  event.nativeEvent.isComposing ||
  event.defaultPrevented ||
  event.nativeEvent.defaultPrevented ||
  event.currentTarget.getAttribute("aria-expanded") === "true";

const dispatchPromptAction = (
  props: PromptInputProps,
  trimmed: string,
  canQueue: boolean,
  canSubmit: boolean,
  clearInner: () => void,
) => {
  if (canQueue) {
    props.onQueue?.(trimmed);
    if (props.value === undefined) clearInner();
    return;
  }
  if (!canSubmit) return;
  props.onSubmit?.(trimmed);
  if (props.value === undefined) clearInner();
};

const derivePromptState = (
  props: PromptInputProps,
  inner: string,
  slashIdx: number,
  dismissedSlashText: string | null,
) => {
  const text = props.value ?? inner;
  const status = props.status ?? "idle";
  const trimmed = text.trim();
  const canSubmit = trimmed.length > 0 && status === "idle";
  const canQueue = trimmed.length > 0 && status === "streaming" && Boolean(props.onQueue);
  const rawMatched = matchSlashCommands(text, props.slashCommands ?? []);
  const matchedSlash = dismissedSlashText === text ? [] : rawMatched;
  const safeSlashIdx = matchedSlash.length > 0 ? slashIdx % matchedSlash.length : 0;
  return { text, status, trimmed, canSubmit, canQueue, matchedSlash, safeSlashIdx };
};

export const usePromptController = (props: PromptInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [inner, setInner] = useState(props.defaultValue ?? "");
  const [slashIdx, setSlashIdx] = useState(0);
  const [dismissedSlashText, setDismissedSlashText] = useState<string | null>(null);
  const s = derivePromptState(props, inner, slashIdx, dismissedSlashText);

  const updateText = (next: string) => {
    if (props.value === undefined) setInner(next);
    setSlashIdx(0);
    setDismissedSlashText(null);
    props.onValueChange?.(next);
  };
  const applySlash = (cmd: PromptSlashCommand) => {
    updateText(cmd.template ?? `/${cmd.command} `);
    props.onSelectSlashCommand?.(cmd);
    textareaRef.current?.focus();
  };
  const submitOrQueue = () =>
    dispatchPromptAction(props, s.trimmed, s.canQueue, s.canSubmit, () => setInner(""));
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isExternalMenuHandlingKey(event)) return;
    const handled = handleSlashKey(
      event,
      s.matchedSlash,
      s.safeSlashIdx,
      setSlashIdx,
      applySlash,
      () => setDismissedSlashText(s.text),
    );
    if (!handled && event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitOrQueue();
    }
  };
  const registerTextarea = useCallback((node: HTMLTextAreaElement | null) => {
    textareaRef.current = node;
  }, []);
  const focusInput = () => textareaRef.current?.focus();

  return {
    ...s,
    registerTextarea,
    focusInput,
    updateText,
    applySlash,
    submitOrQueue,
    onKeyDown,
  };
};

export const usePromptContextValue = (
  props: PromptInputProps,
  c: ReturnType<typeof usePromptController>,
  size: PromptInputSize,
  invalid: boolean,
  describedBy?: string,
) => {
  const { maxLength, placeholder, onStop } = props;
  const ariaLabel = props["aria-label"] ?? "指令输入框";
  const resolvedPlaceholder = placeholder ?? "输入你的问题，或键入 / 呼出快捷指令…";
  return useMemo(
    () => ({
      text: c.text,
      status: c.status,
      size,
      canSubmit: c.canSubmit,
      canQueue: c.canQueue,
      invalid,
      describedBy,
      maxLength,
      placeholder: resolvedPlaceholder,
      ariaLabel,
      registerTextarea: c.registerTextarea,
      updateText: c.updateText,
      submitOrQueue: c.submitOrQueue,
      onStop,
      onKeyDown: c.onKeyDown,
    }),
    [c, size, invalid, describedBy, maxLength, resolvedPlaceholder, ariaLabel, onStop],
  );
};

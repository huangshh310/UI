"use client";

import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type {
  PromptInputLabels,
  PromptInputProps,
  PromptInputSize,
  PromptSlashCommand,
} from "./prompt-input.types.js";
import { handleSlashKey, matchSlashCommands } from "./prompt-parts.js";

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

const resolveSlashState = (
  editable: boolean,
  text: string,
  commands: PromptSlashCommand[] | undefined,
  dismissedSlashText: string | null,
  slashIdx: number,
) => {
  if (!editable || dismissedSlashText === text) return { matchedSlash: [], safeSlashIdx: 0 };
  const matchedSlash = matchSlashCommands(text, commands ?? []);
  const safeSlashIdx = matchedSlash.length > 0 ? slashIdx % matchedSlash.length : 0;
  return { matchedSlash, safeSlashIdx };
};

const resolveSubmitFlags = (
  props: PromptInputProps,
  editable: boolean,
  hasText: boolean,
  status: NonNullable<PromptInputProps["status"]>,
) => ({
  canSubmit: editable && hasText && status === "idle" && Boolean(props.onSubmit),
  canQueue: editable && hasText && status === "streaming" && Boolean(props.onQueue),
  hasSubmitAction: Boolean(props.onSubmit || props.onQueue),
});

const derivePromptState = (
  props: PromptInputProps,
  inner: string,
  slashIdx: number,
  dismissedSlashText: string | null,
) => {
  const text = props.value ?? inner;
  const status = props.status ?? "idle";
  const disabled = Boolean(props.disabled) || status === "disabled";
  const readOnly = Boolean(props.readOnly);
  const editable = !disabled && !readOnly;
  const trimmed = text.trim();
  const slash = resolveSlashState(
    editable,
    text,
    props.slashCommands,
    dismissedSlashText,
    slashIdx,
  );
  return {
    text,
    status,
    disabled,
    readOnly,
    trimmed,
    ...resolveSubmitFlags(props, editable, trimmed.length > 0, status),
    ...slash,
  };
};

const useSelectedModel = (props: PromptInputProps) => {
  const [innerModel, setInnerModel] = useState(props.defaultSelectedModel ?? props.models?.[0]?.id);
  const selectedModel = props.selectedModel ?? innerModel;
  const selectModel = (id: string) => {
    if (props.selectedModel === undefined) setInnerModel(id);
    props.onModelChange?.(id);
  };
  return { selectedModel, selectModel };
};

export const usePromptController = (props: PromptInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [inner, setInner] = useState(props.defaultValue ?? "");
  const [slashIdx, setSlashIdx] = useState(0);
  const [dismissedSlashText, setDismissedSlashText] = useState<string | null>(null);
  const s = derivePromptState(props, inner, slashIdx, dismissedSlashText);
  const modelState = useSelectedModel(props);

  const updateText = (next: string) => {
    if (s.disabled || s.readOnly) return;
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
  return {
    ...s,
    ...modelState,
    registerTextarea,
    focusInput: () => textareaRef.current?.focus(),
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
  labels: PromptInputLabels,
  describedBy?: string,
) => {
  const { maxLength, placeholder, onStop, required } = props;
  const ariaLabel = props["aria-label"] ?? labels.inputAria;
  const resolvedPlaceholder = placeholder ?? labels.placeholder;
  return useMemo(
    () => ({
      text: c.text,
      status: c.status,
      size,
      disabled: c.disabled,
      readOnly: c.readOnly,
      required: Boolean(required),
      canSubmit: c.canSubmit,
      canQueue: c.canQueue,
      hasSubmitAction: c.hasSubmitAction,
      invalid,
      describedBy,
      maxLength,
      placeholder: resolvedPlaceholder,
      ariaLabel,
      labels,
      registerTextarea: c.registerTextarea,
      updateText: c.updateText,
      submitOrQueue: c.submitOrQueue,
      onStop,
      onKeyDown: c.onKeyDown,
    }),
    [
      c,
      size,
      required,
      invalid,
      describedBy,
      maxLength,
      resolvedPlaceholder,
      ariaLabel,
      labels,
      onStop,
    ],
  );
};

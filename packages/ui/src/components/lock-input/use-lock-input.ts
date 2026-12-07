"use client";

/**
 * LockInput 的交互状态管理：值（受控/非受控）、锁定态、密码显隐与一键复制反馈。
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type Ref,
  type RefObject,
} from "react";
import type { LockInputProps } from "./lock-input.types.js";

const assignInputRef = (
  target: Ref<HTMLInputElement> | undefined,
  value: HTMLInputElement | null,
) => {
  if (typeof target === "function") {
    target(value);
  } else if (target && typeof target === "object") {
    target.current = value;
  }
};

/** 合并内部 ref 与外部透传的 ref */
export const useMergedInputRef = (forwardedRef?: Ref<HTMLInputElement>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const bindInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignInputRef(forwardedRef, node);
    },
    [forwardedRef],
  );
  return { inputRef, bindInputRef };
};

/** 追踪一键复制后的短暂确认态，卸载时清理定时器 */
export const useCopyFeedback = (onCopy?: (value: string) => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const triggerCopy = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      onCopy?.(text);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // 剪贴板权限被拒或不可用时不误报“已复制”
    }
  };

  return { copied, triggerCopy };
};

const useScheduledFocus = (inputRef: RefObject<HTMLInputElement | null>) => {
  const rafRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );
  return () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      inputRef.current?.focus();
    });
  };
};

export const useLockInputState = (
  props: LockInputProps,
  inputRef: RefObject<HTMLInputElement | null>,
) => {
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    String(props.defaultValue ?? ""),
  );
  const [internalLocked, setInternalLocked] = useState(props.defaultLocked ?? false);
  const [revealed, setRevealed] = useState(false);
  const scheduleFocus = useScheduledFocus(inputRef);

  const isLocked = props.locked ?? internalLocked;
  const currentValue = props.value !== undefined ? String(props.value) : uncontrolledValue;
  const inputType = props.type ?? "text";
  const resolvedType =
    props.revealable && inputType === "password" && revealed ? "text" : inputType;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (props.value === undefined) setUncontrolledValue(event.target.value);
    props.onChange?.(event);
    props.onValueChange?.(event.target.value);
  };
  const handleClear = () => {
    if (props.value === undefined) {
      setUncontrolledValue("");
      if (inputRef.current) inputRef.current.value = "";
    }
    props.onValueChange?.("");
    props.onClear?.();
    inputRef.current?.focus();
  };
  const handleToggleLock = () => {
    const next = !isLocked;
    if (props.locked === undefined) setInternalLocked(next);
    props.onLockedChange?.(next);
    if (!next) scheduleFocus();
  };

  return {
    isLocked,
    currentValue,
    revealed,
    resolvedType,
    toggleReveal: () => setRevealed((prev) => !prev),
    handleChange,
    handleClear,
    handleToggleLock,
  };
};

/**
 * TextareaAutosize 的高度测量 Hook。
 *
 * 它集中处理 scrollHeight 测量、maxRows 限制、ResizeObserver 与命令式 updateHeight，
 * 组件本体只负责把 textarea 接到 InputControl 上。
 */
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { resolveAutosizeHeight } from "./textarea-autosize.utils.js";
import type { TextareaAutosizeActions } from "./textarea-autosize.types.js";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const useAutosizeHeight = ({
  minRows,
  maxRows,
  value,
  defaultValue,
  onHeightChange,
  actionsRef,
}: {
  minRows: number;
  maxRows?: number;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  onHeightChange?: (height: number) => void;
  actionsRef?: RefObject<TextareaAutosizeActions | null>;
}) => {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const lastHeightRef = useRef<number | null>(null);

  const updateHeight = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    const next = resolveAutosizeHeight(el, minRows, maxRows);
    if (lastHeightRef.current !== next.height) {
      lastHeightRef.current = next.height;
      onHeightChange?.(next.height);
    }
    el.style.height = `${next.height}px`;
    el.style.overflowY = next.overflowed ? "auto" : "hidden";
  }, [maxRows, minRows, onHeightChange]);

  useIsoLayoutEffect(() => {
    if (!actionsRef) return undefined;
    actionsRef.current = { updateHeight };
    return () => {
      actionsRef.current = null;
    };
  }, [actionsRef, updateHeight]);

  useIsoLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => updateHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateHeight]);

  useIsoLayoutEffect(() => {
    updateHeight();
  }, [updateHeight, value, defaultValue]);

  return { innerRef, updateHeight };
};

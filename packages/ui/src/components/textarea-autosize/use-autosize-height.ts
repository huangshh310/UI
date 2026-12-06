/**
 * TextareaAutosize 的高度测量 Hook。
 *
 * 它集中处理 scrollHeight 测量、maxRows 限制、ResizeObserver 与命令式 updateHeight，
 * 组件本体只负责把 textarea 接到 InputControl 上。
 */
import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { resolveAutosizeHeight } from "./textarea-autosize.utils.js";
import type { TextareaAutosizeActions } from "./textarea-autosize.types.js";

export const useAutosizeHeight = ({
  minRows,
  maxRows,
  onHeightChange,
  actionsRef,
}: {
  minRows: number;
  maxRows?: number;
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

  useLayoutEffect(() => {
    if (!actionsRef) return undefined;
    actionsRef.current = { updateHeight };
    return () => {
      actionsRef.current = null;
    };
  }, [actionsRef, updateHeight]);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => updateHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateHeight]);

  // 每次渲染后都测量真实 DOM，覆盖受控值、字体与宽度变化；高度未变时不会重复回调。
  useLayoutEffect(() => {
    updateHeight();
  });

  return { innerRef, updateHeight };
};

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TextareaAutosize：随内容增长的 textarea。
 *
 * 高度算法只依赖浏览器真实 scrollHeight；输入、受控值变化和挂载后都会重新计算。
 * 与 Textarea 共用 InputControl，因此 Field 的标签、校验与禁用状态保持一致。
 */

import {
  InputControl,
  type InputRadius,
  type InputSize,
  type InputVariant,
} from "@/components/ui/input";
import { textareaSizeVariants } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  type ChangeEvent,
  type ComponentProps,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

export const TEXTAREA_AUTOSIZE_CLASS = "min-h-0 resize-none overflow-hidden";
/** 暴露给调用者的命令式动作。 */
export interface TextareaAutosizeActions {
  /** 当脚本直接改写 DOM value 后，手动重新计算高度 */
  updateHeight: () => void;
}

/**
 * TextareaAutosize 的 Props：原生 textarea 属性加上自动高度配置。
 */
export interface TextareaAutosizeProps extends Omit<ComponentProps<"textarea">, "rows"> {
  /** 外观变体 */
  variant?: InputVariant;
  /** 字号与内边距规格 */
  size?: InputSize;
  /** 圆角风格 */
  radius?: InputRadius;
  /** 最少展示行数，默认 1 */
  minRows?: number;
  /** 最多展示行数；超过后滚动 */
  maxRows?: number;
  /** 高度发生变化时回调，单位 px */
  onHeightChange?: (height: number) => void;
  /** 命令式动作引用 */
  actionsRef?: RefObject<TextareaAutosizeActions | null>;
  /** 值变化回调，只回传最新字符串 */
  onValueChange?: (value: string) => void;
  /** 底层 textarea 引用 */
  ref?: Ref<HTMLTextAreaElement>;
}
const px = (value: string) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/** 读取一行文本的像素高度；浏览器返回 normal 时按 font-size 的 1.2 倍估算。 */
const measureLineHeight = (el: HTMLTextAreaElement) => {
  const style = window.getComputedStyle(el);
  const explicit = Number.parseFloat(style.lineHeight);
  if (Number.isFinite(explicit)) return explicit;
  return px(style.fontSize) * 1.2 || 20;
};

/** 计算当前内容在给定行数限制下应使用的高度与是否溢出。 */
const resolveAutosizeHeight = (el: HTMLTextAreaElement, minRows: number, maxRows?: number) => {
  const style = window.getComputedStyle(el);
  const lineHeight = measureLineHeight(el);
  const verticalPadding = px(style.paddingTop) + px(style.paddingBottom);
  const verticalBorder = px(style.borderTopWidth) + px(style.borderBottomWidth);
  const contentHeight = el.scrollHeight + verticalBorder;
  const minHeight = minRows * lineHeight + verticalPadding + verticalBorder;
  const maxHeight = maxRows ? maxRows * lineHeight + verticalPadding + verticalBorder : Infinity;
  const height = Math.min(Math.max(contentHeight, minHeight), maxHeight);

  return {
    height,
    overflowed: contentHeight > maxHeight,
  };
};
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const useAutosizeHeight = ({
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

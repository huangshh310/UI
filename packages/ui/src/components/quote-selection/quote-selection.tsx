"use client";

/**
 * QuoteSelectionBar 与 QuoteChip：划词引用的浮条与引用标签。
 * 设计灵感来自 synara（MIT License）的 TranscriptSelectionAction 与 t3code（MIT License）的
 * AssistantCitationChip，按 matt-ui 约定重写：
 * - 浮条是 fixed 定位的玻璃胶囊，按钮是语义 button 且键盘可达；
 * - chip 用两个独立按钮分别承载「跳到原文」与「移除」，避免嵌套交互元素。
 */
import { cn } from "@matt-ui/utils";
import { Quote, X } from "lucide-react";
import { useMemo } from "react";
import { createPortal } from "react-dom";
import {
  DEFAULT_QUOTE_CHIP_LABELS,
  DEFAULT_QUOTE_SELECTION_BAR_LABELS,
} from "./quote-selection.model.js";
import type { QuoteChipProps, QuoteSelectionBarProps } from "./quote-selection.types.js";
import {
  QUOTE_CHIP_PREVIEW_LENGTH,
  QUOTE_FOCUS_RING,
  quoteChipLocateVariants,
  quoteChipRemoveVariants,
  quoteChipVariants,
  quoteSelectionBarButtonVariants,
  quoteSelectionBarVariants,
} from "./quote-selection.variants.js";

/** 折叠连续空白并按长度上限截断的 chip 预览文本 */
export const quotePreviewText = (text: string, maxLength: number): string => {
  const folded = text.replace(/\s+/g, " ").trim();
  if (folded.length <= maxLength) return folded;
  return `${folded.slice(0, Math.max(1, maxLength - 1))}…`;
};

export const QuoteSelectionBar = ({
  left,
  top,
  placement = "top",
  onQuote,
  labels,
  className,
  style,
  ...props
}: QuoteSelectionBarProps) => {
  const text = useMemo(() => ({ ...DEFAULT_QUOTE_SELECTION_BAR_LABELS, ...labels }), [labels]);
  const bar = (
    // 浮条是瞬时生灭的轻量操作条：role=toolbar 暴露其语义但不抢占地标
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 无交互监听，div 仅为定位外壳
    <div
      data-slot="quote-selection-bar"
      data-placement={placement}
      role="toolbar"
      aria-label={text.toolbar}
      className={cn(quoteSelectionBarVariants(), className)}
      style={{ left, top, ...style }}
      {...props}
    >
      {onQuote && (
        <button
          type="button"
          data-slot="quote-selection-bar-button"
          className={cn(quoteSelectionBarButtonVariants(), QUOTE_FOCUS_RING)}
          // 防止按下按钮时浏览器抢走焦点导致选区提前塌陷
          onMouseDown={(event) => event.preventDefault()}
          onClick={onQuote}
        >
          <Quote className="size-3.5" strokeWidth={2} aria-hidden="true" />
          {text.quote}
        </button>
      )}
    </div>
  );
  // SSR 环境没有 document：直接不渲染（浮条本就是客户端手势产物）
  if (typeof document === "undefined") return null;
  return createPortal(bar, document.body);
};

const QuotePreviewContent = ({ preview }: { preview: string }) => (
  <>
    <Quote className="size-3 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
    <span className="min-w-0 truncate">{preview}</span>
  </>
);

export const QuoteChip = ({
  quote,
  maxPreviewLength = QUOTE_CHIP_PREVIEW_LENGTH,
  onLocate,
  onRemove,
  labels,
  className,
  ...props
}: QuoteChipProps) => {
  const text = useMemo(() => ({ ...DEFAULT_QUOTE_CHIP_LABELS, ...labels }), [labels]);
  const preview = quotePreviewText(quote.text, maxPreviewLength);
  return (
    <span data-slot="quote-chip" className={cn(quoteChipVariants(), className)} {...props}>
      {onLocate ? (
        <button
          type="button"
          data-slot="quote-chip-locate"
          aria-label={text.locate(preview)}
          title={quote.text}
          className={cn(quoteChipLocateVariants(), QUOTE_FOCUS_RING)}
          onClick={onLocate}
        >
          <QuotePreviewContent preview={preview} />
        </button>
      ) : (
        <span
          data-slot="quote-chip-preview"
          title={quote.text}
          className={cn(quoteChipLocateVariants(), "cursor-default")}
        >
          <QuotePreviewContent preview={preview} />
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          data-slot="quote-chip-remove"
          aria-label={text.remove}
          className={cn(quoteChipRemoveVariants(), QUOTE_FOCUS_RING)}
          onClick={(event) => {
            // 移除是独立操作：绝不触发 chip 本体的定位跳转
            event.stopPropagation();
            onRemove();
          }}
        >
          <X className="size-3" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </span>
  );
};

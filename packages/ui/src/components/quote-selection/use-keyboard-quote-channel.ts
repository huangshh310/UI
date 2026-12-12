/**
 * useKeyboardQuoteChannel：键盘选区的浮条唤起通道。
 *
 * Shift+方向键扩选不产生 mouseup，主手势通道感知不到；
 * 这里用防抖的 selectionchange 在停顿后浮出操作条。
 * 鼠标拖选同样派发 selectionchange，但 mouseup 的即时通道总是先打开浮条，
 * 本通道的「浮条已开不重复打开」守卫使两路互不干扰。
 */
import { useEffect } from "react";
import type { RefObject } from "react";
import type { QuoteSelection, QuoteSelectionBarPosition } from "./quote-selection.types.js";
import {
  collapsedSelectionText,
  lastSelectionRect,
  readValidSelection,
  resolveBarPosition,
} from "./selection-layout.js";

/** 防抖时长（毫秒）：停顿足够长才视为一次完成的扩选 */
const KEYBOARD_DEBOUNCE_MS = 300;

type KeyboardChannelInput = {
  enabled: boolean;
  maxTextLength: number;
  internalContainerRef: RefObject<HTMLElement | null>;
  quoteRef: RefObject<QuoteSelection | null>;
  suppressedTextRef: RefObject<string | null>;
  setBar: (bar: QuoteSelectionBarPosition | null) => void;
  bar: QuoteSelectionBarPosition | null;
};

/**
 * 防抖停顿后的开条动作：文本抑制、截断、锚点解析都在这里收口。
 * 已开条或选区无效时静默返回，不打扰主手势通道的浮条状态。
 */
const openKeyboardBar = (
  maxTextLength: number,
  internalContainerRef: RefObject<HTMLElement | null>,
  quoteRef: RefObject<QuoteSelection | null>,
  suppressedTextRef: RefObject<string | null>,
  setBar: (bar: QuoteSelectionBarPosition | null) => void,
) => {
  if (quoteRef.current !== null) return;
  const valid = readValidSelection(internalContainerRef.current);
  if (!valid) {
    // 选区消失或离开容器时解除文本抑制：重新选中同一段文本可以再次唤起
    suppressedTextRef.current = null;
    return;
  }
  if (valid.text === suppressedTextRef.current) return;
  // 键盘选区没有指针坐标，锚点全部交给选区矩形（末端右端）
  const position = resolveBarPosition({
    rect: lastSelectionRect(valid.selection),
    pointer: { x: 0, y: 0 },
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
  });
  quoteRef.current = {
    text: valid.text.slice(0, maxTextLength),
    truncated: valid.text.length > maxTextLength,
  };
  setBar(position);
};

export function useKeyboardQuoteChannel(input: KeyboardChannelInput) {
  const { enabled, maxTextLength, internalContainerRef, quoteRef, suppressedTextRef, setBar, bar } =
    input;

  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const handleSelectionChange = () => {
      // 浮条已开时文本比对由 dismiss 监听负责，这里不再介入
      if (quoteRef.current !== null) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () =>
          openKeyboardBar(maxTextLength, internalContainerRef, quoteRef, suppressedTextRef, setBar),
        KEYBOARD_DEBOUNCE_MS,
      );
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [enabled, maxTextLength, internalContainerRef, quoteRef, suppressedTextRef, setBar]);

  // dismiss 时抑制当前文本的键盘重开：选区还在原地，没有抑制会立即弹回
  useEffect(() => {
    if (bar === null && quoteRef.current === null) {
      const text = collapsedSelectionText(window.getSelection());
      if (text) suppressedTextRef.current = text;
    }
  }, [bar, quoteRef, suppressedTextRef]);
}

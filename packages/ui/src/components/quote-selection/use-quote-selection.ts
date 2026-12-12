/**
 * useQuoteSelection：划词引用手势控制器 hook。
 * 设计灵感来自 synara（MIT License）的 useTranscriptAssistantSelectionAction 与
 * monocode（MIT License）的 useTranscriptSelection，按 matt-ui 约定重写：
 * - mouseup 后用 requestAnimationFrame 等浏览器定稿选区再读取；
 * - 容器内按下/滚动、浮条外点击、Escape、窗口 resize、选区文本变化都会关闭浮条；
 * - 浮条打开期间的 selectionchange 只在文本与捕获文本不一致时关闭
 *   （浏览器会在浮条挂载后才派发抬手的 selectionchange）。
 *
 * 与参考实现的分歧：消费方无需自己创建并挂载 containerRef——
 * containerProps 自带回调 ref，hook 内部自足管理容器元素。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  QuoteSelection,
  QuoteSelectionBarPosition,
  UseQuoteSelectionOptions,
  UseQuoteSelectionResult,
} from "./quote-selection.types.js";
import { QUOTE_MAX_TEXT_LENGTH } from "./quote-selection.variants.js";
import {
  collapsedSelectionText,
  lastSelectionRect,
  readValidSelection,
  resolveBarPosition,
} from "./selection-layout.js";
import { useKeyboardQuoteChannel } from "./use-keyboard-quote-channel.js";

/** 把选区文本加工为引用载荷：封顶截断并标记 */
const captureQuote = (text: string, maxTextLength: number): QuoteSelection => ({
  text: text.slice(0, maxTextLength),
  truncated: text.length > maxTextLength,
});

/** 判断点击是否落在浮条内部（浮条 portal 在 body 下，不能靠容器包含关系判断） */
const isInsideBar = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest("[data-slot='quote-selection-bar']") !== null;

/** 浮条打开期间的外部 dismiss 监听：外点、Escape、resize、选区变化 */
function useBarDismissListeners(
  bar: QuoteSelectionBarPosition | null,
  quoteRef: React.RefObject<QuoteSelection | null>,
  dismiss: () => void,
) {
  useEffect(() => {
    if (!bar) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!isInsideBar(event.target)) dismiss();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape 只关闭浮条，不清空用户的选区（选区是用户的工作成果）
      if (event.key === "Escape") dismiss();
    };
    const handleResize = () => dismiss();
    const handleSelectionChange = () => {
      const captured = quoteRef.current;
      if (!captured) return;
      if (collapsedSelectionText(window.getSelection()) !== captured.text) dismiss();
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleResize);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [bar, quoteRef, dismiss]);
}

/** mouseup 后等一帧读取选区，返回浮条定位；无效选区返回 null */
const readBarPosition = (
  container: HTMLElement | null,
  pointer: { x: number; y: number },
): { position: QuoteSelectionBarPosition; text: string } | null => {
  const valid = readValidSelection(container);
  if (!valid) return null;
  return {
    position: resolveBarPosition({
      rect: lastSelectionRect(valid.selection),
      pointer,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    }),
    text: valid.text,
  };
};

/** 容器手势处理器：mouseup 读取选区计算浮条位置，mousedown 立即收起 */
function useSelectionHandlers(input: {
  enabled: boolean;
  maxTextLength: number;
  internalContainerRef: React.RefObject<HTMLElement | null>;
  quoteRef: React.RefObject<QuoteSelection | null>;
  rafRef: React.RefObject<number>;
  setBar: (bar: QuoteSelectionBarPosition | null) => void;
  dismiss: () => void;
}) {
  const { enabled, maxTextLength, internalContainerRef, quoteRef, rafRef, setBar, dismiss } = input;

  const onMouseUp = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const pointer = { x: event.clientX, y: event.clientY };
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const result = readBarPosition(internalContainerRef.current, pointer);
        if (!result) {
          quoteRef.current = null;
          setBar(null);
          return;
        }
        quoteRef.current = captureQuote(result.text, maxTextLength);
        setBar(result.position);
      });
    },
    [enabled, maxTextLength, internalContainerRef, quoteRef, rafRef, setBar],
  );

  /** 容器内按下是新一轮选择的开始：立即收起浮条 */
  const onMouseDown = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    dismiss();
  }, [rafRef, dismiss]);

  return { onMouseUp, onMouseDown };
}

/** 浮条的两个动作：收起（保留选区）与确认引用（清空选区） */
function useQuoteActions(
  quoteRef: React.RefObject<QuoteSelection | null>,
  onQuoteRef: React.RefObject<((quote: QuoteSelection) => void) | undefined>,
  setBar: (bar: QuoteSelectionBarPosition | null) => void,
) {
  const dismiss = useCallback(() => {
    quoteRef.current = null;
    setBar(null);
  }, [quoteRef, setBar]);

  const commit = useCallback(() => {
    const quote = quoteRef.current;
    if (!quote) return;
    onQuoteRef.current?.(quote);
    quoteRef.current = null;
    setBar(null);
    window.getSelection()?.removeAllRanges();
  }, [quoteRef, onQuoteRef, setBar]);

  return { dismiss, commit };
}

export function useQuoteSelection<T extends HTMLElement = HTMLElement>({
  containerRef,
  onQuote,
  maxTextLength = QUOTE_MAX_TEXT_LENGTH,
  enabled = true,
}: UseQuoteSelectionOptions<T>): UseQuoteSelectionResult {
  const [bar, setBar] = useState<QuoteSelectionBarPosition | null>(null);
  const quoteRef = useRef<QuoteSelection | null>(null);
  const internalContainerRef = useRef<HTMLElement | null>(null);
  const onQuoteRef = useRef(onQuote);
  const rafRef = useRef(0);
  /** dismiss 时记下的选区文本：键盘通道不会为同一段文本反复重开浮条 */
  const suppressedTextRef = useRef<string | null>(null);

  // onQuote 是最新回调的穿透引用：在 effect 中同步，避免渲染期写 ref
  useEffect(() => {
    onQuoteRef.current = onQuote;
  }, [onQuote]);

  const { dismiss, commit } = useQuoteActions(quoteRef, onQuoteRef, setBar);

  /** 容器元素回调 ref：消费方提供了 containerRef 时同步过去，内部始终自留一份 */
  const attachContainer = useCallback(
    (element: HTMLElement | null) => {
      internalContainerRef.current = element;
      // 容器元素类型由消费方决定：ref 挂在哪个元素上，T 就是那个元素的类型
      if (containerRef) containerRef.current = element as T | null;
    },
    [containerRef],
  );

  const { onMouseUp, onMouseDown } = useSelectionHandlers({
    enabled,
    maxTextLength,
    internalContainerRef,
    quoteRef,
    rafRef,
    setBar,
    dismiss,
  });

  useBarDismissListeners(bar, quoteRef, dismiss);

  useKeyboardQuoteChannel({
    enabled,
    maxTextLength,
    internalContainerRef,
    quoteRef,
    suppressedTextRef,
    setBar,
    bar,
  });

  // 卸载时取消未决的 rAF 读取
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return {
    bar,
    containerProps: { ref: attachContainer, onMouseUp, onMouseDown, onScroll: dismiss },
    commit,
    dismiss,
  };
}

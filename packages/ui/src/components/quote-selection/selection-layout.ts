/**
 * QuoteSelection 的选区读取与浮条布局纯函数。
 * 设计灵感来自 synara（MIT License）的 chatSelectionActions，按 matt-ui 约定重写：
 * - mouseup 后读取 window.getSelection，锚/焦点任一不在容器内即无效；
 * - 定位优先取选区最后一个非空 client rect，jsdom/异常环境下回退到指针坐标；
 * - 上下翻转：上方放得下或上方空间更大时放上方，并整体向视口内钳制。
 */
import type { QuoteSelectionBarPosition } from "./quote-selection.types.js";
import {
  QUOTE_BAR_GAP_PX,
  QUOTE_BAR_HEIGHT_PX,
  QUOTE_BAR_VIEWPORT_MARGIN_PX,
  QUOTE_BAR_WIDTH_PX,
} from "./quote-selection.variants.js";

/** 折叠空白后的选区文本；空串视为无有效选区 */
export const readSelectionText = (selection: Selection): string =>
  selection.toString().replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();

/**
 * 折叠空白后的选区文本快照（null 安全版）。
 * 主手势通道与键盘通道的「选区文本是否变化」比对必须口径一致，
 * 单一事实来源放在这里，避免两份实现漂移或 Registry 扁平化后的重复声明冲突。
 */
export const collapsedSelectionText = (selection: Selection | null): string =>
  selection ? readSelectionText(selection) : "";

/** 校验当前选区是否完整落在容器内且非折叠、非空 */
export const readValidSelection = (
  container: HTMLElement | null,
): { selection: Selection; text: string } | null => {
  if (!container || typeof window === "undefined") return null;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  if (!container.contains(selection.anchorNode) || !container.contains(selection.focusNode)) {
    return null;
  }
  const text = readSelectionText(selection);
  return text.length === 0 ? null : { selection, text };
};

/**
 * 取选区最后一个非空矩形作为锚（多行选区锚在末行）。
 * jsdom 等无布局环境会抛错或返回全零矩形，一律回退到 null。
 */
export const lastSelectionRect = (selection: Selection): DOMRect | null => {
  if (selection.rangeCount === 0) return null;
  try {
    const range = selection.getRangeAt(0);
    const rects = Array.from(range.getClientRects()).filter(
      (rect) => rect.width > 0 || rect.height > 0,
    );
    const last = rects[rects.length - 1];
    if (last) return last;
    const box = range.getBoundingClientRect();
    return box.width > 0 || box.height > 0 ? box : null;
  } catch {
    return null;
  }
};

/** 视口内钳制：把坐标限制在 margin..(viewport - size - margin) 区间 */
const clamp = (value: number, size: number, extent: number): number => {
  const max = Math.max(extent - size - QUOTE_BAR_VIEWPORT_MARGIN_PX, QUOTE_BAR_VIEWPORT_MARGIN_PX);
  return Math.max(QUOTE_BAR_VIEWPORT_MARGIN_PX, Math.min(Math.round(value), max));
};

/**
 * 依据选区矩形（或指针回退点）计算浮条的 fixed 定位。
 * 水平锚在选区末行矩形的右端（即选区「末端」）而不是矩形中线：
 * 划词的手势终点在末端，浮条出现在那里才不遮挡仍在进行的拖选，
 * 单行整选时浮条也不会突兀地悬在文本正中。
 * 上下翻转规则与 synara 一致：上方放得下、或上方空间更大时放上方。
 */
export const resolveBarPosition = (input: {
  rect: DOMRect | null;
  pointer: { x: number; y: number };
  viewportWidth: number;
  viewportHeight: number;
}): QuoteSelectionBarPosition => {
  const { rect, pointer, viewportWidth, viewportHeight } = input;
  // rect 是选区末行的 clientRect：右端即选区末端；回退场景用指针位置
  const anchorEndX = rect ? rect.right : pointer.x;
  const selectionTop = rect ? rect.top : pointer.y;
  const selectionBottom = rect ? rect.bottom : pointer.y;

  const spaceAbove = selectionTop;
  const spaceBelow = viewportHeight - selectionBottom;
  const fitsAbove = spaceAbove >= QUOTE_BAR_HEIGHT_PX + QUOTE_BAR_GAP_PX;
  const placement = fitsAbove || spaceAbove >= spaceBelow ? "top" : "bottom";
  const unclampedTop =
    placement === "top"
      ? selectionTop - QUOTE_BAR_HEIGHT_PX - QUOTE_BAR_GAP_PX
      : selectionBottom + QUOTE_BAR_GAP_PX;

  return {
    left: clamp(anchorEndX - QUOTE_BAR_WIDTH_PX / 2, QUOTE_BAR_WIDTH_PX, viewportWidth),
    top: clamp(unclampedTop, QUOTE_BAR_HEIGHT_PX, viewportHeight),
    placement,
  };
};

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * QuoteSelectionBar 与 QuoteChip：划词引用的浮条与引用标签。
 * 设计灵感来自 synara（MIT License）的 TranscriptSelectionAction 与 t3code（MIT License）的
 * AssistantCitationChip，按 matt-ui 约定重写：
 * - 浮条是 fixed 定位的玻璃胶囊，按钮是语义 button 且键盘可达；
 * - chip 用两个独立按钮分别承载「跳到原文」与「移除」，避免嵌套交互元素。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Quote, X } from "lucide-react";
import {
  type ComponentProps,
  type MouseEventHandler,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

/** 引用全文的长度上限（字符数）：防超长引用撑爆 composer 与匹配成本 */
export const QUOTE_MAX_TEXT_LENGTH = 2000;

/** chip 预览文本的默认长度上限（折叠空白后） */
export const QUOTE_CHIP_PREVIEW_LENGTH = 28;

/** 浮条估算尺寸（用于视口钳制；真实宽度由内容决定并居中于该槽位） */
export const QUOTE_BAR_WIDTH_PX = 96;
export const QUOTE_BAR_HEIGHT_PX = 34;
/** 浮条与选区之间的间隙 */
export const QUOTE_BAR_GAP_PX = 8;
/** 视口边缘最小留白 */
export const QUOTE_BAR_VIEWPORT_MARGIN_PX = 8;

/** 定位高亮：闪烁节拍（毫秒）——亮/暗各两拍后整段高亮移除 */
export const QUOTE_LOCATE_FLASH_MS = 320;
/** 定位高亮：匹配输入长度上限，超出的输入直接视为找不到（防病态匹配） */
export const QUOTE_LOCATE_MAX_INPUT_LENGTH = 4000;

/** CSS Custom Highlight 注册名：亮拍与暗拍 */
export const QUOTE_HIGHLIGHT_NAME = "matt-ui-quote-locate";
export const QUOTE_HIGHLIGHT_DIM_NAME = "matt-ui-quote-locate-dim";

/** 焦点环（与仓库其他发丝浮层一致） */
export const QUOTE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 玻璃浮条外壳：fixed 定位由行内 style 提供（划词浮条瞬时生灭，不做进入过渡） */
export const quoteSelectionBarVariants = cva(
  "fixed z-(--ui-z-popover) inline-flex items-center gap-0.5 rounded-full border border-solid border-border/90 bg-card/95 p-1 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_32px_-12px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12 dark:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)]",
);

/** 浮条内的胶囊按钮 */
export const quoteSelectionBarButtonVariants = cva(
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-solid border-transparent bg-transparent px-2.5 font-sans text-xs font-medium text-foreground/85 transition-[background-color,color,transform] duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground active:scale-[0.97] dark:hover:bg-white/[0.08]",
);

/** 引用 chip 外壳 */
export const quoteChipVariants = cva(
  "inline-flex max-w-full items-center gap-0.5 rounded-full border border-solid border-border/85 bg-secondary/70 py-0.5 pl-2 pr-0.5 text-xs text-foreground dark:border-white/12",
);

/** chip 定位按钮（承载预览文本） */
export const quoteChipLocateVariants = cva(
  "inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-full border-none bg-transparent px-1 py-0.5 font-sans text-xs text-foreground transition-colors duration-(--ui-duration-fast) hover:text-signal",
);

/** chip 移除按钮 */
export const quoteChipRemoveVariants = cva(
  "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground",
);
/** 一条引用：捕获的原文与截断标记 */
export interface QuoteSelection {
  /** 引用全文；超过 maxTextLength 时已被截断 */
  text: string;
  /** 是否因长度上限被截断 */
  truncated: boolean;
}

/** 浮条的视口定位结果（fixed 定位坐标） */
export interface QuoteSelectionBarPosition {
  left: number;
  top: number;
  /** 浮条在选区上方还是下方 */
  placement: "top" | "bottom";
}

export interface UseQuoteSelectionOptions<T extends HTMLElement = HTMLElement> {
  /**
   * 可选的容器元素引用：传入后 hook 会把容器元素同步进来
   * （消费方需要持有容器引用做滚动定位等操作时使用）。
   * 不传也可以——hook 通过 containerProps 的回调 ref 自足管理容器。
   */
  containerRef?: RefObject<T | null>;
  /** 点击浮条「引用」按钮的回调：消费方据此把引用插入 composer */
  onQuote?: (quote: QuoteSelection) => void;
  /** 引用文本长度上限（字符数），超出截断并标记 truncated，默认 2000 */
  maxTextLength?: number;
  /** 是否启用划词监听，默认 true */
  enabled?: boolean;
}

export interface UseQuoteSelectionResult {
  /** 浮条定位状态；null 表示不显示 */
  bar: QuoteSelectionBarPosition | null;
  /** 需要展开到监听容器上的属性（含回调 ref，直接 {...containerProps} 即可完成接线） */
  containerProps: {
    ref: (element: HTMLElement | null) => void;
    onMouseUp: MouseEventHandler<HTMLElement>;
    onMouseDown: MouseEventHandler<HTMLElement>;
    onScroll: () => void;
  };
  /** 确认引用：触发 onQuote、清空选区并关闭浮条 */
  commit: () => void;
  /** 主动关闭浮条（不清空选区） */
  dismiss: () => void;
}

/** QuoteSelectionBar 的内部文案 */
export interface QuoteSelectionBarLabels {
  /** 浮条 toolbar 的无障碍名称 */
  toolbar: string;
  /** 引用按钮文字 */
  quote: string;
}

/** QuoteChip 的内部文案；含变量的文案为函数 */
export interface QuoteChipLabels {
  /** 定位按钮的无障碍名称，preview 为截断后的预览文本 */
  locate: (preview: string) => string;
  /** 移除按钮的无障碍名称 */
  remove: string;
}

export interface QuoteSelectionBarProps extends Omit<ComponentProps<"div">, "children"> {
  /** 视口坐标（fixed 定位） */
  left: number;
  top: number;
  /** 浮条相对选区的方位，默认 "top" */
  placement?: "top" | "bottom";
  /** 点击「引用」按钮回调；未提供时不渲染引用按钮 */
  onQuote?: () => void;
  /** 覆盖组件内部文案（按钮文字与 toolbar 名称） */
  labels?: Partial<QuoteSelectionBarLabels>;
}

export interface QuoteChipProps extends Omit<ComponentProps<"span">, "children"> {
  /** 引用内容 */
  quote: QuoteSelection;
  /** 预览文本长度上限（折叠空白后的字符数），默认 28 */
  maxPreviewLength?: number;
  /** 点击 chip 跳回原文的回调（通常调用 locateQuote）；未提供时预览为纯文本，不可点击 */
  onLocate?: () => void;
  /** 传入后渲染独立的移除按钮 */
  onRemove?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<QuoteChipLabels>;
}

export interface LocateQuoteOptions {
  /** 原文所在容器 */
  container: HTMLElement;
  /** 要定位的引用文本 */
  text: string;
  /** 是否滚动到目标位置，默认 true */
  scroll?: boolean;
}
/** 减弱动效偏好探测（SSR/旧环境保守视为不减弱） */
export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Highlight 注入样式：底色由 --ui-warning 语义 token 派生（color-mix 调透明度），
 * 深浅主题随 token 自动适配；::highlight 伪元素无法挂 Tailwind 类，只能内联注入。
 */
const HIGHLIGHT_STYLE_ID = "matt-ui-quote-highlight-style";
const HIGHLIGHT_STYLE_TEXT = `::highlight(${QUOTE_HIGHLIGHT_NAME}){background-color:color-mix(in oklab,var(--ui-warning) 32%,transparent);color:inherit}
::highlight(${QUOTE_HIGHLIGHT_DIM_NAME}){background-color:color-mix(in oklab,var(--ui-warning) 14%,transparent);color:inherit}`;

/** 幂等注入 ::highlight 伪元素样式（模块级单例） */
const ensureHighlightStyle = () => {
  if (typeof document === "undefined") return;
  if (document.getElementById(HIGHLIGHT_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = HIGHLIGHT_STYLE_ID;
  style.textContent = HIGHLIGHT_STYLE_TEXT;
  document.head.append(style);
};

interface HighlightLike {
  // TS dom lib 已含 Highlight 构造器类型；这里用结构类型以便测试替身
  add?: (range: Range) => void;
}

interface HighlightRegistryLike {
  set: (name: string, highlight: HighlightLike) => void;
  delete: (name: string) => void;
}

/** 读取 HighlightRegistry；浏览器不支持 CSS Custom Highlight API 时返回 null */
const highlightRegistry = (): HighlightRegistryLike | null => {
  const css = (globalThis as unknown as { CSS?: { highlights?: HighlightRegistryLike } }).CSS;
  return css?.highlights ?? null;
};

/** 滚动定位：reduced-motion 下瞬时跳转，其余情况平滑滚动 */
const scrollToRange = (range: Range, container: HTMLElement, reduced: boolean) => {
  const anchor = range.startContainer.parentElement ?? container;
  if (typeof anchor.scrollIntoView !== "function") return;
  anchor.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
};

/** 在 API 可用时注册高亮并编排闪烁；返回是否成功注册 */
const applyHighlight = (range: Range): boolean => {
  const registry = highlightRegistry();
  const highlight = createHighlight(range);
  if (!registry || !highlight) return false;
  ensureHighlightStyle();
  scheduleFlash(registry, highlight, prefersReducedMotion());
  return true;
};

/** 构造 Highlight 实例；构造器缺失返回 null（降级环境） */
const createHighlight = (range: Range): HighlightLike | null => {
  const Ctor = (globalThis as { Highlight?: new (...ranges: Range[]) => HighlightLike }).Highlight;
  if (typeof Ctor !== "function") return null;
  return new Ctor(range);
};

/** 当前进行中的闪烁定时器：新一次定位会取代旧闪烁 */
let flashTimers: ReturnType<typeof setTimeout>[] = [];
/** 当前持有高亮注册的 registry；null 表示没有活动高亮，清除时不发冗余 delete */
let activeRegistry: HighlightRegistryLike | null = null;

const clearFlash = () => {
  for (const timer of flashTimers) clearTimeout(timer);
  flashTimers = [];
  activeRegistry?.delete(QUOTE_HIGHLIGHT_NAME);
  activeRegistry?.delete(QUOTE_HIGHLIGHT_DIM_NAME);
  activeRegistry = null;
};

/** 闪烁节拍：亮 → 暗 → 亮 → 移除；每次定位重新编排 */
const scheduleFlash = (
  registry: HighlightRegistryLike,
  highlight: HighlightLike,
  reduced: boolean,
) => {
  clearFlash();
  activeRegistry = registry;
  registry.set(QUOTE_HIGHLIGHT_NAME, highlight);
  if (reduced) return; // reduced-motion：静态长亮，不编排闪烁
  const dim = () => {
    registry.delete(QUOTE_HIGHLIGHT_NAME);
    registry.set(QUOTE_HIGHLIGHT_DIM_NAME, highlight);
  };
  const bright = () => {
    registry.delete(QUOTE_HIGHLIGHT_DIM_NAME);
    registry.set(QUOTE_HIGHLIGHT_NAME, highlight);
  };
  const done = () => {
    flashTimers = [];
    activeRegistry = null;
    registry.delete(QUOTE_HIGHLIGHT_NAME);
    registry.delete(QUOTE_HIGHLIGHT_DIM_NAME);
  };
  flashTimers = [
    setTimeout(dim, QUOTE_LOCATE_FLASH_MS),
    setTimeout(bright, QUOTE_LOCATE_FLASH_MS * 2),
    setTimeout(done, QUOTE_LOCATE_FLASH_MS * 4),
  ];
};

/**
 * 在容器文本中定位引用：命中后滚动到目标并用 CSS Custom Highlight 高亮闪烁。
 * 返回命中的 Range 供调用方复用（如锚定评论浮层）；找不到或输入超限时返回 null。
 */
export const locateQuote = ({
  container,
  text,
  scroll = true,
}: LocateQuoteOptions): Range | null => {
  // 输入长度封顶：超长引用不可能渲染自合法 chip（chip 上限 2000），直接拒绝
  if (text.length === 0 || text.length > QUOTE_LOCATE_MAX_INPUT_LENGTH) return null;
  const range = findQuoteRange(container, text);
  if (!range) return null;

  const reduced = prefersReducedMotion();
  if (scroll) scrollToRange(range, container, reduced);
  // 优雅降级：API 缺失时仍完成了滚动定位，只是没有高亮
  applyHighlight(range);
  return range;
};
/** 容器内按文档序排列的文本节点（跳过 script/style 与空文本） */
export const collectTextNodes = (container: HTMLElement): Text[] => {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") {
        return NodeFilter.FILTER_REJECT;
      }
      return (node.textContent ?? "").length > 0
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  return nodes;
};

interface QuoteTextStream {
  nodes: Text[];
  /** 节点起始偏移（相对拼接全文） */
  starts: number[];
  /** 拼接后的完整文本 */
  full: string;
}

/** 拼接文本流并记录每个节点的起始偏移 */
export const buildTextStream = (nodes: Text[]): QuoteTextStream => {
  const starts: number[] = [];
  let full = "";
  for (const node of nodes) {
    starts.push(full.length);
    full += node.textContent ?? "";
  }
  return { nodes, starts, full };
};

/**
 * 折叠连续空白为单个空格，同时记录每个折叠后字符在原文中的下标。
 * 引用 chip 里的文本与渲染 DOM 的空白形态常有差异（换行、缩进），折叠匹配让定位更稳。
 */
export const foldWithMap = (text: string): { folded: string; map: number[] } => {
  let folded = "";
  const map: number[] = [];
  let pendingSpaceIndex = -1;
  for (const [index, char] of Array.from(text).entries()) {
    if (/\s/.test(char)) {
      if (folded.length > 0 && pendingSpaceIndex === -1) pendingSpaceIndex = index;
      continue;
    }
    if (pendingSpaceIndex !== -1) {
      folded += " ";
      map.push(pendingSpaceIndex);
      pendingSpaceIndex = -1;
    }
    folded += char;
    map.push(index);
  }
  return { folded, map };
};

/** 在折叠文本中查找引用，返回原文中的起始/结束偏移（end 为排他边界） */
export const findQuoteOffsets = (
  full: string,
  quote: string,
): { start: number; end: number } | null => {
  // 快路径：原文精确匹配（无需折叠开销，也覆盖无空白的常见情形）
  const exact = full.indexOf(quote);
  if (exact !== -1) return { start: exact, end: exact + quote.length };

  const { folded: foldedQuote } = foldWithMap(quote.replace(/\r\n/g, "\n").trim());
  if (foldedQuote.length === 0) return null;
  const { folded: foldedFull, map } = foldWithMap(full);
  const hit = foldedFull.indexOf(foldedQuote);
  if (hit === -1) return null;
  const startOriginal = map[hit];
  const lastOriginal = map[hit + foldedQuote.length - 1];
  if (startOriginal === undefined || lastOriginal === undefined) return null;
  return { start: startOriginal, end: lastOriginal + 1 };
};

/** 把原文偏移换算为（文本节点, 节点内偏移） */
const offsetToPoint = (
  stream: QuoteTextStream,
  offset: number,
): { node: Text; offset: number } | null => {
  for (const [index, node] of stream.nodes.entries()) {
    const start = stream.starts[index];
    if (start === undefined) continue;
    const end = start + (node.textContent ?? "").length;
    // 结束边界允许落在节点末尾（offset === end）
    if (offset >= start && offset <= end) {
      return { node, offset: offset - start };
    }
  }
  return null;
};

/** 由原文起止偏移构造 Range；端点跨节点映射失败时返回 null */
export const rangeFromOffsets = (
  stream: QuoteTextStream,
  start: number,
  end: number,
): Range | null => {
  const startPoint = offsetToPoint(stream, start);
  const endPoint = offsetToPoint(stream, end);
  if (!startPoint || !endPoint) return null;
  const range = document.createRange();
  range.setStart(startPoint.node, startPoint.offset);
  range.setEnd(endPoint.node, endPoint.offset);
  return range;
};

/** 一站式查找：在容器文本流中定位引用并返回 Range */
export const findQuoteRange = (container: HTMLElement, quote: string): Range | null => {
  const nodes = collectTextNodes(container);
  if (nodes.length === 0) return null;
  const stream = buildTextStream(nodes);
  const offsets = findQuoteOffsets(stream.full, quote);
  if (!offsets) return null;
  return rangeFromOffsets(stream, offsets.start, offsets.end);
};
export const DEFAULT_QUOTE_SELECTION_BAR_LABELS: QuoteSelectionBarLabels = {
  toolbar: "划词引用操作",
  quote: "引用",
};

export const DEFAULT_QUOTE_CHIP_LABELS: QuoteChipLabels = {
  locate: (preview) => `跳到原文：${preview}`,
  remove: "移除引用",
};
/** 折叠空白后的选区文本；空串视为无有效选区 */
const readSelectionText = (selection: Selection): string =>
  selection.toString().replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();

/**
 * 折叠空白后的选区文本快照（null 安全版）。
 * 主手势通道与键盘通道的「选区文本是否变化」比对必须口径一致，
 * 单一事实来源放在这里，避免两份实现漂移或 Registry 扁平化后的重复声明冲突。
 */
const collapsedSelectionText = (selection: Selection | null): string =>
  selection ? readSelectionText(selection) : "";

/** 校验当前选区是否完整落在容器内且非折叠、非空 */
const readValidSelection = (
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
const lastSelectionRect = (selection: Selection): DOMRect | null => {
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
const resolveBarPosition = (input: {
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

function useKeyboardQuoteChannel(input: KeyboardChannelInput) {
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

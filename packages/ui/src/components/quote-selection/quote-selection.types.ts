/**
 * QuoteSelection 的类型定义：划词引用浮条、引用 chip 与定位回跳。
 */
import type { ComponentProps, MouseEventHandler, RefObject } from "react";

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

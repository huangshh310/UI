/**
 * locateQuote：点击引用 chip 跳回原文并高亮闪烁。
 * 设计灵感来自 t3code（MIT License）的 AssistantCitationSource：
 * 使用 CSS Custom Highlight API（::highlight()）绘制高亮，不改写原文 DOM 结构；
 * API 缺失时优雅降级为只滚动定位。prefers-reduced-motion 下不做闪烁节拍，静态长亮。
 */
import { findQuoteRange } from "./quote-search.js";
import type { LocateQuoteOptions } from "./quote-selection.types.js";
import {
  QUOTE_HIGHLIGHT_DIM_NAME,
  QUOTE_HIGHLIGHT_NAME,
  QUOTE_LOCATE_FLASH_MS,
  QUOTE_LOCATE_MAX_INPUT_LENGTH,
} from "./quote-selection.variants.js";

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
